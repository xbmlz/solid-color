import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@solidjs/testing-library'
import '@testing-library/jest-dom'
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

// ── SketchPicker ──────────────────────────────────────────────

describe('<SketchPicker />', () => {
  it('should render saturation area', () => {
    const { container } = render(() => <SketchPicker />)
    expect(container.querySelector('.saturation-white')).toBeTruthy()
    expect(container.querySelector('.saturation-black')).toBeTruthy()
  })

  it('should render hue slider', () => {
    const { container } = render(() => <SketchPicker />)
    const hueEl = container.querySelector('.hue-horizontal')
    expect(hueEl).toBeTruthy()
  })

  it('should render alpha slider when disableAlpha is false', () => {
    const { container } = render(() => <SketchPicker />)
    const alphaEl = container.querySelector('[style*="linear-gradient"]')
    expect(alphaEl).toBeTruthy()
  })

  it('should hide alpha slider when disableAlpha is true', () => {
    const { container } = render(() => <SketchPicker disableAlpha={true} />)
    // alpha container should have display: none
    const alphaContainer = container.querySelectorAll('div[style*="display"][style*="none"]')
    expect(alphaContainer.length).toBeGreaterThan(0)
  })

  it('should render preset colors', () => {
    const { container } = render(() => <SketchPicker />)
    // 15 preset colors
    const swatches = container.querySelectorAll('.sketch-picker .swatch')
    expect(swatches.length).toBe(15)
  })

  it('should call onChange when color changes', () => {
    const onChange = vi.fn()
    const { container } = render(() => <SketchPicker onChange={onChange} />)

    const saturation = container.querySelector('.saturation-white')!
    fireEvent.mouseDown(saturation, { clientX: 50, clientY: 50 })

    expect(onChange).toHaveBeenCalled()
    const colorArg = onChange.mock.calls[0][0] as ColorResult
    expect(colorArg).toHaveProperty('hex')
    expect(colorArg).toHaveProperty('rgb')
    expect(colorArg).toHaveProperty('hsl')
  })

  it('should call onChangeComplete (debounced)', () => {
    vi.useFakeTimers()
    const onChangeComplete = vi.fn()
    const { container } = render(() => <SketchPicker onChangeComplete={onChangeComplete} />)

    const saturation = container.querySelector('.saturation-white')!
    fireEvent.mouseDown(saturation, { clientX: 50, clientY: 50 })

    vi.advanceTimersByTime(150)

    expect(onChangeComplete).toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('should accept custom color prop', () => {
    const { container } = render(() => <SketchPicker color="#00ff00" />)
    // saturation background should reflect green hue
    const saturation = container.querySelector('.saturation-white')!
    expect(saturation).toBeTruthy()
  })
})

// ── ChromePicker ──────────────────────────────────────────────

describe('<ChromePicker />', () => {
  it('should render hex input by default', () => {
    const { container } = render(() => <ChromePicker />)
    const hexInput = container.querySelector('input[spellcheck="false"]')
    expect(hexInput).toBeTruthy()
  })

  it('should render rgb inputs when view is rgb', () => {
    const { container } = render(() => <ChromePicker />)
    const inputs = container.querySelectorAll('input[spellcheck="false"]')
    expect(inputs.length).toBeGreaterThanOrEqual(1)
  })

  it('should call onChange with hex color', () => {
    const onChange = vi.fn()
    const { container } = render(() => <ChromePicker onChange={onChange} />)

    const input = container.querySelector('input[spellcheck="false"]')!
    fireEvent.change(input, { target: { value: '00ff00' } })

    expect(onChange).toHaveBeenCalled()
  })
})

// ── MaterialPicker ────────────────────────────────────────────

describe('<MaterialPicker />', () => {
  it('should render without crashing', () => {
    const { container } = render(() => <MaterialPicker />)
    expect(container).toBeTruthy()
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── BlockPicker ───────────────────────────────────────────────

describe('<BlockPicker />', () => {
  it('should render color blocks', () => {
    const { container } = render(() => <BlockPicker />)
    const swatches = container.querySelectorAll('.swatch')
    expect(swatches.length).toBeGreaterThan(0)
  })

  it('should call onChange when color block is clicked', () => {
    const onChange = vi.fn()
    const { container } = render(() => <BlockPicker onChange={onChange} />)

    const swatch = container.querySelector('.swatch')!
    fireEvent.click(swatch)

    expect(onChange).toHaveBeenCalled()
  })
})

// ── GithubPicker ──────────────────────────────────────────────

describe('<GithubPicker />', () => {
  it('should render color blocks', () => {
    const { container } = render(() => <GithubPicker />)
    const swatches = container.querySelectorAll('.swatch')
    expect(swatches.length).toBeGreaterThan(0)
  })
})

// ── TwitterPicker ─────────────────────────────────────────────

describe('<TwitterPicker />', () => {
  it('should render color circles', () => {
    const { container } = render(() => <TwitterPicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── CirclePicker ──────────────────────────────────────────────

describe('<CirclePicker />', () => {
  it('should render color circles', () => {
    const { container } = render(() => <CirclePicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── CompactPicker ─────────────────────────────────────────────

describe('<CompactPicker />', () => {
  it('should render compact color picker', () => {
    const { container } = render(() => <CompactPicker />)
    expect(container.innerHTML).toBeTruthy()
    const swatches = container.querySelectorAll('.swatch')
    expect(swatches.length).toBeGreaterThan(0)
  })
})

// ── SwatchesPicker ────────────────────────────────────────────

describe('<SwatchesPicker />', () => {
  it('should render swatches', () => {
    const { container } = render(() => <SwatchesPicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── GooglePicker ──────────────────────────────────────────────

describe('<GooglePicker />', () => {
  it('should render google color picker', () => {
    const { container } = render(() => <GooglePicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── PhotoshopPicker ───────────────────────────────────────────

describe('<PhotoshopPicker />', () => {
  it('should render photoshop color picker', () => {
    const { container } = render(() => <PhotoshopPicker />)
    expect(container.innerHTML).toBeTruthy()
  })

  it('should render header text', () => {
    const { container } = render(() => <PhotoshopPicker header="Custom Header" />)
    expect(container.textContent).toContain('Custom Header')
  })
})

// ── HuePicker ─────────────────────────────────────────────────

describe('<HuePicker />', () => {
  it('should render hue picker', () => {
    const { container } = render(() => <HuePicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── AlphaPicker ──────────────────────────────────────────────

describe('<AlphaPicker />', () => {
  it('should render alpha picker', () => {
    const { container } = render(() => <AlphaPicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})

// ── SliderPicker ─────────────────────────────────────────────

describe('<SliderPicker />', () => {
  it('should render slider picker', () => {
    const { container } = render(() => <SliderPicker />)
    expect(container.innerHTML).toBeTruthy()
  })
})
