import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CWB Pocket',
    short_name: 'CWB Pocket',
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafbf8',
    theme_color: '#106047',
    icons: [192, 512].map(size => ({
      src: '/compass-' + size + '.png',
      sizes: size + 'x' + size,
      type: 'image/png',
    })),
  }
}
