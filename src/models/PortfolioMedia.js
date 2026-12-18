import mongoose from 'mongoose'

const portfolioMediaSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      default: null,
      index: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      default: '',
      trim: true,
    },
    contentType: {
      type: String,
      required: true,
      default: 'image/jpeg',
    },
    data: {
      type: Buffer,
      required: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

portfolioMediaSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export const PortfolioMedia =
  mongoose.models.PortfolioMedia ||
  mongoose.model('PortfolioMedia', portfolioMediaSchema)
