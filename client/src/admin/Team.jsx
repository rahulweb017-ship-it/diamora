import { useEffect, useState } from 'react';
import { api, fmtTime } from './api.jsx';
import { useMe } from './Admin.jsx';

function Editor({ user, onClose, onSaved }) {
  const { permissions: ALL, roles: ROLES, user: me } = useMe();
  const isNew = !user.id;
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'sales', permissions: ROLES.sales[1], ...user });
  const [err, setErr] = useState('');
  const isOwner = f.role === 'owner';
  const setRole = (role) => setF({ ...f, role, permissions: ROLES[role]?.[1] || f.permissions });
  const toggle = (p) => setF({ ...f, role: 'custom', permissions: f.permissions.includes(p) ? f.permissions.filter((x) => x !== p) : [...f.permissions, p] });

  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const body = { name: f.name, role: f.role, permissions: f.permissions, ...(isNew ? { email: f.email, password: f.password } : f.password ? { password: f.password } : {}) };
      const u = isNew ? await api('/team', { method: 'POST', body }) : await api(`/team/${user.id}`, { method: 'PUT', body });
      onSaved(u, isNew);
    } catch (x) { setErr(x.message); }
  };

  return (
    <aside className="ad-panel">
      <form onSubmit={save}>
        <div className="panel-head"><h2>{isNew ? 'Invite team member' : `Edit ${user.name}`}</h2><button type="button" className="ad-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="panel-body">
          <label className="fld"><span>Full name</span><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="fld"><span>Email (used to sign in)</span><input required type="email" value={f.email} disabled={!isNew} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label className="fld"><span>{isNew ? 'Temporary password' : 'Reset password'}</span><input type="text" minLength={8} required={isNew} value={f.password || ''} placeholder={isNew ? 'At least 8 characters' : 'Leave blank to keep current'} onChange={(e) => setF({ ...f, password: e.target.value })} /><small>Share it with them privately. The full build adds email invites, self-service password change and 2FA.</small></label>

          <h4>Role</h4>
          <div className="roles">
            {Object.entries(ROLES).filter(([k]) => k !== 'owner' || me.role === 'owner').map(([k, [label, perms]]) => (
              <button type="button" key={k} className={`role ${f.role === k ? 'on' : ''}`} onClick={() => setRole(k)}>
                <b>{label}</b><small>{perms.length === Object.keys(ALL).length ? 'Full access' : perms.map((p) => ALL[p].split(' ')[0]).join(', ')}</small>
              </button>
            ))}
            {f.role === 'custom' && <div className="role on"><b>Custom</b><small>Hand-picked permissions</small></div>}
          </div>

          <h4>Permissions</h4>
          <div className="perm-grid">
            {Object.entries(ALL).map(([k, label]) => (
              <label key={k} className={`perm ${isOwner ? 'locked' : ''}`}>
                <input type="checkbox" checked={isOwner || f.permissions.includes(k)} disabled={isOwner} onChange={() => toggle(k)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {isOwner && <p className="ad-muted small">Owners always have full access.</p>}
          {err && <p className="ad-err">{err}</p>}
        </div>
        <div className="panel-foot"><button type="button" className="ad-btn" onClick={onClose}>Cancel</button><button className="ad-btn primary">{isNew ? 'Create account' : 'Save changes'}</button></div>
      </form>
    </aside>
  );
}

export default function Team() {
  const { permissions: ALL, roles: ROLES, user: me } = useMe();
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/team').then(setList); }, []);

  const setActive = async (u, active) => {
    setErr('');
    try { const n = await api(`/team/${u.id}`, { method: 'PUT', body: { active } }); setList(list.map((x) => (x.id === u.id ? n : x))); } catch (x) { setErr(x.message); }
  };

  return (
    <>
      <div className="ad-head">
        <div><h1>Team & permissions</h1><p className="ad-muted">Give staff their own login and only the sections they need.</p></div>
        <button className="ad-btn primary" onClick={() => setEdit({})}>+ Invite team member</button>
      </div>
      {err && <p className="ad-err">{err}</p>}
      <div className="card-ad flush">
        <table className="tbl cards">
          <thead><tr><th>Member</th><th>Role</th><th>Access</th><th>Last sign-in</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id} className={u.active ? '' : 'dim'}>
                <td data-l="Member"><span className="avatar">{u.name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span><b>{u.name}</b>{u.id === me.id && <span className="badge grey sm">You</span>}<small className="block ad-muted indent">{u.email}</small></td>
                <td data-l="Role">{ROLES[u.role]?.[0] || 'Custom'}</td>
                <td data-l="Access"><div className="chips-ad">{u.permissions.length === Object.keys(ALL).length ? <span className="badge gold">Everything</span> : u.permissions.map((p) => <span key={p} className="badge grey">{ALL[p].split(' ')[0]}</span>)}</div></td>
                <td data-l="Last sign-in" className="ad-muted">{u.lastLogin ? fmtTime(u.lastLogin) : 'Never'}</td>
                <td data-l="Status"><span className={`badge ${u.active ? 'green' : 'grey'}`}>{u.active ? 'Active' : 'Disabled'}</span></td>
                <td data-l="" className="actions">
                  <button className="ad-link" onClick={() => setEdit(u)}>Edit</button>
                  {u.id !== me.id && <button className="ad-link muted" onClick={() => setActive(u, !u.active)}>{u.active ? 'Disable' : 'Enable'}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="card-ad">
        <h3>Role guide</h3>
        <div className="role-guide">
          {Object.entries(ROLES).map(([k, [label, perms]]) => (
            <div key={k}><b>{label}</b><p className="ad-muted small">{perms.map((p) => ALL[p]).join(' · ')}</p></div>
          ))}
        </div>
      </section>
      {edit && (
        <>
          <div className="ad-scrim" onClick={() => setEdit(null)} />
          <Editor user={edit} onClose={() => setEdit(null)} onSaved={(u, isNew) => { setList(isNew ? [...list, u] : list.map((x) => (x.id === u.id ? u : x))); setEdit(null); }} />
        </>
      )}
    </>
  );
}
