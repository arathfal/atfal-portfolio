import type { ComponentPropsWithRef } from 'react'
import cn from '@repo/utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'danger'

type ButtonProps = {
  variant?: ButtonVariant
} & (
  | (ComponentPropsWithRef<'button'> & { href?: never })
  | (ComponentPropsWithRef<'a'> & { href: string })
)

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonProps) {
  const classes = cn('theme-button', className, {
    'theme-button-primary': variant === 'primary',
    'theme-button-danger': variant === 'danger',
  })

  if (props.href !== undefined) {
    return <a {...props} className={classes} />
  }

  const { type = 'button', ...buttonProps } = props
  return <button {...buttonProps} type={type} className={classes} />
}
