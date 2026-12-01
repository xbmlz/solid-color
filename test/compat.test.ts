import { describe, it, expect } from 'vitest'
import { createRoot, flush } from 'solid-js'
import {
  mergeProps,
  createEffectWrite,
  createMemo,
  createSignal,
  onCleanup,
} from '../src/compat'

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
})

describe('compat.createEffectWrite', () => {
  it('should call write when compute value changes', () => {
    const [sig, setSig] = createSignal(1)
    const calls: number[] = []

    createEffectWrite(
      () => sig(),
      (value) => {
        calls.push(value)
      },
    )

    expect(calls).toEqual([1])

    setSig(2)
    flush()
    expect(calls).toEqual([1, 2])
  })

  it('should not call write when compute value is same', () => {
    const [sig, setSig] = createSignal(1)
    const calls: number[] = []

    createEffectWrite(
      () => sig(),
      (value) => {
        calls.push(value)
      },
    )

    setSig(1) // same value
    flush()
    expect(calls).toEqual([1])
  })

  it('should handle object values', () => {
    const [sig, setSig] = createSignal({ count: 0 })
    const calls: number[] = []

    createEffectWrite(
      () => sig(),
      (value) => {
        calls.push(value.count)
      },
    )

    setSig({ count: 5 })
    flush()
    expect(calls).toEqual([0, 5])
  })
})

describe('compat.createMemo', () => {
  it('should derive value from signal', () => {
    const [sig, setSig] = createSignal(2)
    const doubled = createMemo(() => sig() * 2)

    expect(doubled()).toBe(4)

    setSig(5)
    flush()
    expect(doubled()).toBe(10)
  })

  it('should track dependencies', () => {
    const [a, setA] = createSignal(1)
    const [b, setB] = createSignal(2)
    const sum = createMemo(() => a() + b())

    expect(sum()).toBe(3)

    setA(10)
    flush()
    expect(sum()).toBe(12)

    setB(20)
    flush()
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
