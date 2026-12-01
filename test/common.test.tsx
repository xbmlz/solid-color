import { describe, it, expect } from 'vitest'
import { render } from '@solidjs/testing-library'
import '@testing-library/jest-dom'
import { Alpha } from '../src/components/_common'
import { red } from '../src/helpers/color'

describe('<Alpha />', () => {
  it('should render without crashing', () => {
    const { container } = render(() => <Alpha {...red} />)
    expect(container).toBeTruthy()
    expect(container.innerHTML).toBeTruthy()
  })

  it('should render checkboard background', () => {
    const { container } = render(() => <Alpha {...red} />)
    // Alpha component should have a checkboard div
    const divs = container.querySelectorAll('div')
    expect(divs.length).toBeGreaterThan(0)
  })

  it('should render alpha slider', () => {
    const { container } = render(() => <Alpha {...red} />)
    // Should have a gradient div for alpha
    const allDivs = container.querySelectorAll('div[style*="linear-gradient"]')
    expect(allDivs.length).toBeGreaterThan(0)
  })

  it('should render pointer at correct position', () => {
    const { container } = render(() => <Alpha {...red} />)
    // red has a=1, so pointer should be at 100%
    const pointer = container.querySelector('div[style*="left: 100%"]')
    expect(pointer).toBeTruthy()
  })
})
