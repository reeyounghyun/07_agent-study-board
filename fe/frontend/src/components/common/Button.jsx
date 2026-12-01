import { Link } from 'react-router'
import styles from './styles/Button.module.css'

export default function Button({
  variant = 'primary',
  size = 'medium',
  to,
  className = '',
  ...rest
}) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    size === 'small' ? 'label1' : 'body2',
    'bold',
    className,
  ].join(' ')

  if (to) {
    return <Link to={to} className={classes} {...rest} />
  }

  return <button type="button" className={classes} {...rest} />
}
