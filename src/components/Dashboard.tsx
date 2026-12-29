import { useMemo, useState } from 'react';
import {
  ArrowLeft, Settings, Store, ReceiptText, XCircle, CheckCircle2, ChefHat,
  BellRing, IndianRupee, Utensils, ShoppingBag, HelpCircle, Clock, TrendingUp, Sparkles,
} from 'lucide-react';
import { formatINR, type Order, type HotelSettings, type MenuItem } from '@/lib/supabase';
import ReceiptModal from '@/components/ReceiptModal';
import MenuAvailability from '@/components/MenuAvailability';

type Props = {
  orders: Order[];
  settings: HotelSettings | null;
  onStatusChange: (order: Order, status: Order['status']) => void;
  onMarkPaid: (order: Order) => void;
  onUpdateSettings: (s: { hotel_name: string; upi_id: string; payee_name: string }) => Promise<void>;
  onToggleAvailability: (item: MenuItem) => Promise<void>;
  menuItems: MenuItem[];
  onBack: () => void;
};

type Column = {
  key: string;
  title: string;
  subtitle: string;
  emoji: string;
  accent: string;
  headerBg: string;
  statuses: Order['status'][];
  action?: { label: string; next: Order['status']; color: string };
};

const COLUMNS: Column[] = [
  {
    key: 'new',
    title: 'New Orders',
    subtitle: 'Just placed by the guest',
    emoji: '🔔',
    accent: 'border-blue-200',
    headerBg: 'from-blue-50 to-cream-50',
    statuses: ['placed'],
    action: { label: 'Start Cooking', next: 'preparing', color: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30' },
  },
  {
    key: 'cooking',
    title: 'In the Kitchen',
    subtitle: 'Being prepared right now',
    emoji: '🍳',
    accent: 'border-saffron-200',
    headerBg: 'from-saffron-50 to-cream-50',
    statuses: ['preparing'],
    action: { label: 'Food is Ready', next: 'ready', color: 'bg-saffron-600 hover:bg-saffron-700 shadow-saffron-600/30' },
  },
  {
    key: 'ready',
    title: 'Ready to Serve',
    subtitle: 'Deliver to table / hand over',
    emoji: '✅',
    accent: 'border-herb-500/30',
    headerBg: 'from-herb-500/10 to-cream-50',
    statuses: ['ready'],
    action: { label: 'Handed Over - Done', next: 'completed', color: 'bg-herb-500 hover:bg-herb-600 shadow-herb-500/30' },
  },
];

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)} hr ago`;
}

export default function Dashboard({
  orders,
  settings,
  onStatusChange,
  onMarkPaid,
  onUpdateSettings,
  onToggleAvailability,
  menuItems,
  onBack,
}: Props) {
  const [filter, setFilter] = useState<'all' | 'dine_in' | 'takeaway'>('all');
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [hotelName, setHotelName] = useState(settings?.hotel_name ?? '');
  const [upiId, setUpiId] = useState(settings?.upi_id ?? '');
  const [payeeName, setPayeeName] = useState(settings?.payee_name ?? '');
  const [savingSettings, setSavingSettings] = useState(false);

  const visible = useMemo(
    () => orders.filter((o) => filter === 'all' || o.order_type === filter),
    [orders, filter],
  );

  const newCount = orders.filter((o) => o.status === 'placed').length;
  const paidTotal = orders
    .filter((o) => o.payment_status === 'paid' && o.status !== 'cancelled')
    .reduce((s, o) => s + o.total_inr, 0);
  const unpaidTotal = orders
    .filter((o) => o.payment_status === 'pending' && o.status !== 'cancelled')
    .reduce((s, o) => s + o.total_inr, 0);

  const popular = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      for (const i of o.items) counts.set(i.name, (counts.get(i.name) ?? 0) + i.qty);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  }, [orders]);

  const history = orders.filter((o) => o.status === 'completed' || o.status === 'cancelled');

  const OrderCard = ({ order, col }: { order: Order; col: Column }) => {
    const isNew = order.status === 'placed';
    return (
      <div
        className={`rounded-3xl border bg-white p-4 shadow-sm transition ${
          isNew ? 'border-blue-300 ring-2 ring-blue-100' : col.accent
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          {order.order_type === 'dine_in' ? (
            <span className="flex items-center gap-1.5 rounded-xl bg-spice-800 px-3 py-1.5 text-sm font-bold text-cream-50">
              <Utensils className="h-3.5 w-3.5" /> Table {order.table_number}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 rounded-xl bg-saffron-500 px-3 py-1.5 text-sm font-bold text-white">
              <ShoppingBag className="h-3.5 w-3.5" /> Takeaway
            </span>
          )}
          {order.order_type === 'takeaway' && order.customer_name && (
            <span className="truncate text-sm font-semibold text-stone-600">{order.customer_name}</span>
          )}
          <span className="ml-auto flex shrink-0 items-center gap-1 text-xs text-stone-400">
            <Clock className="h-3 w-3" /> {timeAgo(order.created_at)}
          </span>
        </div>

        <ul className="mt-3 space-y-1">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex items-baseline text-[15px]">
              <span className="mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center self-center rounded-md bg-cream-100 text-xs font-bold text-spice-700">
                {i.qty}
              </span>
              <span className="text-stone-800">{i.name}</span>
            </li>
          ))}
        </ul>

        {order.notes && (
          <p className="mt-2 rounded-xl border border-saffron-200 bg-saffron-50 px-2.5 py-1.5 text-xs font-medium text-spice-700">
            Note: {order.notes}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <span className="font-display text-xl font-semibold text-stone-900">{formatINR(order.total_inr)}</span>
          {order.payment_status === 'paid' ? (
            <span className="flex items-center gap-1 rounded-lg border border-herb-500/30 bg-herb-500/10 px-2 py-1 text-xs font-bold text-herb-600">
              <CheckCircle2 className="h-3.5 w-3.5" /> Paid ({order.payment_method === 'upi' ? 'UPI' : 'Cash'})
            </span>
          ) : (
            <button
              onClick={() => onMarkPaid(order)}
              className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600 transition hover:bg-red-100"
            >
              {order.payment_method === 'cash' ? 'Cash due - tap when received' : 'UPI due - tap when received'}
            </button>
          )}
        </div>

        <div className="mt-3 flex gap-2">
          {col.action && (
            <button
              onClick={() => onStatusChange(order, col.action!.next)}
              className={`flex-1 rounded-xl py-3 text-sm font-bold text-white shadow-lg transition active:scale-[0.97] ${col.action.color}`}
            >
              {col.action.label}
            </button>
          )}
          {(order.status === 'placed' || order.status === 'preparing') && (
            <button
              onClick={() => onStatusChange(order, 'cancelled')}
              className="rounded-xl border border-cream-200 px-3 text-stone-400 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
              title="Cancel this order"
              aria-label="Cancel order"
            >
              <XCircle className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-cream-100 pb-16">
      <header className="sticky top-0 z-20 bg-spice-800 text-cream-50 shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-full p-2 transition hover:bg-white/10"
              aria-label="Back to menu"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-semibold leading-tight">
                {settings?.hotel_name ?? 'Hotel'} — Order Board
              </h1>
              <p className="text-xs text-cream-200/70">Live view of every order, updated instantly</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                showHelp ? 'border-saffron-400 bg-saffron-500 text-white' : 'border-white/20 hover:bg-white/10'
              }`}
            >
              <HelpCircle className="h-4 w-4" /> How it works
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/10"
            >
              <Settings className="h-4 w-4" /> Settings
            </button>
          </div>
        </div>
        <div className="h-0.5 bg-gradient-to-r from-saffron-500 via-saffron-400 to-herb-500" />
      </header>

      <div className="mx-auto max-w-7xl px-4">
        {showHelp && (
          <div className="mt-4 rounded-3xl border border-saffron-200 bg-gradient-to-br from-saffron-50 to-cream-50 p-5 text-sm text-spice-800 shadow-warm">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Sparkles className="h-5 w-5 text-saffron-600" /> How this board works
            </h2>
            <ol className="mt-3 list-inside list-decimal space-y-2 leading-relaxed">
              <li>A new order arrives in the <strong>New Orders column</strong> and glows blue.</li>
              <li>Tap <strong>Start Cooking</strong> — the order card moves to the kitchen column.</li>
              <li>When food is done, tap <strong>Food is Ready</strong> — it moves to Ready to Serve.</li>
              <li>Give the food to the waiter or the takeaway customer, then tap <strong>Handed Over - Done</strong>.</li>
              <li>Collect payment and tap the red <strong>Cash/UPI due</strong> button to mark it paid.</li>
              <li>Need a bill? Completed orders at the bottom of the page have a <strong>Bill / Receipt</strong> button.</li>
            </ol>
          </div>
        )}

        {showSettings && (
          <div className="mt-4 rounded-3xl border border-cream-200 bg-white p-5 shadow-warm">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900">
              <Store className="h-5 w-5 text-saffron-600" /> Hotel &amp; UPI Settings
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">Hotel name</label>
                <input
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="w-full rounded-2xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">UPI ID (for QR payments)</label>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourhotel@upi"
                  className="w-full rounded-2xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">Payee name shown in UPI app</label>
                <input
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  className="w-full rounded-2xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <button
              onClick={async () => {
                setSavingSettings(true);
                await onUpdateSettings({
                  hotel_name: hotelName.trim(),
                  upi_id: upiId.trim(),
                  payee_name: payeeName.trim(),
                });
                setSavingSettings(false);
              }}
              disabled={savingSettings}
              className="mt-4 rounded-2xl bg-spice-700 px-5 py-2.5 text-sm font-bold text-cream-50 transition hover:bg-spice-600 disabled:opacity-50"
            >
              {savingSettings ? 'Saving...' : 'Save settings'}
            </button>
            <p className="mt-2 text-xs text-stone-400">
              The UPI QR code shown to guests is generated from this UPI ID. Change it to your hotel's real UPI ID to
              receive payments.
            </p>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-3xl bg-spice-800 p-4 text-cream-50 shadow-warm">
            <p className="flex items-center gap-1.5 text-xs text-cream-200/70">
              <BellRing className="h-3.5 w-3.5" /> Waiting to accept
            </p>
            <p className="mt-1 font-display text-3xl font-semibold">{newCount}</p>
            <p className="text-[11px] text-cream-200/60">orders in the New column</p>
          </div>
          <div className="rounded-3xl border border-cream-200 bg-white p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs text-stone-400">
              <ChefHat className="h-3.5 w-3.5 text-saffron-600" /> In the kitchen
            </p>
            <p className="mt-1 font-display text-3xl font-semibold text-stone-900">
              {orders.filter((o) => o.status === 'preparing' || o.status === 'ready').length}
            </p>
            <p className="text-[11px] text-stone-400">being cooked or ready to serve</p>
          </div>
          <div className="rounded-3xl border border-herb-500/25 bg-herb-500/5 p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs text-herb-600">
              <IndianRupee className="h-3.5 w-3.5" /> Money collected
            </p>
            <p className="mt-1 font-display text-3xl font-semibold text-herb-600">{formatINR(paidTotal)}</p>
            <p className="text-[11px] text-herb-600/70">from paid orders</p>
          </div>
          <div className="rounded-3xl border border-red-200 bg-red-50 p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs text-red-600">
              <IndianRupee className="h-3.5 w-3.5" /> Still to collect
            </p>
            <p className="mt-1 font-display text-3xl font-semibold text-red-600">{formatINR(unpaidTotal)}</p>
            <p className="text-[11px] text-red-500">tap the due button after payment</p>
          </div>
        </div>

        {popular.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-3xl border border-cream-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
              <TrendingUp className="h-3.5 w-3.5 text-saffron-600" /> Most ordered:
            </span>
            {popular.map(([name, qty]) => (
              <span
                key={name}
                className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-spice-700"
              >
                {name} × {qty}
              </span>
            ))}
          </div>
        )}

        <MenuAvailability items={menuItems} onToggle={onToggleAvailability} />

        <div className="mt-5 flex gap-2">
          {([
            ['all', 'Everything'],
            ['dine_in', 'Table orders'],
            ['takeaway', 'Takeaway'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                filter === key
                  ? 'bg-spice-700 text-cream-50 shadow-warm'
                  : 'border border-cream-200 bg-white text-stone-500 hover:border-spice-500/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const colOrders = visible.filter((o) => col.statuses.includes(o.status));
            return (
              <section key={col.key} className={`rounded-4xl border bg-white/60 p-3 backdrop-blur ${col.accent}`}>
                <header
                  className={`mb-3 rounded-3xl bg-gradient-to-b px-3 py-3 ${col.headerBg}`}
                >
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900">
                    <span>{col.emoji}</span> {col.title}
                    <span className="ml-auto rounded-full bg-spice-800 px-2.5 py-0.5 text-xs font-bold text-cream-50">
                      {colOrders.length}
                    </span>
                  </h2>
                  <p className="text-[11px] text-stone-400">{col.subtitle}</p>
                </header>
                <div className="space-y-3">
                  {colOrders.length === 0 ? (
                    <div className="rounded-3xl border-2 border-dashed border-cream-200 p-8 text-center text-sm text-stone-400">
                      Nothing here right now
                    </div>
                  ) : (
                    colOrders.map((o) => <OrderCard key={o.id} order={o} col={col} />)
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-stone-500">
            Finished orders ({history.length}) — tap Bill / Receipt to print
          </h2>
          {history.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-cream-200 bg-white/60 p-6 text-center text-sm text-stone-400">
              Completed and cancelled orders will be listed here.
            </p>
          ) : (
            <div className="grid gap-3 lg:grid-cols-3">
              {history.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-3xl border border-cream-200 bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {o.order_type === 'dine_in' ? `Table ${o.table_number}` : `Takeaway — ${o.customer_name ?? 'Guest'}`}
                    </p>
                    <p className="text-xs text-stone-400">
                      {o.status === 'cancelled' ? 'Cancelled' : 'Completed'} • {formatINR(o.total_inr)} •{' '}
                      {o.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                    </p>
                  </div>
                  <button
                    onClick={() => setReceiptOrder(o)}
                    className="flex shrink-0 items-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-3 py-1.5 text-xs font-bold text-spice-700 transition hover:bg-cream-100"
                  >
                    <ReceiptText className="h-3.5 w-3.5" /> Bill / Receipt
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ReceiptModal
        open={receiptOrder !== null}
        order={receiptOrder}
        settings={settings}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}
