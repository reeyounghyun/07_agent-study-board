import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { signUp } from '../api/members.js'
import AuthCard from '../components/auth/AuthCard.jsx'
import { useAuth } from '../components/auth/AuthContext.js'
import Button from '../components/common/Button.jsx'
import TextField from '../components/common/TextField.jsx'
import styles from './styles/AuthForm.module.css'

// 입력된 문자열이 기본적인 이메일 주소 형식에 맞는지 검사하기 위한 상수이다.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 
const NICKNAME_MAX = 50
const PASSWORD_MAX_BYTES = 72

function validate({ email, nickname, password, passwordConfirm }) {
  const errors = {}

  if (!email.trim()) errors.email = '이메일을 입력하세요.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = '이메일 형식이 올바르지 않습니다.'

  if (!nickname.trim()) errors.nickname = '닉네임을 입력하세요.'
  else if (nickname.trim().length > NICKNAME_MAX) {
    errors.nickname = `닉네임은 ${NICKNAME_MAX}자 이하로 입력하세요.`
  }

  if (!password) errors.password = '비밀번호를 입력하세요.'
  else if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    errors.password = '비밀번호가 너무 깁니다. 영문 72자, 한글 24자 이하로 입력하세요.'
  }

  if (!passwordConfirm) errors.passwordConfirm = '비밀번호를 한 번 더 입력하세요.'
  else if (password !== passwordConfirm) errors.passwordConfirm = '비밀번호가 일치하지 않습니다.'

  return errors
}

export default function SignUpPage() {
  const { member } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState({
    email: '',
    nickname: '',
    password: '',
    passwordConfirm: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (member) {
    return <Navigate to="/posts" replace />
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

    const email = values.email.trim()
    setSubmitting(true)
    try {
      await signUp({ email, nickname: values.nickname.trim(), password: values.password })
      navigate('/login', { state: { signedUpEmail: email } })
    } catch (error) {
      if (error.code === 'MEMBER_EMAIL_DUPLICATE') {
        setErrors({ email: '이미 가입된 이메일입니다.' })
      } else {
        setFormError(error.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="복습노트 시작하기"
      description="지식을 기록하고 AI 퀴즈로 학습해 보세요"
      error={formError}
      footer={
        <>
          이미 계정이 있으신가요?
          <Link to="/login">로그인</Link>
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
          label="닉네임"
          name="nickname"
          autoComplete="nickname"
          placeholder="다른 사용자에게 표시되는 이름"
          maxLength={NICKNAME_MAX}
          value={values.nickname}
          onChange={handleChange}
          error={errors.nickname}
          hint={`${NICKNAME_MAX}자 이하`}
        />
        <TextField
          label="비밀번호"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="비밀번호를 입력하세요"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <TextField
          label="비밀번호 확인"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          placeholder="비밀번호를 한 번 더 입력하세요"
          value={values.passwordConfirm}
          onChange={handleChange}
          error={errors.passwordConfirm}
        />
        <Button type="submit" className={styles.submit} disabled={submitting}>
          {submitting ? '가입 중...' : '회원가입'}
        </Button>
      </form>
    </AuthCard>
  )
}
