import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { useStoreInfo, telOf } from '../storeInfo.js';

const TOPICS = ['Engagement ring advice', 'Wedding rings', 'Custom design', 'Choosing a diamond', 'Fine jewellery or a gift', 'Lifetime Buyback and Exchange', 'Something else'];
const part = (d, o) => new Date(`${d}T12:00:00`).toLocaleDateString('en-AU', o);
const timeText = (t) => { const h = parseInt(t, 10); return `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'pm' : 'am'}`; };

// Book a video or phone consultation: choose how, pick a day and time, leave your details.
export default function Book() {
  const { customer } = useStore();
  const store = useStoreInfo();
  const [params] = useSearchParams();
  const [days, setDays] = useState(null);
  const [f, setF] = useState({ method: 'video', date: '', time: '', name: '', email: '', phone: '', topic: params.get('topic') || TOPICS[0], message: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const load = () => fetch('/api/bookings/times').then((r) => r.json()).then((d) => { setDays(d.days); setF((x) => (d.days.some((y) => y.date === x.date) ? x : { ...x, date: d.days[0]?.date || '', time: '' })); }).catch(() => setDays([]));
  useEffect(() => { load(); }, []);
  useEffect(() => { if (customer) setF((x) => ({ ...x, name: x.name || customer.name, email: x.email || customer.email, phone: x.phone || customer.phone || '' })); }, [customer]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const times = days?.find((d) => d.date === f.date)?.times || [];

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!f.time) return setErr('Please choose a time.');
    setBusy(true);
    const r = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) { setErr(d?.error || 'Sorry, that didn’t send. Please try again.'); if (r?.status === 409) { setF((x) => ({ ...x, time: '' })); load(); } return; }
    setDone(d); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (done) {
    return (
      <main className="info"><section className="container contact-done book-done">
        <span className="tick">✓</span><h1>Your consultation is booked</h1>
        <p><b>{done.method}</b><br />{done.when}</p>
        <p className="muted">Reference {done.id}. {done.emailed ? `We have sent a confirmation to ${f.email}.` : 'Please write down this time. Our team will contact you before the call to confirm.'}</p>
        <Link to="/shop/engagement" className="btn">Browse engagement rings</Link>
      </section></main>
    );
  }
  return (
    <main className="info">
      <section className="info-hero"><div className="container"><p className="eyebrow">Free, no obligation</p><h1>Book a consultation</h1><p className="lead">Talk to a diamond specialist by video or phone, from anywhere in Australia.</p></div></section>
      <form className="container book" onSubmit={submit}>
        <div className="book-main">
          <fieldset><legend>How would you like to meet?</legend>
            <div className="book-methods">
              {[['video', 'Video call', 'See diamonds and settings on screen'], ['phone', 'Phone call', 'We call you at the time you choose']].map(([k, t, d]) => (
                <label key={k} className={f.method === k ? 'on' : ''}><input type="radio" name="method" value={k} checked={f.method === k} onChange={set('method')} /><span><b>{t}</b><small>{d}</small></span></label>
              ))}
            </div>
          </fieldset>
          <fieldset><legend>Pick a day</legend>
            {days === null ? <p className="muted">Loading times…</p> : days.length === 0 ? <p className="muted">No times are free right now. Please <Link to="/contact" className="link">contact us</Link>.</p> : (
              <div className="book-days">
                {days.map(({ date }) => <button type="button" key={date} aria-pressed={f.date === date} className={f.date === date ? 'on' : ''} onClick={() => setF({ ...f, date, time: '' })}><small>{part(date, { weekday: 'short' })}</small><b>{part(date, { day: 'numeric' })}</b><small>{part(date, { month: 'short' })}</small></button>)}
              </div>
            )}
          </fieldset>
          {f.date && <fieldset><legend>Pick a time on {part(f.date, { weekday: 'long', day: 'numeric', month: 'long' })}</legend>
            <div className="book-times">{times.map((t) => <button type="button" key={t} aria-pressed={f.time === t} className={f.time === t ? 'on' : ''} onClick={() => setF({ ...f, time: t })}>{timeText(t)}</button>)}</div>
            <p className="muted small">Times are in Sydney time.</p>
          </fieldset>}
          <fieldset className="contact-form"><legend>Your details</legend>
            <label>Name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Email<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Australian phone (+61)<input required type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="0412 345 678" /></label>
            <label>What would you like to talk about?<select value={f.topic} onChange={set('topic')}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="full">Anything we should know? (optional)<textarea rows="3" value={f.message} onChange={set('message')} /></label>
          </fieldset>
        </div>
        <aside className="book-sum">
          <h2>Your booking</h2>
          <dl><dt>Meeting</dt><dd>{f.method === 'video' ? 'Video call' : 'Phone call'}</dd><dt>Day</dt><dd>{f.date ? part(f.date, { weekday: 'short', day: 'numeric', month: 'long' }) : 'Choose a day'}</dd><dt>Time</dt><dd>{f.time ? timeText(f.time) : 'Choose a time'}</dd></dl>
          {err && <p className="form-err" role="alert">{err}</p>}
          <button className="btn wide" disabled={busy || !days?.length}>{busy ? 'Booking…' : 'Confirm booking'}</button>
          {store.phone && <p className="muted small">Prefer to talk now? Call <a className="link" href={telOf(store.phone)}>{store.phone}</a>.</p>}
        </aside>
      </form>
    </main>
  );
}
