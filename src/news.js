import {readFileSync} from 'node:fs'
import {parseFragment} from 'parse5'

// Only import text and validated links, never embed the upstream report markup.
function find(node,cls){
  return (node.childNodes||[]).flatMap(n=>n.attrs?.some(a=>a.name==='class' && a.value.split(' ').includes(cls))?[n]:find(n,cls))
}
const text = n => n?.value || n?.childNodes?.map(text).join('').trim() || ''
const field = (node,cls)=>text(find(node,cls)[0])

export function parseReport(html,date){
  const root=parseFragment(html)
  const index=find(root,'info-label').findIndex(n=>text(n)==='生成时间')
  const generated=text(find(root,'info-value')[index])
  if(!/^\d{4}-\d\d-\d\d$/.test(date) || !generated.startsWith(date.slice(5)+' ')){
    throw Error('报告生成日期与 TRENDRADAR_DATE 不符，已停止构建')
  }
  const groups=find(root,'word-group').map(node=>{
    const name=field(node,'word-name')
    const seen=new Set()
    const items=find(node,'news-item').flatMap(item=>{
      const link=find(item,'news-link')[0]
      const title=text(link)
      const href=link?.attrs.find(a=>a.name==='href')?.value
      if(!title || !URL.canParse(href) || !['http:','https:'].includes(new URL(href).protocol) || seen.has(href)) return []
      seen.add(href)
      return [{title,href}]
    })
    return {name,items}
  }).filter(group=>group.name && group.items.length)
  if(!groups.length) throw Error('没有解析到有效热点，请检查数据源')
  return {date,generated,groups}
}
const report=process.env.TRENDRADAR_REPORT
const snapshot=process.env.NEWS_SNAPSHOT
if(!report && !snapshot && process.env.PUBLISH_SITE==='true') throw Error('发布需要提供 TRENDRADAR_REPORT 或 NEWS_SNAPSHOT')
export const {date,generated,groups}=report
  ? parseReport(readFileSync(report,'utf8'),process.env.TRENDRADAR_DATE)
  : JSON.parse(readFileSync(snapshot || 'data/news.json','utf8'))
