import { useState } from 'react';
import { api, act, useData } from '../api';
const empty = { title: '', category: 'General', body: '' };
export default function Notes() {
  const [notes = [], reload] = useData('/notes');
  const [n, setN] = useState(empty), [find, setFind] = useState('');
  const save = e => { e.preventDefault(); act(api('/notes' + (n._id ? '/' + n._id : ''), n._id ? 'PATCH' : 'POST', n)).then(() => { setN(empty); reload(); }); };
  return <>
    <h2>Notes</h2>
    <form className="card" onSubmit={save}><input required placeholder="Title" value={n.title} onChange={e => setN({ ...n, title: e.target.value })} />
      <select value={n.category} onChange={e => setN({ ...n, category: e.target.value })}>{['General', 'Topic', 'Pattern', 'Question', 'Solution', 'Revision'].map(c => <option key={c}>{c}</option>)}</select>
      <textarea placeholder="Write here" value={n.body} onChange={e => setN({ ...n, body: e.target.value })} />
      <div className="row"><button className="primary">{n._id ? 'Update' : 'Add note'}</button>{n._id && <button type="button" onClick={() => setN(empty)}>Cancel</button>}</div></form>
    <input placeholder="Search notes" value={find} onChange={e => setFind(e.target.value)} />
    <div className="cards">{notes.filter(x => (x.title + x.body).toLowerCase().includes(find.toLowerCase())).map(x => <div className="card" key={x._id}><b>{x.title}</b> · {x.category}<p className="pre">{x.body}</p><div className="row"><button onClick={() => setN(x)}>Edit</button><button onClick={() => confirm('Delete note?') && act(api('/notes/' + x._id, 'DELETE')).then(reload)}>Delete</button></div></div>)}</div>
  </>;
}
