import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, Copy, ShieldCheck, Smartphone, ScanLine, Loader2, FlaskConical } from 'lucide-react';
import { formatINR, type Order, type HotelSettings } from '@/lib/supabase';

type Props = {
  open: boolean;
  order: Order | null;
  settings: HotelSettings | null;
  onClose: () => void;
  onDemoPaid: (order: Order) => Promise<void>;
};

type DemoStep = 'idle' | 'scanning' | 'confirming' | 'done';

// Fake QR data used when the popup is opened in standalone demo mode.
const DEMO_UPI_ID = 'demohotel@upi';
const DEMO_PAYEE = 'Demo Hotel (Test)';
const isDemoOrder = (o: Order | null) => !!o && o.id.startsWith('demo-');

export default function UpiPaymentModal({ open, order, settings, onClose, onDemoPaid }: Props) {
  const [demoStep, setDemoStep] = useState<DemoStep>('idle');
  if (!open || !order) return null;

  const demo = isDemoOrder(order);
  const upiId = demo ? DEMO_UPI_ID : settings?.upi_id ?? '';
  const payeeName = demo ? DEMO_PAYEE : settings?.payee_name ?? '';

  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${order.total_inr}&cu=INR&tn=${encodeURIComponent(`Order ${order.id.slice(0, 8)}`)}`;

  const alreadyPaid = order.payment_status === 'paid' || demoStep === 'done';

  const runDemo = async () => {
    setDemoStep('scanning');
    await new Promise((r) => setTimeout(r, 1200));
    setDemoStep('confirming');
    await new Promise((r) => setTimeout(r, 1000));
    if (!demo) await onDemoPaid(order);
    setDemoStep('done');
  };

  const resetAndClose = () => {
    setDemoStep('idle');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-spice-900/60 backdrop-blur-sm" onClick={resetAndClose} />
      <div className="relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-4xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          {alreadyPaid ? (
            <>
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-herb-500/10">
                <CheckCircle2 className="h-9 w-9 text-herb-500" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-herb-600">Payment received!</h2>
              <p className="mt-1 text-sm text-stone-500">
                {formatINR(order.total_inr)} via UPI
                {!demo && <> • Order #{order.id.slice(0, 8).toUpperCase()}</>}
              </p>
              <p className="mt-2 text-xs text-stone-400">
                {demo
                  ? 'This was a demo payment — no real money moved. Real orders save and update the dashboard.'
                  : `${order.order_type === 'dine_in' ? `Table ${order.table_number}` : order.customer_name} — the dashboard now shows this order as paid.`}
              </p>
              <button
                onClick={resetAndClose}
                className="mt-6 w-full rounded-2xl bg-spice-700 py-3.5 text-sm font-bold text-cream-50 shadow-warm transition hover:bg-spice-600 active:scale-[0.98]"
              >
                {demo ? 'Close demo' : 'Done'}
              </button>
            </>
          ) : (
            <>
              {demo && (
                <span className="flex items-center gap-1.5 rounded-full border border-saffron-200 bg-saffron-50 px-3 py-1 text-xs font-bold text-saffron-700">
                  <FlaskConical className="h-3.5 w-3.5" /> Demo mode — fake QR, no real payment
                </span>
              )}
              <span className="mt-3 flex h-16 w-16 items-center justify-center rounded-full bg-herb-500/10">
                <CheckCircle2 className="h-9 w-9 text-herb-500" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-stone-900">
                {demo ? 'UPI QR demo' : 'Order placed!'}
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                {demo ? (
                  'This is how guests pay — scan, pay, confirm.'
                ) : (
                  <>
                    {order.order_type === 'dine_in' ? `Table ${order.table_number}` : order.customer_name} • Order #
                    {order.id.slice(0, 8).toUpperCase()}
                  </>
                )}
              </p>

              <div className="mt-6 w-full rounded-3xl bg-gradient-to-b from-cream-100 to-cream-50 p-5">
                <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-spice-600">
                  <Smartphone className="h-3.5 w-3.5" /> Scan with any UPI app
                </div>
                <p className="mt-1 font-display text-4xl font-semibold text-spice-800">
                  {formatINR(order.total_inr)}
                </p>
                <div className="relative mt-4 flex justify-center rounded-2xl bg-white p-4 shadow-warm">
                  <QRCodeSVG value={upiLink} size={176} level="M" />
                  {demoStep === 'scanning' && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/80">
                      <span className="flex items-center gap-2 rounded-full bg-spice-800 px-4 py-2 text-xs font-semibold text-cream-50">
                        <ScanLine className="h-4 w-4 animate-pulse" /> Scanning QR...
                      </span>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-xs text-stone-500">GPay, PhonePe, Paytm, BHIM &amp; all UPI apps</p>
              </div>

              <button
                onClick={() => navigator.clipboard.writeText(upiId)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-cream-200 py-3 text-sm font-semibold text-stone-700 transition hover:bg-cream-50"
              >
                <Copy className="h-4 w-4 text-saffron-600" />
                <span className="font-mono">{upiId}</span>
              </button>

              <div className="mt-5 w-full rounded-2xl border border-saffron-200 bg-saffron-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-saffron-700">
                  {demo ? 'Simulate the payment' : 'Try it — demo payment'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-spice-700">
                  {demo
                    ? 'Tap below to see the full scan-and-pay flow end to end.'
                    : 'No UPI app on hand? Simulate the full scan-and-pay flow below. The order is marked paid for real, so the dashboard updates as it would in live service.'}
                </p>
                <button
                  onClick={runDemo}
                  disabled={demoStep === 'scanning' || demoStep === 'confirming'}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-600 py-3 text-sm font-bold text-white shadow transition hover:bg-saffron-700 active:scale-[0.98] disabled:opacity-60"
                >
                  {demoStep === 'scanning' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Opening UPI app...
                    </>
                  ) : demoStep === 'confirming' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Paying {formatINR(order.total_inr)} to{' '}
                      {payeeName}...
                    </>
                  ) : (
                    <>
                      <ScanLine className="h-4 w-4" /> Simulate scan &amp; pay
                    </>
                  )}
                </button>
              </div>

              {!demo && (
                <>
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-cream-100 p-3.5 text-left">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-herb-500" />
                    <p className="text-xs leading-relaxed text-stone-500">
                      After paying in your UPI app, close this window. The hotel confirms your payment at the counter.
                    </p>
                  </div>
                  <button
                    onClick={resetAndClose}
                    className="mt-4 w-full rounded-2xl border border-cream-200 py-3 text-sm font-semibold text-stone-600 transition hover:bg-cream-50"
                  >
                    Pay at counter later
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
