import { HslColor } from '../../types'
import { mergeProps } from '../../compat'

interface Props {
  hsl: HslColor
}

export default function PhotoshopPointerCircle(_props: Props) {
  const props = mergeProps({}, _props)
  return (
    <div
      style={{
        width: '12px',
        height: '12px',
        'border-radius': '6px',
        'box-shadow': props.hsl.l > 0.5 ? 'inset 0 0 0 1px #000' : 'inset 0 0 0 1px #fff',
        transform: 'translate(-6px, -6px)',
      }}
    />
  )
}
