const express = require('express')
const cors = require('cors')
const Database = require('better-sqlite3')

const db = new Database('database.sqlite') // файл создаётся автоматически
db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('income','expense'))
);
CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  category_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  comment TEXT,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);`)

// стартовые категории
if (db.prepare('SELECT COUNT(*) AS n FROM categories').get().n === 0) {
  const ins = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
  ;[['Еда', 'expense'], ['Транспорт', 'expense'], ['Зарплата', 'income'], ['Подарки', 'income']].forEach((c) => ins.run(...c))
}

const app = express()
app.use(cors())
app.use(express.json())

// try/catch для каждого роута: любая непойманная ошибка → 500 с JSON
const route = (handler) => (req, res) => {
  try { handler(req, res) }
  catch (err) { console.error(err); res.status(500).json({ error: 'Внутренняя ошибка сервера: ' + err.message }) }
}
const bad = (res, msg) => res.status(400).json({ error: msg })

// Серверная валидация операции. Возвращает текст ошибки или null.
function checkTransaction(b) {
  if (typeof b.amount !== 'number' || !Number.isFinite(b.amount) || b.amount <= 0) return 'amount должен быть числом больше 0'
  if (!Number.isInteger(b.category_id) || !db.prepare('SELECT 1 FROM categories WHERE id = ?').get(b.category_id)) return 'Категория не существует'
  if (typeof b.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.date) || isNaN(Date.parse(b.date))) return 'date должна быть в формате ГГГГ-ММ-ДД'
  if (b.comment != null && typeof b.comment !== 'string') return 'comment должен быть строкой'
  return null
}
const SELECT = `SELECT t.id, t.amount, t.category_id, t.date, t.comment, c.name AS category_name, c.type
                FROM transactions t JOIN categories c ON c.id = t.category_id`

app.get('/categories', route((req, res) => res.json(db.prepare('SELECT * FROM categories ORDER BY id').all())))

app.post('/categories', route((req, res) => {
  const { name, type } = req.body || {}
  if (typeof name !== 'string' || !name.trim()) return bad(res, 'name обязателен')
  if (!['income', 'expense'].includes(type)) return bad(res, "type должен быть 'income' или 'expense'")
  const r = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name.trim(), type)
  res.status(201).json({ id: r.lastInsertRowid, name: name.trim(), type })
}))

// Фильтрация — в SQL (WHERE с параметрами), а не на клиенте
app.get('/transactions', route((req, res) => {
  const { category_id, type, from, to } = req.query
  const where = [], params = []
  if (category_id) { where.push('t.category_id = ?'); params.push(Number(category_id)) }
  if (type) { where.push('c.type = ?'); params.push(type) }
  if (from) { where.push('t.date >= ?'); params.push(from) }
  if (to) { where.push('t.date <= ?'); params.push(to) }
  const sql = SELECT + (where.length ? ' WHERE ' + where.join(' AND ') : '') + ' ORDER BY t.date DESC, t.id DESC'
  res.json(db.prepare(sql).all(...params))
}))

app.post('/transactions', route((req, res) => {
  const b = req.body || {}
  const err = checkTransaction(b)
  if (err) return bad(res, err)
  const r = db.prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)').run(b.amount, b.category_id, b.date, b.comment || '')
  res.status(201).json(db.prepare(SELECT + ' WHERE t.id = ?').get(r.lastInsertRowid))
}))

app.put('/transactions/:id', route((req, res) => {
  const id = Number(req.params.id)
  if (!db.prepare('SELECT 1 FROM transactions WHERE id = ?').get(id)) return res.status(404).json({ error: 'Операция не найдена' })
  const b = req.body || {}
  const err = checkTransaction(b)
  if (err) return bad(res, err)
  db.prepare('UPDATE transactions SET amount=?, category_id=?, date=?, comment=? WHERE id=?').run(b.amount, b.category_id, b.date, b.comment || '', id)
  res.json(db.prepare(SELECT + ' WHERE t.id = ?').get(id))
}))

app.delete('/transactions/:id', route((req, res) => {
  const r = db.prepare('DELETE FROM transactions WHERE id = ?').run(Number(req.params.id))
  if (!r.changes) return res.status(404).json({ error: 'Операция не найдена' })
  res.json({ ok: true })
}))

app.listen(3001, () => console.log('Сервер: http://localhost:3001'))
