import Question from '../models/Question.js';
import { Term } from '../models/index.js';
import { wrap } from '../middleware/auth.js';
const pick = (b, keys) => Object.fromEntries(keys.filter(k => k in b).map(k => [k, b[k]]));
export const list = wrap(async (req, res) => res.json(await Term.find().sort('name')));
export const create = wrap(async (req, res) => {
  const t = pick(req.body, ['name', 'type']);
  res.json(await Term.findOneAndUpdate(t, t, { upsert: true, new: true, runValidators: true }));
});
export const update = wrap(async (req, res) => {
  const t = await Term.findById(req.params.id), name = String(req.body.name || '').trim(), old = t.name;
  if (!name || name === old) return res.json(t);
  if (t.type === 'sources') {
    await Question.updateMany({ 'sources.name': { $all: [old, name] } }, { $pull: { sources: { name: old } } });
    await Question.updateMany({ 'sources.name': old }, { $set: { 'sources.$[s].name': name } }, { arrayFilters: [{ 's.name': old }] });
  } else {
  await Question.updateMany({ [t.type]: old }, { $addToSet: { [t.type]: name } });
  await Question.updateMany({ [t.type]: old }, { $pull: { [t.type]: old } });
  }
  if (await Term.exists({ name, type: t.type })) await t.deleteOne(); else { t.name = name; await t.save(); }
  res.json({ ok: true });
});
export const remove = wrap(async (req, res) => {
  const t = await Term.findByIdAndDelete(req.params.id);
  if (t) await Question.updateMany({}, { $pull: t.type === 'sources' ? { sources: { name: t.name } } : { [t.type]: t.name } });
  res.json({ ok: true });
});
