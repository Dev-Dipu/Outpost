import { Portfolio } from '@/models/Portfolio'
import { Comment } from '@/models/Comment'

const SEED_PORTFOLIOS = [
  {
    slug: 'featured-kreo1st',
    x: 720,
    y: 255,
    width: 340,
    imageUrl: '/media/portfolio4.png',
    alt: 'kreo1st.app featured portfolio',
    label: 'kreo1st.app',
    creator: 'Marcus',
    url: 'https://kreo1st.app',
    isFeatured: true,
    appreciationCount: 242,
    comments: [
      { handle: '@xzy1', text: 'insane work, love the keyboard motion', timeLabel: '10:05 PM' },
      { handle: '@alex_ui', text: 'typography and spacing is super clean', timeLabel: '10:12 PM' },
      { handle: '@sarah.d', text: 'best product showcase on here', timeLabel: '10:22 PM' },
    ],
  },
  {
    slug: 'top-left-1',
    x: 60,
    y: 112,
    width: 225,
    imageUrl: '/media/portfolio5.png',
    alt: 'Genrage portfolio design',
    label: 'genrage.studio',
    creator: 'Alex',
    url: 'https://genrage.studio',
    appreciationCount: 182,
    comments: [
      { handle: '@xzy1', text: 'insane work, raw streetwear vibe', timeLabel: '09:14 PM' },
      { handle: '@jordan', text: 'love the bold display type', timeLabel: '09:30 PM' },
    ],
  },
  {
    slug: 'top-left-2',
    x: 360,
    y: 48,
    width: 170,
    imageUrl: '/media/portfolio3.png',
    alt: 'TTS portfolio design',
    label: 'ttsconsult.ae',
    creator: 'Daniel',
    url: 'https://ttsconsult.ae',
    appreciationCount: 132,
    comments: [
      { handle: '@chris.k', text: 'clean technical callouts', timeLabel: '08:40 PM' },
      { handle: '@taylor', text: 'minimal and sharp', timeLabel: '08:52 PM' },
    ],
  },
  {
    slug: 'top-center',
    x: 645,
    y: 42,
    width: 205,
    imageUrl: '/media/portfolio6.png',
    alt: 'Everdion portfolio design',
    label: 'everdion.co',
    creator: 'Sarah',
    url: 'https://everdion.co',
    appreciationCount: 156,
    comments: [
      { handle: '@xzy1', text: 'editorial grid looks fire', timeLabel: '09:05 PM' },
      { handle: '@sam_dev', text: 'love the lookbook layout', timeLabel: '09:18 PM' },
    ],
  },
  {
    slug: 'top-right-large',
    x: 1185,
    y: 42,
    width: 270,
    imageUrl: '/media/portfolio1.png',
    alt: 'Inskin portfolio design',
    label: 'inskin.ritual',
    creator: 'Chris',
    url: 'https://inskin.ritual',
    appreciationCount: 119,
    comments: [
      { handle: '@ryan', text: 'monochrome contrast is unreal', timeLabel: '07:45 PM' },
      { handle: '@jamie', text: 'super atmospheric hero', timeLabel: '08:10 PM' },
    ],
  },
  {
    slug: 'top-right-small',
    x: 1495,
    y: 155,
    width: 140,
    imageUrl: '/media/portfolio4.png',
    alt: 'Kreo Flux portfolio design',
    label: 'kreoflux.design',
    creator: 'Jordan',
    url: 'https://kreoflux.design',
    appreciationCount: 98,
    comments: [
      { handle: '@marcus', text: 'purple accents hit nice', timeLabel: '07:20 PM' },
    ],
  },
  {
    slug: 'mid-left-small',
    x: 56,
    y: 395,
    width: 162,
    imageUrl: '/media/portfolio1.png',
    alt: 'Inskin portfolio design',
    label: 'ritualform.io',
    creator: 'Taylor',
    url: 'https://ritualform.io',
    appreciationCount: 86,
    comments: [
      { handle: '@xzy1', text: 'clean framing around the bottle', timeLabel: '06:50 PM' },
    ],
  },
  {
    slug: 'mid-left-large',
    x: 292,
    y: 320,
    width: 256,
    imageUrl: '/media/portfolio6.png',
    alt: 'Everdion portfolio design',
    label: 'atelier-ever.com',
    creator: 'Sam',
    url: 'https://atelier-ever.com',
    appreciationCount: 72,
    comments: [
      { handle: '@alex_ui', text: 'nice pacing across the columns', timeLabel: '06:15 PM' },
    ],
  },
  {
    slug: 'mid-right-medium',
    x: 1275,
    y: 348,
    width: 228,
    imageUrl: '/media/portfolio5.png',
    alt: 'Genrage portfolio design',
    label: 'rawstreet.in',
    creator: 'Ryan',
    url: 'https://rawstreet.in',
    appreciationCount: 64,
    comments: [
      { handle: '@sarah.d', text: 'strong center composition', timeLabel: '05:55 PM' },
    ],
  },
  {
    slug: 'mid-right-small',
    x: 1480,
    y: 550,
    width: 160,
    imageUrl: '/media/portfolio6.png',
    alt: 'Everdion portfolio design',
    label: 'formgrid.design',
    creator: 'Jamie',
    url: 'https://formgrid.design',
    appreciationCount: 51,
    comments: [
      { handle: '@daniel', text: 'simple and effective', timeLabel: '05:30 PM' },
    ],
  },
  {
    slug: 'bottom-left-small',
    x: 88,
    y: 760,
    width: 232,
    imageUrl: '/media/portfolio4.png',
    alt: 'Kreo Flux portfolio design',
    label: 'tactilelab.app',
    creator: 'Marcus',
    url: 'https://tactilelab.app',
    appreciationCount: 112,
    comments: [
      { handle: '@xzy1', text: 'insane hardware render', timeLabel: '04:40 PM' },
    ],
  },
  {
    slug: 'bottom-left-medium',
    x: 365,
    y: 635,
    width: 226,
    imageUrl: '/media/portfolio3.png',
    alt: 'TTS portfolio design',
    label: 'costcraft.co',
    creator: 'Daniel',
    url: 'https://costcraft.co',
    appreciationCount: 94,
    comments: [
      { handle: '@chris.k', text: 'love the blueprint aesthetic', timeLabel: '04:12 PM' },
    ],
  },
  {
    slug: 'bottom-left-tiny',
    x: 515,
    y: 842,
    width: 165,
    imageUrl: '/media/portfolio1.png',
    alt: 'Inskin portfolio design',
    label: 'monolith.skin',
    creator: 'Chris',
    url: 'https://monolith.skin',
    appreciationCount: 77,
    comments: [
      { handle: '@jordan', text: 'super crisp serif pairing', timeLabel: '03:50 PM' },
    ],
  },
  {
    slug: 'bottom-center-large',
    x: 795,
    y: 640,
    width: 308,
    imageUrl: '/media/portfolio5.png',
    alt: 'Genrage portfolio design',
    label: 'genrage.archive',
    creator: 'Alex',
    url: 'https://genrage.archive',
    appreciationCount: 145,
    comments: [
      { handle: '@xzy1', text: 'heavy type goes hard', timeLabel: '03:20 PM' },
    ],
  },
  {
    slug: 'bottom-right-medium',
    x: 1180,
    y: 725,
    width: 248,
    imageUrl: '/media/portfolio3.png',
    alt: 'TTS portfolio design',
    label: 'structurals.ae',
    creator: 'Taylor',
    url: 'https://structurals.ae',
    appreciationCount: 68,
    comments: [
      { handle: '@sam_dev', text: 'clean gradient and HUD boxes', timeLabel: '02:45 PM' },
    ],
  },
  {
    slug: 'bottom-right-small',
    x: 1475,
    y: 835,
    width: 162,
    imageUrl: '/media/portfolio1.png',
    alt: 'Inskin portfolio design',
    label: 'kuro.botanical',
    creator: 'Jamie',
    url: 'https://kuro.botanical',
    appreciationCount: 59,
    comments: [
      { handle: '@ryan', text: 'zen vibe, really clean', timeLabel: '02:10 PM' },
    ],
  },
]

export async function ensureSeedPortfolios() {
  if (process.env.AUTO_SEED === 'false') return false
  const existingCount = await Portfolio.countDocuments()
  if (existingCount > 0) return false

  for (const item of SEED_PORTFOLIOS) {
    const portfolio = await Portfolio.create({
      slug: item.slug,
      x: item.x,
      y: item.y,
      width: item.width,
      imageUrl: item.imageUrl,
      alt: item.alt,
      label: item.label,
      creator: item.creator,
      url: item.url,
      isFeatured: Boolean(item.isFeatured),
      isSeed: true,
      appreciationCount: item.appreciationCount,
    })

    if (item.comments?.length) {
      const commentDocs = item.comments.map((c, index) => ({
        portfolioId: portfolio._id,
        handle: c.handle,
        text: c.text,
        timeLabel: c.timeLabel,
        isSeed: true,
        createdAt: new Date(Date.now() - index * 60_000),
      }))
      await Comment.insertMany(commentDocs)
    }
  }

  return true
}

export async function clearSeedPortfolios() {
  const portfolioRes = await Portfolio.deleteMany({ isSeed: true })
  const commentRes = await Comment.deleteMany({ isSeed: true })
  return {
    deletedPortfolios: portfolioRes.deletedCount,
    deletedComments: commentRes.deletedCount,
  }
}
