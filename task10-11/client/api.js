// Все запросы к серверу. Ошибки сервера (400/404/500) пробрасываются с текстом.
const BASE = 'http://localhost:3001'

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options })
  } catch {
    throw new Error('Сервер недоступен. Запущен ли npm start?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`)
  return data
}

export const getCategories = () => request('/categories')
export const createCategory = (c) => request('/categories', { method: 'POST', body: JSON.stringify(c) })
export const getTransactions = (filters = {}) => {
  const q = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString()
  return request('/transactions' + (q ? '?' + q : ''))
}
export const createTransaction = (t) => request('/transactions', { method: 'POST', body: JSON.stringify(t) })
export const updateTransaction = (id, t) => request('/transactions/' + id, { method: 'PUT', body: JSON.stringify(t) })
export const deleteTransaction = (id) => request('/transactions/' + id, { method: 'DELETE' })
