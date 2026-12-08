import { useState, memo } from 'react'

/** @param {{ onAdd: (text: string, done: boolean) => void }} props */
const TodoForm = memo(function TodoForm({ onAdd }) {
  // Текст хранится локально → ввод не вызывает ререндер списка
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim(), done); setText('')
  }
  return (
    <form className="form" onSubmit={submit}>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Новая задача…" />
      <select value={done ? '1' : '0'} onChange={(e) => setDone(e.target.value === '1')}>
        <option value="0">Невыполненная</option>
        <option value="1">Выполненная</option>
      </select>
      <button className="primary">Добавить</button>
    </form>
  )
})
export default TodoForm
