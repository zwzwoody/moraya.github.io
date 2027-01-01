import {posts,categories} from './posts.js'

export const tagSlug = tag=>tag.toLowerCase()==='python'?'python':tag
export const sections = { archives:'时间轴',categories:'分类',tags:'标签' }
const unique = values=>[...new Set(values)]
const choices = {
  archives:unique(posts.map(p=>p.date.slice(0,7))).map(month=>({
    path:month.replace('-','/'), label:month.replace('-',' 年 ')+' 月',
    items:posts.filter(p=>p.date.startsWith(month))
  })),
  categories:categories.slice(1).map((label,i)=>({
    path:label,label,items:posts.filter(p=>p.category===i+1)
  })),
  tags:unique(posts.flatMap(p=>p.tags.map(tagSlug))).map(path=>({
    path,label:path==='python'?'Python':path,
    items:posts.filter(p=>p.tags.some(t=>tagSlug(t)===path))
  })).sort((a,b)=>b.items.length-a.items.length)
}

export function routes(){
  const result=[]
  const add=(section,filter,label,items)=>result.push({
    params:{section,filter},props:{section,filter,label,items,options:choices[section]}
  })
  for(const section of Object.keys(sections)){
    add(section,undefined,'全部',posts)
    for(const {path,label,items} of choices[section]) add(section,path,label,items)
  }
  for(const year of unique(posts.map(p=>p.date.slice(0,4)))){
    const items=posts.filter(p=>p.date.startsWith(year))
    add('archives',year,year+' 年',items)
    if(items.length>10) add('archives',year+'/page/2',year+' 年 · 第 2 页',items.slice(10,20))
  }
  if(posts.length>10){
    add('archives','page/2','第 2 页',posts.slice(10,20))
    add('page','2','第 2 页',posts.slice(10,20))
  }
  for(const name of unique(posts.flatMap(p=>p.originalCategories))){
    if(!categories.includes(name)) add('categories',name,'原分类 · '+name,posts.filter(p=>p.originalCategories.includes(name)))
  }
  return result
}
