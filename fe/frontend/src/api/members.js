import client from './client.js'

export function signUp({ email, nickname, password }) {
  return client.post('/members', { email, nickname, password })
}

export function login({ email, password }) {
  return client.post('/auth/login', { email, password })
}
