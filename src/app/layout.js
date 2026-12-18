import { Instrument_Serif, Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['italic'],
  variable: '--font-editorial',
})

export const metadata = {
  title: 'Outpost',
  description: 'Curated portfolio canvas and leaderboard',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`}>
      <body className="bg-[#000000] text-[#FFFFFF] font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
