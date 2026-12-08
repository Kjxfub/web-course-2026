// Чтобы добавить фильтр или сортировку — достаточно добавить одну запись сюда.
export const FILTERS = {
  all:    { label: 'Все',          fn: () => true },
  active: { label: 'Невыполненные', fn: (t) => !t.done },
  done:   { label: 'Выполненные',   fn: (t) => t.done },
  // long: { label: 'Длинные', fn: (t) => t.text.length > 20 },
}
export const SORTS = {
  new: { label: 'Сначала новые', fn: (a, b) => b.createdAt - a.createdAt },
  old: { label: 'Сначала старые', fn: (a, b) => a.createdAt - b.createdAt },
  az:  { label: 'А → Я', fn: (a, b) => a.text.localeCompare(b.text, 'ru') },
  za:  { label: 'Я → А', fn: (a, b) => b.text.localeCompare(a.text, 'ru') },
}
