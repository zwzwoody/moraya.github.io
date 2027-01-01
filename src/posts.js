import matter from 'gray-matter'
import { readdirSync, readFileSync } from 'node:fs'
import { join, basename, resolve } from 'node:path'

const dir = resolve('source/_posts')
export const categories = ['全部', 'AI 与智能测试', '测试开发', '工程实践', '面试知识库', '成长随笔']
const overrides = {
  'AI产品测试': [1,'从分类、回归到大模型与 RAG，梳理评测指标、测试方法和代码示例。'],
  'Linux常见语法': [4,'从文件权限到网络排查，把 Linux 面试中的常见问题串成一份速查手册。'],
  'MySQL常见考点': [4,'复习 MySQL 的索引、事务和锁，理清数据库面试中的关键问题。'],
  'Redis常见考点': [4,'从数据结构到持久化，整理 Redis 高频面试题的回答思路。'],
  '计算机网络考点记忆': [4],
  'LeetCode高频SQL50题考点归纳': [4],
  'Python刷题语法速查AI': [4,'整理刷题时常用的 Python 语法和数据结构，方便随时查阅。'],
  'AI时代下我是怎么写博客的': [5],
  '代码覆盖率': [2,'从实际测试出发，理解覆盖率指标和 Python Coverage 的使用方法。'],
  'midscene实战': [1,'用自然语言描述操作和断言，体验 AI 驱动的 UI 自动化测试。'],
  'streamlit实战': [3,'把测试步骤组织成动态表单，用 Python 搭建 UI 自动化测试平台。'],
  '测试报告结合AI': [2,'结合 Allure 报告与 AI 日志分析，定位自动化测试失败的原因。'],
  '实习内容整理': [5,'记录从功能测试到 AI 辅助测试的实践经历。']
}
export const posts = readdirSync(dir,{recursive:true}).filter(file=>file.endsWith('.md')).flatMap(file=>{
  const raw = readFileSync(join(dir,file),'utf8')
  const {data,content} = matter(raw)
  if(data.published === false) return []
  const name = basename(file,'.md')
  const date = raw.match(/^date:\s*['"]?(\d{4}-\d\d-\d\d)/m)?.[1]
  if (!date) throw Error('缺少文章日期 '+file)
  const [defaultCategory,summary] = overrides[name] || [3]
  const explicit=categories.indexOf([data.categories].flat()[0])
  const category=explicit>0 ? explicit : defaultCategory
  const slug = date.replaceAll('-','/')+'/'+name
  const images = [...new Set([...content.matchAll(/!\[[^\]]*\]\(\.\/([^/\\)]+\.png)\)/g)].map(m=>m[1]))]
    .map(image=>({image,path:join(dir,name,image)}))
  const markdown = content
  return [{name, date, markdown, images, slug, title:data.title || name, category,
    originalCategories:[data.categories||[]].flat(),tags:[data.tags||[]].flat(),
    description:summary || data.description || content.slice(0,90),
    minutes:Math.max(1,Math.ceil((content.match(/[\u3400-\u9fff]|[\w]+/g)||[]).length/400)),
    url:'/'+encodeURI(slug)+'/'}]
}).sort((a,b)=>b.date.localeCompare(a.date))
