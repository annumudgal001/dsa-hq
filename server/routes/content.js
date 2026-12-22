import { Router } from 'express';
import * as questions from '../controllers/questions.js';
import * as terms from '../controllers/terms.js';
import { crud } from '../controllers/crud.js';
import { Note, Resource } from '../models/index.js';
import { getStats } from '../services/stats.js';
import { wrap } from '../middleware/auth.js';
const r = Router();
const all = { questions, terms, notes: crud(Note, ['title', 'category', 'body']), resources: crud(Resource, ['title', 'description', 'type', 'url', 'tags', 'question']) };
for (const [name, c] of Object.entries(all)) {
  r.route('/' + name).get(c.list).post(c.create);
  r.route(`/${name}/:id`).patch(c.update).delete(c.remove);
}
r.get('/stats', wrap(async (req, res) => res.json(await getStats())));
r.put('/photo', wrap(async (req, res) => {
  const photo = String(req.body.photo || '');
  if (photo && !/^data:image\/jpeg;base64,/.test(photo)) return res.status(400).json({ error: 'Invalid image' });
  req.admin.photo = photo; await req.admin.save(); res.json({ ok: true });
}));
export default r;
