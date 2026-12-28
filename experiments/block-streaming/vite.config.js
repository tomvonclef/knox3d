import { defaultClientConditions, defineConfig } from 'vite';

// Match the right-handed axes of the exported GLBs. Leave the normal viewer alone.
export default defineConfig({
  resolve: { conditions: ['babylon-lite-rh', ...defaultClientConditions] },
  optimizeDeps: { exclude: ['@babylonjs/lite'] },
});
