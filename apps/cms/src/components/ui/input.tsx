import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import cn from '@repo/utils/cn'

type InputProps = {
  label?: ReactNode
} & (
  | (Omit<ComponentPropsWithRef<'input'>, 'children'> & { big?: false })
  | (Omit<ComponentPropsWithRef<'textarea'>, 'children'> & { big: true })
)

export function Input({ id, label, className, ...props }: InputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const classes = cn('theme-input', className)

  let field
  if (props.big) {
    const { big, rows = 4, ...textareaProps } = props
    field = (
      <textarea
        {...textareaProps}
        id={fieldId}
        rows={rows}
        className={classes}
      />
    )
  } else {
    const { big, ...inputProps } = props
    field = <input {...inputProps} id={fieldId} className={classes} />
  }

  return (
    <div className="theme-field">
      {label != null && <label htmlFor={fieldId}>{label}</label>}
      {field}
    </div>
  )
}
