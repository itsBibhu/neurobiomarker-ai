import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NeuroBioMarker AI | AI-Powered Neuroinformatics Platform',
  description: 'Advanced biomarker discovery platform for neurological diseases. Upload RNA-seq or microarray data to instantly receive disease predictions, biomarker candidates, and comprehensive visualizations.',
  keywords: ['neuroinformatics', 'biomarker discovery', 'RNA-seq analysis', 'Alzheimer\'s', 'Parkinson\'s', 'ALS', 'Huntington\'s', 'bioinformatics', 'machine learning'],
  authors: [{ name: 'NeuroBioMarker AI' }],
  generator: 'Next.js',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'NeuroBioMarker AI | AI-Powered Neuroinformatics Platform',
    description: 'Advanced biomarker discovery platform for neurological diseases',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0b14',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
