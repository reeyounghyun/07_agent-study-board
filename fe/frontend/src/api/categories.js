import client from './client.js'

let cached = null

export function getCategories() {
  if (!cached) {
    cached = client.get('/categories').catch((error) => {
      cached = null
      throw error
    })
  }
  return cached
}
