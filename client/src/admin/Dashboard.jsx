import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, aud, fmtTime, Badge, METHOD, STATUS } from './api.jsx';
import { useMe } from './Admin.jsx';

const STATE_NAMES = { NSW: 'New South Wales', VIC: 'Victoria', QLD: 'Queensland', WA: 'Western Australia', SA: 'South Australia', TAS: 'Tasmania', ACT: 'ACT', NT: 'Northern Territory' };
const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);

function Delta({ now, prev, label = 'vs previous period' }) {
  const d = pct(now, prev);
  if (d === null) return <small>No previous data</small>;
  return <small className={d >= 0 ? 'up' : 'down'}>{d >= 0 ? '▲' : '▼'} {Math.abs(d)}% {label}</small>;
}

function Chart({ days, metric }) {
  const vals = days.map((d) => d[metric]);
  const max = Math.max(...vals, 1);
  const W = 760, H = 220, n = days.length;
  const x = (i) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v) => H - (v / max) * (H - 16);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const [h, setH] = useState(null);
  const step = Math.ceil(n / 6);
  return (
    <div className="spark">
      <svg viewBox={`0 0 ${W} ${H + 26}`} preserveAspectRatio="none" role="img" aria-label={`${metric} per day`}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setH(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))))); }}
        onMouseLeave={() => setH(null)}>
        <defs><linearGradient id="fillg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c5a46d" stopOpacity=".35" /><stop offset="1" stopColor="#c5a46d" stopOpacity="0" /></linearGradient></defs>
        {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1="0" x2={W} y1={H - (H - 16) * g} y2={H - (H - 16) * g} className="grid" />)}
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#fillg)" />
        <path d={line} fill="none" stroke="#a88a55" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {h !== null && <><line x1={x(h)} x2={x(h)} y1="0" y2={H} stroke="#1f211d" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" /><circle cx={x(h)} cy={y(vals[h])} r="4" fill="#1f211d" /></>}
        {days.map((d, i) => (i % step === 0 ? <text key={d.date} x={x(i)} y={H + 20} textAnchor={i === 0 ? 'start' : 'middle'}>{new Date(d.date).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}</text> : null))}
      </svg>
      {h !== null && (
        <div className="spark-tip" style={{ left: `${(x(h) / W) * 100}%` }}>
          <b>{metric === 'revenue' ? aud(days[h].revenue) : `${days[h].orders} orders`}</b>
          <span>{new Date(days[h].date).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        </div>
      )}
    </div>
  );
}

function Bars({ data, total, labels = {} }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const t = total || rows.reduce((n, [, v]) => n + v, 0) || 1;
  if (!rows.length) return <p className="ad-muted">No sales in this period.</p>;
  return rows.map(([k, v]) => (
    <div key={k} className="meter wide"><span className="cap">{labels[k] || k}</span><div><i style={{ width: `${(v / t) * 100}%` }} /></div><b>{aud(v)}</b></div>
  ));
}

export default function Dashboard() {
  const { user, can } = useMe();
  const [range, setRange] = useState(30);
  const [metric, setMetric] = useState('revenue');
  const [s, setS] = useState(null);
  useEffect(() => { setS(null); api(`/stats?days=${range}`).then(setS); }, [range]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <div className="ad-head">
        <div><h1>{greet}, {user.name.split(' ')[0]}</h1><p className="ad-muted">Here’s how DIAMORA is performing.</p></div>
        <div className="seg">{[7, 30, 90].map((d) => <button key={d} className={range === d ? 'on' : ''} onClick={() => setRange(d)}>{d} days</button>)}</div>
      </div>

      {!s ? <p className="ad-muted">Loading…</p> : (
        <>
          {(s.toFulfil > 0 || s.inWorkshop > 0 || s.lowStock.length > 0 || s.newEnquiries > 0 || s.newRequests > 0) && (
            <div className="todo">
              <b>To do</b>
              {s.toFulfil > 0 && can('orders') && <Link to="/admin/orders?status=paid">📦 {s.toFulfil} paid {s.toFulfil === 1 ? 'order' : 'orders'} to fulfil</Link>}
              {s.inWorkshop > 0 && can('orders') && <Link to="/admin/orders?status=processing">🔨 {s.inWorkshop} in the workshop</Link>}
              {s.newRequests > 0 && can('buyback') && <Link to="/admin/buyback">↺ {s.newRequests} new buyback {s.newRequests === 1 ? 'request' : 'requests'}</Link>}
              {s.lowStock.length > 0 && can('products') && <Link to="/admin/products">⚠️ {s.lowStock.length} ready-to-ship items low on stock</Link>}
              {s.newEnquiries > 0 && can('enquiries') && <Link to="/admin/enquiries">💬 {s.newEnquiries} new {s.newEnquiries === 1 ? 'enquiry or booking' : 'enquiries and bookings'}</Link>}
            </div>
          )}

          <div className="kpis five">
            <div className="kpi"><span>Revenue</span><b>{aud(s.revenue)}</b><Delta now={s.revenue} prev={s.prevRevenue} /></div>
            <div className="kpi"><span>Orders</span><b>{s.orders}</b><Delta now={s.orders} prev={s.prevOrders} /></div>
            <div className="kpi"><span>Average order</span><b>{aud(s.aov)}</b><small>per paid order</small></div>
            <div className="kpi"><span>GST collected</span><b>{aud(s.gst)}</b><small>1/11 of GST-inclusive sales</small></div>
            <div className="kpi"><span>Stock value (ready to ship)</span><b>{aud(s.stockValue)}</b><small>at retail price</small></div>
          </div>

          <div className="ad-grid2">
            <section className="card-ad">
              <div className="card-head">
                <h3>{metric === 'revenue' ? 'Revenue' : 'Orders'} — last {s.range} days</h3>
                <div className="seg small">{['revenue', 'orders'].map((m) => <button key={m} className={metric === m ? 'on' : ''} onClick={() => setMetric(m)}>{m === 'revenue' ? 'Revenue' : 'Orders'}</button>)}</div>
              </div>
              <Chart days={s.days} metric={metric} />
            </section>
            <section className="card-ad">
              <h3>Order pipeline: all orders</h3>
              <div className="pipeline">
                {['paid', 'processing', 'shipped', 'delivered', 'refunded'].map((k) => (
                  <Link key={k} to={`/admin/orders?status=${k}`} className="pipe"><Badge status={k} /><b>{s.statusCounts[k] || 0}</b></Link>
                ))}
              </div>
              <h3 className="mt">Payment methods</h3>
              <Bars data={s.byMethod} labels={METHOD} />
            </section>
          </div>

          <div className="ad-grid3">
            <section className="card-ad"><h3>Sales by category</h3><Bars data={s.byCategory} /></section>
            <section className="card-ad"><h3>Sales by state</h3><Bars data={s.byState} labels={STATE_NAMES} /></section>
            <section className="card-ad">
              <h3>Top sellers</h3>
              {s.top.length ? s.top.map((t, i) => <div key={t.name} className="top"><span className="rank">{i + 1}</span><img src={`${t.image}?w=80&h=80&fit=crop`} alt="" /><span>{t.name}<small>{t.qty} sold</small></span><b>{aud(t.revenue)}</b></div>) : <p className="ad-muted">No sales yet.</p>}
            </section>
          </div>

          <div className="ad-grid3">
            <section className="card-ad span2">
              <div className="card-head"><h3>Recent orders</h3>{can('orders') && <Link to="/admin/orders" className="ad-link">All orders →</Link>}</div>
              <table className="tbl"><tbody>
                {s.recent.map((o) => (
                  <tr key={o.id}><td>{can('orders') ? <Link to={`/admin/orders?id=${o.id}`} className="ad-link">{o.id}</Link> : o.id}</td><td>{o.customer.name}</td><td className="ad-muted">{fmtTime(o.createdAt)}</td><td><Badge status={o.status} /></td><td className="num">{aud(o.total)}</td></tr>
                ))}
              </tbody></table>
            </section>
            <section className="card-ad">
              <h3>Team activity</h3>
              {s.activity.length ? (
                <ul className="feed">{s.activity.map((a, i) => <li key={i}><b>{a.user}</b> {a.text.charAt(0).toLowerCase() + a.text.slice(1)}<small>{fmtTime(a.at)}</small></li>)}</ul>
              ) : <p className="ad-muted">Actions by your team (edits, refunds, status changes) will show here.</p>}
              <h3 className="mt">Low stock</h3>
              {s.lowStock.length ? s.lowStock.map((p) => <div key={p.slug} className="low"><span>{p.name}</span><b className={p.inventory === 0 ? 'down' : ''}>{p.inventory === 0 ? 'Sold out' : `${p.inventory} left`}</b></div>) : <p className="ad-muted">All stock healthy.</p>}
            </section>
          </div>
        </>
      )}
    </>
  );
}
