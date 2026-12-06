import { createElement as h } from 'react'
import { set, unset } from 'sanity'

// Range slider for number fields. Reads min/max/step/unit from the field's
// `options` (set via defineField options: { min, max, step, unit }).
export default function SliderInput({ value, onChange, readOnly, schemaType }) {
  const { min = 0, max = 100, step = 1, unit = '', defaultValue } = schemaType.options || {}
  const current = value ?? defaultValue ?? min
  return h(
    'div',
    { style: { display: 'flex', alignItems: 'center', gap: 16 } },
    h('input', {
      type: 'range',
      min,
      max,
      step,
      value: current,
      disabled: readOnly,
      onChange: (e) => onChange(set(Number(e.target.value))),
      style: { flex: 1, cursor: readOnly ? 'default' : 'pointer' },
    }),
    h(
      'span',
      { style: { minWidth: 56, textAlign: 'right', fontVariantNumeric: 'tabular-nums' } },
      `${current}${unit}`
    ),
    value != null &&
      h(
        'button',
        {
          type: 'button',
          disabled: readOnly,
          onClick: () => onChange(unset()),
          style: { font: 'inherit', fontSize: 12, cursor: 'pointer', background: 'transparent', color: 'inherit', border: '1px solid rgba(128,128,128,0.4)', borderRadius: 3, padding: '2px 8px' },
        },
        'Reset'
      )
  )
}
