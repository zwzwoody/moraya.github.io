/**
 * Astro 博客文章发布脚本
 *
 * 功能：
 * 0. 备份功能已移至 backup-post skill
 * 1. 创建与文章同名的资源文件夹
 * 2. 将文章中的图片复制到该文件夹
 * 3. 更新图片路径为 Astro 格式
 * 4. 添加 front matter（标题、日期、标签）
 */

const fs = require('fs');
const path = require('path');

// 获取当前时间（Astro 格式：2026-02-12 16:30:00）
function getCurrentDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 解析命令行参数
const postPathArg = process.argv[2];
const title = process.argv[3];
const tags = process.argv[4];

if (!postPathArg || !title) {
  console.error('用法: node publish-post.js <文章路径> <标题> [标签]');
  process.exit(1);
}

// 规范化路径：去除可能包含的 source/_posts 前缀
function normalizePostPath(input) {
  const normalized = input.replace(/\\/g, '/');
  if (normalized.startsWith('source/_posts/')) {
    return normalized.slice('source/_posts/'.length);
  }
  return normalized;
}

const postPath = normalizePostPath(postPathArg);

// 解析路径
let fullPath;
if (path.isAbsolute(postPath)) {
  fullPath = postPath;
} else {
  // 假设路径是相对于 source/_posts 的
  fullPath = path.join(process.cwd(), 'source', '_posts', postPath);
}

if (!fs.existsSync(fullPath)) {
  console.error(`错误: 文件不存在 ${fullPath}`);
  process.exit(1);
}

// 获取文件名和目录
const postDir = path.dirname(fullPath);
const postName = path.basename(fullPath, '.md');
const assetDirName = postName; // Astro 格式：与文章同名（不带 .md）
const assetDirPath = path.join(postDir, assetDirName);

// ========== 备份步骤（调用 backup-post） ==========
// 备份功能已移至 backup-post skill，此处不再重复备份

// 创建资源目录
if (!fs.existsSync(assetDirPath)) {
  fs.mkdirSync(assetDirPath, { recursive: true });
  console.log(`创建资源目录: ${assetDirPath}`);
}

// 读取文章内容
let content = fs.readFileSync(fullPath, 'utf-8');

// 定义图片匹配的正则表达式模式
// 匹配 Markdown 图片: ![alt](path)
const markdownImgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
// 匹配 HTML 图片: <img src="path" ...>
const htmlImgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
const processedImages = new Set();
function localImage(match, alt, imgPath) {
  if (!/\.png$/.test(imgPath) || /^(?:https?:|\/|data:)/i.test(imgPath)) return match;
  const fileName = path.basename(imgPath);
  const source = path.resolve(postDir, imgPath);
  const target = path.resolve(assetDirPath, fileName);
  if (fs.existsSync(source) && source !== target) {
    if (fs.existsSync(target) && !fs.readFileSync(source).equals(fs.readFileSync(target))) {
      throw new Error('同名配图内容不一致: ' + fileName);
    }
    fs.copyFileSync(source, target);
    processedImages.add(source);
  }
  if (!fs.existsSync(target)) throw new Error('缺少配图: ' + fileName);
  return '![' + alt + '](./' + fileName + ')';
}
content = content.replace(markdownImgRegex, localImage);
content = content.replace(htmlImgRegex, (match, imgPath) => localImage(match, '', imgPath));

// 处理 front matter：已有则完全保留，没有才新增
const frontMatterRegex = /^---\s*\n[\s\S]*?\n---\s*\n/;
if (frontMatterRegex.test(content)) {
  console.log('文章已有 front matter，保留原样不做修改');
} else {
  const dateStr = getCurrentDate();
  const tagList = tags ? tags.split(',').map(t => t.trim()).filter(t => t) : [];

  let frontMatter = `---\ntitle: ${title}\ndate: ${dateStr}\n`;

  if (tagList.length > 0) {
    frontMatter += `tags:\n`;
    tagList.forEach(tag => {
      frontMatter += `  - ${tag}\n`;
    });
  }

  frontMatter += `---\n\n`;
  content = frontMatter + content;
  console.log('添加新的 front matter');
}

// 保存修改后的文章
fs.writeFileSync(fullPath, content, 'utf-8');
console.log(`\n文章已更新: ${fullPath}`);

console.log('\n✅ 处理完成！');
console.log(`文章: ${fullPath}`);
console.log(`资源目录: ${assetDirPath}`);
console.log(`图片数量: ${processedImages.size}`);
console.log(`\n📁 备份由 backup-post skill 负责，备份位置: page-tmp/`);
