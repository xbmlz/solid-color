import { defineConfig } from 'vitest/config'

// 兼容 SolidJS 1.x (vite-plugin-solid) 和 2.x (@solidjs/vite-plugin)
// 优先使用 2.x，回退到 1.x
async function loadSolidPlugin(): Promise<any> {
  try {
    const mod = await import('@solidjs/vite-plugin')
    return mod.default
  } catch {
    const mod = await import('vite-plugin-solid')
    return mod.default
  }
}

export default defineConfig(async () => {
  const solidPlugin = await loadSolidPlugin()
  return {
    plugins: [solidPlugin()],
    test: {
      deps: {
        registerNodeLoader: true,
        inline: [/solid-js/],
      },
      environment: 'jsdom',
      globals: true,
      setupFiles: ['node_modules/@testing-library/jest-dom/extend-expect', './vitest.setup.ts'],
      transformMode: { web: [/\.[jt]sx?$/] },
    },
    resolve: {
      conditions: ['development', 'browser'],
    },
  }
})
