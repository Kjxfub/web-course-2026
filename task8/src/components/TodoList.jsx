import { memo } from 'react'
import TodoItem from './TodoItem'

/** @param {{todos:Array, onToggle:Function, onDelete:Function, onEdit:Function}} props */
const TodoList = memo(function TodoList({ todos, onToggle, onDelete, onEdit }) {
  if (!todos.length) return <p className="empty">Здесь пока пусто…</p>
  return (
    <ul className="list">
      {todos.map((t) => <TodoItem key={t.id} todo={t} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />)}
    </ul>
  )
})
export default TodoList
