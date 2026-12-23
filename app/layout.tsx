import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/layout/Header'

const inter = Inter({ subsets: ['latin'] })

export const viewport = {
  themeColor: '#fafbf8',
  viewportFit: 'cover',
}

export const metadata = {
  title: 'CWB Pocket | Guia de Curitiba',
  description: 'Descubra Curitiba e planeje roteiros a pé pela cidade.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <Header />
        {children}
      </body>
    </html>
  )
}
