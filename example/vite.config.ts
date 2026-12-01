import { defineConfig } from 'vite'

// 兼容 SolidJS 1.x (vite-plugin-solid) 和 2.x (@solidjs/vite-plugin)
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
    build: {
      target: 'esnext',
    },
  }
})
