import { routes } from '../src/catalog.js'
import { readFileSync } from 'node:fs'
const read = path => readFileSync('dist/' + path + 'index.html', 'utf8')
for (const r of routes()) {
  const { section, filter } = r.params
  const items = r.props.items
  const body = read(section + '/' + (filter ? filter + '/' : ''))
  const n = (body.match(/class="entry"/g) || []).length
  if (n !== items.length) {
    console.log('MISMATCH', section, JSON.stringify(filter), 'entries=', n, 'items=', items.length)
    console.log('  items:', items.map(i => i.slug).join(', '))
  }
}
