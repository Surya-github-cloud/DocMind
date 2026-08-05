import mongoose from 'mongoose';

const quizAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  generationId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIGeneration', required: true },
  answers: [{ questionIndex: Number, selectedAnswer: String, correct: Boolean }],
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  timeTakenSecs: { type: Number },
}, { timestamps: true });

quizAttemptSchema.index({ userId: 1, createdAt: -1 });
quizAttemptSchema.index({ generationId: 1 });

export default mongoose.model('QuizAttempt', quizAttemptSchema);
