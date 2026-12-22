import jwt from 'jsonwebtoken';
import { Admin } from '../models/index.js';
export const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
export const cookieOpts = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' };
export const sign = (res, a) => res.cookie('token', jwt.sign({ v: a.version }, process.env.JWT_SECRET, { expiresIn: '7d' }), { ...cookieOpts, maxAge: 6048e5 });
export const auth = wrap(async (req, res, next) => {
  try {
    const { v } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    req.admin = await Admin.findOne();
    if (req.admin.version === v) return next();
  } catch {}
  res.status(401).json({ error: 'Login required' });
});
