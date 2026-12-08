// Отрисовка. Весь пользовательский текст — через textContent (без XSS).
const $ = (id) => document.getElementById(id)
const fmt = (n) => n.toLocaleString('ru', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽'

export function toast(msg, isError = true) {
  const t = $('toast'); t.textContent = msg; t.className = 'show' + (isError ? ' err' : '')
  clearTimeout(toast.id); toast.id = setTimeout(() => (t.className = ''), 3500)
}

export function fillCategories(cats, selectedType) {
  const opts = (list, first) => {
    const frag = document.createDocumentFragment()
    if (first) frag.append(new Option(first, ''))
    list.forEach((c) => frag.append(new Option(c.name, c.id)))
    return frag
  }
  $('fCat').replaceChildren(opts(cats.filter((c) => c.type === selectedType)))
  const keep = $('flCat').value
  $('flCat').replaceChildren(opts(cats, 'Все категории')); $('flCat').value = keep
}

export function renderSummary(items) {
  const inc = items.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const exp = items.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  $('sInc').textContent = fmt(inc); $('sExp').textContent = fmt(exp); $('sBal').textContent = fmt(inc - exp)
  $('sBal').parentElement.classList.toggle('neg', inc - exp < 0)
}

export function renderList(items, { onEdit, onDelete }) {
  const ul = $('list')
  if (!items.length) { ul.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty', textContent: 'Операций нет…' })); return }
  ul.replaceChildren(...items.map((t) => {
    const li = document.createElement('li'); li.className = t.type
    const sign = t.type === 'income' ? '+' : '−'
    li.innerHTML = '<div class="info"><b></b><small></small></div><strong></strong><button class="e">✎</button><button class="x">✕</button>'
    li.querySelector('b').textContent = t.category_name
    li.querySelector('small').textContent = t.date + (t.comment ? ' · ' + t.comment : '')
    li.querySelector('strong').textContent = sign + fmt(t.amount)
    li.querySelector('.e').onclick = () => onEdit(t)
    li.querySelector('.x').onclick = () => onDelete(t.id)
    return li
  }))
}
