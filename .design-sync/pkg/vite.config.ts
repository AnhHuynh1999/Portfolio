import { defineConfig, mergeConfig } from 'vite'
import base from '../../vite.config'

// Library build of the site's components for /design-sync. Run from the repo root:
// npx vite build -c .design-sync/pkg/vite.config.ts
export default mergeConfig(
  base,
  defineConfig({
    publicDir: false,
    build: {
      outDir: '.design-sync/pkg/dist',
      emptyOutDir: true,
      lib: { entry: '.design-sync/pkg/index.tsx', formats: ['es'], fileName: 'index', cssFileName: 'style' },
      rollupOptions: { external: [/^react($|\/)/, /^react-dom($|\/)/] }
    }
  })
)
