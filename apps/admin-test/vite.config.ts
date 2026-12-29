import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { mercurDashboardPlugin } from '@mercurjs/dashboard-sdk/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl =
    env.VITE_MERCUR_BACKEND_URL || env.MERCUR_BACKEND_URL
  const vendorUrl =
    env.VITE_MERCUR_VENDOR_URL || env.MERCUR_VENDOR_URL

  return {
    plugins: [
      react(),
      mercurDashboardPlugin({
        medusaConfigPath: '../panel-build-config.ts',
        i18n: { defaultLanguage: 'fa' },
        name: 'darkhast.ir',
        logo: '/dashboard/logo.svg',
        topbar: { feedback: false, version: false },
        // '' = the origin the panel is opened from (the dev server keeps localhost:9000).
        backendUrl: backendUrl || (mode === 'production' ? '' : undefined),
        ...(vendorUrl ? { vendorUrl } : {}),
      }),
      // The panel calls the origin it is opened from; nothing is baked in.
      { name: 'same-origin-api', config: () => ({ define: { __BACKEND_URL__: 'window.location.origin' } }) },
    ],
  }
})
