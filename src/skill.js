/**
 * 多AI讨论Skill - 主类
 * 提供完整的讨论流程编排能力
 */

import { DebateEngine } from './engine/DebateEngine.js';
import { getModeById } from './config/discussionModes.js';
import { getDepthConfig } from './config/outputDepth.js';
import { EventEmitter } from 'events';

export class MultiAIDebateSkill extends EventEmitter {
  constructor(options = {}) {
    super();
    this.options = {
      outputDir: options.outputDir || './output',
      autoSave: options.autoSave !== false,
      ...options,
    };
    this.engine = null;
    this.config = null;
  }

  /**
   * 初始化Skill
   * @param {Object} config - 讨论配置
   */
  initialize(config) {
    this.config = {
      topic: config.topic,
      mode: config.mode || 'standard-debate',
      depth: config.depth || 'normal',
      maxRounds: config.maxRounds || 5,
      roles: config.roles || [],
      goal: config.goal || '',
      customInstructions: config.customInstructions || '',
    };

    this.engine = new DebateEngine(this.config);
    this.engine.initialize();

    // 监听引擎事件
    this.engine.on('initialized', (data) => {
      this.emit('initialized', data);
    });

    this.engine.on('stepComplete', (data) => {
      this.emit('stepComplete', data);
    });

    this.engine.on('complete', (data) => {
      this.emit('complete', data);
    });

    return this;
  }

  /**
   * 获取下一步讨论配置
   * @param {string} lastResponse - 上一步的AI回复
   * @returns {Object} 下一步配置
   */
  getNextStep(lastResponse = null) {
    if (!this.engine) {
      throw new Error('Skill未初始化，请先调用initialize()');
    }
    return this.engine.getNextStep(lastResponse);
  }

  /**
   * 执行一步讨论
   * @param {string} aiResponse - AI的回复内容
   * @returns {Object} 执行结果
   */
  executeStep(aiResponse) {
    if (!this.engine) {
      throw new Error('Skill未初始化，请先调用initialize()');
    }
    return this.engine.executeStep(aiResponse);
  }

  /**
   * 获取当前状态
   * @returns {Object} 当前状态
   */
  getState() {
    if (!this.engine) {
      return null;
    }
    return this.engine.getState();
  }

  /**
   * 获取进度
   * @returns {Object} 进度信息
   */
  getProgress() {
    if (!this.engine) {
      return null;
    }
    return this.engine.getProgress();
  }

  /**
   * 获取讨论记录
   * @returns {Array} 消息列表
   */
  getMessages() {
    if (!this.engine) {
      return [];
    }
    return this.engine.getMessages();
  }

  /**
   * 生成Markdown报告
   * @returns {string} Markdown格式的报告
   */
  generateMarkdownReport() {
    if (!this.engine) {
      throw new Error('Skill未初始化');
    }

    const state = this.engine.getState();
    const messages = this.engine.getMessages();
    const modeConfig = getModeById(this.config.mode);
    const depthConfig = getDepthConfig(this.config.depth);

    let report = `# 多AI讨论报告\n\n`;
    report += `## 基本信息\n\n`;
    report += `- **讨论主题**: ${this.config.topic}\n`;
    report += `- **讨论目标**: ${this.config.goal || '无'}\n`;
    report += `- **讨论模式**: ${modeConfig?.name || this.config.mode}\n`;
    report += `- **输出深度**: ${depthConfig?.name || this.config.depth}\n`;
    report += `- **总轮数**: ${state.currentRound}\n`;
    report += `- **总消息数**: ${messages.length}\n`;
    report += `- **生成时间**: ${new Date().toLocaleString()}\n\n`;

    report += `## 角色配置\n\n`;
    this.config.roles.forEach((role, index) => {
      report += `${index + 1}. **${role.label}** (${role.roleType})\n`;
      if (role.soulName) {
        report += `   - Soul: ${role.soulName}\n`;
      }
      report += `\n`;
    });

    report += `## 讨论记录\n\n`;
    messages.forEach((msg, index) => {
      report += `### ${index + 1}. ${msg.label} (${msg.round}轮)\n\n`;
      report += `**角色**: ${msg.label}\n\n`;
      report += `**内容**:\n\n${msg.content}\n\n`;
      report += `---\n\n`;
    });

    report += `## 讨论总结\n\n`;
    const summary = this.engine._generateSummary();
    report += `- **提案数**: ${summary.proposals}\n`;
    report += `- **审查数**: ${summary.reviews}\n`;
    report += `- **共识数**: ${summary.consensuses}\n\n`;

    if (summary.keyPoints && summary.keyPoints.length > 0) {
      report += `### 关键观点\n\n`;
      summary.keyPoints.forEach((point, index) => {
        report += `${index + 1}. **${point.role}**: ${point.content}\n\n`;
      });
    }

    report += `## 后续建议\n\n`;
    report += `1. 根据讨论结果制定行动计划\n`;
    report += `2. 分配责任人并设置时间节点\n`;
    report += `3. 定期回顾讨论结论的执行情况\n`;
    report += `4. 如有必要，可再次组织讨论深化方案\n\n`;

    report += `---\n\n`;
    report += `*本报告由多AI讨论Skill自动生成*\n`;

    return report;
  }

  /**
   * 生成HTML报告
   * @returns {string} HTML格式的报告
   */
  generateHtmlReport() {
    const mdReport = this.generateMarkdownReport();
    
    // 简单的Markdown转HTML
    let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>多AI讨论报告 - ${this.config.topic}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        h1 { color: #333; border-bottom: 2px solid #007acc; padding-bottom: 10px; }
        h2 { color: #555; margin-top: 30px; }
        h3 { color: #666; }
        .meta { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .message { background: #f9f9f9; padding: 15px; margin: 10px 0; border-left: 4px solid #007acc; }
        .role { font-weight: bold; color: #007acc; }
        .timestamp { color: #999; font-size: 0.9em; }
        hr { border: none; border-top: 1px solid #eee; margin: 20px 0; }
    </style>
</head>
<body>
    <h1>多AI讨论报告</h1>
    <div class="meta">
        <p><strong>讨论主题:</strong> ${this.config.topic}</p>
        <p><strong>生成时间:</strong> ${new Date().toLocaleString()}</p>
    </div>
    ${mdReport
      .replace(/# (.*?)\n/g, '<h1>$1</h1>\n')
      .replace(/## (.*?)\n/g, '<h2>$1</h2>\n')
      .replace(/### (.*?)\n/g, '<h3>$1</h3>\n')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/- (.*?)\n/g, '<li>$1</li>\n')
      .replace(/---\n/g, '<hr>\n')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^/, '<p>')
      .replace(/$/, '</p>')
    }
</body>
</html>`;

    return html;
  }

  /**
   * 保存报告到文件
   * @param {string} format - 格式 (md/html)
   * @param {string} outputPath - 输出路径
   */
  async saveReport(format = 'md', outputPath = null) {
    const fs = await import('fs-extra');
    const path = await import('path');

    const timestamp = Date.now();
    const topicSlug = this.config.topic.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_').substring(0, 50);
    const defaultDir = path.join(this.options.outputDir, `${timestamp}_${topicSlug}`);
    
    await fs.ensureDir(defaultDir);

    let filePath;
    let content;

    if (format === 'md') {
      filePath = outputPath || path.join(defaultDir, '辩论记录.md');
      content = this.generateMarkdownReport();
    } else if (format === 'html') {
      filePath = outputPath || path.join(defaultDir, '辩论报告.html');
      content = this.generateHtmlReport();
    } else {
      throw new Error(`不支持的格式: ${format}`);
    }

    await fs.writeFile(filePath, content, 'utf-8');
    return filePath;
  }

  /**
   * 获取讨论统计
   * @returns {Object} 统计数据
   */
  getStatistics() {
    if (!this.engine) {
      return null;
    }

    const messages = this.engine.getMessages();
    const state = this.engine.getState();

    return {
      totalMessages: messages.length,
      totalRounds: state.currentRound,
      totalCharacters: messages.reduce((sum, msg) => sum + (msg.content?.length || 0), 0),
      averageMessageLength: messages.length > 0 
        ? Math.round(messages.reduce((sum, msg) => sum + (msg.content?.length || 0), 0) / messages.length)
        : 0,
      roleDistribution: messages.reduce((acc, msg) => {
        acc[msg.role] = (acc[msg.role] || 0) + 1;
        return acc;
      }, {}),
    };
  }

  /**
   * 重置Skill
   */
  reset() {
    this.engine = null;
    this.config = null;
    this.emit('reset');
  }
}

export default MultiAIDebateSkill;
