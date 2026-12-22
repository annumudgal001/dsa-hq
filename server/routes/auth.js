import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';
import { auth, wrap, sign, cookieOpts } from '../middleware/auth.js';
const r = Router();
let fails = 0, until = 0;
r.post('/login', wrap(async (req, res) => {
  if (Date.now() < until) return res.status(429).json({ error: 'Too many attempts, wait 15 minutes' });
  const a = await Admin.findOne();
  const ok = await bcrypt.compare(String(req.body.password || ''), a.hash) && req.body.email === a.email;
  if (!ok) { if (++fails >= 5) { until = Date.now() + 9e5; fails = 0; } return res.status(401).json({ error: 'Wrong email or password' }); }
  fails = 0; sign(res, a); res.json({ ok });
}));
r.post('/logout', (req, res) => res.clearCookie('token', cookieOpts).json({ ok: true }));
r.get('/profile', auth, (req, res) => { const { name, tagline, status, email, leetcode, photo } = req.admin; res.json({ name, tagline, status, email, leetcode, photo }); });
r.patch('/profile/basic', auth, wrap(async (req, res) => {
  for (const k of ['name', 'tagline', 'status']) if (k in req.body) req.admin[k] = String(req.body[k]).slice(0, 120);
  await req.admin.save(); res.json({ ok: true });
}));
r.patch('/profile/account', auth, wrap(async (req, res) => {
  const a = req.admin, { email, leetcode, current, password } = req.body;
  if (!await bcrypt.compare(String(current || ''), a.hash)) return res.status(400).json({ error: 'Current password is wrong' });
  if (password && password.length < 10) return res.status(400).json({ error: 'New password needs 10+ characters' });
  const user = String(leetcode || '').trim().replace(/^.*leetcode\.com\/(u\/)?/, '').replace(/\/.*$/, '');
  if (user && !/^[\w-]+$/.test(user)) return res.status(400).json({ error: 'Enter your LeetCode username, not an email' });
  a.email = email || a.email; a.leetcode = user;
  if (password) { a.hash = await bcrypt.hash(password, 12); a.version++; }
  await a.save(); sign(res, a); res.json({ ok: true });
}));
export default r;
