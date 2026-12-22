import { useState } from 'react';
import { api, act, useData } from '../api';
import Chip from '../components/Chip';
import QuestionForm, { STATUS, FLAGS } from '../components/QuestionForm';
export default function Questions() {
  const [f, setF] = useState({ page: 1 }), [edit, setEdit] = useState(null), [view, setView] = useState('list');
  const [data, reload] = useData('/questions?' + new URLSearchParams(f));
  const [terms = []] = useData('/terms');
  const [stats, restat] = useData('/stats');
  const done = () => { setEdit(null); reload(); restat(); };
  const names = type => terms.filter(t => t.type === type).map(t => t.name);
  const filters = { difficulty: ['Easy', 'Medium', 'Hard'], status: STATUS, topic: names('topics'), pattern: names('patterns'), sheet: stats?.sheet.map(s => s._id) || [], flag: FLAGS };
  return <>
    <div className="row"><h2>Questions ({data?.total ?? '…'})</h2><button onClick={() => setView(view === 'list' ? 'cards' : 'list')}>{view === 'list' ? 'Card view' : 'List view'}</button><button className="primary" onClick={() => setEdit({})}>Add question</button></div>
    <div className="row"><input placeholder="Search" onChange={e => setF({ ...f, search: e.target.value, page: 1 })} />
      {Object.entries(filters).map(([k, o]) => <select key={k} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value, page: 1 })}><option value="">All {k}</option>{o.map(x => <option key={x}>{x}</option>)}</select>)}</div>
    <div className={view}>{data?.items.map(q => <div className="card" key={q._id}>
      <button className="link" onClick={() => setEdit(q)}>{q.flags?.favourite && '★ '}{q.title}</button>
      <div className="row">{q.difficulty && <Chip name={q.difficulty} />}{[...q.topics, ...q.patterns].map(n => <Chip key={n} name={n} />)}{FLAGS.filter(x => q.flags?.[x]).map(x => <Chip key={x} name={x} />)}</div>
      <div className="row"><span>{q.learningStatus}</span>{q.platformLinks.filter(l => /^https?:/.test(l.url)).map(l => <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.platform}</a>)}</div>
    </div>)}</div>
    <div className="row"><button disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Previous</button>Page {f.page} of {data?.pages || 1}<button disabled={f.page >= data?.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next</button></div>
    {edit && <QuestionForm question={edit} terms={terms} onClose={() => setEdit(null)}
      onSave={body => act(api('/questions' + (edit._id ? '/' + edit._id : ''), edit._id ? 'PATCH' : 'POST', body)).then(done)}
      onDelete={edit._id && (() => confirm('Delete this question?') && act(api('/questions/' + edit._id, 'DELETE')).then(done))} />}
  </>;
}
