import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Automatically inject <link rel="preload"> tags for bundled variable fonts
const preloadFontsPlugin = () => ({
  name: 'preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle) return html
      const tags = Object.keys(ctx.bundle)
        .filter((fileName) => /\.(woff2|ttf)$/i.test(fileName))
        .map((fileName) => ({
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: fileName.endsWith('.woff2') ? 'font/woff2' : 'font/ttf',
            href: `/${fileName}`,
            crossorigin: '',
          },
          injectTo: 'head',
        }))
      return { html, tags }
    },
  },
})

export default defineConfig({
  plugins: [react(), preloadFontsPlugin()],
  optimizeDeps: {
    exclude: ['fsevents']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'gsap-vendor': ['gsap', 'gsap/ScrollTrigger'],
        }
      },
      onwarn(warning, warn) {
        console.log('Warning:', warning);
        warn(warning);
      }
    }
  },
  server: {
    host: '0.0.0.0',
    hmr: {
      overlay: true
    }
  }
})
