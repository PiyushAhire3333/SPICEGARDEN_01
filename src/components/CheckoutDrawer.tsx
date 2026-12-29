import { useState } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, Banknote, QrCode, ArrowRight } from 'lucide-react';
import { formatINR, type CartItem, type MenuItem } from '@/lib/supabase';

export type CheckoutDetails = {
  orderType: 'dine_in' | 'takeaway';
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  paymentMethod: 'upi' | 'cash';
};

type Props = {
  open: boolean;
  cart: CartItem[];
  onClose: () => void;
  onQtyChange: (item: MenuItem, delta: number) => void;
  onPlaceOrder: (details: CheckoutDetails) => Promise<void>;
  submitting: boolean;
  error: string | null;
};

export default function CheckoutDrawer({ open, cart, onClose, onQtyChange, onPlaceOrder, submitting, error }: Props) {
  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway'>('dine_in');
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cash'>('upi');

  const total = cart.reduce((sum, i) => sum + i.price_inr * i.qty, 0);
  const tableError = orderType === 'dine_in' && tableNumber.trim() === '';
  const nameError = orderType === 'takeaway' && customerName.trim() === '';

  if (!open) return null;

  const handleSubmit = () => {
    if (tableError || nameError) return;
    onPlaceOrder({
      orderType,
      tableNumber: tableNumber.trim(),
      customerName,
      customerPhone,
      notes,
      paymentMethod,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-spice-900/50 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-cream-50 shadow-2xl">
        <header className="flex items-center justify-between border-b border-cream-200 bg-white px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-stone-900">
            <ShoppingBag className="h-5 w-5 text-saffron-600" /> Your Order
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 transition hover:bg-cream-100"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream-100 p-1.5">
            {(['dine_in', 'takeaway'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setOrderType(t)}
                className={`rounded-xl py-2.5 text-sm font-semibold transition-all ${
                  orderType === t ? 'bg-white text-spice-800 shadow' : 'text-stone-500 hover:text-stone-700'
                }`}
              >
                {t === 'dine_in' ? 'Dine-in (Table)' : 'Takeaway'}
              </button>
            ))}
          </div>

          {orderType === 'dine_in' ? (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">Table number *</label>
              <input
                type="number"
                min={1}
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. 12"
                className={`w-full rounded-2xl border bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/20 ${
                  tableError ? 'border-red-400' : 'border-cream-200 focus:border-saffron-500'
                }`}
              />
              {tableError && <p className="mt-1 text-xs text-red-500">Please enter your table number</p>}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">Your name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Name for the order"
                  className={`w-full rounded-2xl border bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/20 ${
                    nameError ? 'border-red-400' : 'border-cream-200 focus:border-saffron-500'
                  }`}
                />
                {nameError && <p className="mt-1 text-xs text-red-500">Please enter your name</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">Phone (optional)</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/[^0-9+ ]/g, ''))}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-2xl border border-cream-200 bg-white px-4 py-3 text-sm focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-500/20"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">Cooking instructions (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Less spicy, no onion..."
              className="w-full resize-none rounded-2xl border border-cream-200 bg-white px-4 py-3 text-sm focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-500/20"
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-stone-700">Items</h3>
            {cart.map((i) => (
              <div key={i.id} className="flex items-center gap-3 rounded-2xl border border-cream-200 bg-white p-3 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-900">{i.name}</p>
                  <p className="text-xs text-stone-400">{formatINR(i.price_inr)} each</p>
                </div>
                <div className="flex items-center gap-2.5 rounded-full border border-cream-200 px-2.5 py-1">
                  <button
                    onClick={() => onQtyChange(i as unknown as MenuItem, -1)}
                    className="p-0.5 text-stone-400 transition hover:text-red-600"
                    aria-label={`Reduce ${i.name}`}
                  >
                    {i.qty === 1 ? <Trash2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                  </button>
                  <span className="w-4 text-center text-sm font-bold">{i.qty}</span>
                  <button
                    onClick={() => onQtyChange(i as unknown as MenuItem, 1)}
                    className="p-0.5 text-stone-400 transition hover:text-herb-500"
                    aria-label={`Add ${i.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="w-20 text-right text-sm font-bold text-stone-900">{formatINR(i.price_inr * i.qty)}</p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-stone-700">How would you like to pay?</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-saffron-500 bg-saffron-50 text-saffron-700 shadow-sm'
                    : 'border-cream-200 bg-white text-stone-500 hover:border-stone-300'
                }`}
              >
                <QrCode className="h-4 w-4" /> UPI QR
              </button>
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                  paymentMethod === 'cash'
                    ? 'border-saffron-500 bg-saffron-50 text-saffron-700 shadow-sm'
                    : 'border-cream-200 bg-white text-stone-500 hover:border-stone-300'
                }`}
              >
                <Banknote className="h-4 w-4" /> Cash
              </button>
            </div>
          </div>
        </div>

        <footer className="border-t border-cream-200 bg-white px-5 py-4">
          {error && (
            <p className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>
          )}
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-stone-500">Total ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
            <span className="font-display text-2xl font-semibold text-stone-900">{formatINR(total)}</span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={cart.length === 0 || submitting || tableError || nameError}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-spice-700 py-4 text-sm font-bold text-cream-50 shadow-warm-lg transition hover:bg-spice-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? (
              'Placing order...'
            ) : (
              <>
                {paymentMethod === 'upi' ? 'Place order & pay via UPI' : 'Place order (pay cash)'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </footer>
      </aside>
    </div>
  );
}
