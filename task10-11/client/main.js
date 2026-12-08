import * as api from './api.js'
import { toast, fillCategories, renderSummary, renderList } from './ui.js'

const $ = (id) => document.getElementById(id)
let categories = [], editingId = null
const saved = JSON.parse(localStorage.getItem('ui') || '{}') // только настройки интерфейса
const filters = { type: saved.type || '', category_id: saved.category_id || '', from: saved.from || '', to: saved.to || '' }

function saveUi() { localStorage.setItem('ui', JSON.stringify({ ...filters, theme: document.body.dataset.theme })) }

async function refresh() {
  try {
    const items = await api.getTransactions(filters) // фильтрация — на сервере, в SQL
    renderList(items, { onEdit: startEdit, onDelete: remove })
    renderSummary(items)
  } catch (e) { toast(e.message) }
}

async function loadCategories() {
  try { categories = await api.getCategories(); fillCategories(categories, $('fType').value) } catch (e) { toast(e.message) }
}

// клиентская валидация (UX); сервер всё равно проверяет сам
function readForm() {
  const amount = parseFloat($('amount').value), category_id = Number($('fCat').value), date = $('date').value
  if (!(amount > 0)) return toast('Введите сумму больше 0'), null
  if (!category_id) return toast('Выберите категорию'), null
  if (!date) return toast('Укажите дату'), null
  return { amount, category_id, date, comment: $('comment').value.trim() }
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const data = readForm(); if (!data) return
  try {
    editingId ? await api.updateTransaction(editingId, data) : await api.createTransaction(data)
    toast(editingId ? 'Сохранено' : 'Добавлено', false); resetForm(); refresh()
  } catch (err) { toast(err.message) }
})

function startEdit(t) {
  editingId = t.id
  $('fType').value = t.type; fillCategories(categories, t.type)
  $('amount').value = t.amount; $('fCat').value = t.category_id; $('date').value = t.date; $('comment').value = t.comment || ''
  $('submit').textContent = 'Сохранить'; $('cancel').hidden = false
  $('form').scrollIntoView({ behavior: 'smooth', block: 'center' })
}
function resetForm() {
  editingId = null; $('form').reset(); $('date').value = new Date().toISOString().slice(0, 10)
  fillCategories(categories, $('fType').value); $('submit').textContent = 'Добавить'; $('cancel').hidden = true
}
async function remove(id) {
  try { await api.deleteTransaction(id); refresh() } catch (e) { toast(e.message); refresh() }
}

$('cancel').onclick = resetForm
$('fType').onchange = () => fillCategories(categories, $('fType').value)
$('newCat').addEventListener('submit', async (e) => {
  e.preventDefault()
  try { await api.createCategory({ name: $('catName').value, type: $('catType').value }); $('catName').value = ''; await loadCategories(); toast('Категория создана', false) }
  catch (err) { toast(err.message) }
})

// фильтры → параметры GET-запроса
const bind = [['flType', 'type'], ['flCat', 'category_id'], ['flFrom', 'from'], ['flTo', 'to']]
bind.forEach(([id, key]) => ($(id).onchange = () => { filters[key] = $(id).value; saveUi(); refresh() }))
$('reset').onclick = () => { bind.forEach(([id, key]) => { $(id).value = ''; filters[key] = '' }); saveUi(); refresh() }

// тема + цепи, реагирующие на мышь
document.body.dataset.theme = saved.theme || 'merlot'
$('theme').onclick = () => { document.body.dataset.theme = document.body.dataset.theme === 'merlot' ? 'cashmere' : 'merlot'; saveUi() }
const chains = $('chains')
for (let i = 0; i < 9; i++) {
  const c = document.createElement('i'); c.className = 'chain'
  c.style.cssText = `left:${6 + i * 11.5}%;--h:${120 + (i * 53) % 190}px;--t:${3 + (i % 4)}s;--a:${3 + (i % 3) * 2}deg;animation-delay:-${i * 0.7}s`
  chains.append(c)
}
addEventListener('pointermove', (e) => document.documentElement.style.setProperty('--sway', ((e.clientX / innerWidth - 0.5) * 2).toFixed(2)))

;(async () => {
  $('flType').value = filters.type; $('flFrom').value = filters.from; $('flTo').value = filters.to
  await loadCategories(); $('flCat').value = filters.category_id
  resetForm(); refresh()
})()
