import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = name => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      // The viewer and its credits page.
      input: { index: page('index.html'), credits: page('credits.html') },
      // Cache the generated cut lines and roof profiles separately from the viewer.
      output: { codeSplitting: { groups: [{ name: 'landmark-data', test: /[/\\]src[/\\][^/\\]+\.json$/ }] } }
    }
  }
});
