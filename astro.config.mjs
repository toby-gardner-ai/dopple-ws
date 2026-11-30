// @ts-check
import { defineConfig } from 'astro/config';

// When the site has a domain, set `site` to it (e.g. 'https://dopple.ai')
// so canonical and social-share URLs use it.
export default defineConfig({
  site: 'https://dopple-ws.yukipukibear.workers.dev',
  trailingSlash: 'ignore',
});
