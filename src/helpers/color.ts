import { each } from 'lodash-es'
import tinycolor from 'tinycolor2'

export const simpleCheckForValidColor = (data: any) => {
  const keysToCheck = ['r', 'g', 'b', 'a', 'h', 's', 'l', 'v']
  let checked = 0
  let passed = 0
  each(keysToCheck, (letter) => {
    if (data[letter]) {
      checked += 1
      if (!isNaN(data[letter])) {
        passed += 1
      }
      if (letter === 's' || letter === 'l') {
        const percentPatt = /^\d+%$/
        if (percentPatt.test(data[letter])) {
          passed += 1
        }
      }
    }
  })
  return checked === passed ? data : false
}

export const toState = (data: any, oldHue?: number, hexWithAlpha = false) => {
  const color = data.hex ? tinycolor(data.hex) : tinycolor(data)
  const hsl = color.toHsl()
  const hsv = color.toHsv()
  const rgb = color.toRgb()
  const alpha = color.getAlpha()
  // 6 位（#rrggbb）为默认;开启 hexWithAlpha 后半透明色输出 8 位（#rrggbbaa）
  const hex = hexWithAlpha && alpha < 1 ? color.toHex8() : color.toHex()
  if (hsl.s === 0) {
    hsl.h = oldHue || 0
    hsv.h = oldHue || 0
  }
  // 用 rgb + alpha 判定，避免 hexWithAlpha 下 8 位串绕过该分支
  const transparent = alpha === 0 && rgb.r === 0 && rgb.g === 0 && rgb.b === 0

  return {
    hsl,
    hex: transparent ? 'transparent' : `#${hex}`,
    rgb,
    hsv,
    oldHue: data.h || oldHue || hsl.h,
    source: data.source,
  }
}

export const isValidHex = (hex: any, hexWithAlpha = false) => {
  if (hex === 'transparent') {
    return true
  }
  const value = String(hex)
  const lh = value.charAt(0) === '#' ? 1 : 0
  const len = value.length
  // hex4（#rgba）保持禁用
  // hex8（#rrggbbaa）仅在开启 hexWithAlpha 时接受
  if (len === 8 + lh) {
    return hexWithAlpha && tinycolor(value).isValid()
  }
  const isShort = len === 3 + lh
  const isFull = len === 6 + lh
  if (!isShort && !isFull) {
    return false
  }
  return tinycolor(value).isValid()
}

export const getContrastingColor = (data: any) => {
  if (!data) {
    return '#fff'
  }
  const col = toState(data)
  if (col.hex === 'transparent') {
    return 'rgba(0,0,0,0.4)'
  }
  const yiq = (col.rgb.r * 299 + col.rgb.g * 587 + col.rgb.b * 114) / 1000
  return yiq >= 128 ? '#000' : '#fff'
}

export const red = {
  hsl: { a: 1, h: 0, l: 0.5, s: 1 },
  hex: '#ff0000',
  rgb: { r: 255, g: 0, b: 0, a: 1 },
  hsv: { h: 0, s: 1, v: 1, a: 1 },
}

export const isvalidColorString = (str: string, type: string) => {
  const stringWithoutDegree = str.replace('°', '')
  return tinycolor(`${type} (${stringWithoutDegree})`).isValid()
}
