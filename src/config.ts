// Site-wide settings. Change these first.

export const SITE = {
  name: 'Dopple',
  // Used in search results and link previews.
  description:
    'Voice AI that learns your company’s words. Speech models trained for each of your people, with transcription on their Mac and updates that only ship if they score better on their own speech.',
  // The one action every page points to. Keep the label the same everywhere.
  cta: { label: 'Request a demo', href: '/demo/' },
  // Cloudflare Web Analytics token. Leave empty to turn analytics off.
  // Get one in the Cloudflare dashboard: Analytics & Logs → Web Analytics → Add a site.
  analyticsToken: '',
};

export const NAV = [
  { label: 'Your model', href: '/your-model/' },
  { label: 'Dictation', href: '/dictation/' },
  { label: 'Boardroom', href: '/boardroom/' },
  { label: 'About', href: '/about/' },
];
