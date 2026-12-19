import { useEffect, useState } from 'react';
import { api, aud, fmtDate } from './api.jsx';

const NEW_CODE = { code: '', type: 'percent', value: '', end: '', minSpend: '', limit: '' };
const state = (d) => (!d.active ? ['Paused', 'grey'] : d.end && new Date(`${d.end}T23:59:59`) < new Date() ? ['Expired', 'grey'] : d.limit && d.uses >= d.limit ? ['Fully used', 'grey'] : ['Active', 'green']);

export default function Discounts() {
  const [list, setList] = useState([]);
  const [f, setF] = useState(NEW_CODE);
  const [editing, setEditing] = useState(null); // the code being edited
  const [err, setErr] = useState('');
  useEffect(() => { api('/discounts').then(setList); }, []);
  const url = (c) => `/discounts/${encodeURIComponent(c)}`;
  const set = (k) => (e) => setF({ ...f, [k]: k === 'code' ? e.target.value.toUpperCase() : e.target.value });
  const stop = () => { setEditing(null); setF(NEW_CODE); setErr(''); };
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const d = editing ? await api(url(editing), { method: 'PUT', body: f }) : await api('/discounts', { method: 'POST', body: f });
      setList(editing ? list.map((x) => (x.code === editing ? d : x)) : [...list, d]); stop();
    } catch (x) { setErr(x.message); }
  };
  const edit = (d) => { setEditing(d.code); setErr(''); setF({ code: d.code, type: d.type, value: d.value, end: d.end || '', minSpend: d.minSpend || '', limit: d.limit || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const toggle = async (d) => { const n = await api(url(d.code), { method: 'PUT', body: { active: !d.active } }); setList(list.map((x) => (x.code === d.code ? n : x))); };
  const remove = async (d) => { if (!confirm(`Delete code ${d.code}? Customers can no longer use it.`)) return; await api(url(d.code), { method: 'DELETE' }); setList(list.filter((x) => x.code !== d.code)); if (editing === d.code) stop(); };
  return (
    <>
      <div className="ad-head"><div><h1>Discount codes</h1><p className="ad-muted">Codes customers can enter at checkout.</p></div></div>
      <form className="card-ad" onSubmit={submit}>
        <h3>{editing ? `Edit ${editing}` : 'New code'}</h3>
        <div className="ed-grid three">
          <label className="fld"><span>Code</span><input required value={f.code} onChange={set('code')} /></label>
          <label className="fld"><span>Type</span><select value={f.type} onChange={set('type')}><option value="percent">Percentage off</option><option value="fixed">Amount off (AUD)</option></select></label>
          <label className="fld"><span>{f.type === 'percent' ? 'Percent' : 'Amount (AUD)'}</span><input required type="number" min="1" max={f.type === 'percent' ? 90 : undefined} value={f.value} onChange={set('value')} /></label>
          <label className="fld"><span>Last day (optional)</span><input type="date" value={f.end} onChange={set('end')} /></label>
          <label className="fld"><span>Minimum spend (optional)</span><input type="number" min="0" value={f.minSpend} onChange={set('minSpend')} placeholder="No minimum" /></label>
          <label className="fld"><span>Usage limit (optional)</span><input type="number" min="0" step="1" value={f.limit} onChange={set('limit')} placeholder="Unlimited" /></label>
        </div>
        {err && <p className="ad-err">{err}</p>}
        <div className="panel-foot flat">{editing && <button type="button" className="ad-btn" onClick={stop}>Cancel</button>}<button className="ad-btn primary">{editing ? 'Save changes' : 'Create code'}</button></div>
      </form>
      <div className="card-ad flush">
        <table className="tbl cards">
          <thead><tr><th>Code</th><th>Discount</th><th>Minimum spend</th><th>Ends</th><th>Used</th><th>Status</th><th></th></tr></thead>
          <tbody>{list.map((d) => (
            <tr key={d.code}>
              <td data-l="Code"><code>{d.code}</code></td>
              <td data-l="Discount">{d.type === 'percent' ? `${d.value}% off` : `${aud(d.value)} off`}</td>
              <td data-l="Minimum spend" className="ad-muted">{d.minSpend ? aud(d.minSpend) : 'None'}</td>
              <td data-l="Ends" className="ad-muted">{d.end ? fmtDate(`${d.end}T12:00:00`) : 'No end'}</td>
              <td data-l="Used">{d.uses}{d.limit ? ` of ${d.limit}` : ''}</td>
              <td data-l="Status"><span className={`badge ${state(d)[1]}`}>{state(d)[0]}</span></td>
              <td data-l="" className="actions"><button className="ad-link" onClick={() => edit(d)}>Edit</button><button className="ad-link" onClick={() => toggle(d)}>{d.active ? 'Pause' : 'Activate'}</button><button className="ad-link danger" onClick={() => remove(d)}>Delete</button></td>
            </tr>
          ))}</tbody>
        </table>
        {!list.length && <p className="ad-muted pad">No codes yet.</p>}
      </div>
    </>
  );
}
