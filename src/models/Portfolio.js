import mongoose from 'mongoose'

const portfolioSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    creator: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
      index: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    social: {
      type: String,
      default: '',
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    alt: {
      type: String,
      default: '',
      trim: true,
    },
    x: {
      type: Number,
      required: true,
    },
    y: {
      type: Number,
      required: true,
    },
    width: {
      type: Number,
      default: 220,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isSeed: {
      type: Boolean,
      default: false,
    },
    appreciationCount: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

portfolioSchema.index({ appreciationCount: -1, createdAt: 1 })

export const Portfolio =
  mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema)
