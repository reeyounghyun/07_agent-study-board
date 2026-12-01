import axios from 'axios'

const client = axios.create({
  baseURL: '/api',
})

client.interceptors.response.use(
  (response) => response.data?.data ?? null,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }

    const body = error.response?.data
    const apiError = new Error(body?.message ?? '서버에 연결할 수 없습니다.')
    apiError.status = error.response?.status
    apiError.code = body?.data?.code
    apiError.detail = body?.data?.detail
    return Promise.reject(apiError)
  },
)

export default client
