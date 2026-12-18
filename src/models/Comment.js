import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    handle: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    timeLabel: {
      type: String,
      default: '',
    },
    isSeed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
)

commentSchema.index({ portfolioId: 1, createdAt: -1 })

export const Comment =
  mongoose.models.Comment || mongoose.model('Comment', commentSchema)
