import { useState, useEffect, useMemo, useCallback } from 'react'
import { FILTERS, SORTS } from './config'
import Rain from './components/Rain'
import TodoForm from './components/TodoForm'
import Filters from './components/Filters'
import Stats from './components/Stats'
import TodoList from './components/TodoList'

const load = () => { try { return JSON.parse(localStorage.getItem('todos')) || [] } catch { return [] } }

export default function App() {
  const [todos, setTodos] = useState(load)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('new')
  const [loading, setLoading] = useState(false)

  // Сохранение при каждом изменении списка
  useEffect(() => { localStorage.setItem('todos', JSON.stringify(todos)) }, [todos])

  // Блик «кожи» следует за курсором (без ререндеров React)
  useEffect(() => {
    const m = (e) => { const s = document.documentElement.style; s.setProperty('--mx', e.clientX + 'px'); s.setProperty('--my', e.clientY + 'px') }
    window.addEventListener('pointermove', m); return () => window.removeEventListener('pointermove', m)
  }, [])

  const addTodo = useCallback((text, done) =>
    setTodos((p) => [{ id: crypto.randomUUID(), text, done, createdAt: Date.now() }, ...p]), [])
  const toggleTodo = useCallback((id) =>
    setTodos((p) => p.map((t) => (t.id === id ? { ...t, done: !t.done } : t))), [])
  const deleteTodo = useCallback((id) => setTodos((p) => p.filter((t) => t.id !== id)), [])
  const editTodo = useCallback((id, text) =>
    setTodos((p) => p.map((t) => (t.id === id ? { ...t, text } : t))), [])
  const clearDone = useCallback(() => setTodos((p) => p.filter((t) => !t.done)), [])

  // Опционально: загрузка задач с jsonplaceholder
  const importTodos = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5')
      const data = await r.json()
      setTodos((p) => [...data.map((d, i) => ({ id: crypto.randomUUID(), text: d.title, done: d.completed, createdAt: Date.now() + i })), ...p])
    } catch { alert('Не удалось загрузить задачи') }
    setLoading(false)
  }, [])

  // sort работает на копии — исходный массив не мутируется
  const visible = useMemo(() => [...todos.filter(FILTERS[filter].fn)].sort(SORTS[sort].fn), [todos, filter, sort])
  const stats = useMemo(() => { const done = todos.filter((t) => t.done).length; return { total: todos.length, done, active: todos.length - done } }, [todos])

  return (
    <>
      <Rain />
      <main className="card">
        <div className="chain" />
        <h1>Merlot <em>Todo</em></h1>
        <p className="sub">дела под дождём</p>
        <TodoForm onAdd={addTodo} />
        <Stats {...stats} />
        <Filters filter={filter} sort={sort} onFilter={setFilter} onSort={setSort} />
        <TodoList todos={visible} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} />
        <div className="actions">
          <button className="ghost" onClick={importTodos} disabled={loading}>{loading ? 'Грузим…' : '⇩ Загрузить с API'}</button>
          <button className="ghost" onClick={clearDone} disabled={!stats.done}>Убрать выполненные</button>
        </div>
        <div className="chain" />
      </main>
    </>
  )
}
