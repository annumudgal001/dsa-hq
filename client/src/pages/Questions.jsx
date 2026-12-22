import { useState } from 'react';
import { CircleCheck, Circle, CircleDot, LayoutGrid, List, Plus, ChevronUp, Star } from 'lucide-react';
import { api, act, useData } from '../api';
import Chip from '../components/Chip';
import Companies from '../components/Companies';
import QuestionForm, { STATUS, FLAGS } from '../components/QuestionForm';
export default function Questions() {
  const [f, setF] = useState({ page: 1, limit: +localStorage.limit || 25 }), [edit, setEdit] = useState(null), [adding, setAdding] = useState(false), [view, setView] = useState(localStorage.view || 'list');
  const [data] = useData('/questions?' + new URLSearchParams(f));
  const [terms = []] = useData('/terms');
  const names = type => terms.filter(t => t.type === type).map(t => t.name);
  const filters = { difficulty: ['Easy', 'Medium', 'Hard'], status: STATUS, topic: names('topics'), pattern: names('patterns'), sheet: names('sources'), flag: FLAGS };
  const change = (k, v) => setF({ ...f, [k]: v, page: 1 });
  const pager = <div className="row between"><label>Show <select value={f.limit} onChange={e => { localStorage.limit = e.target.value; change('limit', +e.target.value); }}>{[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}</select></label>
    <div className="row"><button disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Previous</button><span>{f.page} / {data?.pages || 1}</span><button disabled={f.page >= data?.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next</button></div></div>;
  const flip = () => { const v = view === 'list' ? 'cards' : 'list'; localStorage.view = v; setView(v); };
  return <>
    <div className="row between"><h2>Questions ({data?.total ?? '…'})</h2><button onClick={flip}>{view === 'list' ? <><LayoutGrid size={16} /> Cards</> : <><List size={16} /> List</>}</button></div>
    <button className="wide" aria-expanded={adding} onClick={() => setAdding(!adding)}>{adding ? <ChevronUp size={16} /> : <Plus size={16} />} Add question</button>
    {adding && <QuestionForm inline terms={terms} onClose={() => setAdding(false)} onSave={body => act(api('/questions', 'POST', body)).then(() => setAdding(false))} />}
    <div className="row"><input placeholder="Search" onChange={e => change('search', e.target.value)} />
      {Object.entries(filters).map(([k, o]) => <select key={k} value={f[k] || ''} onChange={e => change(k, e.target.value)}><option value="">All {k}</option>{o.map(x => <option key={x}>{x}</option>)}</select>)}</div>
    {pager}
    <div className={view === 'list' ? 'table' : 'cards'}>{data?.items.map((q, i) => {
      const Icon = q.platformStatus === 'Accepted' || /^(Solved|Mastered)/.test(q.learningStatus) ? CircleCheck : q.learningStatus === 'Attempted' ? CircleDot : Circle;
      return <div className={view === 'list' ? 'qrow' : 'card qcard'} key={q._id}>
        <Icon size={18} className={'state ' + (Icon === CircleCheck ? 'done' : '')} aria-label={q.learningStatus} />
        <button className="link title" onClick={() => setEdit(q)}>{(f.page - 1) * f.limit + i + 1}. {q.title} {q.flags?.favourite && <Star size={14} />}</button>
        <div className="tags">{[...q.topics, ...q.patterns].map(n => <Chip key={n} name={n} />)}{FLAGS.filter(x => x !== 'favourite' && q.flags?.[x]).map(x => <Chip key={x} name={x} />)}</div>
        <div className="links">{q.platformLinks.filter(l => /^https?:/.test(l.url)).map(l => <a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.platform === 'LeetCode' ? 'LC' : l.platform === 'GeeksforGeeks' ? 'GFG' : 'Link'}</a>)}</div>
        <Companies list={q.companies} />
        <span className={'level ' + (q.difficulty || '')}>{q.difficulty === 'Medium' ? 'Med.' : q.difficulty || '—'}</span>
      </div>;
    })}</div>
    {data && !data.items.length && <p>No questions match.</p>}
    {pager}
    {edit && <QuestionForm question={edit} terms={terms} onClose={() => setEdit(null)}
      onSave={body => act(api('/questions/' + edit._id, 'PATCH', body)).then(() => setEdit(null))}
      onDelete={() => confirm('Delete this question?') && act(api('/questions/' + edit._id, 'DELETE')).then(() => setEdit(null))} />}
  </>;
}
