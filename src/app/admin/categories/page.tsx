import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { listCategories } from "@/db/queries";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/app/admin/categories/actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Admin · Categories" };

const inputCls =
  "h-10 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

export default async function AdminCategoriesPage() {
  const cats = await listCategories();

  return (
    <div>
      <header className="mb-8 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {cats.length} categories · navigation order controlled by Position.
        </p>
      </header>

      <section className="mb-12">
        <h2 className="mb-4 text-lg font-semibold">Add category</h2>
        <form action={createCategoryAction} className="grid max-w-3xl gap-3 sm:grid-cols-[1fr_1fr_80px_auto]">
          <input name="name" required placeholder="Name" className={inputCls} />
          <input name="slug" placeholder="slug (auto if blank)" className={inputCls} />
          <input name="position" type="number" defaultValue={cats.length + 1} placeholder="Pos" className={inputCls} />
          <Button type="submit">Add</Button>
        </form>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">All categories</h2>
        {cats.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
            No categories yet.
          </div>
        ) : (
          <ul className="space-y-3">
            {cats.map((c) => {
              const updateBound = updateCategoryAction.bind(null, c.id);
              return (
                <li key={c.id} className="rounded-lg border p-4">
                  <form
                    action={updateBound}
                    className="grid gap-3 sm:grid-cols-[1fr_1fr_80px_1fr_auto_auto]"
                  >
                    <input name="name" defaultValue={c.name} required className={inputCls} />
                    <input name="slug" defaultValue={c.slug} required className={inputCls} />
                    <input
                      name="position"
                      type="number"
                      defaultValue={c.position}
                      className={inputCls}
                    />
                    <input
                      name="imageUrl"
                      defaultValue={c.imageUrl ?? ""}
                      placeholder="Image URL"
                      className={inputCls}
                    />
                    <Button type="submit" variant="outline">Save</Button>
                    <form
                      action={async () => {
                        "use server";
                        await deleteCategoryAction(c.id);
                      }}
                      className="contents"
                    >
                      <button
                        type="submit"
                        aria-label={`Delete ${c.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
