import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {posts} from '../src/posts.js'
import {routes} from '../src/catalog.js'
import {parseReport,groups} from '../src/news.js'

const html=path=>readFileSync('dist/'+path+'index.html','utf8')
test('首页只展示已发布文章，卡片链接指向正文',()=>{
  const home=html('')
  assert.equal(home.match(/class="card"/g)?.length,posts.length)
  for(const p of posts){
    assert.ok(home.includes(p.url))
    const article=html(p.slug+'/')
    assert.ok(article.includes(p.title) && article.includes('id="progress"'))
    assert.ok(!article.includes('{% asset_img'))
  }
})
test('指南包含配图、目录、语法高亮及相关阅读',()=>{
  const guide=html('2026/04/02/AI产品测试/')
  assert.equal(guide.match(/<img /g)?.length,5)
  for(const marker of ['本文目录','astro-code','相关阅读']) assert.ok(guide.includes(marker))
})
test('归档、月份、分类和标签页的文章列表与索引一致',()=>{
  for(const {params:{section,filter},props:{items}} of routes()){
    const body=html(section+'/'+(filter?filter+'/':''))
    assert.equal(body.match(/class="entry"/g)?.length||0,items.length)
    for(const item of items) assert.ok(body.includes(item.url))
  }
})
test('每日热点页面与来源数量一致',()=>{
  const news=html('daily-news/')
  assert.ok(groups.length>0)
  assert.equal(news.match(/class="source"/g)?.length,groups.length)
  assert.equal(news.match(/target="_blank"/g)?.length,groups.reduce((n,g)=>n+g.items.length,0))
})
test('日报校验拒绝过期、空报告、重复链接和非 HTTP 链接',()=>{
  const stamp='<span class="info-label">生成时间</span><span class="info-value">06-04 10:00</span>'
  const item=url=>'<div class="news-item"><a class="news-link" href="'+url+'">测试</a></div>'
  const row=item('https://example.org/news')
  const fixture=stamp+'<div class="word-group"><div class="word-name">测试源</div>'+row+row+item('file:///bad')+'</div>'
  assert.throws(()=>parseReport(fixture,'2026-06-05'),/日期/)
  assert.throws(()=>parseReport(stamp,'2026-06-04'),/有效热点/)
  assert.equal(parseReport(fixture,'2026-06-04').groups[0].items.length,1)
})
