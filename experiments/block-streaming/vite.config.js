import { defaultClientConditions, defineConfig } from 'vite';

// Match the right-handed axes of the exported GLBs. Leave the normal viewer alone.
export default defineConfig({
  resolve: { conditions: ['babylon-lite-rh', ...defaultClientConditions] },
  optimizeDeps: { exclude: ['@babylonjs/lite'] },
  plugins: [{
    name: 'city-texture-encoding',
    configureServer(server) {
      // Let Chromium's network service inflate whole sheets. Keep raw
      // downloads, range requests and older preview bundles unchanged.
      server.middlewares.use('/out/block-streaming-city', (req, res, next) => {
        if (req.url.endsWith('.gz.bin?gzip') && !req.headers.range) res.setHeader('Content-Encoding', 'gzip');
        next();
      });
    },
  }],
});
