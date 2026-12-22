import express from 'express';
import cookie from 'cookie-parser';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Admin } from './models/index.js';
import { auth, wrap } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import content from './routes/content.js';
import { importSolved } from './services/importSolved.js';
import { sync, allowance, autoSync } from './services/leetcode.js';
const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET, CRON_SECRET, PORT = 5000, NODE_ENV } = process.env;
if (!MONGODB_URI || !(JWT_SECRET?.length >= 32)) throw new Error('Set MONGODB_URI and a JWT_SECRET of 32+ characters');
await mongoose.connect(MONGODB_URI);
if (!await Admin.exists({})) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');
  await Admin.create({ email: ADMIN_EMAIL, hash: await bcrypt.hash(ADMIN_PASSWORD, 12), leetcode: 'AkshitMudgal001' });
}
const app = express();
if (NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(cookie());
app.post('/api/import-leetcode', auth, express.json({ limit: '10mb' }), wrap(async (req, res) => res.json(await importSolved(req.body))));
app.use(express.json({ limit: '200kb' }));
app.post('/api/cron', wrap(async (req, res) => {
  if (!CRON_SECRET || req.get('x-cron-secret') !== CRON_SECRET) return res.sendStatus(403);
  res.json(await sync());
}));
app.use('/api', authRoutes);
app.use('/api', auth, content);
app.get('/api/sync', (req, res) => res.json(allowance(req.admin)));
app.post('/api/sync', wrap(async (req, res) => res.json(await sync())));
app.use(express.static('dist'));
app.use((err, req, res, next) => res.status(400).json({ error: err.code === 11000 ? 'That already exists' : 'Request failed: check the values' }));
app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
const tick = () => autoSync().catch(e => console.error(e.message));
tick(); setInterval(tick, 10 * 6e4);
