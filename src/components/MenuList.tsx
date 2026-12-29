import { useMemo, useState } from 'react';
import { Search, Leaf, Flame, Plus, Minus } from 'lucide-react';
import { formatINR, type MenuItem } from '@/lib/supabase';

type Props = {
  items: MenuItem[];
  cart: Record<string, number>;
  onAdd: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
};

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Breads', 'Rice & Biryani', 'Thali & Combos', 'Desserts', 'Beverages'];

const CATEGORY_IMAGES: Record<string, string[]> = {
  Starters: [
    'https://images.pexels.com/photos/33643313/pexels-photo-33643313.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/9792458/pexels-photo-9792458.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/8489804/pexels-photo-8489804.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
  'Main Course': [
    'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/13823417/pexels-photo-13823417.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/29346015/pexels-photo-29346015.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/28674566/pexels-photo-28674566.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
  Breads: [
    'https://images.pexels.com/photos/958546/pexels-photo-958546.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/19781596/pexels-photo-19781596.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
  'Rice & Biryani': [
    'https://images.pexels.com/photos/10219670/pexels-photo-10219670.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/36652961/pexels-photo-36652961.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/9609853/pexels-photo-9609853.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/12669168/pexels-photo-12669168.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
  'Thali & Combos': [
    'https://images.pexels.com/photos/29148133/pexels-photo-29148133.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/9345667/pexels-photo-9345667.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/9345647/pexels-photo-9345647.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
  Desserts: [
    'https://images.pexels.com/photos/4475024/pexels-photo-4475024.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/20408444/pexels-photo-20408444.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
  Beverages: [
    'https://images.pexels.com/photos/17200460/pexels-photo-17200460.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/18142611/pexels-photo-18142611.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/20689315/pexels-photo-20689315.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
    'https://images.pexels.com/photos/14509267/pexels-photo-14509267.jpeg?auto=compress&cs=tinysrgb&h=350&w=350',
  ],
};

export default function MenuList({ items, cart, onAdd, onRemove }: Props) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesQuery =
        !q || item.name.toLowerCase().includes(q) || (item.description ?? '').toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [items, category, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 bg-cream-50/95 px-4 pb-3 pt-2 backdrop-blur">
        <div className="relative mb-3">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a dish..."
            className="w-full rounded-full border border-cream-200 bg-white py-3 pl-11 pr-4 text-sm text-stone-800 shadow-sm placeholder:text-stone-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-500/20 transition"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                category === c
                  ? 'bg-spice-700 text-cream-50 shadow-warm'
                  : 'border border-cream-200 bg-white text-stone-600 hover:border-spice-500/40 hover:text-spice-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {grouped.map(([cat, dishes]) => (
        <div key={cat} className="mt-6">
          <h3 className="mb-3 font-display text-xl font-semibold text-spice-800">{cat}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {dishes.map((item, idx) => {
              const qty = cart[item.id] ?? 0;
              const imgs = CATEGORY_IMAGES[item.category] ?? CATEGORY_IMAGES['Main Course'];
              const img = imgs[idx % imgs.length];
              return (
                <article
                  key={item.id}
                  className={`group overflow-hidden rounded-3xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-warm ${
                    qty > 0 ? 'border-saffron-400/60' : 'border-cream-200'
                  }`}
                >
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={img}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {!item.is_available && (
                      <div className="absolute inset-0 flex items-center justify-center bg-stone-900/60 backdrop-blur-[2px]">
                        <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-red-600">
                          Sold out today
                        </span>
                      </div>
                    )}
                    <span
                      className={`absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white/95 shadow ${
                        item.is_veg ? 'border-herb-500' : 'border-red-600'
                      }`}
                      title={item.is_veg ? 'Vegetarian' : 'Non-vegetarian'}
                    >
                      {item.is_veg ? (
                        <Leaf className="h-3.5 w-3.5 text-herb-500" />
                      ) : (
                        <Flame className="h-3.5 w-3.5 text-red-600" />
                      )}
                    </span>
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-spice-800 shadow">
                      {formatINR(item.price_inr)}
                    </span>
                  </div>

                  <div className="p-4">
                    <h4 className="font-display text-lg font-semibold leading-snug text-stone-900">{item.name}</h4>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-500">{item.description}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      {item.is_available ? (
                        qty === 0 ? (
                          <button
                            onClick={() => onAdd(item)}
                            className="ml-auto flex items-center gap-1.5 rounded-full bg-herb-500 px-5 py-2 text-sm font-bold text-white shadow transition hover:bg-herb-600 active:scale-95"
                          >
                            <Plus className="h-4 w-4" /> Add
                          </button>
                        ) : (
                          <div className="ml-auto flex items-center gap-4 rounded-full bg-herb-600 px-4 py-2 text-white shadow">
                            <button
                              onClick={() => onRemove(item)}
                              className="leading-none transition-transform hover:scale-125"
                              aria-label={`Remove one ${item.name}`}
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-4 text-center text-sm font-bold">{qty}</span>
                            <button
                              onClick={() => onAdd(item)}
                              className="leading-none transition-transform hover:scale-125"
                              aria-label={`Add one ${item.name}`}
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        )
                      ) : (
                        <span className="ml-auto text-xs font-medium text-stone-400">Currently unavailable</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ))}

      {filtered.length === 0 && (
        <div className="mt-16 text-center">
          <p className="font-display text-xl text-stone-400">Nothing matches your search</p>
          <p className="mt-1 text-sm text-stone-400">Try a different dish name or category.</p>
        </div>
      )}
    </div>
  );
}
