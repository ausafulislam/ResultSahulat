import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Result Sahulat',
    short_name: 'Result Sahulat',
    description:
      'Find your BSEK (Karachi Board) & BIEK (Intermediate Board) exam results instantly. Search by roll number, name, or institute code for Class 9, 10, 11, 12.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#3b82f6',
    orientation: 'any',
    launch_handler: {
      client_mode: 'navigate-existing',
    },
    categories: ['education', 'utilities'],
    lang: 'en',
    icons: [
      {
        src: '/favicon/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/favicon/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/favicon/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    screenshots: [],
  }
}
