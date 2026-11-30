// Site-wide settings. Change these first.

export const SITE = {
  name: 'Dopple',
  // Used in search results and link previews.
  description:
    'Dopple trains speech models on your company’s own words, so what your team says comes back right the first time. Dictation and meeting notes for teams.',
  // The one action every page points to. Keep the label the same everywhere.
  cta: { label: 'Request a demo', href: '/demo/' },
  // Cloudflare Web Analytics token. Leave empty to turn analytics off.
  // Get one in the Cloudflare dashboard: Analytics & Logs → Web Analytics → Add a site.
  analyticsToken: '',
};

export const NAV = [
  { label: 'Dictation', href: '/dictation/' },
  { label: 'Boardroom', href: '/boardroom/' },
  { label: 'Training', href: '/training/' },
  { label: 'About', href: '/about/' },
];
