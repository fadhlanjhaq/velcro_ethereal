import { redirect } from "next/navigation";

/** /shop/category tanpa slug tidak punya isi sendiri → arahkan ke /shop. */
export default function ShopCategoryIndexPage() {
  redirect("/shop");
}
