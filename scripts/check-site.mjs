import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {parse} from 'parse5'
import {posts} from '../src/posts.js'

function routes(root){
  return readdirSync(root,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(s=>s.endsWith('index.html'))
}
const pages=routes('dist')
const errors=[]
const legacy=JSON.parse(readFileSync('scripts/routes.json','utf8'))
if(readFileSync('dist/CNAME','utf8').trim()!=='alanw.store') errors.push('域名不匹配')
const published=new Set(posts.map(p=>p.slug+'/index.html'))
for(const path of pages){
  if(/^\d{4}\/\d{2}\/\d{2}\//.test(path) && !published.has(path)) errors.push('意外发布的文章 '+path)
}
for(const file of legacy) if(!pages.includes(file)) errors.push('未迁移 '+file)
for(const post of posts) if(!pages.includes(post.slug+'/index.html')) errors.push('无详情 '+post.slug)
let count=0
for(const file of pages){
  const root=parse(readFileSync('dist/'+file,'utf8'))
  const base=new URL(file,'https://alanw.store/')
  function walk(node){
    for(const {name,value} of node.attrs||[]){
      if(!['href','src'].includes(name)||value.startsWith('#')) continue
      const url=new URL(value,base)
      if(url.hostname!==base.hostname) continue
      count++
      const path=decodeURIComponent(url.pathname)
      if(value.includes('alanw.store')||!existsSync('dist'+path+(path.endsWith('/')?'index.html':''))) errors.push(file+' → '+value)
    }
    node.childNodes?.forEach(walk)
  }
  walk(root)
}
console.log({pages:pages.length,legacy:legacy.length,links:count,errors})
if(errors.length) process.exitCode=1
