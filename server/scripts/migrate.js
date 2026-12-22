// Merges overlapping topic/pattern names and builds the managed list. Safe to rerun.
import mongoose from 'mongoose';
import Question from '../models/Question.js';
import { Term } from '../models/index.js';
const groups = {
  topics: { Basics: ['Learn the Basics'], Arrays: ['Array', 'Arrays & Hashing'], Strings: ['String', 'Advanced Strings'], 'Linked Lists': ['Linked List'], 'Stack & Queue': ['Stack'], Heaps: ['Heap', 'HEAP', 'Heap / Priority Queue'], Graphs: ['Graph', 'GRAPHS', 'Advanced Graphs'], 'Binary Trees': ['Tree', 'Trees'], 'Dynamic Programming': ['DP (Dynamic Programming)', '1-D Dynamic Programming', '2-D Dynamic Programming'], 'Bit Manipulation': ['Binary-Bit Manipulation'], Intervals: ['Interval'], Hashing: ['Hash Maps'], 'Recursion & Backtracking': ['Recursion', 'Backtracking', 'Recursion and Backtracking'], 'Binary Search': [] },
  patterns: { 'Two Pointers': [], 'Sliding Window': [], 'Fast & Slow Pointers': ['Fast & Slow pointers'], "Kadane's Algorithm": ['Kadane'], 'Prefix Sum': ['PREFIX SUM'], 'Merge Intervals': [], 'Linked List Reversal': ['In-place Reversal of a LinkedList'] }
};
const map = {};
for (const [type, names] of Object.entries(groups)) for (const [name, old] of Object.entries(names)) for (const o of [name, ...old]) map[o] = [type, name];
await mongoose.connect(process.env.MONGODB_URI);
for (const q of await Question.find()) {
  const next = { topics: new Set(), patterns: new Set() };
  for (const type of ['topics', 'patterns']) for (const n of q[type]) { const [t, name] = map[n] || [type, n]; next[t].add(name); }
  await Question.updateOne({ _id: q._id }, { topics: [...next.topics], patterns: [...next.patterns] });
}
for (const type of ['topics', 'patterns']) {
  await Term.deleteMany({ type, name: { $nin: await Question.distinct(type) } });
  for (const name of await Question.distinct(type)) await Term.updateOne({ name, type }, {}, { upsert: true });
}
console.log('Topics and patterns merged');
await mongoose.disconnect();
