import { useMemo, useState } from 'react';
import { Search, PackageCheck, PackageX, RefreshCw } from 'lucide-react';
import { formatINR, type MenuItem } from '@/lib/supabase';

type Props = {
  items: MenuItem[];
  onToggle: (item: MenuItem) => Promise<void>;
};

export default function MenuAvailability({ items, onToggle }: Props) {
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = items.filter(
      (i) => !q || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q),
    );
    const map = new Map<string, MenuItem[]>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return [...map.entries()];
  }, [items, query]);

  const soldOutCount = items.filter((i) => !i.is_available).length;

  const handleToggle = async (item: MenuItem) => {
    setBusyId(item.id);
    await onToggle(item);
    setBusyId(null);
  };

  return (
    <div className="mt-4 rounded-4xl border border-cream-200 bg-white p-5 shadow-warm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900">
            <PackageCheck className="h-5 w-5 text-herb-500" /> Menu availability
          </h2>
          <p className="mt-0.5 text-xs text-stone-400">
            Tap a dish to switch it between Available and Sold out. Sold-out dishes are hidden from the guest menu
            instantly.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-herb-500/25 bg-herb-500/10 px-3 py-1 text-herb-600">
            {items.length - soldOutCount} available
          </span>
          <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-red-600">
            {soldOutCount} sold out
          </span>
        </div>
      </div>

      <div className="relative mt-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a dish or category..."
          className="w-full rounded-full border border-cream-200 bg-cream-50 py-2.5 pl-11 pr-4 text-sm text-stone-800 placeholder:text-stone-400 focus:border-saffron-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-saffron-500/20 transition"
        />
      </div>

      <div className="mt-4 space-y-4">
        {grouped.map(([cat, dishes]) => (
          <div key={cat}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-stone-400">{cat}</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {dishes.map((item) => {
                const busy = busyId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleToggle(item)}
                    disabled={busy}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                      item.is_available
                        ? 'border-cream-200 bg-white hover:border-herb-500/50'
                        : 'border-red-200 bg-red-50 hover:border-red-400'
                    } ${busy ? 'opacity-60' : ''}`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-semibold ${
                          item.is_available ? 'text-stone-900' : 'text-red-700 line-through'
                        }`}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-400">{formatINR(item.price_inr)}</p>
                    </div>
                    <span
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                        item.is_available ? 'bg-herb-500/10 text-herb-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {busy ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : item.is_available ? (
                        <PackageCheck className="h-3.5 w-3.5" />
                      ) : (
                        <PackageX className="h-3.5 w-3.5" />
                      )}
                      {item.is_available ? 'Available' : 'Sold out'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {grouped.length === 0 && (
          <p className="rounded-2xl border border-dashed border-cream-200 p-6 text-center text-sm text-stone-400">
            No dishes match "{query}".
          </p>
        )}
      </div>
    </div>
  );
}
