import mongoose from 'mongoose';

const aiGenerationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    default: null,
  },
  type: {
    type: String,
    enum: ['quiz', 'flashcard', 'mindmap', 'recap', 'quick_revise', 'chat', 'qa', 'diagram'],
    required: true,
    index: true,
  },
  title: { type: String, default: '' },
  content: { type: mongoose.Schema.Types.Mixed, required: true },
  metadata: {
    model: { type: String },
    provider: { type: String, enum: ['gemini', 'ollama'] },
    tokensUsed: { type: Number },
    processingTimeMs: { type: Number },
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Compound indexes for common queries
aiGenerationSchema.index({ userId: 1, type: 1, createdAt: -1 });
aiGenerationSchema.index({ userId: 1, documentId: 1 });

export default mongoose.model('AIGeneration', aiGenerationSchema);
