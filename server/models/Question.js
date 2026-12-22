import mongoose from 'mongoose';
const { Schema } = mongoose;
const approach = new Schema({ name: { type: String, required: true }, date: Date, timeComplexity: String, spaceComplexity: String, explanation: String });
const schema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
  topics: [String], patterns: [String],
  sources: [{ _id: false, name: String, section: String, url: String, description: String }],
  platformLinks: [{ _id: false, platform: String, platformId: String, slug: String, url: String }],
  resources: [{ _id: false, type: { type: String }, title: String, url: String }],
  learningStatus: { type: String, default: 'Not Started', enum: ['Not Started', 'Attempted', 'Solved with Help', 'Solved Independently', 'Mastered'] },
  platformStatus: { type: String, default: 'Unknown', enum: ['Unsolved', 'Accepted', 'Unknown'] },
  flags: { favourite: Boolean, highPriority: Boolean, interview: Boolean, frequentlyAsked: Boolean, bookmarked: Boolean },
  approaches: [approach],
  notes: String,
  companies: [{ _id: false, name: String, frequency: Number }],
  revision: { last: Date, next: Date, note: String }
}, { timestamps: true });
export default mongoose.model('Question', schema);
