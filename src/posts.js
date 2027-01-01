import matter from 'gray-matter'
import { readdirSync, readFileSync } from 'node:fs'
import { join, basename, resolve } from 'node:path'

const dir = resolve('source/_posts')
export const categories = ['全部', 'AI 与算法评测', '测试开发', '工程实践', '面试知识库', '成长随笔']
export const posts = readdirSync(dir,{recursive:true}).filter(file=>file.endsWith('.md')).flatMap(file=>{
  const raw = readFileSync(join(dir,file),'utf8')
  const {data,content} = matter(raw)
  if(data.published === false) return []
  const name = basename(file,'.md')
  const date = raw.match(/^date:\s*['"]?(\d{4}-\d\d-\d\d)/m)?.[1]
  if (!date) throw Error('缺少文章日期 '+file)
  const category = categories.indexOf([data.categories].flat()[0])
  if (category <= 0) throw Error('缺少有效分类 '+file)
  const slug = date.replaceAll('-','/')+'/'+name
  const images = [...new Set([...content.matchAll(/!\[[^\]]*\]\(\.\/([^/\\)]+\.png)\)/g)].map(m=>m[1]))]
    .map(image=>({image,path:join(dir,name,image)}))
  const markdown = content
  return [{name, date, markdown, images, slug, title:data.title || name, category,
    tags:[data.tags||[]].flat(),
    description:data.description || content.slice(0,90),
    minutes:Math.max(1,Math.ceil((content.match(/[\u3400-\u9fff]|[\w]+/g)||[]).length/400)),
    url:'/'+encodeURI(slug)+'/'}]
}).sort((a,b)=>b.date.localeCompare(a.date))
