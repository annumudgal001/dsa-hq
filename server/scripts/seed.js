// Inserts only new slugs, so rerunning never overwrites your progress or edits.
import fs from 'node:fs';
import mongoose from 'mongoose';
import Question from '../models/Question.js';
await mongoose.connect(process.env.MONGODB_URI);
const list = JSON.parse(fs.readFileSync('data/questions.json', 'utf8'));
const res = await Question.bulkWrite(list.map(q => ({ updateOne: { filter: { slug: q.slug }, update: { $setOnInsert: q }, upsert: true } })));
console.log(`inserted ${res.upsertedCount}, already present ${res.matchedCount}`);
await mongoose.disconnect();
