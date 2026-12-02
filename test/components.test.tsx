import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@solidjs/testing-library'
import {
  SketchPicker,
  ChromePicker,
  MaterialPicker,
  BlockPicker,
  GithubPicker,
  TwitterPicker,
  CirclePicker,
  CompactPicker,
  SwatchesPicker,
  GooglePicker,
  PhotoshopPicker,
  HuePicker,
  AlphaPicker,
  SliderPicker,
} from '../src'
import { ColorResult } from '../src/types'
import { useColorPicker } from '../src/components/_common'

// 说明：库里的色块（Swatch）没有 CSS 类名，只有 title 属性承载颜色值，
// 因此统一用 [title] 选择器查询色块。

// ── SketchPicker ──────────────────────────────────────────────

describe('<SketchPicker />', () => {
  it('should render saturation area', () => {
    const { container } = render(() => <SketchPicker />)
    expect(container.querySelector('.saturation-white')).toBeTruthy()
    expect(container.querySelector('.saturation-black')).toBeTruthy()
  })

  it('should render hue slider', () => {
    const { container } = render(() => <SketchPicker />)
    expect(container.querySelector('.hue-horizontal')).toBeTruthy()
  })

  it('should render 15 preset color swatches', () => {
    const { container } = render(() => <SketchPicker />)
    expect(container.querySelectorAll('[title]').length).toBe(15)
  })

  it('should show color value in the hex input', () => {
    const { container } = render(() => <SketchPicker color="#00ff00" />)
    const input = container.querySelector('input') as HTMLInputElement
    // Sketch 的 hex 输入框不带 '#' 前缀
    expect(input.value.toUpperCase()).toBe('00FF00')
  })

  it('should hide alpha controls when disableAlpha is true', () => {
    const withAlpha = render(() => <SketchPicker />)
    const withoutAlpha = render(() => <SketchPicker disableAlpha={true} />)

    const hiddenOn = withAlpha.container.querySelectorAll('div[style*="display: none"]').length
    const hiddenOff = withoutAlpha.container.querySelectorAll('div[style*="display: none"]').length

    expect(hiddenOff).toBeGreaterThan(hiddenOn)
  })

  it('should call onChange when dragging on saturation area', () => {
    const onChange = vi.fn()
    const { container } = render(() => <SketchPicker onChange={onChange} />)

    fireEvent.mouseDown(container.querySelector('.saturation-white')!, { clientX: 50, clientY: 50 })

    expect(onChange).toHaveBeenCalledTimes(1)
    const colorArg = onChange.mock.calls[0][0] as ColorResult
    expect(colorArg).toHaveProperty('hex')
    expect(colorArg).toHaveProperty('rgb')
    expect(colorArg).toHaveProperty('hsl')
    expect(colorArg).toHaveProperty('hsv')
  })

  it('should call onChangeComplete once after debounce', () => {
    vi.useFakeTimers()
    try {
      const onChangeComplete = vi.fn()
      const { container } = render(() => <SketchPicker onChangeComplete={onChangeComplete} />)

      fireEvent.mouseDown(container.querySelector('.saturation-white')!, {
        clientX: 50,
        clientY: 50,
      })
      expect(onChangeComplete).not.toHaveBeenCalled()

      vi.advanceTimersByTime(200)
      expect(onChangeComplete).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('should call onChange with the preset color that was clicked', () => {
    const onChange = vi.fn()
    const { container } = render(() => <SketchPicker onChange={onChange} />)

    const swatches = container.querySelectorAll('[title]')
    fireEvent.click(swatches[0])

    expect(onChange).toHaveBeenCalled()
    const colorArg = onChange.mock.calls[onChange.mock.calls.length - 1][0] as ColorResult
    expect(colorArg.hex).toBe(String(swatches[0].getAttribute('title')).toLowerCase())
  })
})

// ── ChromePicker ──────────────────────────────────────────────

describe('<ChromePicker />', () => {
  it('should render a single hex input by default', () => {
    const { container } = render(() => <ChromePicker />)
    const inputs = container.querySelectorAll('input')
    expect(inputs.length).toBe(1)
    expect((inputs[0] as HTMLInputElement).value).toMatch(/^#[0-9A-F]{6}$/i)
  })

  it('should call onChange with the typed hex color', () => {
    const onChange = vi.fn()
    const { container } = render(() => <ChromePicker onChange={onChange} />)

    fireEvent.change(container.querySelector('input')!, { target: { value: '00ff00' } })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].hex).toBe('#00ff00')
  })
})

// ── 色块类 Picker ─────────────────────────────────────────────

describe('<BlockPicker />', () => {
  it('should render 9 preset swatches', () => {
    const { container } = render(() => <BlockPicker />)
    expect(container.querySelectorAll('[title]').length).toBe(9)
  })

  it('should call onChange when a swatch is clicked', () => {
    const onChange = vi.fn()
    const { container } = render(() => <BlockPicker onChange={onChange} />)

    const swatch = container.querySelector('[title]')!
    fireEvent.click(swatch)

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].hex).toBe(
      String(swatch.getAttribute('title')).toLowerCase(),
    )
  })
})

describe('<GithubPicker />', () => {
  it('should render 16 preset swatches', () => {
    const { container } = render(() => <GithubPicker />)
    expect(container.querySelectorAll('[title]').length).toBe(16)
  })

  it('should call onChange when a swatch is clicked', () => {
    const onChange = vi.fn()
    const { container } = render(() => <GithubPicker onChange={onChange} />)

    fireEvent.click(container.querySelector('[title]')!)
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})

describe('<CompactPicker />', () => {
  it('should render color swatches', () => {
    const { container } = render(() => <CompactPicker />)
    expect(container.querySelectorAll('[title]').length).toBe(36)
  })
})

describe('<CirclePicker />', () => {
  it('should render 18 swatches', () => {
    const { container } = render(() => <CirclePicker />)
    expect(container.querySelectorAll('[title]').length).toBe(18)
  })
})

describe('<TwitterPicker />', () => {
  it('should render 10 swatches', () => {
    const { container } = render(() => <TwitterPicker />)
    expect(container.querySelectorAll('[title]').length).toBe(10)
  })
})

describe('<SwatchesPicker />', () => {
  it('should render grouped swatches', () => {
    const { container } = render(() => <SwatchesPicker />)
    expect(container.querySelectorAll('[title]').length).toBeGreaterThan(50)
  })
})

// ── 输入框类 Picker ───────────────────────────────────────────

describe('<GooglePicker />', () => {
  it('should render 4 inputs (hex / rgb / hsl / hsv)', () => {
    const { container } = render(() => <GooglePicker />)
    expect(container.querySelectorAll('input').length).toBe(4)
  })
})

describe('<PhotoshopPicker />', () => {
  it('should render 7 inputs', () => {
    const { container } = render(() => <PhotoshopPicker />)
    expect(container.querySelectorAll('input').length).toBe(7)
  })

  it('should render custom header text', () => {
    const { container } = render(() => <PhotoshopPicker header="Custom Header" />)
    expect(container.textContent).toContain('Custom Header')
  })
})

describe('<MaterialPicker />', () => {
  it('should render 4 inputs', () => {
    const { container } = render(() => <MaterialPicker />)
    expect(container.querySelectorAll('input').length).toBe(4)
  })
})

// ── 滑块类 Picker ─────────────────────────────────────────────

describe('<HuePicker />', () => {
  it('should render with a hue gradient', () => {
    const { container } = render(() => <HuePicker />)
    expect(container.querySelector('.hue-horizontal')).toBeTruthy()
  })
})

describe('<AlphaPicker />', () => {
  it('should render an alpha gradient', () => {
    const { container } = render(() => <AlphaPicker />)
    expect(container.querySelectorAll('div[style*="linear-gradient"]').length).toBeGreaterThan(0)
  })
})

describe('<SliderPicker />', () => {
  it('should render a hue slider plus the 5-step lightness swatches', () => {
    const { container } = render(() => <SliderPicker />)
    expect(container.querySelector('.hue-horizontal')).toBeTruthy()
    // SliderSwatches 渲染 5 个亮度档位，每个包一层容器
    expect(container.querySelectorAll('div').length).toBeGreaterThanOrEqual(6)
  })
})

// ── hexWithAlpha（8 位 #rrggbbaa） ────────────────────────────

describe('hexWithAlpha', () => {
  const translucentRed = 'rgba(255, 0, 0, 0.5)'

  it('should fall back to the rgb view for translucent colors by default', () => {
    const { container } = render(() => <ChromePicker color={translucentRed} />)
    const inputs = container.querySelectorAll('input')
    expect(inputs.length).toBe(4) // r, g, b, a
  })

  it('should keep the hex view and show 8-digit value when enabled', () => {
    const { container } = render(() => <ChromePicker hexWithAlpha color={translucentRed} />)
    const inputs = container.querySelectorAll('input')
    expect(inputs.length).toBe(1)
    expect((inputs[0] as HTMLInputElement).value.toUpperCase()).toBe('#FF000080')
  })

  it('should accept an 8-digit hex typed into Chrome', () => {
    const changes: ColorResult[] = []
    const { container } = render(() => (
      <ChromePicker hexWithAlpha color={translucentRed} onChange={(c) => changes.push(c)} />
    ))
    fireEvent.change(container.querySelector('input') as HTMLInputElement, {
      target: { value: '#00ff0080' },
    })
    expect(changes.length).toBe(1)
    expect(changes[0].hex).toBe('#00ff0080')
  })

  it('should show and accept 8-digit hex in Sketch', () => {
    const changes: ColorResult[] = []
    const { container } = render(() => (
      <SketchPicker hexWithAlpha color={translucentRed} onChange={(c) => changes.push(c)} />
    ))
    // SketchFields 的 hex 输入框是第一个，且不含 '#'
    const hexInput = container.querySelector('input') as HTMLInputElement
    expect(hexInput.value.toUpperCase()).toBe('FF000080')

    fireEvent.change(hexInput, { target: { value: '00ff0080' } })
    expect(changes[0].hex).toBe('#00ff0080')
  })
})

// ── useColorPicker 越界调用 ───────────────────────────────────

describe('useColorPicker guard', () => {
  it('should throw a descriptive error outside of a picker', () => {
    const Probe = () => {
      useColorPicker()
      return <div />
    }
    expect(() => render(Probe)).toThrow(/outside of a picker/)
  })
})
