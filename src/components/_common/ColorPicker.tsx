import { Accessor, Context, createContext, createMemo, createSignal, useContext } from 'solid-js'
import { ChangeColor, Color, ColorResult } from '../../types'
import * as color from '../../helpers/color'
import { debounce } from 'lodash-es'
import { mergeProps, CSSProperties, createEffectWrite, VNode } from '../../compat'

export interface ColorPickerContextType {
  colors: Accessor<ColorResult>
  changeColor: (color: ChangeColor, event?: Event) => void
  onSwatchHover?: (color: ChangeColor, event: Event) => void
  /** 是否用 8 位 #rrggbbaa 表达半透明颜色 */
  hexWithAlpha: Accessor<boolean>
}

export const ColorPickerContext = createContext<ColorPickerContextType | undefined>(undefined)

export interface ColorPickerProps {
  children?: VNode
  defaultColor?: Color
  color?: Color
  onChange?: (color: ColorResult, event?: Event) => void
  onChangeComplete?: (color: ColorResult) => void
  onSwatchHover?: (color: ColorResult, event: Event) => void
  /** 半透明颜色使用 8 位 hex(#rrggbbaa) 输出并允许 hex 输入,默认 false */
  hexWithAlpha?: boolean
}

export function ColorPickerProvider(_props: ColorPickerProps) {
  const props = mergeProps(
    { defaultColor: { h: 250, s: 0.5, l: 0.2, a: 1 }, hexWithAlpha: false },
    _props,
  )

  const hexWithAlpha = () => props.hexWithAlpha === true

  const [colors, setColors] = createSignal<ColorResult>({
    ...color.toState(props.color ?? props.defaultColor, 0, hexWithAlpha()),
  })

  createEffectWrite(
    () => props.color,
    (colorValue) => {
      if (colorValue) {
        setColors({ ...color.toState(colorValue, 0, hexWithAlpha()) })
      }
    },
  )

  const handler = (fn: any, data: any, event: any) => fn(data, event)
  const debouncedChangeHandler = createMemo(() => debounce(handler, 100), [])

  const changeColor = (newColor: ChangeColor, event?: Event) => {
    const isValidColor = color.simpleCheckForValidColor(newColor)
    if (isValidColor) {
      const newColors = color.toState(
        newColor,
        (typeof newColor !== 'string' && 'h' in newColor ? newColor.h : undefined) ||
          colors().oldHue,
        hexWithAlpha(),
      )

      setColors(newColors)

      props.onChangeComplete && debouncedChangeHandler()(props.onChangeComplete, newColors, event)
      props.onChange && props.onChange(newColors, event)
    }
  }

  const handleSwatchHover = (data: ChangeColor, event: Event) => {
    const isValidColor = color.simpleCheckForValidColor(data)
    if (isValidColor) {
      const newColors = color.toState(
        data,
        (typeof data !== 'string' && 'h' in data ? data.h : undefined) || colors().oldHue,
        hexWithAlpha(),
      )
      props.onSwatchHover && props.onSwatchHover(newColors, event)
    }
  }

  const store = {
    colors,
    changeColor,
    onSwatchHover: props.onSwatchHover ? handleSwatchHover : undefined,
    hexWithAlpha,
  }

  return <ColorPickerContext.Provider value={store}>{props.children}</ColorPickerContext.Provider>
}

export function useColorPicker(): ColorPickerContextType {
  const context = useContext(ColorPickerContext as Context<ColorPickerContextType | undefined>)
  if (!context) {
    throw new Error(
      '[solid-color] useColorPicker() was called outside of a picker. ' +
        'Every picker must be rendered through withColorPicker / ColorPickerProvider. ' +
        'If you are already doing that, this usually means two copies of solid-color ' +
        'are loaded at once (Provider and consumer resolve to different module instances). ' +
        'Check for duplicate installs, avoid mixing deep imports with the package root, ' +
        'and add resolve.dedupe: ["solid-js", "solid-color"] to your bundler config.',
    )
  }
  return context
}

export function withColorPicker<T extends object>(Component: (props: T) => VNode) {
  return (props: T & Omit<ColorPickerProps, 'children'>) => (
    <ColorPickerProvider {...props}>
      <Component {...props} />
    </ColorPickerProvider>
  )
}
