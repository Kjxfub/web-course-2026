import { memo } from 'react'

/** @param {{total:number, done:number, active:number}} props */
const Stats = memo(function Stats({ total, done, active }) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className="stats">
      <span>Всего <b>{total}</b></span><span>Осталось <b>{active}</b></span><span>Готово <b>{done}</b></span>
      <div className="bar"><i style={{ width: pct + '%' }} /></div>
    </div>
  )
})
export default Stats
