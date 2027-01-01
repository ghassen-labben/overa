import { listProducts } from "@/lib/products";
import { HomeClient } from "./HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = listProducts({ activeOnly: true });
  return <HomeClient products={products} />;
}
