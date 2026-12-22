import { Router } from 'express';
import Question from '../models/Question.js';
import { Term, Note } from '../models/index.js';
import { wrap } from '../middleware/auth.js';
const r = Router();
const FIELDS = ['title', 'difficulty', 'topics', 'patterns', 'sources', 'platformLinks', 'learningStatus', 'flags', 'approaches', 'revision', 'notes'];
const pick = (b, keys) => Object.fromEntries(keys.filter(k => k in b).map(k => [k, b[k]]));
r.get('/questions', wrap(async (req, res) => {
  const q = req.query, f = {};
  if (q.search) f.title = new RegExp(String(q.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  for (const [p, field] of [['difficulty', 'difficulty'], ['status', 'learningStatus'], ['topic', 'topics'], ['pattern', 'patterns'], ['sheet', 'sources.name']]) if (q[p]) f[field] = String(q[p]);
  if (['favourite', 'highPriority', 'interview', 'frequentlyAsked', 'bookmarked'].includes(q.flag)) f['flags.' + q.flag] = true;
  const page = Math.max(1, parseInt(q.page) || 1);
  const [items, total] = await Promise.all([Question.find(f).sort({ createdAt: 1, _id: 1 }).skip((page - 1) * 48).limit(48), Question.countDocuments(f)]);
  res.json({ items, total, pages: Math.ceil(total / 48) || 1 });
}));
r.post('/questions', wrap(async (req, res) => {
  const slug = String(req.body.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  res.json(await Question.create({ ...pick(req.body, FIELDS), slug }));
}));
r.patch('/questions/:id', wrap(async (req, res) => res.json(await Question.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true }))));
r.delete('/questions/:id', wrap(async (req, res) => res.json(await Question.findByIdAndDelete(req.params.id))));
r.get('/terms', wrap(async (req, res) => res.json(await Term.find().sort('name'))));
r.post('/terms', wrap(async (req, res) => {
  const t = pick(req.body, ['name', 'type']);
  res.json(await Term.findOneAndUpdate(t, t, { upsert: true, new: true, runValidators: true }));
}));
r.patch('/terms/:id', wrap(async (req, res) => {
  const t = await Term.findById(req.params.id), name = String(req.body.name || '').trim(), old = t.name;
  if (!name || name === old) return res.json(t);
  await Question.updateMany({ [t.type]: old }, { $addToSet: { [t.type]: name } });
  await Question.updateMany({ [t.type]: old }, { $pull: { [t.type]: old } });
  if (await Term.exists({ name, type: t.type })) await t.deleteOne(); else { t.name = name; await t.save(); }
  res.json({ ok: true });
}));
r.delete('/terms/:id', wrap(async (req, res) => {
  const t = await Term.findByIdAndDelete(req.params.id);
  if (t) await Question.updateMany({}, { $pull: { [t.type]: t.name } });
  res.json({ ok: true });
}));
const NOTE = ['title', 'category', 'body'];
r.get('/notes', wrap(async (req, res) => res.json(await Note.find().sort('-updatedAt'))));
r.post('/notes', wrap(async (req, res) => res.json(await Note.create(pick(req.body, NOTE)))));
r.patch('/notes/:id', wrap(async (req, res) => res.json(await Note.findByIdAndUpdate(req.params.id, pick(req.body, NOTE)))));
r.delete('/notes/:id', wrap(async (req, res) => res.json(await Note.findByIdAndDelete(req.params.id))));
r.get('/stats', wrap(async (req, res) => {
  const done = { $cond: [{ $or: [{ $in: ['$learningStatus', ['Solved with Help', 'Solved Independently', 'Mastered']] }, { $eq: ['$platformStatus', 'Accepted'] }] }, 1, 0] };
  const by = (field, unwind) => [...(unwind ? [{ $unwind: '$' + unwind }] : []), { $group: { _id: '$' + field, total: { $sum: 1 }, done: { $sum: done } } }, { $sort: { _id: 1 } }];
  const [s] = await Question.aggregate([{ $facet: { total: by('none'), difficulty: by('difficulty'), sheet: by('sources.name', 'sources'), topic: by('topics', 'topics'), pattern: by('patterns', 'patterns') } }]);
  res.json({ ...s, due: await Question.countDocuments({ 'revision.next': { $lte: new Date() } }) });
}));
export default r;
