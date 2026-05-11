/**
 * 多AI讨论Skill - 主入口
 * 封装核心功能，提供简洁的API接口
 * 版本：2.0 - 新增输出前置要求、执行方式处理、流程控制
 */

import { DebateEngine } from './engine/DebateEngine.js';
import { ExportService } from './services/ExportService.js';
import { getAllModes, getModeById } from './config/discussionModes.js';
import { getAllSouls, getSoulById } from './config/soulPresets.js';
import { getAllDepths, getDepthById } from './config/outputDepth.js';

/**
 * 多AI讨论Skill类
 * 提供完整的讨论功能封装
 */
export class ManyAIDebateSkill {
  constructor() {
    this.engine = null;
    this.version = '2.0.0';
    this.name = '多AI讨论系统';
    this.description = '通过多个AI角色的协作讨论，获得更深入、全面的分析和建议';
  }

  // ========== 初始化方法 ==========

  /**
   * 初始化讨论
   * @param {string} topic - 讨论议题
   * @returns {Object} 初始化结果
   */
  init(topic) {
    if (!topic || !topic.trim()) {
      throw new Error('议题不能为空');
    }

    const trimmedTopic = topic.trim();

    // 检查议题长度
    if (trimmedTopic.length > 500) {
      throw new Error('议题长度不能超过500字符');
    }

    // 检查特殊字符
    if (/[<>\"'&]/.test(trimmedTopic)) {
      throw new Error('议题包含非法字符');
    }

    this.engine = new DebateEngine({ topic: trimmedTopic });

    return {
      success: true,
      topic: trimmedTopic,
      message: '讨论已初始化，请配置输出要求',
      nextSteps: [
        '1. 选择执行方式（AI自主决定 / 自己决定）',
        '2. 配置输出要求（深度、字数、轮次、角色数）',
        '3. 确认配置并开始讨论',
      ],
    };
  }

  // ========== 执行方式方法 ==========

  /**
   * 设置执行方式为AI自主决定
   * @returns {Object} 配置结果
   */
  setAIAutoMode() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.setExecutionMode('ai-auto');
    return {
      success: true,
      mode: 'ai-auto',
      message: result.message,
    };
  }

  /**
   * 设置执行方式为用户决定
   * @returns {Object} 配置结果
   */
  setUserDecideMode() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.setExecutionMode('user-decide');
    return {
      success: true,
      mode: 'user-decide',
      message: result.message,
      availableModes: result.availableModes,
      availableRoles: result.availableRoles,
    };
  }

  // ========== 输出前置要求方法 ==========

  /**
   * 设置输出深度
   * @param {string} depthId - 深度级别ID
   * @param {number} customWordCount - 自定义字数
   * @returns {Object} 设置结果
   */
  setDepth(depthId, customWordCount = null) {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.setDepth(depthId, customWordCount);
    return {
      success: true,
      depth: result.depth,
      wordRange: result.wordRange,
    };
  }

  /**
   * 设置讨论轮次
   * @param {number} rounds - 轮次数量
   * @returns {Object} 设置结果
   */
  setRounds(rounds) {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.setRounds(rounds);
    return {
      success: true,
      rounds: result.rounds,
    };
  }

  /**
   * 设置角色数量
   * @param {number} count - 角色数量
   * @returns {Object} 设置结果
   */
  setRoleCount(count) {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.setRoleCount(count);
    return {
      success: true,
      roleCount: result.roleCount,
    };
  }

  // ========== 配置方法 ==========

  /**
   * AI自动选择最优配置
   * @returns {Object} 自动配置结果
   */
  autoConfigure() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.autoSelectConfiguration();
    return {
      success: true,
      mode: result.mode,
      roles: result.roles,
      depth: result.depth,
      rounds: result.rounds,
      message: result.message,
    };
  }

  /**
   * 用户选择讨论模式
   * @param {string} modeId - 模式ID
   * @returns {Object} 选择结果
   */
  selectMode(modeId) {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.userSelectMode(modeId);
    return {
      success: true,
      mode: result.mode,
    };
  }

  /**
   * 用户选择角色
   * @param {Array} roleSelections - 角色选择列表
   * @returns {Object} 选择结果
   */
  selectRoles(roleSelections) {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const result = this.engine.userSelectRoles(roleSelections);
    return {
      success: true,
      roles: result.roles,
    };
  }

  // ========== 查询方法 ==========

  /**
   * 获取所有讨论模式
   * @returns {Array} 模式列表
   */
  getAllModes() {
    return getAllModes();
  }

  /**
   * 获取所有角色
   * @returns {Array} 角色列表
   */
  getAllRoles() {
    return getAllSouls();
  }

  /**
   * 获取所有深度级别
   * @returns {Array} 深度级别列表
   */
  getAllDepths() {
    return getAllDepths();
  }

  /**
   * 获取当前配置
   * @returns {Object} 当前配置
   */
  getCurrentConfig() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    return this.engine.getConfigurationSummary();
  }

  /**
   * 检查是否可以开始讨论
   * @returns {Object} 检查结果
   */
  canStart() {
    if (!this.engine) {
      return {
        canStart: false,
        reason: '未初始化',
        missing: ['请先初始化讨论'],
      };
    }

    return this.engine.canStartDiscussion();
  }

  // ========== 讨论执行方法 ==========

  /**
   * 开始讨论
   * @returns {Object} 讨论结果
   */
  async start() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    const check = this.canStart();
    if (!check.canStart) {
      throw new Error(`无法开始讨论: ${check.reason}。缺少: ${check.missing.join(', ')}`);
    }

    return await this.engine.start();
  }

  /**
   * 执行下一步
   * @returns {Object} 步骤结果
   */
  async nextStep() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    return await this.engine.nextStep();
  }

  /**
   * 停止讨论
   * @returns {Object} 停止结果
   */
  stop() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    return this.engine.stop();
  }

  /**
   * 获取讨论结果
   * @returns {Object} 讨论结果
   */
  getResult() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    return this.engine.getResult();
  }

  // ========== 导出方法 ==========

  /**
   * 导出为Markdown
   * @returns {string} Markdown内容
   */
  exportToMarkdown() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    return this.engine.exportToMarkdown();
  }

  /**
   * 导出为纯文本
   * @returns {string} 纯文本内容
   */
  exportToText() {
    if (!this.engine) {
      throw new Error('请先初始化讨论');
    }

    return this.engine.exportToText();
  }

  /**
   * 保存为文件
   * @param {string} format - 格式：md, docx, html, txt
   * @param {string} topic - 议题（用于文件名）
   * @returns {string} 文件路径
   */
  saveToFile(format = 'md', topic = '') {
    const exportService = new ExportService();
    const result = this.engine.getResult();
    const fileTopic = topic || result.topic;

    switch (format.toLowerCase()) {
      case 'md':
        return exportService.exportToMarkdown(this.exportToMarkdown(), fileTopic);
      case 'docx':
        return exportService.exportToWord(this.exportToMarkdown(), fileTopic);
      case 'html':
        return exportService.exportToHTML(this.exportToMarkdown(), fileTopic);
      case 'txt':
        return exportService.exportToText(this.exportToText(), fileTopic);
      default:
        throw new Error(`不支持的格式: ${format}`);
    }
  }

  // ========== 快捷方法 ==========

  /**
   * 快速开始 - 使用AI自动配置
   * @param {string} topic - 讨论议题
   * @param {Object} options - 配置选项
   * @returns {Object} 讨论结果
   */
  async quickStart(topic, options = {}) {
    // 初始化
    this.init(topic);

    // 设置AI自动模式
    this.setAIAutoMode();

    // 设置输出要求
    if (options.depth) {
      this.setDepth(options.depth, options.customWordCount);
    }
    if (options.rounds) {
      this.setRounds(options.rounds);
    }
    if (options.roleCount) {
      this.setRoleCount(options.roleCount);
    }

    // AI自动配置
    this.autoConfigure();

    // 开始讨论
    return await this.start();
  }

  /**
   * 完整配置 - 用户自定义所有配置
   * @param {string} topic - 讨论议题
   * @param {Object} config - 完整配置
   * @returns {Object} 讨论结果
   */
  async fullConfigure(topic, config) {
    // 初始化
    this.init(topic);

    // 设置用户决定模式
    this.setUserDecideMode();

    // 设置输出要求
    if (config.depth) {
      this.setDepth(config.depth, config.customWordCount);
    }
    if (config.rounds) {
      this.setRounds(config.rounds);
    }
    if (config.roleCount) {
      this.setRoleCount(config.roleCount);
    }

    // 选择模式
    if (config.modeId) {
      this.selectMode(config.modeId);
    }

    // 选择角色
    if (config.roleSelections) {
      this.selectRoles(config.roleSelections);
    }

    // 开始讨论
    return await this.start();
  }
}

// 导出单例实例
export const debateSkill = new ManyAIDebateSkill();

// 导出类
export default ManyAIDebateSkill;
