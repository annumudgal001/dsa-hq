import { useEffect, useState } from 'react';
import { api, act, useData } from '../api';
export default function Admin() {
  const [me] = useData('/profile'), [terms = [], reload] = useData('/terms');
  const [p, setP] = useState({}), [t, setT] = useState({ type: 'topics', name: '' });
  useEffect(() => { if (me) setP(me); }, [me]);
  const upload = async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try { const r = await api('/import-leetcode', 'POST', JSON.parse(await file.text())); alert(`${r.solved} solved on LeetCode, ${r.matched} found in your bank, ${r.updated} questions updated`); }
    catch { alert('Import failed. Save the file while logged in to LeetCode and try again.'); }
  };
  return <>
    <h2>Admin</h2>
    <div className="card"><h3>Import solved problems</h3><p>Log in to LeetCode, open <a href="https://leetcode.com/api/problems/all/" target="_blank" rel="noreferrer">leetcode.com/api/problems/all</a>, press Ctrl+S, then choose that file.</p><input type="file" accept=".json,.txt" onChange={upload} /></div>
    <form className="card" onSubmit={e => { e.preventDefault(); act(api('/profile', 'PATCH', p)).then(() => { alert('Saved'); setP({ ...p, current: '', password: '' }); }); }}>
      {[['name', 'Name'], ['email', 'Email'], ['leetcode', 'LeetCode username'], ['current', 'Current password (required)'], ['password', 'New password (optional)']].map(([k, label]) => <label key={k}>{label} <input type={['current', 'password'].includes(k) ? 'password' : 'text'} required={k === 'current'} value={p[k] || ''} onChange={e => setP({ ...p, [k]: e.target.value })} /></label>)}
      <button className="primary">Save profile</button></form>
    <form className="row" onSubmit={e => { e.preventDefault(); act(api('/terms', 'POST', t)).then(() => { setT({ ...t, name: '' }); reload(); }); }}>
      <select value={t.type} onChange={e => setT({ ...t, type: e.target.value })}><option>topics</option><option>patterns</option></select><input required placeholder="New name" value={t.name} onChange={e => setT({ ...t, name: e.target.value })} /><button>Add</button></form>
    <div className="cards">{['topics', 'patterns'].map(type => <div className="card" key={type}><h3>{type}</h3>{terms.filter(x => x.type === type).map(x => <div className="row between" key={x._id}><span>{x.name}</span><span>
      <button onClick={() => { const name = prompt('New name (an existing name merges them)', x.name); if (name) act(api('/terms/' + x._id, 'PATCH', { name })).then(reload); }}>Rename</button> <button onClick={() => confirm(`Remove ${x.name} from all questions?`) && act(api('/terms/' + x._id, 'DELETE')).then(reload)}>Delete</button></span></div>)}</div>)}</div>
  </>;
}
