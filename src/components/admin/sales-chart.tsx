import { formatPrice } from "@/lib/utils";

export function SalesChart({
  data,
}: {
  data: { label: string; total: number }[];
}) {
  const max = Math.max(...data.map((item) => item.total), 1);

  return (
    <div className="rounded-2xl border border-ink/10 bg-paper/80 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Weekly revenue</h3>
        <span className="text-xs text-ink/50">Last 7 days</span>
      </div>
      <div className="mt-6 grid grid-cols-7 items-end gap-3 text-center text-xs text-ink/60">
        {data.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-3">
            <div className="flex h-28 w-full items-end">
              <div
                className="w-full rounded-full bg-ink"
                style={{ height: `${(item.total / max) * 100}%` }}
                title={formatPrice(item.total)}
              />
            </div>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
