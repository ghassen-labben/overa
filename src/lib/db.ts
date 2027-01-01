import fs from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue, type SQLNamedParams } from "node:sqlite";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "overa.db");

export interface OveraStatement {
  all(...params: Array<SQLInputValue | SQLNamedParams>): unknown[];
  get(...params: Array<SQLInputValue | SQLNamedParams>): unknown;
  run(...params: Array<SQLInputValue | SQLNamedParams>): { changes: number; lastInsertRowid: number };
}

export interface OveraDb {
  exec(sql: string): void;
  prepare(sql: string): OveraStatement;
  transaction<T>(fn: () => T): () => T;
}

declare global {
  var __overaDb: OveraDb | undefined;
}

function createOveraDb(filePath: string): OveraDb {
  const raw = new DatabaseSync(filePath);
  let txDepth = 0;

  return {
    exec(sql: string) {
      raw.exec(sql);
    },
    prepare(sql: string): OveraStatement {
      const stmt = raw.prepare(sql);
      stmt.setAllowUnknownNamedParameters?.(true);
      return {
        all(...params) {
          return stmt.all(...params);
        },
        get(...params) {
          return stmt.get(...params);
        },
        run(...params) {
          const result = stmt.run(...params);
          return {
            changes: Number(result.changes),
            lastInsertRowid: Number(result.lastInsertRowid),
          };
        },
      };
    },
    transaction<T>(fn: () => T): () => T {
      return () => {
        const isRoot = txDepth === 0;
        const savepoint = `sp_${txDepth}`;
        txDepth += 1;
        raw.exec(isRoot ? "BEGIN IMMEDIATE" : `SAVEPOINT ${savepoint}`);
        try {
          const result = fn();
          raw.exec(isRoot ? "COMMIT" : `RELEASE SAVEPOINT ${savepoint}`);
          return result;
        } catch (err) {
          raw.exec(isRoot ? "ROLLBACK" : `ROLLBACK TO SAVEPOINT ${savepoint}`);
          if (!isRoot) {
            raw.exec(`RELEASE SAVEPOINT ${savepoint}`);
          }
          throw err;
        } finally {
          txDepth -= 1;
        }
      };
    },
  };
}

const SEED_PRODUCTS = [
  {
    slug: "ov-01-bleu-absolu",
    code: "OV-01",
    name: "Bleu Absolu",
    inspired_by: "Bleu de Chanel Parfum",
    inspired_brand: "Chanel",
    gender: "homme",
    family: "boise",
    accords: ["boise", "agrumes", "aromatique"],
    description_fr:
      "Un boisé aromatique d'une élégance implacable. L'éclat vif du zeste de citron et de la bergamote s'ouvre sur un cœur de géranium et de lavande, avant de se poser sur un fond noble de bois de santal crémeux et de cèdre sec.",
    description_en:
      "An impeccably tailored woody aromatic extrait. Bright lemon zest and bergamot open into a heart of geranium and lavender, settling over creamy sandalwood and dry Atlas cedar.",
    notes_top_fr: ["Zeste de citron", "Bergamote", "Menthe fraîche"],
    notes_top_en: ["Lemon zest", "Bergamot", "Crisp mint"],
    notes_heart_fr: ["Lavande", "Géranium", "Ananas vert"],
    notes_heart_en: ["Lavender", "Geranium", "Green pineapple"],
    notes_base_fr: ["Bois de santal", "Cèdre", "Fève tonka"],
    notes_base_en: ["Sandalwood", "Cedarwood", "Tonka bean"],
    occasions: ["bureau", "quotidien", "signature"],
    intensity: 4,
    longevity_hours: 11,
    concentration_pct: 30,
    image_url: "/images/bottle_citrus_fresh.jpg",
    price_50ml: 75,
    stock_50ml: 18,
    price_100ml: 125,
    stock_100ml: 12,
    is_bestseller: 1,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-02-ambre-rouge",
    code: "OV-02",
    name: "Ambre Rouge",
    inspired_by: "Baccarat Rouge 540 Extrait",
    inspired_brand: "Maison Francis Kurkdjian",
    gender: "unisexe",
    family: "oriental",
    accords: ["safran", "ambre", "sucre"],
    description_fr:
      "Une aura ambrée lumineuse et magnétique qui traverse la pièce sans jamais s'effacer. Le safran incandescent et l'amande amère rencontrent le jasmin d'Égypte sur un sillage persistant de bois ambrés.",
    description_en:
      "A luminous, magnetic amber aura crafted to linger well past midnight. Glowing saffron and bitter almond meet Egyptian jasmine over a radiant bed of ambergris and cedarwood.",
    notes_top_fr: ["Safran", "Amande amère"],
    notes_top_en: ["Saffron", "Bitter almond"],
    notes_heart_fr: ["Jasmin d'Égypte", "Cèdre"],
    notes_heart_en: ["Egyptian jasmine", "Cedarwood"],
    notes_base_fr: ["Ambre gris", "Bois ambrés", "Musc doux"],
    notes_base_en: ["Ambergris", "Amber woods", "Soft musk"],
    occasions: ["soiree", "signature", "hiver"],
    intensity: 5,
    longevity_hours: 14,
    concentration_pct: 35,
    image_url: "/images/bottle_oriental_saffron.jpg",
    price_50ml: 89,
    stock_50ml: 14,
    price_100ml: 145,
    stock_100ml: 9,
    is_bestseller: 1,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-03-noir-sauvage",
    code: "OV-03",
    name: "Noir Sauvage",
    inspired_by: "Sauvage Elixir",
    inspired_brand: "Dior",
    gender: "homme",
    family: "epice",
    accords: ["epice", "boise", "aromatique"],
    description_fr:
      "Concentration extrême pour un sillage sombre et charismatique. La cardamome, la muscade et la cannelle fusent autour d'une lavande dense avant de s'ancrer dans la réglisse noire et le vétiver.",
    description_en:
      "Extreme concentration for a dark, commanding trail. Cardamom, nutmeg, and cinnamon flare around dense lavender before grounding into dark licorice and Haitian vetiver.",
    notes_top_fr: ["Cannelle", "Cardamome", "Pamplemousse"],
    notes_top_en: ["Cinnamon", "Cardamom", "Grapefruit"],
    notes_heart_fr: ["Lavande", "Noix de muscade"],
    notes_heart_en: ["Lavender", "Nutmeg"],
    notes_base_fr: ["Réglisse noire", "Vétiver", "Santal"],
    notes_base_en: ["Black licorice", "Vetiver", "Sandalwood"],
    occasions: ["soiree", "hiver", "signature"],
    intensity: 5,
    longevity_hours: 14,
    concentration_pct: 32,
    image_url: "/images/bottle_spicy_noir.jpg",
    price_50ml: 85,
    stock_50ml: 16,
    price_100ml: 139,
    stock_100ml: 10,
    is_bestseller: 1,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-04-libre-velours",
    code: "OV-04",
    name: "Libre Velours",
    inspired_by: "Libre Intense",
    inspired_brand: "Yves Saint Laurent",
    gender: "femme",
    family: "floral",
    accords: ["floral", "vanille", "agrumes"],
    description_fr:
      "Un floral ambré solaire et affirmé. La fleur d'oranger de Tunisie et la lavande française s'enlacent dans une vanille de Madagascar chaude et sensuelle, taillée pour les journées comme les nuits d'élégance.",
    description_en:
      "A bold solar floral amber. Tunisian orange blossom and French lavender intertwine with warm Madagascar vanilla, crafted for effortless elegance from sunlit mornings to late evenings.",
    notes_top_fr: ["Mandarine", "Bergamote", "Lavande"],
    notes_top_en: ["Mandarin", "Bergamot", "Lavender"],
    notes_heart_fr: ["Fleur d'oranger", "Jasmin Sambac", "Orchidée"],
    notes_heart_en: ["Orange blossom", "Sambac jasmine", "Orchid"],
    notes_base_fr: ["Vanille Bourbon", "Fève tonka", "Ambre gris"],
    notes_base_en: ["Bourbon vanilla", "Tonka bean", "Ambergris"],
    occasions: ["soiree", "bureau", "signature"],
    intensity: 4,
    longevity_hours: 12,
    concentration_pct: 30,
    image_url: "/images/bottle_floral_velvet.jpg",
    price_50ml: 79,
    stock_50ml: 20,
    price_100ml: 129,
    stock_100ml: 15,
    is_bestseller: 1,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-05-imperium-noir",
    code: "OV-05",
    name: "Imperium Noir",
    inspired_by: "Aventus",
    inspired_brand: "Creed",
    gender: "homme",
    family: "boise",
    accords: ["boise", "agrumes", "cuire"],
    description_fr:
      "La signature des esprits conquérants. L'ananas fumé et la bergamote de Calabre rencontrent un bouleau boisé racé, le patchouli et le musc blanc pour un équilibre parfait entre fraîcheur et puissance.",
    description_en:
      "The signature of quiet ambition. Smoked pineapple and Calabrian bergamot meet crisp birch wood, patchouli, and white musk for a timeless balance of freshness and depth.",
    notes_top_fr: ["Ananas", "Bergamote", "Cassis"],
    notes_top_en: ["Pineapple", "Bergamot", "Blackcurrant"],
    notes_heart_fr: ["Bouleau fumé", "Patchouli", "Jasmin"],
    notes_heart_en: ["Smoky birch", "Patchouli", "Jasmine"],
    notes_base_fr: ["Mousse de chêne", "Ambre gris", "Vanille"],
    notes_base_en: ["Oakmoss", "Ambergris", "Vanilla"],
    occasions: ["bureau", "signature", "quotidien"],
    intensity: 4,
    longevity_hours: 12,
    concentration_pct: 32,
    image_url: "/images/bottle_woody_amber.jpg",
    price_50ml: 89,
    stock_50ml: 12,
    price_100ml: 145,
    stock_100ml: 8,
    is_bestseller: 1,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-06-nuit-de-cafe",
    code: "OV-06",
    name: "Nuit de Café",
    inspired_by: "Black Opium",
    inspired_brand: "Yves Saint Laurent",
    gender: "femme",
    family: "oriental",
    accords: ["gourmand", "vanille", "epice"],
    description_fr:
      "Un contraste envoûtant entre la noirceur d'un espresso corsé et la luminosité des fleurs blanches. La poire croquante et la fleur d'oranger fondent dans une vanille patchouli ultra-addictive.",
    description_en:
      "A hypnotic contrast between dark roasted espresso and luminous white florals. Crisp pear and orange blossom dissolve into a velvety vanilla-patchouli trail.",
    notes_top_fr: ["Poire", "Poivre rose", "Fleur d'oranger"],
    notes_top_en: ["Pear", "Pink pepper", "Orange blossom"],
    notes_heart_fr: ["Café noir", "Jasmin", "Amande amère"],
    notes_heart_en: ["Dark coffee", "Jasmine", "Bitter almond"],
    notes_base_fr: ["Vanille", "Patchouli", "Cèdre"],
    notes_base_en: ["Vanilla", "Patchouli", "Cedarwood"],
    occasions: ["soiree", "hiver"],
    intensity: 4,
    longevity_hours: 11,
    concentration_pct: 30,
    image_url: "/images/bottle_spicy_noir.jpg",
    price_50ml: 69,
    stock_50ml: 17,
    price_100ml: 115,
    stock_100ml: 11,
    is_bestseller: 0,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-07-mirage-d-ete",
    code: "OV-07",
    name: "Mirage d'Été",
    inspired_by: "Imagination",
    inspired_brand: "Louis Vuitton",
    gender: "unisexe",
    family: "frais",
    accords: ["agrumes", "frais", "aromatique"],
    description_fr:
      "Pensé pour la chaleur méditerranéenne. Le cédrat pétillant et le néroli s'associent au thé noir de Chine et au gingembre frais pour une sensation de luxe pur et aérien toute la journée.",
    description_en:
      "Tailored for bright Mediterranean heat. Sparkling citron and neroli pair with Chinese black tea and crisp ginger for an airy, ultra-refined freshness all day long.",
    notes_top_fr: ["Cédrat", "Bergamote", "Orange de Sicile"],
    notes_top_en: ["Citron", "Bergamot", "Sicilian orange"],
    notes_heart_fr: ["Gingembre", "Néroli de Tunisie", "Cannelle"],
    notes_heart_en: ["Ginger", "Tunisian neroli", "Cinnamon"],
    notes_base_fr: ["Thé noir", "Ambroxan", "Bois de gaïac"],
    notes_base_en: ["Black tea", "Ambroxan", "Guaiac wood"],
    occasions: ["ete", "quotidien", "bureau"],
    intensity: 3,
    longevity_hours: 10,
    concentration_pct: 30,
    image_url: "/images/bottle_citrus_fresh.jpg",
    price_50ml: 85,
    stock_50ml: 15,
    price_100ml: 139,
    stock_100ml: 13,
    is_bestseller: 1,
    is_new: 1,
    is_active: 1,
  },
  {
    slug: "ov-08-rose-celeste",
    code: "OV-08",
    name: "Rose Céleste",
    inspired_by: "Delina Exclusif",
    inspired_brand: "Parfums de Marly",
    gender: "femme",
    family: "floral",
    accords: ["floral", "sucre", "vanille"],
    description_fr:
      "Un bouquet velouté et opulent où la rose de Damas s'épanouit sur un voile de litchi, d'encens léger et de vanille ambrée. Féminin, raffiné et d'une tenue remarquable.",
    description_en:
      "An opulent velvety bouquet where Damask rose unfolds over lychee, delicate incense, and ambered vanilla. Refined, radiant, and remarkably long-lasting.",
    notes_top_fr: ["Litchi", "Poire", "Bergamote"],
    notes_top_en: ["Lychee", "Pear", "Bergamot"],
    notes_heart_fr: ["Rose de Damas", "Encens", "Oud subtil"],
    notes_heart_en: ["Damask rose", "Incense", "Soft oud"],
    notes_base_fr: ["Vanille", "Ambre", "Musc blanc"],
    notes_base_en: ["Vanilla", "Amber", "White musk"],
    occasions: ["soiree", "signature", "quotidien"],
    intensity: 4,
    longevity_hours: 12,
    concentration_pct: 30,
    image_url: "/images/bottle_floral_velvet.jpg",
    price_50ml: 85,
    stock_50ml: 11,
    price_100ml: 139,
    stock_100ml: 7,
    is_bestseller: 0,
    is_new: 1,
    is_active: 1,
  },
  {
    slug: "ov-09-santal-nomade",
    code: "OV-09",
    name: "Santal Nomade",
    inspired_by: "Santal 33",
    inspired_brand: "Le Labo",
    gender: "unisexe",
    family: "boise",
    accords: ["boise", "cuire", "musque"],
    description_fr:
      "L'esprit des grands espaces en flacon. Un santal sec et moderne traversé de cardamome, d'iris poudré et de cuir souple. Minimaliste, reconnaissable entre mille, résolument contemporain.",
    description_en:
      "Modern minimalism bottled. Dry Australian sandalwood threads through cardamom, powdery iris, and supple leather for an unmistakable contemporary signature.",
    notes_top_fr: ["Cardamome", "Feuille de violette"],
    notes_top_en: ["Cardamom", "Violet leaf"],
    notes_heart_fr: ["Iris", "Ambrox", "Papyrus"],
    notes_heart_en: ["Iris", "Ambrox", "Papyrus"],
    notes_base_fr: ["Santal", "Cèdre", "Cuir doux"],
    notes_base_en: ["Sandalwood", "Cedarwood", "Soft leather"],
    occasions: ["quotidien", "bureau", "signature"],
    intensity: 3,
    longevity_hours: 10,
    concentration_pct: 28,
    image_url: "/images/bottle_woody_amber.jpg",
    price_50ml: 79,
    stock_50ml: 10,
    price_100ml: 129,
    stock_100ml: 8,
    is_bestseller: 0,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-10-brise-carthage",
    code: "OV-10",
    name: "Brise de Carthage",
    inspired_by: "Acqua Di Gio Profondo",
    inspired_brand: "Giorgio Armani",
    gender: "homme",
    family: "frais",
    accords: ["aquatique", "frais", "aromatique"],
    description_fr:
      "Une plongée dans la Méditerranée à l'aube. Les accords marins salés et la mandarine verte fusionnent avec le romarin aromatique et le patchouli minéral pour un effet propre et énergisant.",
    description_en:
      "A plunge into the Mediterranean at dawn. Salty marine notes and green mandarin merge with aromatic rosemary and mineral patchouli for a clean, energizing trail.",
    notes_top_fr: ["Notes marines", "Mandarine verte", "Bergamote"],
    notes_top_en: ["Marine notes", "Green mandarin", "Bergamot"],
    notes_heart_fr: ["Romarin", "Cyprès", "Lavande"],
    notes_heart_en: ["Rosemary", "Cypress", "Lavender"],
    notes_base_fr: ["Patchouli minéral", "Musc", "Ambre"],
    notes_base_en: ["Mineral patchouli", "Musk", "Amber"],
    occasions: ["ete", "quotidien", "bureau"],
    intensity: 3,
    longevity_hours: 9,
    concentration_pct: 28,
    image_url: "/images/bottle_aquatic_mineral.jpg",
    price_50ml: 69,
    stock_50ml: 22,
    price_100ml: 115,
    stock_100ml: 16,
    is_bestseller: 0,
    is_new: 0,
    is_active: 1,
  },
  {
    slug: "ov-11-vanille-ombre",
    code: "OV-11",
    name: "Vanille Ombre",
    inspired_by: "Stronger With You Intensely",
    inspired_brand: "Giorgio Armani",
    gender: "homme",
    family: "oriental",
    accords: ["vanille", "epice", "gourmand"],
    description_fr:
      "Chaud, enveloppant et irrésistible dès les premiers frimas. Le poivre rose et la cannelle dorent un cœur de caramel et de sauge avant de s'abandonner dans la vanille sucrée et la fève tonka.",
    description_en:
      "Warm, enveloping, and magnetic for cool nights. Pink pepper and cinnamon gild a heart of toffee and sage before melting into dark vanilla and roasted tonka bean.",
    notes_top_fr: ["Poivre rose", "Genièvre", "Violette"],
    notes_top_en: ["Pink pepper", "Juniper", "Violet"],
    notes_heart_fr: ["Caramel toffee", "Cannelle", "Sauge"],
    notes_heart_en: ["Toffee caramel", "Cinnamon", "Sage"],
    notes_base_fr: ["Vanille", "Fève tonka", "Ambre"],
    notes_base_en: ["Vanilla", "Tonka bean", "Amber"],
    occasions: ["hiver", "soiree"],
    intensity: 5,
    longevity_hours: 13,
    concentration_pct: 32,
    image_url: "/images/bottle_oriental_saffron.jpg",
    price_50ml: 72,
    stock_50ml: 3, // Intentional low stock for /admin visibility
    price_100ml: 119,
    stock_100ml: 6,
    is_bestseller: 0,
    is_new: 1,
    is_active: 1,
  },
  {
    slug: "ov-12-soie-marine",
    code: "OV-12",
    name: "Soie Marine",
    inspired_by: "Wood Sage & Sea Salt",
    inspired_brand: "Jo Malone",
    gender: "unisexe",
    family: "frais",
    accords: ["aquatique", "musque", "aromatique"],
    description_fr:
      "Un souffle discret de sel marin et de sauge sclarée, posé sur une graine d'ambrette douce. L'élégance sans effort pour ceux qui préfèrent les sillages propres, intimes et minéraux.",
    description_en:
      "An effortless whisper of sea salt and clary sage over soft ambrette seed. Quiet luxury crafted for those who favor clean, mineral, intimate skin scents.",
    notes_top_fr: ["Sel marin", "Graine d'ambrette"],
    notes_top_en: ["Sea salt", "Ambrette seed"],
    notes_heart_fr: ["Sauge sclarée", "Pamplemousse blanc"],
    notes_heart_en: ["Clary sage", "White grapefruit"],
    notes_base_fr: ["Bois flotté", "Musc pur"],
    notes_base_en: ["Driftwood", "Pure musk"],
    occasions: ["ete", "quotidien", "bureau"],
    intensity: 2,
    longevity_hours: 8,
    concentration_pct: 25,
    image_url: "/images/bottle_aquatic_mineral.jpg",
    price_50ml: 69,
    stock_50ml: 14,
    price_100ml: 115,
    stock_100ml: 0, // Intentional out-of-stock 100ml variant to showcase disabled state & admin alerts
    is_bestseller: 0,
    is_new: 0,
    is_active: 1,
  },
];

function initDatabase(db: OveraDb): void {
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      inspired_by TEXT NOT NULL,
      inspired_brand TEXT NOT NULL,
      gender TEXT NOT NULL CHECK(gender IN ('homme', 'femme', 'unisexe')),
      family TEXT NOT NULL CHECK(family IN ('boise', 'frais', 'floral', 'oriental', 'epice')),
      accords TEXT NOT NULL DEFAULT '[]',
      description_fr TEXT NOT NULL,
      description_en TEXT NOT NULL,
      notes_top_fr TEXT NOT NULL DEFAULT '[]',
      notes_top_en TEXT NOT NULL DEFAULT '[]',
      notes_heart_fr TEXT NOT NULL DEFAULT '[]',
      notes_heart_en TEXT NOT NULL DEFAULT '[]',
      notes_base_fr TEXT NOT NULL DEFAULT '[]',
      notes_base_en TEXT NOT NULL DEFAULT '[]',
      occasions TEXT NOT NULL DEFAULT '[]',
      intensity INTEGER NOT NULL DEFAULT 3,
      longevity_hours INTEGER NOT NULL DEFAULT 10,
      concentration_pct INTEGER NOT NULL DEFAULT 30,
      image_url TEXT NOT NULL,
      price_50ml REAL NOT NULL,
      stock_50ml INTEGER NOT NULL DEFAULT 0,
      price_100ml REAL NOT NULL,
      stock_100ml INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      governorate TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'cod',
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
      subtotal REAL NOT NULL,
      gift_fee REAL NOT NULL DEFAULT 0,
      delivery_fee REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_code TEXT NOT NULL,
      product_name TEXT NOT NULL,
      inspired_by TEXT NOT NULL,
      size TEXT NOT NULL CHECK(size IN ('50ml', '100ml')),
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      gift_wrap INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
    CREATE INDEX IF NOT EXISTS idx_products_family ON products(family);
    CREATE INDEX IF NOT EXISTS idx_products_gender ON products(gender);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  `);

  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM products").get() as { cnt: number };
  if (countRow.cnt === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        slug, code, name, inspired_by, inspired_brand, gender, family, accords,
        description_fr, description_en, notes_top_fr, notes_top_en,
        notes_heart_fr, notes_heart_en, notes_base_fr, notes_base_en,
        occasions, intensity, longevity_hours, concentration_pct, image_url,
        price_50ml, stock_50ml, price_100ml, stock_100ml,
        is_bestseller, is_new, is_active
      ) VALUES (
        @slug, @code, @name, @inspired_by, @inspired_brand, @gender, @family, @accords,
        @description_fr, @description_en, @notes_top_fr, @notes_top_en,
        @notes_heart_fr, @notes_heart_en, @notes_base_fr, @notes_base_en,
        @occasions, @intensity, @longevity_hours, @concentration_pct, @image_url,
        @price_50ml, @stock_50ml, @price_100ml, @stock_100ml,
        @is_bestseller, @is_new, @is_active
      )
    `);

    const seedTx = db.transaction(() => {
      for (const p of SEED_PRODUCTS) {
        insertProduct.run({
          ...p,
          accords: JSON.stringify(p.accords),
          notes_top_fr: JSON.stringify(p.notes_top_fr),
          notes_top_en: JSON.stringify(p.notes_top_en),
          notes_heart_fr: JSON.stringify(p.notes_heart_fr),
          notes_heart_en: JSON.stringify(p.notes_heart_en),
          notes_base_fr: JSON.stringify(p.notes_base_fr),
          notes_base_en: JSON.stringify(p.notes_base_en),
          occasions: JSON.stringify(p.occasions),
        });
      }

      const existingOrders = db.prepare("SELECT COUNT(*) as cnt FROM orders").get() as { cnt: number };
      if (existingOrders.cnt === 0) {
        const firstProduct = db.prepare("SELECT id, code, name, inspired_by, price_100ml, image_url FROM products WHERE code = 'OV-02'").get() as
          | { id: number; code: string; name: string; inspired_by: string; price_100ml: number; image_url: string }
          | undefined;

        if (firstProduct) {
          const orderResult = db
            .prepare(
              `INSERT INTO orders (
                order_code, customer_name, customer_phone, governorate, city, address, note,
                payment_method, status, subtotal, gift_fee, delivery_fee, total
              ) VALUES (?, ?, ?, ?, ?, ?, ?, 'cod', 'confirmed', ?, ?, ?, ?)`
            )
            .run(
              "OV-2027-1001",
              "Amira Ben Salem",
              "52148930",
              "Tunis",
              "La Marsa",
              "14 Avenue Habib Bourguiba, Appt 3",
              "Appeler 15 min avant la livraison",
              firstProduct.price_100ml,
              5,
              7,
              firstProduct.price_100ml + 5 + 7
            );

          db.prepare(
            `INSERT INTO order_items (
              order_id, product_id, product_code, product_name, inspired_by, size, quantity, unit_price, gift_wrap, image_url
            ) VALUES (?, ?, ?, ?, ?, '100ml', 1, ?, 1, ?)`
          ).run(
            orderResult.lastInsertRowid,
            firstProduct.id,
            firstProduct.code,
            firstProduct.name,
            firstProduct.inspired_by,
            firstProduct.price_100ml,
            firstProduct.image_url
          );
        }
      }
    });

    seedTx();
  }
}

export function getDb(): OveraDb {
  if (!global.__overaDb) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const db = createOveraDb(DB_PATH);
    initDatabase(db);
    global.__overaDb = db;
  }
  return global.__overaDb;
}
