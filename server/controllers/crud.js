import { wrap } from '../middleware/auth.js';
export const crud = (Model, fields) => {
  const pick = b => Object.fromEntries(fields.filter(k => k in b).map(k => [k, b[k]]));
  return {
    list: wrap(async (req, res) => res.json(await Model.find().sort('-updatedAt'))),
    create: wrap(async (req, res) => res.json(await Model.create(pick(req.body)))),
    update: wrap(async (req, res) => res.json(await Model.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true }))),
    remove: wrap(async (req, res) => res.json(await Model.findByIdAndDelete(req.params.id)))
  };
};
