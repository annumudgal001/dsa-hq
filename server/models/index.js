import mongoose from 'mongoose';
const model = (name, def) => mongoose.model(name, new mongoose.Schema(def, { timestamps: true }));
export const Term = model('Term', { name: { type: String, required: true, trim: true }, type: { type: String, enum: ['topics', 'patterns', 'sources'], required: true } });
export const Note = model('Note', { title: { type: String, required: true }, category: { type: String, default: 'General' }, body: String });
export const Admin = model('Admin', { email: String, name: String, hash: String, version: { type: Number, default: 0 }, leetcode: String, runs: [Date], lastSync: Date, lastResult: String, profile: Object, calendar: String, photo: String, tagline: String, status: String });
export const Resource = model('Resource', { title: { type: String, required: true }, description: String, type: { type: String, default: 'Other' }, url: { type: String, required: true, match: /^https?:\/\// }, tags: [String], question: String });
export const Submission = model('Submission', { submissionId: { type: String, unique: true }, slug: String, title: String, at: Date, question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' } });
