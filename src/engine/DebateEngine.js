/**
 * 多AI讨论Skill - 核心引擎
 * 负责讨论流程编排、输出控制和执行方式处理
 * 版本：2.0 - 新增输出前置要求、执行方式处理、流程控制
 */

import { DISCUSSION_MODES, getModeById } from '../config/discussionModes.js';
import { OUTPUT_DEPTH, getDepthById, getDepthInstruction, validateWordCount } from '../config/outputDepth.js';
import { getAllSouls, getSoulById, getRandomSoul } from '../config/soulPresets.js';

/**
 * 讨论引擎类
 * 负责管理讨论的全流程
 */
export class DebateEngine {
  constructor(options = {}) {
    this.topic = options.topic || '';
    this.mode = null;
    this.roles = [];
    this.messages = [];
    this.currentStep = 0;
    this.isRunning = false;
    this.config = {
      depth: options.depth || 'normal',
      customWordCount: options.customWordCount || null,
      rounds: options.rounds || null,
      roleCount: options.roleCount || null,
      executionMode: options.executionMode || 'user', // 'ai' 或 'user'
      outputFormat: options.outputFormat || ['md', 'doc'],
      ...options,
    };

    // 输出前置要求状态
    this.requirementsCollected = false;
    this.requiredInfo = {
      depth: false,
      wordCount: false,
      rounds: false,
      roleCount: false,
    };

    // 执行方式状态
    this.executionDecision = null; // 'ai-auto' 或 'user-decide'
    this.userSelections = {
      mode: null,
      roles: [],
    };
  }

  // ========== 输出前置要求方法 ==========

  /**
   * 检查是否已收集所有必要信息
   */
  hasAllRequirements() {
    return (
      this.requiredInfo.depth &&
      this.requiredInfo.wordCount &&
      this.requiredInfo.rounds &&
      this.requiredInfo.roleCount
    );
  }

  /**
   * 获取缺失的要求信息列表
   */
  getMissingRequirements() {
    const missing = [];
    if (!this.requiredInfo.depth) missing.push('输出内容的深度级别');
    if (!this.requiredInfo.wordCount) missing.push('具体字数范围');
    if (!this.requiredInfo.rounds) missing.push('讨论轮次数量');
    if (!this.requiredInfo.roleCount) missing.push('参与讨论的角色数量');
    return missing;
  }

  /**
   * 设置输出深度
   */
  setDepth(depthId, customWordCount = null) {
    const depth = getDepthById(depthId);
    if (!depth) {
      throw new Error(`无效的深度级别: ${depthId}`);
    }

    if (customWordCount) {
      const validation = validateWordCount(depthId, customWordCount);
      if (!validation.valid) {
        throw new Error(validation.message);
      }
    }

    this.config.depth = depthId;
    this.config.customWordCount = customWordCount;
    this.requiredInfo.depth = true;
    this.requiredInfo.wordCount = true;

    return {
      success: true,
      depth: depth.name,
      wordRange: customWordCount
        ? `${customWordCount}字`
        : `${depth.wordRange.min}-${depth.wordRange.max}字`,
    };
  }

  /**
   * 设置讨论轮次
   */
  setRounds(rounds) {
    if (!rounds || rounds < 1) {
      throw new Error('轮次必须大于0');
    }

    this.config.rounds = rounds;
    this.requiredInfo.rounds = true;

    return {
      success: true,
      rounds: rounds,
    };
  }

  /**
   * 设置角色数量
   */
  setRoleCount(count) {
    if (!count || count < 2) {
      throw new Error('角色数量至少为2');
    }

    this.config.roleCount = count;
    this.requiredInfo.roleCount = true;

    return {
      success: true,
      roleCount: count,
    };
  }

  // ========== 执行方式处理方法 ==========

  /**
   * 设置执行方式
   * @param {string} mode - 'ai-auto' 或 'user-decide'
   */
  setExecutionMode(mode) {
    if (mode !== 'ai-auto' && mode !== 'user-decide') {
      throw new Error('执行方式必须是 ai-auto 或 user-decide');
    }

    this.executionDecision = mode;

    if (mode === 'ai-auto') {
      return {
        mode: 'ai-auto',
        message: 'AI将根据项目预设的最优策略，自动选择最符合当前场景的讨论模式、参与人数及匹配的角色Soul。',
      };
    } else {
      return {
        mode: 'user-decide',
        message: '请从以下选项中选择：',
        availableModes: this.getAvailableModes(),
        availableRoles: this.getAvailableRoles(),
      };
    }
  }

  /**
   * 获取所有可用的讨论模式（用于用户选择）
   */
  getAvailableModes() {
    const modes = [];
    Object.values(DISCUSSION_MODES).forEach((mode) => {
      modes.push({
        id: mode.id,
        name: mode.name,
        category: mode.category,
        icon: mode.icon,
        description: mode.description,
        minRoles: mode.minRoles,
        maxRoles: mode.maxRoles,
        needsHost: mode.needsHost,
      });
    });
    return modes;
  }

  /**
   * 获取所有可用的角色选项（用于用户选择）
   */
  getAvailableRoles() {
    const roles = [];
    const allSouls = getAllSouls();

    allSouls.forEach((soul) => {
      roles.push({
        id: soul.id,
        name: soul.name,
        roleType: soul.roleType,
        category: soul.category,
        description: soul.description,
        strengths: soul.strengths,
        suitableFor: soul.suitableFor,
      });
    });

    return roles;
  }

  /**
   * AI自动选择最优配置
   */
  autoSelectConfiguration() {
    // 根据议题特征自动选择讨论模式
    const mode = this.selectOptimalMode();

    // 根据模式自动配置角色
    const roles = this.autoAssignRoles(mode);

    // 设置默认深度和轮次
    const depth = mode.defaultDepth || 'normal';
    const rounds = this.config.rounds || 3;

    this.mode = mode;
    this.roles = roles;
    this.config.depth = depth;
    this.config.rounds = rounds;

    // 标记所有要求已收集
    this.requiredInfo = {
      depth: true,
      wordCount: true,
      rounds: true,
      roleCount: true,
    };

    return {
      success: true,
      mode: {
        id: mode.id,
        name: mode.name,
        category: mode.category,
      },
      roles: roles.map((r) => ({
        id: r.soul.id,
        name: r.soul.name,
        roleType: r.roleType,
      })),
      depth: getDepthById(depth)?.name || '标准',
      rounds: rounds,
      message: 'AI已根据议题特征自动选择最优配置',
    };
  }

  /**
   * 根据议题选择最优讨论模式
   */
  selectOptimalMode() {
    const topic = this.topic.toLowerCase();

    // 根据议题关键词匹配模式
    if (topic.includes('prd') || topic.includes('评审') || topic.includes('审核')) {
      return DISCUSSION_MODES['specialized'];
    }

    if (topic.includes('辩论') || topic.includes('争论') || topic.includes('对抗')) {
      return DISCUSSION_MODES['standard-debate'];
    }

    if (topic.includes('头脑风暴') || topic.includes('创意') || topic.includes('想法')) {
      return DISCUSSION_MODES['brainstorm'];
    }

    if (topic.includes('决策') || topic.includes('选择') || topic.includes('投票')) {
      return DISCUSSION_MODES['proposal-vote'];
    }

    if (topic.includes('问答') || topic.includes('答疑') || topic.includes('咨询')) {
      return DISCUSSION_MODES['qa-chase'];
    }

    // 默认使用双向自由对谈
    return DISCUSSION_MODES['free-dialogue'];
  }

  /**
   * 自动分配角色
   */
  autoAssignRoles(mode) {
    const roles = [];
    const roleCount = this.config.roleCount || mode.minRoles;

    // 如果模式需要主持人，先分配主持人
    if (mode.needsHost) {
      const hostSoul = getRandomSoul('host');
      if (hostSoul) {
        roles.push({
          roleType: 'host',
          soul: hostSoul,
          index: 0,
        });
      }
    }

    // 根据模式分配其他角色
    const defaultRoles = mode.defaultRoles || [];
    const remainingSlots = roleCount - roles.length;

    for (let i = 0; i < remainingSlots && i < defaultRoles.length; i++) {
      const defaultRole = defaultRoles[i];
      // 跳过主持人（已分配）
      if (defaultRole.roleType === 'host' && mode.needsHost) continue;

      // 根据角色类型获取对应的Soul
      let soul = null;
      const roleType = this.mapRoleType(defaultRole.roleType);

      if (roleType) {
        soul = getRandomSoul(roleType);
      }

      // 如果找不到对应类型的Soul，使用通用角色
      if (!soul) {
        soul = getRandomSoul('proposer') || getAllSouls()[0];
      }

      roles.push({
        roleType: defaultRole.roleType,
        soul: soul,
        index: roles.length,
      });
    }

    return roles;
  }

  /**
   * 映射角色类型到Soul类型
   */
  mapRoleType(roleType) {
    const mapping = {
      host: 'host',
      proposer: 'proposer',
      reviewer: 'reviewer',
      supplementer: 'supplementer',
      summarizer: 'summarizer',
      debater: 'debater',
      brainstormer: 'brainstormer',
      'pro-side': 'debater',
      'con-side': 'debater',
      'participant-a': 'proposer',
      'participant-b': 'proposer',
      asker: 'proposer',
      answerer: 'supplementer',
      presenter: 'proposer',
      ideator: 'brainstormer',
      member: 'brainstormer',
    };

    return mapping[roleType] || 'proposer';
  }

  /**
   * 用户选择讨论模式
   */
  userSelectMode(modeId) {
    const mode = getModeById(modeId);
    if (!mode) {
      throw new Error(`无效的讨论模式: ${modeId}`);
    }

    this.mode = mode;
    this.userSelections.mode = mode;

    return {
      success: true,
      mode: {
        id: mode.id,
        name: mode.name,
        category: mode.category,
        description: mode.description,
        minRoles: mode.minRoles,
        maxRoles: mode.maxRoles,
      },
    };
  }

  /**
   * 用户选择角色
   */
  userSelectRoles(roleSelections) {
    if (!this.mode) {
      throw new Error('请先选择讨论模式');
    }

    const roles = [];
    roleSelections.forEach((selection, index) => {
      const soul = getSoulById(selection.soulId);
      if (!soul) {
        throw new Error(`无效的角色ID: ${selection.soulId}`);
      }

      roles.push({
        roleType: selection.roleType,
        soul: soul,
        index: index,
      });
    });

    // 验证角色数量
    if (roles.length < this.mode.minRoles) {
      throw new Error(`角色数量不能少于 ${this.mode.minRoles}`);
    }
    if (roles.length > this.mode.maxRoles) {
      throw new Error(`角色数量不能超过 ${this.mode.maxRoles}`);
    }

    this.roles = roles;
    this.userSelections.roles = roles;
    this.config.roleCount = roles.length;
    this.requiredInfo.roleCount = true;

    return {
      success: true,
      roles: roles.map((r) => ({
        id: r.soul.id,
        name: r.soul.name,
        roleType: r.roleType,
      })),
    };
  }

  // ========== 输出流程控制方法 ==========

  /**
   * 检查是否可以开始生成讨论内容
   */
  canStartDiscussion() {
    // 检查是否已收集所有必要信息
    if (!this.hasAllRequirements()) {
      return {
        canStart: false,
        reason: '缺少必要信息',
        missing: this.getMissingRequirements(),
      };
    }

    // 检查是否已选择执行方式
    if (!this.executionDecision) {
      return {
        canStart: false,
        reason: '未选择执行方式',
        missing: ['请选择执行方式：由AI自主决定 或 自己决定'],
      };
    }

    // 检查是否已配置讨论模式
    if (!this.mode) {
      return {
        canStart: false,
        reason: '未配置讨论模式',
        missing: ['请选择或配置讨论模式'],
      };
    }

    // 检查是否已配置角色
    if (this.roles.length === 0) {
      return {
        canStart: false,
        reason: '未配置角色',
        missing: ['请配置参与讨论的角色'],
      };
    }

    return {
      canStart: true,
      message: '所有必要条件已满足，可以开始讨论',
    };
  }

  /**
   * 获取讨论配置摘要
   */
  getConfigurationSummary() {
    const mode = this.mode;
    const depth = getDepthById(this.config.depth);

    return {
      topic: this.topic,
      mode: mode
        ? {
            id: mode.id,
            name: mode.name,
            category: mode.category,
          }
        : null,
      depth: depth
        ? {
            id: depth.id,
            name: depth.name,
            wordRange: `${depth.wordRange.min}-${depth.wordRange.max}字`,
          }
        : null,
      customWordCount: this.config.customWordCount,
      rounds: this.config.rounds,
      roleCount: this.roles.length,
      roles: this.roles.map((r) => ({
        name: r.soul.name,
        roleType: r.roleType,
      })),
      executionMode: this.executionDecision,
      outputFormat: this.config.outputFormat,
    };
  }

  // ========== 讨论执行方法 ==========

  /**
   * 开始讨论
   */
  async start() {
    const check = this.canStartDiscussion();
    if (!check.canStart) {
      throw new Error(`无法开始讨论: ${check.reason}。缺少: ${check.missing.join(', ')}`);
    }

    this.isRunning = true;
    this.currentStep = 0;
    this.messages = [];

    // 生成讨论提示词
    const prompts = this.generatePrompts();

    return {
      status: 'started',
      config: this.getConfigurationSummary(),
      prompts: prompts,
      totalSteps: this.mode.flow?.length || 0,
    };
  }

  /**
   * 生成讨论提示词
   */
  generatePrompts() {
    const prompts = [];
    const depthInstruction = getDepthInstruction(
      this.config.depth,
      this.config.customWordCount
    );

    // 为每个角色生成提示词
    this.roles.forEach((role) => {
      const prompt = this.buildRolePrompt(role, depthInstruction);
      prompts.push({
        role: role.roleType,
        soul: role.soul.name,
        prompt: prompt,
      });
    });

    return prompts;
  }

  /**
   * 构建角色提示词
   */
  buildRolePrompt(role, depthInstruction) {
    const soul = role.soul;
    const mode = this.mode;

    let prompt = `${soul.soul}\n\n`;
    prompt += `=== 讨论任务 ===\n`;
    prompt += `议题：${this.topic}\n`;
    prompt += `讨论模式：${mode.name}\n`;
    prompt += `你的角色：${role.roleType}\n`;
    prompt += `\n=== 输出要求 ===\n`;
    prompt += `${depthInstruction}\n`;

    if (this.config.rounds) {
      prompt += `讨论轮次：${this.config.rounds}轮\n`;
    }

    prompt += `\n=== 讨论规则 ===\n`;
    if (mode.rules) {
      Object.entries(mode.rules).forEach(([key, value]) => {
        prompt += `- ${key}: ${value}\n`;
      });
    }

    if (mode.brainstormRules) {
      mode.brainstormRules.forEach((rule) => {
        prompt += `- ${rule}\n`;
      });
    }

    prompt += `\n=== 其他参与者 ===\n`;
    this.roles
      .filter((r) => r.index !== role.index)
      .forEach((r) => {
        prompt += `- ${r.roleType}: ${r.soul.name}\n`;
      });

    return prompt;
  }

  /**
   * 执行下一步
   */
  async nextStep() {
    if (!this.isRunning) {
      throw new Error('讨论未开始');
    }

    if (!this.mode || !this.mode.flow) {
      throw new Error('未配置讨论流程');
    }

    if (this.currentStep >= this.mode.flow.length) {
      return {
        status: 'completed',
        message: '讨论已完成',
        messages: this.messages,
      };
    }

    const step = this.mode.flow[this.currentStep];
    this.currentStep++;

    return {
      status: 'in_progress',
      currentStep: this.currentStep,
      totalSteps: this.mode.flow.length,
      step: step,
      message: `执行步骤 ${this.currentStep}: ${step.label}`,
    };
  }

  /**
   * 添加消息
   */
  addMessage(role, content, metadata = {}) {
    const message = {
      id: `msg_${Date.now()}_${this.messages.length}`,
      role,
      content,
      timestamp: new Date().toISOString(),
      step: this.currentStep,
      ...metadata,
    };

    this.messages.push(message);
    return message;
  }

  /**
   * 获取所有消息
   */
  getMessages() {
    return this.messages;
  }

  /**
   * 获取讨论结果
   */
  getResult() {
    return {
      topic: this.topic,
      config: this.getConfigurationSummary(),
      messages: this.messages,
      totalSteps: this.currentStep,
      isCompleted: this.currentStep >= (this.mode?.flow?.length || 0),
    };
  }

  /**
   * 停止讨论
   */
  stop() {
    this.isRunning = false;
    return {
      status: 'stopped',
      message: '讨论已停止',
      currentStep: this.currentStep,
      messages: this.messages,
    };
  }

  // ========== 导出方法 ==========

  /**
   * 导出为Markdown
   */
  exportToMarkdown() {
    const result = this.getResult();
    let md = `# 多AI讨论报告\n\n`;
    md += `## 议题\n\n${result.topic}\n\n`;
    md += `## 配置\n\n`;
    md += `- 讨论模式：${result.config.mode?.name || '未指定'}\n`;
    md += `- 输出深度：${result.config.depth?.name || '未指定'}\n`;
    md += `- 讨论轮次：${result.config.rounds || '未指定'}\n`;
    md += `- 参与角色：${result.config.roleCount}个\n\n`;

    md += `## 讨论记录\n\n`;
    result.messages.forEach((msg, index) => {
      md += `### 发言 ${index + 1}\n\n`;
      md += `- 角色：${msg.role}\n`;
      md += `- 时间：${msg.timestamp}\n\n`;
      md += `${msg.content}\n\n`;
      md += `---\n\n`;
    });

    md += `## 总结\n\n`;
    md += `本次讨论共进行 ${result.totalSteps} 步，生成 ${result.messages.length} 条发言。\n`;

    return md;
  }

  /**
   * 导出为纯文本
   */
  exportToText() {
    const result = this.getResult();
    let text = `多AI讨论报告\n`;
    text += `================\n\n`;
    text += `议题：${result.topic}\n\n`;
    text += `讨论模式：${result.config.mode?.name || '未指定'}\n`;
    text += `输出深度：${result.config.depth?.name || '未指定'}\n`;
    text += `讨论轮次：${result.config.rounds || '未指定'}\n\n`;

    text += `讨论记录：\n`;
    text += `----------------\n\n`;
    result.messages.forEach((msg, index) => {
      text += `[${index + 1}] ${msg.role} (${msg.timestamp})\n`;
      text += `${msg.content}\n\n`;
    });

    return text;
  }
}

export default DebateEngine;
