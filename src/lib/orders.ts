import {
  FREE_DELIVERY_THRESHOLD_TND,
  GIFT_WRAP_FEE_TND,
  STANDARD_DELIVERY_FEE_TND,
  TUNISIAN_GOVERNORATES,
} from "./constants";
import { getDb } from "./db";
import type { CartCookieItem, Order, OrderStats, OrderStatus } from "./types";

interface OrderRow {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  governorate: string;
  city: string;
  address: string;
  note: string;
  payment_method: "cod";
  status: OrderStatus;
  subtotal: number;
  gift_fee: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  updated_at: string;
}

interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number | null;
  product_code: string;
  product_name: string;
  inspired_by: string;
  size: "50ml" | "100ml";
  quantity: number;
  unit_price: number;
  gift_wrap: number;
  image_url: string;
}

export interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  governorate: string;
  city: string;
  address: string;
  note?: string;
  items: CartCookieItem[];
}

export class OrderValidationError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 400, code = "VALIDATION_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function hydrateOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    ...row,
    subtotal: Number(row.subtotal),
    gift_fee: Number(row.gift_fee),
    delivery_fee: Number(row.delivery_fee),
    total: Number(row.total),
    items: items.map((item) => ({
      ...item,
      unit_price: Number(item.unit_price),
      gift_wrap: Boolean(item.gift_wrap),
    })),
  };
}

function generateOrderCode(db: ReturnType<typeof getDb>): string {
  const row = db.prepare("SELECT COALESCE(MAX(id), 0) as maxId FROM orders").get() as { maxId: number };
  const year = new Date().getFullYear();
  const seq = 1001 + row.maxId;
  const suffix = Math.floor(Math.random() * 90 + 10);
  const candidate = `OV-${year}-${seq}`;
  const exists = db.prepare("SELECT id FROM orders WHERE order_code = ?").get(candidate);
  return exists ? `OV-${year}-${seq}${suffix}` : candidate;
}

export function createCodOrder(input: CreateOrderInput): Order {
  const name = input.customer_name?.trim() || "";
  const phoneRaw = (input.customer_phone || "").replace(/\s+/g, "").replace(/^\+?216/, "");
  const governorate = input.governorate?.trim() || "";
  const city = input.city?.trim() || "";
  const address = input.address?.trim() || "";
  const note = (input.note || "").trim().slice(0, 400);

  if (name.length < 2) {
    throw new OrderValidationError("Veuillez saisir votre nom complet.", 400, "INVALID_NAME");
  }
  if (!/^[24579]\d{7}$/.test(phoneRaw) && !/^\d{8}$/.test(phoneRaw)) {
    throw new OrderValidationError("Numéro tunisien invalide (8 chiffres requis).", 400, "INVALID_PHONE");
  }
  if (!TUNISIAN_GOVERNORATES.includes(governorate as (typeof TUNISIAN_GOVERNORATES)[number])) {
    throw new OrderValidationError("Veuillez sélectionner un gouvernorat valide.", 400, "INVALID_GOV");
  }
  if (city.length < 2) {
    throw new OrderValidationError("Veuillez indiquer votre ville ou délégation.", 400, "INVALID_CITY");
  }
  if (address.length < 5) {
    throw new OrderValidationError("Veuillez préciser l'adresse de livraison.", 400, "INVALID_ADDRESS");
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new OrderValidationError("Votre panier est vide.", 400, "EMPTY_CART");
  }

  const db = getDb();

  const tx = db.transaction(() => {
    let subtotal = 0;
    let giftFee = 0;

    const preparedItems: Array<{
      product_id: number;
      product_code: string;
      product_name: string;
      inspired_by: string;
      size: "50ml" | "100ml";
      quantity: number;
      unit_price: number;
      gift_wrap: number;
      image_url: string;
    }> = [];

    for (const reqItem of input.items) {
      const qty = Math.floor(Number(reqItem.qty));
      if (!Number.isInteger(reqItem.id) || reqItem.id <= 0 || qty < 1 || qty > 20) {
        throw new OrderValidationError("Article invalide dans le panier.", 400, "INVALID_ITEM");
      }
      if (reqItem.size !== "50ml" && reqItem.size !== "100ml") {
        throw new OrderValidationError("Format invalide (50ml ou 100ml).", 400, "INVALID_SIZE");
      }

      const product = db
        .prepare(
          `SELECT id, code, name, inspired_by, image_url, price_50ml, stock_50ml, price_100ml, stock_100ml, is_active
           FROM products WHERE id = ?`
        )
        .get(reqItem.id) as
        | {
            id: number;
            code: string;
            name: string;
            inspired_by: string;
            image_url: string;
            price_50ml: number;
            stock_50ml: number;
            price_100ml: number;
            stock_100ml: number;
            is_active: number;
          }
        | undefined;

      if (!product || !product.is_active) {
        throw new OrderValidationError("Un parfum de votre panier n'est plus disponible.", 409, "PRODUCT_UNAVAILABLE");
      }

      const available = reqItem.size === "50ml" ? product.stock_50ml : product.stock_100ml;
      const unitPrice = Number(reqItem.size === "50ml" ? product.price_50ml : product.price_100ml);

      if (available < qty) {
        throw new OrderValidationError(
          `Stock insuffisant pour ${product.name} (${reqItem.size}) — disponible : ${available}.`,
          409,
          "OUT_OF_STOCK"
        );
      }

      const stockColumn = reqItem.size === "50ml" ? "stock_50ml" : "stock_100ml";
      db.prepare(`UPDATE products SET ${stockColumn} = ${stockColumn} - ?, updated_at = datetime('now') WHERE id = ?`).run(
        qty,
        product.id
      );

      subtotal += unitPrice * qty;
      if (reqItem.gift) giftFee += GIFT_WRAP_FEE_TND * qty;

      preparedItems.push({
        product_id: product.id,
        product_code: product.code,
        product_name: product.name,
        inspired_by: product.inspired_by,
        size: reqItem.size,
        quantity: qty,
        unit_price: unitPrice,
        gift_wrap: reqItem.gift ? 1 : 0,
        image_url: product.image_url,
      });
    }

    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD_TND ? 0 : STANDARD_DELIVERY_FEE_TND;
    const total = subtotal + giftFee + deliveryFee;
    const orderCode = generateOrderCode(db);

    const orderInsert = db
      .prepare(
        `INSERT INTO orders (
          order_code, customer_name, customer_phone, governorate, city, address, note,
          payment_method, status, subtotal, gift_fee, delivery_fee, total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'cod', 'pending', ?, ?, ?, ?)`
      )
      .run(orderCode, name, phoneRaw, governorate, city, address, note, subtotal, giftFee, deliveryFee, total);

    const orderId = Number(orderInsert.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_code, product_name, inspired_by, size, quantity, unit_price, gift_wrap, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const pi of preparedItems) {
      insertItem.run(
        orderId,
        pi.product_id,
        pi.product_code,
        pi.product_name,
        pi.inspired_by,
        pi.size,
        pi.quantity,
        pi.unit_price,
        pi.gift_wrap,
        pi.image_url
      );
    }

    const orderRow = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as OrderRow;
    const itemRows = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId) as OrderItemRow[];
    return hydrateOrder(orderRow, itemRows);
  });

  return tx();
}

export function listOrders(statusFilter?: string): Order[] {
  const db = getDb();
  const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  const rows =
    statusFilter && validStatuses.includes(statusFilter)
      ? (db.prepare("SELECT * FROM orders WHERE status = ? ORDER BY id DESC").all(statusFilter) as OrderRow[])
      : (db.prepare("SELECT * FROM orders ORDER BY id DESC").all() as OrderRow[]);

  if (rows.length === 0) return [];

  const orderIds = rows.map((r) => r.id);
  const placeholders = orderIds.map(() => "?").join(",");
  const allItems = db
    .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
    .all(...orderIds) as OrderItemRow[];

  const byOrder = new Map<number, OrderItemRow[]>();
  for (const item of allItems) {
    const arr = byOrder.get(item.order_id) || [];
    arr.push(item);
    byOrder.set(item.order_id, arr);
  }

  return rows.map((r) => hydrateOrder(r, byOrder.get(r.id) || []));
}

export function updateOrderStatus(id: number, nextStatus: OrderStatus): Order | null {
  const validStatuses: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(nextStatus)) {
    throw new OrderValidationError("Statut de commande invalide.", 400, "INVALID_STATUS");
  }

  const db = getDb();
  const tx = db.transaction(() => {
    const existing = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
    if (!existing) return null;

    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(id) as OrderItemRow[];

    if (existing.status !== "cancelled" && nextStatus === "cancelled") {
      // Restore stock transactionally when cancelling
      for (const item of items) {
        if (!item.product_id) continue;
        const stockColumn = item.size === "50ml" ? "stock_50ml" : "stock_100ml";
        db.prepare(`UPDATE products SET ${stockColumn} = ${stockColumn} + ?, updated_at = datetime('now') WHERE id = ?`).run(
          item.quantity,
          item.product_id
        );
      }
    } else if (existing.status === "cancelled" && nextStatus !== "cancelled") {
      // Re-deduct stock when reactivating a cancelled order
      for (const item of items) {
        if (!item.product_id) continue;
        const product = db
          .prepare("SELECT name, stock_50ml, stock_100ml FROM products WHERE id = ?")
          .get(item.product_id) as { name: string; stock_50ml: number; stock_100ml: number } | undefined;
        if (!product) continue;
        const avail = item.size === "50ml" ? product.stock_50ml : product.stock_100ml;
        if (avail < item.quantity) {
          throw new OrderValidationError(
            `Impossible de réactiver : stock insuffisant pour ${product.name} (${item.size}).`,
            409,
            "OUT_OF_STOCK"
          );
        }
        const stockColumn = item.size === "50ml" ? "stock_50ml" : "stock_100ml";
        db.prepare(`UPDATE products SET ${stockColumn} = ${stockColumn} - ?, updated_at = datetime('now') WHERE id = ?`).run(
          item.quantity,
          item.product_id
        );
      }
    }

    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, id);
    const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow;
    return hydrateOrder(updated, items);
  });

  return tx();
}

export function getOrderStats(): OrderStats {
  const orders = listOrders();
  let pendingOrders = 0;
  let confirmedOrders = 0;
  let deliveredOrders = 0;
  let cancelledOrders = 0;
  let revenueTnd = 0;

  for (const o of orders) {
    if (o.status === "pending") pendingOrders += 1;
    else if (o.status === "confirmed" || o.status === "shipped") confirmedOrders += 1;
    else if (o.status === "delivered") deliveredOrders += 1;
    else if (o.status === "cancelled") cancelledOrders += 1;

    if (o.status !== "cancelled") revenueTnd += o.total;
  }

  return {
    totalOrders: orders.length,
    pendingOrders,
    confirmedOrders,
    deliveredOrders,
    cancelledOrders,
    revenueTnd,
  };
}
