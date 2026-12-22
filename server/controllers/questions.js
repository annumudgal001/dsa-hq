import Question from '../models/Question.js';
import { Term } from '../models/index.js';
import { wrap } from '../middleware/auth.js';
const FIELDS = ['title', 'difficulty', 'topics', 'patterns', 'sources', 'platformLinks', 'learningStatus', 'flags', 'approaches', 'revision', 'notes'];
const pick = (b, keys) => Object.fromEntries(keys.filter(k => k in b).map(k => [k, b[k]]));
export const list = wrap(async (req, res) => {
  const q = req.query, f = {};
  if (q.search) f.title = new RegExp(String(q.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  for (const [p, field] of [['difficulty', 'difficulty'], ['status', 'learningStatus'], ['topic', 'topics'], ['pattern', 'patterns'], ['sheet', 'sources.name']]) if (q[p]) f[field] = String(q[p]);
  if (['favourite', 'highPriority', 'interview', 'frequentlyAsked', 'bookmarked'].includes(q.flag)) f['flags.' + q.flag] = true;
  const limit = [10, 25, 50, 100].includes(+q.limit) ? +q.limit : 25;
  const page = Math.max(1, parseInt(q.page) || 1);
  const [items, total] = await Promise.all([Question.find(f).sort({ createdAt: 1, _id: 1 }).skip((page - 1) * limit).limit(limit), Question.countDocuments(f)]);
  res.json({ items, total, pages: Math.ceil(total / limit) || 1 });
});
export const create = wrap(async (req, res) => {
  const slug = String(req.body.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  res.json(await Question.create({ ...pick(req.body, FIELDS), slug }));
});
export const update = wrap(async (req, res) => res.json(await Question.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true })));
export const remove = wrap(async (req, res) => res.json(await Question.findByIdAndDelete(req.params.id)));
