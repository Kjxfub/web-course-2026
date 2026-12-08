import { useState, memo } from 'react'

/** @param {{todo:{id:string,text:string,done:boolean,createdAt:number}, onToggle:(id:string)=>void, onDelete:(id:string)=>void, onEdit:(id:string,text:string)=>void}} props */
const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  // локальное состояние — только режим редактирования
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const save = () => { if (draft.trim()) onEdit(todo.id, draft.trim()); else setDraft(todo.text); setEditing(false) }
  return (
    <li className={'item' + (todo.done ? ' done' : '')}>
      <button className="check" onClick={() => onToggle(todo.id)} aria-label="Выполнено">{todo.done ? '✓' : ''}</button>
      {editing
        ? <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && save()} />
        : <span className="txt" onDoubleClick={() => setEditing(true)}>{todo.text}</span>}
      <time>{new Date(todo.createdAt).toLocaleDateString('ru')}</time>
      <button className="x" onClick={() => onDelete(todo.id)} aria-label="Удалить">✕</button>
    </li>
  )
})
export default TodoItem
