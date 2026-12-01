import { useCallback, useMemo, useState } from 'react'
import { login as loginRequest } from '../../api/members.js'
import { AuthContext } from './AuthContext.js'

const STORAGE_KEY = 'auth.member'

function readStoredMember() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeStoredMember(member) {
  try {
    if (member) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(member))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // 저장소를 쓸 수 없으면 새로고침 전까지만 로그인이 유지된다.
  }
}

export default function AuthProvider({ children }) {
  const [member, setMember] = useState(readStoredMember)

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials)
    const next = { id: data.id, email: data.email, nickname: data.nickname }
    writeStoredMember(next)
    setMember(next)
    return next
  }, [])

  const logout = useCallback(() => {
    writeStoredMember(null)
    setMember(null)
  }, [])

  const value = useMemo(() => ({ member, login, logout }), [member, login, logout])

  return <AuthContext value={value}>{children}</AuthContext>
}
