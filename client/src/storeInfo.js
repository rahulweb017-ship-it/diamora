// Store details from Payments & settings: name, ABN, phone, email, hours, payment methods, Founding Customer program.
import { useEffect, useState } from 'react';

const EMPTY = { storeName: '', abn: '', phone: '', email: '', hours: '', policiesApproved: {}, methods: [], founding: { enabled: false, open: false, percent: 60 }, mail: false };
let cached = null, loading = null;
const load = () => (loading ||= fetch('/api/store').then((r) => r.json()).then((d) => (cached = d)).catch(() => { loading = null; return EMPTY; }));
export function useStoreInfo() {
  const [info, setInfo] = useState(cached || EMPTY);
  useEffect(() => { if (!cached) load().then(setInfo); }, []);
  return info;
}
export const telOf = (phone) => `tel:${String(phone).replace(/[^\d+]/g, '')}`;
// One payment list for the footer, the FAQ and checkout: whatever is switched on in settings.
const NAMES = { stripe: ['Visa', 'Mastercard', 'American Express'], apple_pay: ['Apple Pay'], google_pay: ['Google Pay'], afterpay: ['Afterpay'], paypal: ['PayPal'], zip: ['Zip'] };
export const paymentNames = (methods) => methods.flatMap((m) => NAMES[m.id] || [m.label]);
