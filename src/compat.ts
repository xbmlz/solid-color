/**
 * SolidJS 1.x / 2.x compatibility layer
 *
 * SolidJS 2.x 破坏性变更：
 * - mergeProps 移除，替换为 merge（undefined 语义不同）
 * - JSX 命名空间从 solid-js 迁移到 @solidjs/web
 * - createEffect 拆分为 compute + effect 两阶段
 * - createEffect 的依赖数组参数移除
 * - batch 移除
 *
 * 本文件提供在 1.x 和 2.x 下均可工作的兼容实现。
 */

import * as solid from 'solid-js'

// ── 版本检测 ──────────────────────────────────────────────────
// SolidJS 2.x 导出了 merge（替代 mergeProps），1.x 没有
const isSolid2 = 'merge' in solid

// ── mergeProps 兼容 ──────────────────────────────────────────────
// SolidJS 1.x: mergeProps 从 solid-js 导出，undefined 值被跳过
// SolidJS 2.x: mergeProps 移除，merge 的 undefined 是显式覆盖
// 我们实现 1.x 语义，确保两个版本行为一致

export function mergeProps<T extends object>(source: T, overrides?: Partial<T>): T {
  if (!overrides) return source
  const result = { ...source } as Record<string, unknown>
  for (const key in overrides) {
    if (Object.prototype.hasOwnProperty.call(overrides, key)) {
      const value = (overrides as Record<string, unknown>)[key]
      if (value !== undefined) {
        result[key] = value
      }
    }
  }
  return result as T
}

// ── CSSProperties 类型兼容 ──────────────────────────────────────
// SolidJS 1.x: JSX.CSSProperties 从 solid-js 导出
// SolidJS 2.x: JSX 命名空间迁移到 @solidjs/web
// 库不应依赖渲染器专属类型，使用通用 CSS 属性类型

export type CSSProperties = Record<string, string | number | undefined | null>

// ── JSX.Element 兼容 ──────────────────────────────────────────
// SolidJS 1.x: JSX.Element 从 solid-js 导出
// SolidJS 2.x: JSX 命名空间迁移到 @solidjs/web
// 库不应依赖渲染器专属类型，使用通用 VNode 类型

export type VNode = Record<string, any>

// ── createEffect 兼容 ───────────────────────────────────────────
// write-back 模式：effect 内写 signal
// SolidJS 1.x: createEffect(fn) — 单函数，写 signal 可用
// SolidJS 2.x: createEffect(compute, effect) — 两阶段，effect 阶段可写

export function createEffectWrite<T>(compute: () => T, write: (value: T) => void) {
  if (isSolid2) {
    // SolidJS 2.x: 两阶段写法
    ;(solid as any).createEffect(compute, write)
  } else {
    // SolidJS 1.x: 单函数写法
    ;(solid as any).createEffect(() => {
      const value = compute()
      write(value)
    })
  }
}

// ── createEffect 依赖数组兼容 ──────────────────────────────────
// SolidJS 1.x: createEffect(fn, deps) — 依赖数组
// SolidJS 2.x: 依赖数组移除，用 createMemo 替代
// 对于纯推导场景，推荐直接用 createMemo

export { createMemo, onCleanup, onMount, onError, createSignal } from 'solid-js'
