/**
 * SolidJS 1.x / 2.x compatibility layer
 *
 * SolidJS 2.x 破坏性变更：
 * - mergeProps 移除，替换为 merge（undefined 是显式覆盖，而 1.x 会跳过 undefined）
 * - JSX 命名空间从 solid-js 迁移到 @solidjs/web
 * - createEffect 拆分为 compute + effect 两阶段，compute 阶段禁止写 signal
 * - createEffect 的依赖数组参数移除
 * - onMount 移除
 * - batch 移除
 *
 * 本文件提供在 1.x 和 2.x 下均可工作的兼容实现。
 */

import * as solid from 'solid-js'

const solidNs = solid as Record<string, any>

// ── 版本检测 ──────────────────────────────────────────────────
// SolidJS 2.x 导出了 merge（替代 mergeProps），1.x 没有
const isSolid2 = typeof solidNs.merge === 'function'

// ── mergeProps 兼容 ──────────────────────────────────────────────
// 1.x: mergeProps(defaults, overrides)，overrides 中 undefined 视为"未提供"
// 2.x: merge(defaults, overrides)，undefined 是显式覆盖
//
// 关键：必须保留 getter，否则会立即求值 props，导致响应式丢失。
// 因此这里把工作委托给运行时自身的 mergeProps/merge，只额外处理
// undefined 语义差异。

const runtimeMerge: (...sources: any[]) => any =
  typeof solidNs.mergeProps === 'function' ? solidNs.mergeProps : solidNs.merge

export function mergeProps<A extends object, B extends object>(defaults: A, overrides?: B): A & B {
  if (!overrides) return defaults as A & B
  // 不做任何取值探测：props 的每个字段都是 getter，一旦提前读取就会
  // 在 Provider 建立之前实例化 children，导致 useContext 取不到上下文。
  // 直接交给运行时，1.x 的"跳过 undefined"语义与 2.x 的 merge 语义各自生效。
  return runtimeMerge(defaults, overrides) as A & B
}

// ── CSSProperties 类型兼容 ──────────────────────────────────────
// 1.x: JSX.CSSProperties 从 solid-js 导出
// 2.x: JSX 命名空间迁移到 @solidjs/web
// 取值不含 null，否则赋给 solid 的 JSX.CSSProperties 会类型不兼容
export type CSSProperties = Record<string, string | number | undefined>

// ── JSX.Element 兼容 ──────────────────────────────────────────
// 1.x: JSX.Element;  2.x: 位于 @solidjs/web 的 JSX 命名空间
// Solid 的 JSX.Element 包含 Node / Node[] / undefined / 函数等，
// 跨版本无法用统一的具体类型表达，这里退化为 any，
// 以免发布的 d.ts 反向依赖某个版本的 JSX 定义。

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type VNode = any

// ── createEffect 兼容 ───────────────────────────────────────────
// write-back 模式：需要读取一个值并把结果写回 signal。
// 1.x: createEffect(fn) — 单函数，effect 内可写 signal
// 2.x: createEffect(compute, effect) — 两阶段，只有 effect 阶段可写

export function createEffectWrite<T>(compute: () => T, write: (value: T) => void) {
  if (isSolid2) {
    solidNs.createEffect(compute, write)
  } else {
    solidNs.createEffect(() => {
      write(compute())
    })
  }
}

// ── 透传 ──────────────────────────────────────────────────────
// 注意：不要 re-export onMount —— solid-js 2.x 已移除该 API，
// 对不存在的具名导出做 re-export 会在 2.x 下直接抛错。
export { createMemo, onCleanup, createSignal } from 'solid-js'
