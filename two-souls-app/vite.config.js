import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const localApiModule = new URL('./api/index.js', import.meta.url).href

function localVercelApi() {
  return {
    name: 'local-vercel-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api')) return next()
        try {
          const chunks = []
          let length = 0
          for await (const chunk of req) {
            length += chunk.length
            if (length > 4_500_000) throw Object.assign(new Error('This request is too large.'), { status: 413 })
            chunks.push(chunk)
          }
          const origin = `http://${req.headers.host || 'localhost:5173'}`
          const request = new Request(new URL(req.url, origin), {
            method: req.method,
            headers: req.headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          })
          const api = await import(localApiModule)
          const response = await api.default.fetch(request)
          res.statusCode = response.status
          for (const [name, value] of response.headers) {
            if (name !== 'set-cookie') res.setHeader(name, value)
          }
          const cookies = response.headers.getSetCookie?.() || []
          if (cookies.length) res.setHeader('set-cookie', cookies)
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          console.error(error)
          res.statusCode = Number.isInteger(error?.status) ? error.status : 500
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: error?.message || 'Local API request failed.' }))
        }
      })
    },
  }
}

// Link previews (WhatsApp, Instagram, Facebook, X) and search engines need
// absolute URLs, so they are written at build time for the deployed origin.
function siteOrigin() {
  const configured = process.env.APP_URL && !/localhost|127\.0\.0\.1/.test(process.env.APP_URL) ? process.env.APP_URL : ''
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  return (configured || (vercel ? `https://${vercel}` : 'https://two-souls-mu.vercel.app')).replace(/\/+$/, '')
}

const PUBLIC_PAGES = ['/', '/shop', '/about', '/policies', '/track']

function seoFiles() {
  const origin = siteOrigin()
  const escape = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return {
    name: 'two-souls-seo',
    transformIndexHtml() {
      const title = 'Two Souls — Two Hearts, One Fragrance'
      const description = 'Two Souls. Two hearts, one fragrance. Explore a cinematic world of oud, florals, and fresh compositions, bottled in Pakistan.'
      const meta = (attribute, key, content) => ({ tag: 'meta', attrs: { [attribute]: key, content }, injectTo: 'head' })
      return [
        meta('property', 'og:type', 'website'),
        meta('property', 'og:site_name', 'Two Souls'),
        meta('property', 'og:title', escape(title)),
        meta('property', 'og:description', escape(description)),
        meta('property', 'og:url', `${origin}/`),
        meta('property', 'og:image', `${origin}/og-image.jpg`),
        meta('property', 'og:image:width', '1200'),
        meta('property', 'og:image:height', '630'),
        meta('property', 'og:image:alt', 'The Two Souls Noir Oud eau de parfum bottle'),
        meta('property', 'og:locale', 'en_PK'),
        meta('name', 'twitter:card', 'summary_large_image'),
        meta('name', 'twitter:title', escape(title)),
        meta('name', 'twitter:description', escape(description)),
        meta('name', 'twitter:image', `${origin}/og-image.jpg`),
      ]
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /checkout\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`,
      })
      const urls = PUBLIC_PAGES.map((path) => `  <url><loc>${origin}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Keep the source alias independent of the hosting provider's dev tooling.
  base: '/',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    localVercelApi(),
    seoFiles(),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Vite builds the browser bundle; Vercel packages api/index.js separately.
    sourcemap: false,
    manifest: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/, priority: 20 },
            { name: 'animation', test: /[\\/]node_modules[\\/]animejs[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
});
