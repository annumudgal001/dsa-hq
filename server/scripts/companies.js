// Adds company tags from data/companies/<company>/all.csv. Safe to rerun.
import fs from 'node:fs';
import mongoose from 'mongoose';
import Question from '../models/Question.js';
const dir = 'data/companies', bySlug = {};
for (const d of fs.readdirSync(dir)) {
  if (!fs.existsSync(`${dir}/${d}/all.csv`)) continue;
  for (const line of fs.readFileSync(`${dir}/${d}/all.csv`, 'utf8').split('\n').slice(1)) {
    const slug = line.match(/problems\/([^/,]+)/)?.[1];
    if (slug) (bySlug[slug] ||= []).push({ name: d, frequency: parseFloat(line.trim().split(',').at(-1)) || 0 });
  }
}
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
const byTitle = Object.fromEntries(Object.keys(bySlug).map(s => [norm(s), s]));
await mongoose.connect(process.env.MONGODB_URI);
let n = 0;
for (const q of await Question.find({}, 'title platformLinks')) {
  const slug = q.platformLinks.find(l => bySlug[l.slug])?.slug || byTitle[norm(q.title)];
  if (!slug) continue;
  await Question.updateOne({ _id: q._id }, { companies: bySlug[slug].sort((a, b) => b.frequency - a.frequency) });
  n++;
}
console.log(`${n} questions tagged`);
await mongoose.disconnect();
