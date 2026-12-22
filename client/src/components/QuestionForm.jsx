import { useState } from 'react';
import Chip from './Chip';
export const STATUS = ['Not Started', 'Attempted', 'Solved with Help', 'Solved Independently', 'Mastered'];
export const FLAGS = ['favourite', 'highPriority', 'interview', 'frequentlyAsked', 'bookmarked'];
export default function QuestionForm({ question, terms, onSave, onClose, onDelete, inline }) {
  const [q, setQ] = useState({ title: '', learningStatus: 'Not Started', topics: [], patterns: [], sources: [], platformLinks: [], approaches: [], flags: {}, revision: {}, ...question });
  const [links, setLinks] = useState(q.platformLinks.map(l => l.url).join('\n'));
  const set = (k, v) => setQ({ ...q, [k]: v });
  const toggle = (k, v) => set(k, q[k].includes(v) ? q[k].filter(x => x !== v) : [...q[k], v]);
  const approach = (i, k, v) => set('approaches', q.approaches.map((a, j) => j === i ? { ...a, [k]: v } : a));
  const submit = e => {
    e.preventDefault();
    const platformLinks = links.split('\n').map(u => u.trim()).filter(u => /^https?:/.test(u)).map(url => q.platformLinks.find(l => l.url === url) || { url, slug: url.match(/problems\/([^/?]+)/)?.[1], platform: url.includes('leetcode') ? 'LeetCode' : url.includes('geeksforgeeks') ? 'GeeksforGeeks' : 'Link' });
    onSave({ ...q, difficulty: q.difficulty || null, platformLinks });
  };
  return (
    <div className={inline ? '' : 'modal'}><form className="card" onSubmit={submit}>
      <input required placeholder="Title" value={q.title} onChange={e => set('title', e.target.value)} />
      <div className="row">
        <select value={q.difficulty || ''} onChange={e => set('difficulty', e.target.value)}><option value="">Difficulty</option>{['Easy', 'Medium', 'Hard'].map(x => <option key={x}>{x}</option>)}</select>
        <select value={q.learningStatus} onChange={e => set('learningStatus', e.target.value)}>{STATUS.map(x => <option key={x}>{x}</option>)}</select>
        <label>Revise on <input type="date" value={q.revision?.next?.slice(0, 10) || ''} onChange={e => set('revision', { ...q.revision, next: e.target.value || null })} /></label>
      </div>
      <div className="row">{FLAGS.map(f => <label key={f}><input type="checkbox" checked={!!q.flags?.[f]} onChange={e => set('flags', { ...q.flags, [f]: e.target.checked })} /> {f}</label>)}</div>
      {['topics', 'patterns'].map(type => <div key={type}><b>{type}</b><div className="row">{terms.filter(t => t.type === type).map(t => <Chip key={t._id} name={t.name} on={q[type].includes(t.name)} onClick={() => toggle(type, t.name)} />)}</div></div>)}
      <textarea placeholder="Problem links, one per line" value={links} onChange={e => setLinks(e.target.value)} />
      <b>sheets</b><div className="row">{terms.filter(t => t.type === 'sources').map(t => <Chip key={t._id} name={t.name} on={q.sources.some(x => x.name === t.name)} onClick={() => set('sources', q.sources.some(x => x.name === t.name) ? q.sources.filter(x => x.name !== t.name) : [...q.sources, { name: t.name }])} />)}</div>
      {q.approaches.map((a, i) => <div className="row" key={i}>{['name', 'timeComplexity', 'spaceComplexity', 'explanation'].map(k => <input key={k} required={k === 'name'} placeholder={k} value={a[k] || ''} onChange={e => approach(i, k, e.target.value)} />)}<button type="button" onClick={() => set('approaches', q.approaches.filter((_, j) => j !== i))}>Remove</button></div>)}
      <button type="button" onClick={() => set('approaches', [...q.approaches, {}])}>Add approach</button>
      <textarea placeholder="My notes" value={q.notes || ''} onChange={e => set('notes', e.target.value)} />
      <div className="row"><button className="primary">Save</button><button type="button" onClick={onClose}>Cancel</button>{onDelete && <button type="button" onClick={onDelete}>Delete</button>}</div>
    </form></div>
  );
}
