import { describe, it, expect } from 'vitest'
import {
  simpleCheckForValidColor,
  toState,
  isValidHex,
  getContrastingColor,
  red,
  isvalidColorString,
} from '../src/helpers/color'

describe('simpleCheckForValidColor', () => {
  it('should return data for valid rgb color', () => {
    const result = simpleCheckForValidColor({ r: 255, g: 0, b: 0 })
    expect(result).toEqual({ r: 255, g: 0, b: 0 })
  })

  it('should return data for valid hsl color', () => {
    const result = simpleCheckForValidColor({ h: 120, s: 50, l: 50 })
    expect(result).toEqual({ h: 120, s: 50, l: 50 })
  })

  it('should return data for valid hsv color', () => {
    const result = simpleCheckForValidColor({ h: 120, s: 50, v: 50 })
    expect(result).toEqual({ h: 120, s: 50, v: 50 })
  })

  // simpleCheckForValidColor 只校验"有值"的字段（0 / NaN 是 falsy，会被跳过），
  // 因此 NaN、0 不会让校验失败，函数原样返回 data。
  it('should pass through when every provided value is falsy (0 / NaN)', () => {
    const data = { r: NaN, g: 0, b: 0 }
    expect(simpleCheckForValidColor(data)).toBe(data)
  })

  it('should return false when a provided value is not numeric', () => {
    expect(simpleCheckForValidColor({ r: 'abc' })).toBe(false)
  })

  it('should pass through an empty object (nothing to validate)', () => {
    const data = {}
    expect(simpleCheckForValidColor(data)).toBe(data)
  })

  it('should handle percentage values for s and l', () => {
    const result = simpleCheckForValidColor({ h: 120, s: '50%', l: '50%' })
    expect(result).toEqual({ h: 120, s: '50%', l: '50%' })
  })
})

describe('toState', () => {
  it('should convert hex string to ColorResult', () => {
    const result = toState('#ff0000')
    expect(result.hex).toBe('#ff0000')
    expect(result.rgb).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(result.hsl.h).toBe(0)
    expect(result.hsv.h).toBe(0)
  })

  it('should convert rgb object to ColorResult', () => {
    const result = toState({ r: 0, g: 255, b: 0 })
    expect(result.hex).toBe('#00ff00')
    expect(result.rgb).toEqual({ r: 0, g: 255, b: 0, a: 1 })
  })

  it('should convert hsl object to ColorResult', () => {
    const result = toState({ h: 120, s: 1, l: 0.5 })
    expect(result.hex).toBe('#00ff00')
  })

  it('should preserve oldHue when s=0', () => {
    const result = toState({ h: 200, s: 0, l: 0.5 }, 120)
    expect(result.hsl.h).toBe(120)
    expect(result.hsv.h).toBe(120)
  })

  it('should return transparent for fully transparent black', () => {
    const result = toState({ r: 0, g: 0, b: 0, a: 0 })
    expect(result.hex).toBe('transparent')
  })

  it('should preserve oldHue from data when available', () => {
    const result = toState({ h: 200, s: 0, l: 0.5 })
    expect(result.oldHue).toBe(200)
  })
})

describe('isValidHex', () => {
  it('should return true for valid 6-digit hex', () => {
    expect(isValidHex('#ff0000')).toBe(true)
    expect(isValidHex('ff0000')).toBe(true)
  })

  it('should return true for transparent', () => {
    expect(isValidHex('transparent')).toBe(true)
  })

  // 源码只禁用了 hex4 / hex8，hex3 仍然可用
  it('should allow hex3', () => {
    expect(isValidHex('#f00')).toBe(true)
  })

  it('should return false for hex4 (disabled)', () => {
    expect(isValidHex('#ff00')).toBe(false)
  })

  it('should return false for hex8 (disabled)', () => {
    expect(isValidHex('#ff000080')).toBe(false)
  })

  it('should return false for invalid hex', () => {
    expect(isValidHex('#gg0000')).toBe(false)
    expect(isValidHex('')).toBe(false)
  })
})

describe('getContrastingColor', () => {
  it('should return #000 for light colors', () => {
    expect(getContrastingColor('#ffffff')).toBe('#000')
  })

  it('should return #fff for dark colors', () => {
    expect(getContrastingColor('#000000')).toBe('#fff')
  })

  it('should return #fff for null input', () => {
    expect(getContrastingColor(null)).toBe('#fff')
  })

  it('should return rgba for transparent', () => {
    expect(getContrastingColor({ r: 0, g: 0, b: 0, a: 0 })).toBe('rgba(0,0,0,0.4)')
  })
})

describe('red (test fixture)', () => {
  it('should have correct color values', () => {
    expect(red.hex).toBe('#ff0000')
    expect(red.rgb).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(red.hsl).toEqual({ a: 1, h: 0, l: 0.5, s: 1 })
    expect(red.hsv).toEqual({ h: 0, s: 1, v: 1, a: 1 })
  })
})

describe('isvalidColorString', () => {
  it('should validate rgb string', () => {
    expect(isvalidColorString('0, 255, 0', 'rgb')).toBe(true)
  })

  it('should validate hsl string', () => {
    expect(isvalidColorString('120, 100%, 50%', 'hsl')).toBe(true)
  })

  it('should validate hsv string', () => {
    expect(isvalidColorString('120, 100%, 100%', 'hsv')).toBe(true)
  })

  // tinycolor 对数值范围较宽松（会钳制），'999, 999, 999' 仍被判定为合法
  it('should reject a non-color string', () => {
    expect(isvalidColorString('nope', 'rgb')).toBe(false)
  })
})

describe('toState with hexWithAlpha', () => {
  const halfRed = { r: 255, g: 0, b: 0, a: 0.5 }

  it('should keep 6-digit hex by default, dropping alpha', () => {
    expect(toState(halfRed).hex).toBe('#ff0000')
  })

  it('should emit 8-digit hex when enabled and alpha < 1', () => {
    // 0.5 * 255 = 127.5 -> 0x80
    expect(toState(halfRed, undefined, true).hex).toBe('#ff000080')
  })

  it('should keep 6-digit hex when alpha is 1 even if enabled', () => {
    expect(toState({ r: 255, g: 0, b: 0, a: 1 }, undefined, true).hex).toBe('#ff0000')
  })

  it('should parse an 8-digit input back into alpha', () => {
    const result = toState({ hex: '#ff000080' })
    expect(result.rgb.a).toBeCloseTo(0.5, 2)
    expect(result.hex).toBe('#ff0000')
    expect(toState({ hex: '#ff000080' }, undefined, true).hex).toBe('#ff000080')
  })

  it('should still report fully transparent black as transparent', () => {
    expect(toState({ r: 0, g: 0, b: 0, a: 0 }).hex).toBe('transparent')
    expect(toState({ r: 0, g: 0, b: 0, a: 0 }, undefined, true).hex).toBe('transparent')
  })
})

describe('isValidHex with hexWithAlpha', () => {
  it('should reject 8-digit hex by default', () => {
    expect(isValidHex('#ff000080')).toBe(false)
    expect(isValidHex('ff000080')).toBe(false)
  })

  it('should accept 8-digit hex when enabled', () => {
    expect(isValidHex('#ff000080', true)).toBe(true)
    expect(isValidHex('ff000080', true)).toBe(true)
  })

  it('should still reject hex4 in both modes', () => {
    expect(isValidHex('#ff00')).toBe(false)
    expect(isValidHex('#ff00', true)).toBe(false)
  })

  it('should still reject malformed 8-digit hex when enabled', () => {
    expect(isValidHex('#ff0000zz', true)).toBe(false)
    expect(isValidHex('#ff00080', true)).toBe(false)
  })
})
