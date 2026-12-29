import { X, Printer, Download } from 'lucide-react';
import { formatINR, type Order, type HotelSettings } from '@/lib/supabase';

type Props = {
  open: boolean;
  order: Order | null;
  settings: HotelSettings | null;
  onClose: () => void;
};

export default function ReceiptModal({ open, order, settings, onClose }: Props) {
  if (!open || !order) return null;

  const createdAt = new Date(order.created_at);
  const billNo = order.id.slice(0, 8).toUpperCase();

  // Stored totals are tax-inclusive; break them out for the bill (GST 5%).
  const total = order.total_inr;
  const gst = Math.round(total - total / 1.05);
  const base = total - gst;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-4">
      <div className="fixed inset-0 bg-spice-900/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative my-8 w-full max-w-sm">
        <div
          id="print-area"
          className="rounded-lg bg-white p-6 font-mono text-[13px] leading-relaxed text-stone-900 shadow-2xl"
        >
          <div className="border-b border-dashed border-stone-300 pb-3 text-center">
            <p className="text-base font-bold uppercase tracking-wide">{settings?.hotel_name ?? 'Hotel Restaurant'}</p>
            <p className="mt-0.5 text-[11px] text-stone-500">GSTIN: XXXXXXXXXX</p>
            <p className="text-[11px] text-stone-500">Invoice / Cash Bill</p>
          </div>

          <div className="mt-3 space-y-0.5 text-[12px]">
            <div className="flex justify-between"><span>Bill No:</span><span>{billNo}</span></div>
            <div className="flex justify-between"><span>Date:</span><span>{createdAt.toLocaleDateString('en-IN')}</span></div>
            <div className="flex justify-between">
              <span>Time:</span>
              <span>{createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex justify-between">
              <span>{order.order_type === 'dine_in' ? 'Table:' : 'Type:'}</span>
              <span>{order.order_type === 'dine_in' ? String(order.table_number ?? '-') : 'Takeaway'}</span>
            </div>
            {order.order_type === 'takeaway' && order.customer_name && (
              <div className="flex justify-between"><span>Customer:</span><span>{order.customer_name}</span></div>
            )}
          </div>

          <div className="mt-3 border-y border-dashed border-stone-300 py-2">
            <div className="flex justify-between text-[11px] font-bold uppercase text-stone-500">
              <span>Item</span>
              <span>Qty&nbsp;&nbsp;Amount</span>
            </div>
            {order.items.map((i, idx) => (
              <div key={idx} className="mt-1 flex justify-between">
                <span className="pr-2">{i.name}</span>
                <span className="shrink-0">{i.qty} × {i.price_inr} = {i.price_inr * i.qty}</span>
              </div>
            ))}
          </div>

          <div className="mt-2 space-y-0.5 text-[12px]">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(base)}</span></div>
            <div className="flex justify-between"><span>CGST (2.5%)</span><span>{formatINR(gst / 2)}</span></div>
            <div className="flex justify-between"><span>SGST (2.5%)</span><span>{formatINR(gst / 2)}</span></div>
            <div className="mt-1.5 flex justify-between border-t border-dashed border-stone-300 pt-1.5 text-sm font-bold">
              <span>TOTAL</span><span>{formatINR(total)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-stone-500">
              <span>Payment:</span>
              <span className="capitalize">{order.payment_method?.toUpperCase() ?? 'Cash'} ({order.payment_status})</span>
            </div>
          </div>

          <p className="mt-4 border-t border-dashed border-stone-300 pt-3 text-center text-[11px] text-stone-500">
            Prices are GST-inclusive<br />
            Thank you for dining with us. Visit again!
          </p>
        </div>

        <div className="print:hidden mt-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-cream-200 bg-white py-3 text-sm font-semibold text-stone-700 transition hover:bg-cream-50"
          >
            <X className="h-4 w-4" /> Close
          </button>
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-spice-700 py-3 text-sm font-bold text-cream-50 shadow-warm transition hover:bg-spice-600 active:scale-[0.98]"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-saffron-600 py-3 text-sm font-bold text-white shadow-warm transition hover:bg-saffron-700 active:scale-[0.98]"
          >
            <Download className="h-4 w-4" /> Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
