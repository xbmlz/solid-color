import { describe, it, expect } from 'vitest'
import { createRoot } from 'solid-js'
import { mergeProps, createEffectWrite, createMemo, createSignal, onCleanup } from '../src/compat'

describe('compat.mergeProps', () => {
  it('should merge two objects', () => {
    const result = mergeProps({ a: 1, b: 2 }, { b: 3, c: 4 })
    expect(result).toEqual({ a: 1, b: 3, c: 4 })
  })

  it('should skip undefined values (1.x semantics)', () => {
    const result = mergeProps({ a: 1, b: 2 }, { b: undefined, c: 3 })
    expect(result).toEqual({ a: 1, b: 2, c: 3 })
  })

  it('should return source when no overrides', () => {
    const source = { a: 1, b: 2 }
    const result = mergeProps(source)
    expect(result).toBe(source)
  })

  it('should handle empty overrides', () => {
    const result = mergeProps({ a: 1 }, {})
    expect(result).toEqual({ a: 1 })
  })

  it('should not mutate source', () => {
    const source = { a: 1, b: 2 }
    mergeProps(source, { b: 3, c: 4 })
    expect(source).toEqual({ a: 1, b: 2 })
  })

  // 回归测试：早期实现用对象展开，会立即求值 props，导致响应式丢失
  it('should preserve getters so props stay reactive', () => {
    const [value, setValue] = createSignal(1)
    const props = {
      get color() {
        return value()
      },
    }

    const merged = mergeProps({ color: 'fallback', size: 10 }, props)

    expect(merged.color).toBe(1)
    setValue(2)
    expect(merged.color).toBe(2)
  })

  it('should preserve getters even when overrides contain undefined', () => {
    const [value, setValue] = createSignal('red')
    const props = {
      get color() {
        return value()
      },
      size: undefined as number | undefined,
    }

    const merged = mergeProps({ color: 'blue', size: 10 }, props)

    expect(merged.color).toBe('red')
    expect(merged.size).toBe(10)
    setValue('green')
    expect(merged.color).toBe('green')
  })
})

describe('compat.createEffectWrite', () => {
  // Solid 的 effect 会在 createRoot 回调结束时统一执行，
  // 因此断言要放在 root 外部，避免读到空数组。
  it('should call write when compute value changes', () => {
    const [sig, setSig] = createSignal(1)
    const calls: number[] = []

    let dispose!: () => void
    createRoot((d) => {
      dispose = d
      createEffectWrite(
        () => sig(),
        (value) => calls.push(value),
      )
    })

    expect(calls).toEqual([1])

    setSig(2)
    expect(calls).toEqual([1, 2])

    dispose()
  })

  it('should not call write when compute value is unchanged', () => {
    const [sig, setSig] = createSignal(1)
    const calls: number[] = []

    let dispose!: () => void
    createRoot((d) => {
      dispose = d
      createEffectWrite(
        () => sig(),
        (value) => calls.push(value),
      )
    })

    setSig(1)
    expect(calls).toEqual([1])

    dispose()
  })

  it('should handle object values', () => {
    const [sig, setSig] = createSignal({ count: 0 })
    const calls: number[] = []

    let dispose!: () => void
    createRoot((d) => {
      dispose = d
      createEffectWrite(
        () => sig(),
        (value) => calls.push(value.count),
      )
    })

    expect(calls).toEqual([0])

    setSig({ count: 5 })
    expect(calls).toEqual([0, 5])

    dispose()
  })
})

describe('compat.createMemo', () => {
  it('should derive value from signal', () => {
    const [sig, setSig] = createSignal(2)
    const doubled = createMemo(() => sig() * 2)

    expect(doubled()).toBe(4)

    setSig(5)
    expect(doubled()).toBe(10)
  })

  it('should track multiple dependencies', () => {
    const [a, setA] = createSignal(1)
    const [b, setB] = createSignal(2)
    const sum = createMemo(() => a() + b())

    expect(sum()).toBe(3)

    setA(10)
    expect(sum()).toBe(12)

    setB(20)
    expect(sum()).toBe(30)
  })
})

describe('compat.onCleanup', () => {
  it('should call cleanup on scope disposal', () => {
    let cleaned = false

    createRoot((dispose) => {
      onCleanup(() => {
        cleaned = true
      })
      dispose()
    })

    expect(cleaned).toBe(true)
  })
})
