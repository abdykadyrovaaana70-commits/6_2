import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RedTeam Auto CRM',
    short_name: 'RedTeam CRM',
    start_url: '/',
    display: 'standalone',
    background_color: '#080b13',
    theme_color: '#14b8a6',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
