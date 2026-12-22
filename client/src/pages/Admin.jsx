import { useEffect, useState } from 'react';
import { Info, LogOut } from 'lucide-react';
import { api, act, toast, useData } from '../api';
export default function Admin({ go, logout }) {
  const [me] = useData('/profile'), [terms = []] = useData('/terms'), [resources] = useData('/resources'), [notes] = useData('/notes'), [stats] = useData('/stats');
  const [basic, setBasic] = useState({}), [account, setAccount] = useState({});
  useEffect(() => { if (me) { setBasic({ name: me.name || '', tagline: me.tagline || '', status: me.status || '' }); setAccount({ email: me.email || '', leetcode: me.leetcode || '' }); } }, [me?.name, me?.tagline, me?.status, me?.email, me?.leetcode]);
  const input = (obj, set, k, label, props) => <label>{label} <input value={obj[k] || ''} onChange={e => set({ ...obj, [k]: e.target.value })} {...props} /></label>;
  const save = (url, body, after) => e => { e.preventDefault(); act(api(url, 'PATCH', body)).then(after); };
  const count = type => terms.filter(t => t.type === type).length;
  const counts = { Questions: stats?.total[0]?.total ?? 0, Topics: count('topics'), Patterns: count('patterns'), Sheets: count('sources'), Resources: resources?.length, Notes: notes?.length };
  const photo = async e => {
    try {
      const img = await createImageBitmap(e.target.files[0]), size = Math.min(img.width, img.height);
      const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
      c.getContext('2d').drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 256, 256);
      await act(api('/photo', 'PUT', { photo: c.toDataURL('image/jpeg', .85) }));
    } catch { toast('Could not use that image', true); }
  };
  const upload = async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try { const r = await api('/import-leetcode', 'POST', JSON.parse(await file.text())); toast(`${r.solved} solved on LeetCode, ${r.matched} found in your bank`); }
    catch { toast('Import failed. Save the file while logged in to LeetCode.', true); }
  };
  return <>
    <div className="row between"><h2>Admin</h2><div className="row"><a className="pill" href="/about" onClick={e => go(e, 'about')}><Info size={16} /> About</a><button onClick={logout}><LogOut size={16} /> Log out</button></div></div>
    <div className="cards rings">{Object.entries(counts).map(([k, v]) => <div className="card center" key={k}><h2>{v ?? '…'}</h2><span>{k}</span></div>)}</div>
    <div className="cards">
      <form className="card" onSubmit={save('/profile/basic', basic)}><h3>Basic profile</h3>
        <label>Photo <input type="file" accept="image/*" onChange={photo} /></label>
        {input(basic, setBasic, 'name', 'Name')}{input(basic, setBasic, 'tagline', 'Tagline')}{input(basic, setBasic, 'status', 'Status')}
        <button className="primary">Save profile</button></form>
      <form className="card" autoComplete="off" onSubmit={save('/profile/account', account, () => setAccount({ ...account, current: '', password: '' }))}><h3>Account and security</h3>
        {input(account, setAccount, 'email', 'Login email', { type: 'email', autoComplete: 'off' })}
        {input(account, setAccount, 'leetcode', 'LeetCode username', { name: 'lc-handle', autoComplete: 'off' })}
        {input(account, setAccount, 'current', 'Current password', { type: 'password', required: true, autoComplete: 'current-password' })}
        {input(account, setAccount, 'password', 'New password (optional)', { type: 'password', autoComplete: 'new-password' })}
        <button className="primary">Save account</button></form>
    </div>
    <div className="card"><h3>Import solved problems</h3><p>Log in to LeetCode, open <a href="https://leetcode.com/api/problems/all/" target="_blank" rel="noreferrer">leetcode.com/api/problems/all</a>, press Ctrl+S, then choose that file.</p><input type="file" accept=".json,.txt" onChange={upload} /></div>
    <div className="cards">{[['topics', 'topic'], ['patterns', 'pattern'], ['sources', 'sheet']].map(([type, one]) => <div className="card" key={type}><h3>{one}s</h3>
      <form className="row" onSubmit={e => { e.preventDefault(); const f = e.target, name = f.elements.term.value; act(api('/terms', 'POST', { type, name })).then(() => f.reset()); }}><input name="term" required placeholder={`New ${one}`} /><button>Add</button></form>
      {terms.filter(x => x.type === type).map(x => <div className="row between" key={x._id}><span>{x.name}</span><span>
        <button onClick={() => { const name = prompt('New name (an existing name merges them)', x.name); if (name) act(api('/terms/' + x._id, 'PATCH', { name })); }}>Rename</button> <button onClick={() => confirm(`Remove ${x.name} from all questions?`) && act(api('/terms/' + x._id, 'DELETE'))}>Delete</button></span></div>)}</div>)}</div>
  </>;
}
