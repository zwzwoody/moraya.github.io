# AlanW Mountain

[AlanW Mountain](https://alanw.store/) 是一个中文技术博客，记录 AI 产品测试、自动化测试、工程实践和面试笔记。读者可以从首页搜索文章，也可以按月份、分类和标签查阅。每日热点聚合多个技术社区和资讯平台的新闻，并保留原文链接。

项目使用 Astro 5 在构建时生成静态页面，通过 GitHub Pages 托管。博客仓库中的两条 GitHub Actions 工作流分别负责新闻采集与站点发布，无需自建服务器。

## 快速开始

使用 Node.js 22 和 npm，在仓库根目录运行以下命令。

```bash
npm ci
npm run dev
```

打开终端显示的地址，默认是 [http://localhost:4321](http://localhost:4321)。本地开发默认使用 [新闻快照](data/news.json)，无需 Python、GitHub 凭据或外部采集任务。修改 Markdown 或更换快照后，如果开发服务器仍显示旧内容，请重新启动。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动 Astro 开发服务器 |
| `npm run build` | 生成静态站点到 `dist/` |
| `npm run check:site` | 检查已构建页面、站内链接、图片、域名和历史路径 |
| `npm test` | 依次运行构建、站内检查和 Node.js 模块测试 |
| `npm run preview` | 预览最近一次构建，修改源码后需重新构建 |

## 页面与技术架构

| 入口 | 功能 |
| --- | --- |
| `/` | 分类筛选、标题与摘要及标签搜索、网格与列表切换。按 Ctrl 或 ⌘ + K 打开搜索 |
| `/年/月/日/文件名/` | Markdown 正文、桌面目录、阅读进度、Shiki 语法高亮、代码复制和相关内容 |
| `/archives/` | 时间轴、年月归档和范围内搜索 |
| `/categories/`、`/tags/` | 分类与标签索引、文章计数和筛选 |
| `/daily-news/` | 来源筛选、关键词搜索，桌面端等高卡片独立滚动，手机端展开和收起 |

Astro 在构建阶段读取文件，浏览器端使用原生 JavaScript 处理交互。主题与列表偏好保存在浏览器本地。正式域名下的发布版本接入不蒜子访问统计。普通本地构建带有 `noindex` 标记，发布工作流会移除该标记。

## 新增文章

在 `source/_posts/` 新建 UTF-8 编码的 Markdown 文件，例如 `接口测试入门.md`。

```markdown
---
title: 接口测试入门
date: 2026-06-12 09:00:00
categories: 测试开发
tags: [Python, API]
description: 用一个登录接口说明如何设计成功与失败用例。
published: false
---

## 第一个用例

![响应示例](./response.png)
```

1. 将示例中的配图放在 `source/_posts/接口测试入门/response.png`。文章目录支持相对 PNG 引用。其他公共资源可放在 `public/images/`，通过 `/images/文件名` 引用。
2. 分类可选「AI 与智能测试」「测试开发」「工程实践」「面试知识库」「成长随笔」。新文章未指定有效分类时归入「工程实践」。
3. 草稿设为 `published: false`。准备发布时改为 `true` 或移除该字段，运行 `npm test` 和 `npm run preview` 检查效果。
4. 文章地址由日期和文件名决定。更新标题不会改变地址。改名或更改日期前，请检查旧链接的兼容性。

## 每日热点与发布

| 触发条件 | 采集新闻 | 构建并发布 |
| --- | --- | --- |
| 合并或推送到 `main`，手动运行 [Astro Pages](.github/workflows/pages.yml)（main 分支） | 否 | 使用最近成功的新闻快照 |
| 北京时间每天 **08:17**（可能排队），或在 `main` 手动运行 [Collect daily news](.github/workflows/news.yml) | 是 | 采集与校验成功后自动触发 Astro Pages |

采集工作流用 Python 3.10 运行 [TrendRadar](https://github.com/zwzwoody/trendradar) 的固定提交，使用本地存储，关闭通知、AI 分析和翻译。升级爬虫时修改 `news.yml` 中的 `ref`。解析器核对北京时间当天的报告日期，提取来源、标题和 HTTP(S) 链接，按来源去重。无有效条目时采集失败，不触发发布。

校验通过的 `news.json` 作为 GitHub Actions 产物 `validated-news` 保存 90 天。发布工作流通过只读权限查找 `main` 最近成功的采集结果，按快照原始日期展示。首次运行或产物过期时使用 [仓库快照](data/news.json)，页面标注“历史快照”。查询或下载接口报错时停止本次发布。快照无需提交到主分支。

- **部署**。将仓库的 Settings → Pages → Source 设为 GitHub Actions，确认自定义域名与 [public/CNAME](public/CNAME) 一致。只有 `main` 可以部署。整个流程不需要跨仓库写入令牌，也无需运行 TrendRadar 仓库的签到工作流。

### 本地验证真实日报

将对应日期的 TrendRadar 报告放到 `report/daily.html`。以下 PowerShell 示例按北京时间校验当天报告。回放历史报告时将日期改为报告对应的日期。

```powershell
$env:TRENDRADAR_REPORT = 'report/daily.html'
$env:TRENDRADAR_DATE = [DateTimeOffset]::UtcNow.ToOffset([TimeSpan]::FromHours(8)).ToString('yyyy-MM-dd')
$env:PUBLISH_SITE = 'true'
npm test
npm run preview
```

关闭该终端后环境变量失效。普通开发时使用新终端即可恢复快照模式。

### 常见问题

- **热点停留在旧日期**。检查 Collect daily news 的采集和校验日志，再查看 Astro Pages 的快照下载及构建日志。采集失败不影响后续文章发布。需要立即刷新时手动运行 Collect daily news。
- **定时任务长时间没有执行**。检查默认分支的工作流状态。公开仓库连续 60 天没有活动时，GitHub 可能自动停用定时任务，详见 [GitHub 调度说明](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)。
- **历史地址检查失败**。检查 [路径基线](scripts/routes.json) 中的条目及相应路由。优先保留旧地址或补兼容页。

## 代码导航

| 路径 | 职责 |
| --- | --- |
| [src/pages](src/pages) | 首页、文章、配图、归档和新闻路由 |
| [src/posts.js](src/posts.js) | 文章元数据、草稿过滤、分类映射和阅读时长 |
| [src/catalog.js](src/catalog.js) | 归档、标签和分类路径 |
| [src/news.js](src/news.js) | 解析日报、过滤链接和加载本地快照 |
| [src/style.css](src/style.css) | 配色、排版、响应式布局与动画 |
| [scripts](scripts) | 站内引用检查、历史路径清单与模块测试 |
| [source/_posts](source/_posts) | 文章与配图 |
| [public](public) | 构建时原样复制的公共文件 |

`dist/`、`node_modules/`、`.astro/` 和 `report/` 都是本地或构建过程产生的目录，无需提交。
