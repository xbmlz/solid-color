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

  it('should return false for invalid color (NaN values)', () => {
    const result = simpleCheckForValidColor({ r: NaN, g: 0, b: 0 })
    expect(result).toBe(false)
  })

  it('should return false for empty object', () => {
    const result = simpleCheckForValidColor({})
    expect(result).toBe(false)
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

  it('should return false for hex3 (disabled)', () => {
    expect(isValidHex('#f00')).toBe(false)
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

  it('should reject invalid rgb string', () => {
    expect(isvalidColorString('999, 999, 999', 'rgb')).toBe(false)
  })
})
