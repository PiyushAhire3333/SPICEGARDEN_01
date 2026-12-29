import { useCallback, useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Utensils, LayoutDashboard, Clock, MapPin, QrCode } from 'lucide-react';
import { supabase, formatINR, type MenuItem, type CartItem, type Order, type HotelSettings } from '@/lib/supabase';
import MenuList from '@/components/MenuList';
import CheckoutDrawer, { type CheckoutDetails } from '@/components/CheckoutDrawer';
import UpiPaymentModal from '@/components/UpiPaymentModal';
import Dashboard from '@/components/Dashboard';

function App() {
  const [view, setView] = useState<'menu' | 'dashboard'>('menu');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<HotelSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [paidOrder, setPaidOrder] = useState<Order | null>(null);

  useEffect(() => {
    async function load() {
      const [menuRes, settingsRes] = await Promise.all([
        supabase.from('menu_items').select('*').order('category').order('name'),
        supabase.from('hotel_settings').select('*').eq('id', 1).maybeSingle(),
      ]);
      if (menuRes.error || settingsRes.error) {
        setLoadError('Could not load the menu. Please refresh the page.');
      } else {
        setMenuItems(menuRes.data ?? []);
        setSettings(settingsRes.data);
      }
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel('orders-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          setOrders((prev) => {
            const fresh = payload.eventType === 'INSERT' ? [payload.new as Order] : [];
            let next = fresh.length > 0 ? [...fresh, ...prev] : prev;
            if (payload.eventType === 'UPDATE') {
              next = prev.map((o) => (o.id === (payload.new as Order).id ? (payload.new as Order) : o));
            }
            if (payload.eventType === 'DELETE') {
              next = prev.filter((o) => o.id !== (payload.old as { id: string }).id);
            }
            return next;
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (!error && data) setOrders(data as Order[]);
  }, []);

  useEffect(() => {
    if (view === 'dashboard') loadOrders();
  }, [view, loadOrders]);

  const cartItems: CartItem[] = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => {
          const item = menuItems.find((m) => m.id === id);
          return item && qty > 0
            ? { id, name: item.name, price_inr: item.price_inr, is_veg: item.is_veg, qty }
            : null;
        })
        .filter((i): i is CartItem => i !== null),
    [cart, menuItems],
  );

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartItems.reduce((s, i) => s + i.price_inr * i.qty, 0);

  const addToCart = (item: MenuItem) => setCart((c) => ({ ...c, [item.id]: (c[item.id] ?? 0) + 1 }));

  const removeFromCart = (item: MenuItem) =>
    setCart((c) => {
      const next = { ...c };
      const qty = (next[item.id] ?? 0) - 1;
      if (qty <= 0) delete next[item.id];
      else next[item.id] = qty;
      return next;
    });

  const changeQty = (item: MenuItem, delta: number) => (delta > 0 ? addToCart(item) : removeFromCart(item));

  const placeOrder = async (details: CheckoutDetails) => {
    setSubmitting(true);
    setSubmitError(null);
    const orderData = {
      order_type: details.orderType,
      table_number: details.orderType === 'dine_in' ? Number(details.tableNumber) : null,
      customer_name: details.orderType === 'takeaway' ? details.customerName.trim() : null,
      customer_phone: details.customerPhone.trim() || null,
      items: cartItems.map((i) => ({ id: i.id, name: i.name, price_inr: i.price_inr, qty: i.qty })),
      total_inr: cartTotal,
      status: 'placed' as const,
      payment_status: 'pending' as const,
      payment_method: details.paymentMethod === 'upi' ? 'upi' : 'cash',
      notes: details.notes.trim() || null,
    };
    const { data, error } = await supabase.from('orders').insert(orderData).select().maybeSingle();
    setSubmitting(false);
    if (error || !data) {
      setSubmitError('Something went wrong while placing the order. Please try again.');
      return;
    }
    setCart({});
    setCartOpen(false);
    if (details.paymentMethod === 'upi') setPaidOrder(data as Order);
  };

  const updateOrderStatus = async (order: Order, status: Order['status']) => {
    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', order.id)
      .select()
      .maybeSingle();
    if (!error && data) {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? (data as Order) : o)));
    }
  };

  const markPaid = async (order: Order) => {
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid' as const, updated_at: new Date().toISOString() })
      .eq('id', order.id)
      .select()
      .maybeSingle();
    if (!error && data) {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? (data as Order) : o)));
    }
  };

  const markDemoPaid = async (order: Order) => {
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid' as const, updated_at: new Date().toISOString() })
      .eq('id', order.id)
      .select()
      .maybeSingle();
    if (!error && data) {
      const paid = data as Order;
      setOrders((prev) => prev.map((o) => (o.id === order.id ? paid : o)));
      setPaidOrder(paid);
    }
  };

  const updateSettings = async (s: { hotel_name: string; upi_id: string; payee_name: string }) => {
    const { data, error } = await supabase
      .from('hotel_settings')
      .update({ ...s, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select()
      .maybeSingle();
    if (!error && data) setSettings(data as HotelSettings);
  };

  const toggleAvailability = async (item: MenuItem) => {
    const nextAvailable = !item.is_available;
    setMenuItems((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, is_available: nextAvailable } : m)),
    );
    const { error } = await supabase
      .from('menu_items')
      .update({ is_available: nextAvailable })
      .eq('id', item.id);
    if (error) {
      setMenuItems((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, is_available: item.is_available } : m)),
      );
    }
  };

  if (view === 'dashboard') {
    return (
      <Dashboard
        orders={orders}
        settings={settings}
        onStatusChange={updateOrderStatus}
        onMarkPaid={markPaid}
        onUpdateSettings={updateSettings}
        onToggleAvailability={toggleAvailability}
        menuItems={menuItems}
        onBack={() => setView('menu')}
      />
    );
  }

  const demoOrder: Order = {
    id: 'demo-00000000-0000-0000-0000-000000000000',
    order_type: 'dine_in',
    table_number: 1,
    customer_name: null,
    customer_phone: null,
    items: [
      { id: 'demo-1', name: 'Butter Naan', price_inr: 60, qty: 2 },
      { id: 'demo-2', name: 'Paneer Butter Masala', price_inr: 340, qty: 1 },
    ],
    total_inr: 460,
    status: 'placed',
    payment_status: 'pending',
    payment_method: 'upi',
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="min-h-screen bg-cream-50 pb-32">
      <header className="relative overflow-hidden bg-spice-800 text-cream-50">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 30%, rgba(249, 115, 22, 0.5) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(79, 121, 66, 0.4) 0%, transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-4 pb-10 pt-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-saffron-400">
                Order Online
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">
                {settings?.hotel_name ?? 'Hotel Restaurant'}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cream-200/80">
                <span className="flex items-center gap-1.5">
                  <Utensils className="h-3.5 w-3.5 text-saffron-400" /> Indian cuisine
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-saffron-400" /> Dine-in &amp; Takeaway
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-saffron-400" /> UPI accepted
                </span>
              </div>
              <button
                onClick={() => setPaidOrder(demoOrder)}
                className="mt-5 flex items-center gap-2 rounded-full bg-saffron-500 px-5 py-2.5 text-sm font-bold text-white shadow-warm-lg transition hover:bg-saffron-600 active:scale-[0.98]"
              >
                <QrCode className="h-4 w-4" /> Try UPI payment (demo QR)
              </button>
            </div>
            <button
              onClick={() => setView('dashboard')}
              className="flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold transition hover:bg-white/10"
            >
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </button>
          </div>
        </div>
        <div className="relative h-1 bg-gradient-to-r from-saffron-500 via-saffron-400 to-herb-500" />
      </header>

      <main className="mx-auto max-w-3xl px-4">
        <div className="-mt-5 rounded-4xl bg-cream-50 px-4 pt-4 sm:px-6">
          {loading && <p className="py-20 text-center text-sm text-stone-400">Loading menu...</p>}
          {loadError && (
            <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
              {loadError}
            </p>
          )}
          {!loading && !loadError && (
            <MenuList items={menuItems} cart={cart} onAdd={addToCart} onRemove={removeFromCart} />
          )}
        </div>
      </main>

      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-cream-200 bg-white/95 p-3 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-3">
            <div className="flex-1">
              <p className="text-sm font-bold text-stone-900">
                {cartCount} item{cartCount > 1 ? 's' : ''} • {formatINR(cartTotal)}
              </p>
              <p className="text-xs text-stone-500">Taxes extra, as applicable</p>
            </div>
            <button
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 rounded-2xl bg-herb-500 px-6 py-3.5 text-sm font-bold text-white shadow-warm-lg transition hover:bg-herb-600 active:scale-[0.98]"
            >
              <ShoppingBag className="h-4 w-4" /> View Order
            </button>
          </div>
        </div>
      )}

      <CheckoutDrawer
        open={cartOpen}
        cart={cartItems}
        onClose={() => setCartOpen(false)}
        onQtyChange={changeQty}
        onPlaceOrder={placeOrder}
        submitting={submitting}
        error={submitError}
      />

      <UpiPaymentModal
        open={paidOrder !== null}
        order={paidOrder}
        settings={settings}
        onClose={() => setPaidOrder(null)}
        onDemoPaid={markDemoPaid}
      />
    </div>
  );
}

export default App;
