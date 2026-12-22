import { useState } from 'react';
import { api, act, useData } from '../api';
const empty = { title: '', description: '', type: 'Video', url: '', tags: '', question: '' };
export default function Resources() {
  const [items = []] = useData('/resources');
  const [r, setR] = useState(empty), [find, setFind] = useState('');
  const field = k => ({ value: r[k] || '', onChange: e => setR({ ...r, [k]: e.target.value }) });
  const save = e => {
    e.preventDefault();
    const body = { ...r, tags: String(r.tags).split(',').map(t => t.trim()).filter(Boolean) };
    act(api('/resources' + (r._id ? '/' + r._id : ''), r._id ? 'PATCH' : 'POST', body)).then(() => setR(empty));
  };
  return <><h2>Resources</h2>
    <form className="card" onSubmit={save}><input required placeholder="Title" {...field('title')} /><input required type="url" pattern="https?://.+" placeholder="Link (https://…)" {...field('url')} />
      <select {...field('type')}>{['Video', 'Article', 'Repository', 'Other'].map(t => <option key={t}>{t}</option>)}</select>
      <textarea placeholder="Description" {...field('description')} /><input placeholder="Tags, comma separated" {...field('tags')} /><input placeholder="Related question (optional)" {...field('question')} />
      <div className="row"><button className="primary">{r._id ? 'Update' : 'Add resource'}</button>{r._id && <button type="button" onClick={() => setR(empty)}>Cancel</button>}</div></form>
    <input placeholder="Search resources" value={find} onChange={e => setFind(e.target.value)} />
    <div className="cards">{items.filter(x => JSON.stringify(x).toLowerCase().includes(find.toLowerCase())).map(x => <div className="card" key={x._id}><span className="pill">{x.type}</span><h3>{/^https?:/.test(x.url) ? <a href={x.url} target="_blank" rel="noreferrer">{x.title}</a> : x.title}</h3><p>{x.description}</p><small>{[x.question, ...x.tags].filter(Boolean).join(' · ')}</small>
      <div className="row"><button onClick={() => setR({ ...x, tags: x.tags.join(', ') })}>Edit</button><button onClick={() => confirm('Delete resource?') && act(api('/resources/' + x._id, 'DELETE'))}>Delete</button></div></div>)}</div>
  </>;
}
