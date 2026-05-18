import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, Trash2 } from "lucide-react";
import { getProductForAdmin, listCategories } from "@/db/queries";
import {
  updateProductAction,
  addVariantAction,
  removeVariantAction,
  addImageAction,
  removeImageAction,
  toggleProductActiveAction,
} from "@/app/admin/products/actions";
import { ProductCoreFields } from "@/components/admin/product-core-fields";
import { Button } from "@/components/ui/button";
import Image from "next/image";

type Params = Promise<{ id: string }>;

export const metadata: Metadata = { title: "Admin · Edit product" };

const inputCls =
  "h-10 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

export default async function EditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductForAdmin(id), listCategories()]);
  if (!product) notFound();

  const updateBound = updateProductAction.bind(null, id);
  const addVariantBound = addVariantAction.bind(null, id);
  const addImageBound = addImageAction.bind(null, id);

  return (
    <div>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3 w-3" /> Back to products
      </Link>
      <header className="mb-8 mt-2 flex items-end justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-2 font-mono text-xs text-muted-foreground">{product.slug}</p>
        </div>
        <Link
          href={`/shop/${product.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          View on storefront <ExternalLink className="h-3 w-3" />
        </Link>
      </header>

      <div className="space-y-12">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Core details</h2>
          <form action={updateBound} className="max-w-2xl space-y-6">
            <ProductCoreFields categories={categories} defaults={product} />
            <div className="flex items-center gap-3">
              <Button type="submit" size="lg">Save changes</Button>
              <form action={async () => {
                "use server";
                await toggleProductActiveAction(id, !product.isActive);
              }} className="contents">
                <Button type="submit" variant="outline" size="lg">
                  {product.isActive ? "Archive" : "Activate"}
                </Button>
              </form>
            </div>
          </form>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Variants <span className="text-muted-foreground font-normal">({product.variants.length})</span>
          </h2>

          {product.variants.length > 0 ? (
            <div className="mb-6 overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr className="text-left">
                    <th className="p-3 font-medium">SKU</th>
                    <th className="p-3 font-medium">Size</th>
                    <th className="p-3 font-medium">Color</th>
                    <th className="p-3 font-medium text-right">Stock</th>
                    <th className="p-3" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {product.variants.map((v) => (
                    <tr key={v.id}>
                      <td className="p-3 font-mono text-xs">{v.sku}</td>
                      <td className="p-3">{v.size ?? "—"}</td>
                      <td className="p-3">{v.color ?? "—"}</td>
                      <td className="p-3 text-right tabular-nums">
                        <span className={v.stock < 5 ? "text-amber-700" : ""}>{v.stock}</span>
                      </td>
                      <td className="p-3 text-right">
                        <form action={async () => {
                          "use server";
                          await removeVariantAction(id, v.id);
                        }} className="contents">
                          <button
                            type="submit"
                            aria-label="Remove variant"
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <form action={addVariantBound} className="grid max-w-3xl gap-3 sm:grid-cols-[1fr_100px_120px_90px_auto]">
            <input name="sku" placeholder="SKU" required className={inputCls} />
            <input name="size" placeholder="Size" className={inputCls} />
            <input name="color" placeholder="Color" className={inputCls} />
            <input name="stock" type="number" min="0" defaultValue="0" placeholder="Stock" className={inputCls} />
            <Button type="submit">Add</Button>
          </form>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Images <span className="text-muted-foreground font-normal">({product.images.length})</span>
          </h2>

          {product.images.length > 0 ? (
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {product.images.map((img) => (
                <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg bg-secondary">
                  <Image src={img.url} alt={img.alt ?? ""} fill className="object-cover" sizes="200px" />
                  <form action={async () => {
                    "use server";
                    await removeImageAction(id, img.id);
                  }} className="contents">
                    <button
                      type="submit"
                      aria-label="Remove image"
                      className="absolute right-2 top-2 hidden h-7 w-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow group-hover:flex hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          ) : null}

          <form action={addImageBound} className="grid max-w-3xl gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input name="url" required placeholder="Image URL (e.g. /images/products/product-01.jpg or https://...)" className={inputCls} />
            <input name="alt" placeholder="Alt text (optional)" className={inputCls} />
            <Button type="submit">Add image</Button>
          </form>
        </section>
      </div>
    </div>
  );
}
