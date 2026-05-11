/**
 * 多AI讨论Skill - 导出服务
 * 支持Markdown、Word、HTML、纯文本等多种格式导出
 * 版本：2.0 - 新增专业排版支持
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * 导出服务类
 * 处理讨论结果的导出和保存
 */
export class ExportService {
  constructor() {
    this.outputDir = path.join(os.homedir(), 'many-ai-debate-reports');
    this.ensureOutputDir();
  }

  /**
   * 确保输出目录存在
   */
  ensureOutputDir() {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * 生成文件名
   */
  generateFileName(topic, extension) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeTopic = topic.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_').substring(0, 50);
    return `${safeTopic}_${timestamp}.${extension}`;
  }

  /**
   * 导出为Markdown（专业排版）
   */
  exportToMarkdown(content, topic = '讨论报告') {
    const fileName = this.generateFileName(topic, 'md');
    const filePath = path.join(this.outputDir, fileName);

    // 添加专业排版头部
    const header = this.generateMarkdownHeader(topic);
    const footer = this.generateMarkdownFooter();

    const fullContent = `${header}\n\n${content}\n\n${footer}`;

    fs.writeFileSync(filePath, fullContent, 'utf-8');
    return filePath;
  }

  /**
   * 生成Markdown头部
   */
  generateMarkdownHeader(topic) {
    const now = new Date().toLocaleString('zh-CN');
    return `# 多AI讨论报告\n\n` +
           `> **议题**：${topic}\n` +
           `> **生成时间**：${now}\n` +
           `> **生成工具**：多AI讨论系统 v2.0\n` +
           `> **文档格式**：Markdown\n\n` +
           `---\n\n`;
  }

  /**
   * 生成Markdown底部
   */
  generateMarkdownFooter() {
    return `---\n\n` +
           `*本报告由多AI讨论系统自动生成*\n` +
           `*版权所有 © 2024 多AI讨论系统*`;
  }

  /**
   * 导出为Word文档（专业排版）
   */
  exportToWord(content, topic = '讨论报告') {
    const fileName = this.generateFileName(topic, 'docx');
    const filePath = path.join(this.outputDir, fileName);

    // 由于需要docx库，这里生成一个简单的HTML然后转换
    // 实际使用时可以引入docx库生成真正的Word文档
    const htmlContent = this.convertToWordHTML(content, topic);

    fs.writeFileSync(filePath, htmlContent, 'utf-8');
    return filePath;
  }

  /**
   * 转换为Word HTML格式
   */
  convertToWordHTML(content, topic) {
    const now = new Date().toLocaleString('zh-CN');

    return `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>${topic}</title>
  <style>
    body { font-family: 'SimSun', '宋体', serif; font-size: 12pt; line-height: 1.5; }
    h1 { font-size: 22pt; font-weight: bold; text-align: center; color: #333; }
    h2 { font-size: 16pt; font-weight: bold; color: #333; margin-top: 20pt; }
    h3 { font-size: 14pt; font-weight: bold; color: #444; }
    p { margin: 10pt 0; text-align: justify; }
    .header { text-align: center; margin-bottom: 30pt; }
    .meta { font-size: 10pt; color: #666; text-align: center; margin-bottom: 20pt; }
    .footer { font-size: 9pt; color: #999; text-align: center; margin-top: 30pt; border-top: 1pt solid #ccc; padding-top: 10pt; }
    table { border-collapse: collapse; width: 100%; margin: 10pt 0; }
    th, td { border: 1pt solid #ccc; padding: 5pt; }
    th { background-color: #f5f5f5; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <h1>多AI讨论报告</h1>
    <div class="meta">
      <p><strong>议题：</strong>${topic}</p>
      <p><strong>生成时间：</strong>${now}</p>
      <p><strong>生成工具：</strong>多AI讨论系统 v2.0</p>
    </div>
  </div>
  <hr>
  ${this.markdownToHTML(content)}
  <div class="footer">
    <p>本报告由多AI讨论系统自动生成</p>
    <p>版权所有 © 2024 多AI讨论系统</p>
  </div>
</body>
</html>`;
  }

  /**
   * Markdown转HTML
   */
  markdownToHTML(markdown) {
    let html = markdown
      // 标题
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
      // 粗体
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // 斜体
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // 代码
      .replace(/`(.*?)`/g, '<code>$1</code>')
      // 引用
      .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
      // 列表
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      // 段落
      .replace(/\n\n/g, '</p><p>')
      // 换行
      .replace(/\n/g, '<br>');

    return `<p>${html}</p>`;
  }

  /**
   * 导出为HTML页面（精美排版）
   */
  exportToHTML(content, topic = '讨论报告') {
    const fileName = this.generateFileName(topic, 'html');
    const filePath = path.join(this.outputDir, fileName);

    const now = new Date().toLocaleString('zh-CN');

    const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${topic} - 多AI讨论报告</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
      line-height: 1.8;
      color: #333;
      background: #f5f5f5;
    }
    .container {
      max-width: 800px;
      margin: 40px auto;
      background: #fff;
      padding: 60px;
      box-shadow: 0 2px 20px rgba(0,0,0,0.1);
      border-radius: 8px;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
      padding-bottom: 30px;
      border-bottom: 3px solid #1890ff;
    }
    .header h1 {
      font-size: 32px;
      color: #1890ff;
      margin-bottom: 20px;
    }
    .meta {
      color: #666;
      font-size: 14px;
    }
    .meta p {
      margin: 5px 0;
    }
    .content {
      margin-top: 30px;
    }
    .content h2 {
      font-size: 24px;
      color: #333;
      margin: 30px 0 15px;
      padding-left: 15px;
      border-left: 4px solid #1890ff;
    }
    .content h3 {
      font-size: 20px;
      color: #444;
      margin: 25px 0 10px;
    }
    .content p {
      margin: 15px 0;
      text-align: justify;
      text-indent: 2em;
    }
    .content blockquote {
      margin: 20px 0;
      padding: 15px 20px;
      background: #f8f9fa;
      border-left: 4px solid #1890ff;
      color: #555;
    }
    .content ul, .content ol {
      margin: 15px 0;
      padding-left: 30px;
    }
    .content li {
      margin: 8px 0;
    }
    .content code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 14px;
    }
    .content pre {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 20px 0;
    }
    .content pre code {
      background: none;
      padding: 0;
    }
    .content table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    .content th, .content td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: left;
    }
    .content th {
      background: #f8f9fa;
      font-weight: 600;
    }
    .footer {
      margin-top: 50px;
      padding-top: 30px;
      border-top: 1px solid #eee;
      text-align: center;
      color: #999;
      font-size: 12px;
    }
    @media print {
      body { background: #fff; }
      .container { box-shadow: none; margin: 0; padding: 20px; }
    }
    @media (max-width: 768px) {
      .container { margin: 20px; padding: 30px; }
      .header h1 { font-size: 24px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>多AI讨论报告</h1>
      <div class="meta">
        <p><strong>议题：</strong>${topic}</p>
        <p><strong>生成时间：</strong>${now}</p>
        <p><strong>生成工具：</strong>多AI讨论系统 v2.0</p>
      </div>
    </div>
    <div class="content">
      ${this.markdownToHTML(content)}
    </div>
    <div class="footer">
      <p>本报告由多AI讨论系统自动生成</p>
      <p>版权所有 © 2024 多AI讨论系统</p>
    </div>
  </div>
</body>
</html>`;

    fs.writeFileSync(filePath, htmlContent, 'utf-8');
    return filePath;
  }

  /**
   * 导出为纯文本
   */
  exportToText(content, topic = '讨论报告') {
    const fileName = this.generateFileName(topic, 'txt');
    const filePath = path.join(this.outputDir, fileName);

    const now = new Date().toLocaleString('zh-CN');

    const fullContent = `多AI讨论报告\n` +
                       `================\n\n` +
                       `议题：${topic}\n` +
                       `生成时间：${now}\n` +
                       `生成工具：多AI讨论系统 v2.0\n\n` +
                       `================\n\n` +
                       `${content}\n\n` +
                       `================\n` +
                       `本报告由多AI讨论系统自动生成\n` +
                       `版权所有 © 2024 多AI讨论系统`;

    fs.writeFileSync(filePath, fullContent, 'utf-8');
    return filePath;
  }

  /**
   * 获取导出目录
   */
  getOutputDir() {
    return this.outputDir;
  }

  /**
   * 设置导出目录
   */
  setOutputDir(dir) {
    this.outputDir = dir;
    this.ensureOutputDir();
  }

  /**
   * 获取所有导出文件
   */
  getExportedFiles() {
    if (!fs.existsSync(this.outputDir)) {
      return [];
    }

    return fs.readdirSync(this.outputDir)
      .filter((file) => file.endsWith('.md') || file.endsWith('.docx') || file.endsWith('.html') || file.endsWith('.txt'))
      .map((file) => ({
        name: file,
        path: path.join(this.outputDir, file),
        size: fs.statSync(path.join(this.outputDir, file)).size,
        created: fs.statSync(path.join(this.outputDir, file)).birthtime,
      }))
      .sort((a, b) => b.created - a.created);
  }

  /**
   * 清理旧文件
   */
  cleanOldFiles(days = 30) {
    const files = this.getExportedFiles();
    const now = new Date();
    let cleaned = 0;

    files.forEach((file) => {
      const age = (now - file.created) / (1000 * 60 * 60 * 24);
      if (age > days) {
        fs.unlinkSync(file.path);
        cleaned++;
      }
    });

    return cleaned;
  }
}

export default ExportService;
