import { memo } from 'react'
import { FILTERS, SORTS } from '../config'

/** @param {{filter:string, sort:string, onFilter:(k:string)=>void, onSort:(k:string)=>void}} props */
const Filters = memo(function Filters({ filter, sort, onFilter, onSort }) {
  return (
    <div className="filters">
      <div className="chips">
        {Object.entries(FILTERS).map(([key, { label }]) => (
          <button key={key} className={'chip' + (filter === key ? ' on' : '')} onClick={() => onFilter(key)}>{label}</button>
        ))}
      </div>
      <select value={sort} onChange={(e) => onSort(e.target.value)}>
        {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </div>
  )
})
export default Filters
