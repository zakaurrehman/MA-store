type Category = { id: string; name: string; slug: string };

type Props = {
  categories: Category[];
  defaults?: {
    name?: string;
    slug?: string;
    description?: string | null;
    basePriceCents?: number;
    categoryId?: string | null;
    brand?: string | null;
    isActive?: boolean;
  };
};

const inputCls =
  "h-10 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

export function ProductCoreFields({ categories, defaults }: Props) {
  const d = defaults ?? {};
  return (
    <div className="space-y-4">
      <Field label="Name" hint="Customer-facing product name">
        <input name="name" required defaultValue={d.name ?? ""} className={inputCls} />
      </Field>

      <Field label="Slug" hint="URL-friendly identifier. Leave blank to auto-generate from name.">
        <input name="slug" defaultValue={d.slug ?? ""} className={inputCls} />
      </Field>

      <Field label="Description">
        <textarea
          name="description"
          defaultValue={d.description ?? ""}
          rows={5}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Base price (USD)" hint="Decimal, e.g. 59.99">
          <input
            name="basePrice"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={d.basePriceCents != null ? (d.basePriceCents / 100).toFixed(2) : ""}
            className={inputCls}
          />
        </Field>
        <Field label="Brand">
          <input name="brand" defaultValue={d.brand ?? ""} className={inputCls} />
        </Field>
      </div>

      <Field label="Category">
        <select name="categoryId" defaultValue={d.categoryId ?? ""} className={inputCls}>
          <option value="">— None —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input
          name="isActive"
          type="checkbox"
          defaultChecked={d.isActive ?? true}
          className="h-4 w-4 rounded border accent-foreground"
        />
        Active (visible in storefront)
      </label>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium">{label}</span>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </label>
  );
}
