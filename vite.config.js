import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
    // Cache the generated cut lines and roof profiles separately from the viewer.
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'landmark-data', test: /[/\\]src[/\\][^/\\]+\.json$/ }] } }
    }
  }
});
