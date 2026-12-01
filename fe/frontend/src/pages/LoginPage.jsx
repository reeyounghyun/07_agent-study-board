import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import AuthCard from '../components/auth/AuthCard.jsx'
import { useAuth } from '../components/auth/AuthContext.js'
import Button from '../components/common/Button.jsx'
import TextField from '../components/common/TextField.jsx'
import styles from './styles/AuthForm.module.css'

function validate({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = '이메일을 입력하세요.'
  if (!password) errors.password = '비밀번호를 입력하세요.'
  return errors
}

export default function LoginPage() {
  const { member, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const signedUpEmail = location.state?.signedUpEmail
  const redirectTo = location.state?.from ?? '/posts'

  const [values, setValues] = useState({ email: signedUpEmail ?? '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (member && !submitting) {
    return <Navigate to={redirectTo} replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await login({ email: values.email.trim(), password: values.password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFormError(error.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="다시 오신 것을 환영합니다"
      description="복습노트 계정으로 로그인하고 학습해 보세요"
      notice={signedUpEmail && !formError ? '회원가입이 완료되었습니다. 로그인해 주세요.' : ''}
      error={formError}
      footer={
        <>
          아직 계정이 없으신가요?
          <Link to="/signup">회원가입</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          label="이메일"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />
        <TextField
          label="비밀번호"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="비밀번호를 입력하세요"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" className={styles.submit} disabled={submitting}>
          {submitting ? '로그인 중...' : '로그인'}
        </Button>
      </form>
    </AuthCard>
  )
}
