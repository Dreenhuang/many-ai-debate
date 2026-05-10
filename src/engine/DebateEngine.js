/**
 * 多AI讨论Skill - 辩论引擎
 * 负责讨论流程编排和状态管理
 * 不直接调用AI API，只输出配置和提示词
 */

import { EventEmitter } from 'events';
import { getModeById } from '../config/discussionModes.js';
import { getDepthConfig } from '../config/outputDepth.js';
import { getSoulById } from '../config/soulPresets.js';
import { MESSAGE_TYPES, PHASES } from '../config/constants.js';

export class DebateEngine extends EventEmitter {
  constructor(config = {}) {
    super();
    this.config = {
      topic: config.topic || '',
      mode: config.mode || 'standard-debate',
      depth: config.depth || 'normal',
      maxRounds: config.maxRounds || 5,
      roles: config.roles || [],
      customInstructions: config.customInstructions || '',
      ...config,
    };
    
    this.state = {
      phase: 'init',
      currentRound: 0,
      currentStep: 0,
      messages: [],
      isComplete: false,
      context: {},
    };
    
    this.modeConfig = null;
    this.depthConfig = null;
  }

  /**
   * 初始化讨论引擎
   */
  initialize() {
    this.modeConfig = getModeById(this.config.mode);
    if (!this.modeConfig) {
      throw new Error(`未知的讨论模式: ${this.config.mode}`);
    }
    
    this.depthConfig = getDepthConfig(this.config.depth);
    this.state.phase = 'probe';
    this.state.currentRound = 1;
    this.state.currentStep = 0;
    
    this.emit('initialized', {
      mode: this.modeConfig,
      depth: this.depthConfig,
      roles: this.config.roles,
    });
    
    return this;
  }

  /**
   * 获取下一步的讨论配置
   * @param {string} lastResponse - 上一步的AI回复（可选）
   * @returns {Object} 下一步配置
   */
  getNextStep(lastResponse = null) {
    if (this.state.isComplete) {
      return { isComplete: true };
    }

    const flow = this.modeConfig.flow;
    const currentStep = flow[this.state.currentStep];
    
    if (!currentStep) {
      // 流程结束
      this.state.isComplete = true;
      return { isComplete: true };
    }

    // 构建角色配置
    const roleConfig = this._getRoleConfig(currentStep);
    
    // 构建提示词
    const prompt = this._buildPrompt(currentStep, roleConfig, lastResponse);
    
    // 构建上下文
    const context = this._buildContext(currentStep);
    
    const stepConfig = {
      step: this.state.currentStep + 1,
      totalSteps: flow.length,
      round: this.state.currentRound,
      maxRounds: this.config.maxRounds,
      phase: this.state.phase,
      role: roleConfig,
      action: currentStep.action,
      label: currentStep.label,
      description: currentStep.description,
      prompt: prompt,
      context: context,
      isLoop: currentStep.loop || false,
      isComplete: false,
    };

    return stepConfig;
  }

  /**
   * 执行一步讨论
   * @param {string} aiResponse - AI的回复内容
   */
  executeStep(aiResponse) {
    const flow = this.modeConfig.flow;
    const currentStep = flow[this.state.currentStep];
    
    // 记录消息
    this.state.messages.push({
      step: this.state.currentStep + 1,
      round: this.state.currentRound,
      phase: this.state.phase,
      role: currentStep.actor,
      action: currentStep.action,
      label: currentStep.label,
      content: aiResponse,
      timestamp: new Date().toISOString(),
    });

    // 更新阶段
    this._updatePhase();
    
    // 判断是否进入下一轮
    if (this._shouldAdvanceRound()) {
      this.state.currentRound++;
    }
    
    // 判断是否完成
    if (this._isComplete()) {
      this.state.isComplete = true;
      this.emit('complete', {
        messages: this.state.messages,
        summary: this._generateSummary(),
      });
      return { isComplete: true };
    }
    
    // 推进到下一步
    this.state.currentStep++;
    
    // 如果当前步骤是循环步骤，且需要继续循环
    if (currentStep.loop && this.state.currentRound <= this.config.maxRounds) {
      // 保持在当前步骤，但进入下一轮
      this.state.currentStep = flow.findIndex((s) => s.loop) || this.state.currentStep;
    }

    this.emit('stepComplete', {
      step: this.state.currentStep,
      round: this.state.currentRound,
      phase: this.state.phase,
    });

    return this.getNextStep();
  }

  /**
   * 获取角色配置
   */
  _getRoleConfig(step) {
    const actor = step.actor;
    let role = null;
    
    if (actor === 'all' || actor === 'all-but-host' || actor === 'all-critics' || actor === 'experts' || actor === 'voters') {
      // 多个角色
      role = this.config.roles.filter((r) => {
        if (actor === 'all-but-host') return r.roleType !== 'host';
        if (actor === 'all-critics') return r.roleType.startsWith('critic');
        if (actor === 'experts') return r.roleType.startsWith('expert');
        if (actor === 'voters') return r.roleType === 'voter';
        return true;
      });
    } else if (typeof actor === 'number') {
      // 按索引获取角色
      role = this.config.roles[actor] || null;
    } else {
      // 按角色类型获取
      role = this.config.roles.find((r) => r.roleType === actor) || null;
    }
    
    return role;
  }

  /**
   * 构建提示词
   */
  _buildPrompt(step, roleConfig, lastResponse) {
    const parts = [];
    
    // 1. 基础设定
    parts.push(`# 讨论主题：${this.config.topic}`);
    parts.push(`\n# 当前阶段：${step.label}`);
    parts.push(`\n# 你的角色：${this._getRoleDescription(roleConfig)}`);
    
    // 2. Soul描述
    if (roleConfig && !Array.isArray(roleConfig)) {
      const soul = roleConfig.soul || '';
      if (soul) {
        parts.push(`\n# 你的性格特征：\n${soul}`);
      }
    }
    
    // 3. 输出深度要求
    parts.push(`\n# 输出要求：\n${this.depthConfig.instruction}`);
    
    // 4. 当前步骤要求
    parts.push(`\n# 当前任务：\n${step.description}`);
    
    // 5. 上一步的回复（如果有）
    if (lastResponse) {
      parts.push(`\n# 上一步的回复：\n${lastResponse}`);
    }
    
    // 6. 上下文摘要
    const contextSummary = this._getContextSummary();
    if (contextSummary) {
      parts.push(`\n# 讨论上下文：\n${contextSummary}`);
    }
    
    // 7. 自定义指令
    if (this.config.customInstructions) {
      parts.push(`\n# 额外要求：\n${this.config.customInstructions}`);
    }
    
    return parts.join('\n');
  }

  /**
   * 构建上下文
   */
  _buildContext(step) {
    return {
      topic: this.config.topic,
      mode: this.config.mode,
      depth: this.config.depth,
      currentRound: this.state.currentRound,
      currentStep: this.state.currentStep,
      totalSteps: this.modeConfig.flow.length,
      phase: this.state.phase,
      previousMessages: this.state.messages.slice(-5), // 最近5条消息
    };
  }

  /**
   * 获取角色描述
   */
  _getRoleDescription(roleConfig) {
    if (!roleConfig) return '参与者';
    if (Array.isArray(roleConfig)) {
      return roleConfig.map((r) => r.label || r.roleType).join('、');
    }
    return roleConfig.label || roleConfig.roleType || '参与者';
  }

  /**
   * 更新阶段
   */
  _updatePhase() {
    const phaseKeys = Object.keys(PHASES);
    const currentIndex = phaseKeys.indexOf(this.state.phase);
    
    // 根据步骤推进更新阶段
    const progress = this.state.currentStep / this.modeConfig.flow.length;
    if (progress > 0.75) {
      this.state.phase = 'validate';
    } else if (progress > 0.5) {
      this.state.phase = 'impl';
    } else if (progress > 0.25) {
      this.state.phase = 'design';
    } else {
      this.state.phase = 'probe';
    }
  }

  /**
   * 判断是否进入下一轮
   */
  _shouldAdvanceRound() {
    const flow = this.modeConfig.flow;
    const currentStep = flow[this.state.currentStep];
    
    // 如果是循环步骤，且是循环的最后一个步骤
    if (currentStep.loop) {
      const nextStep = flow[this.state.currentStep + 1];
      if (!nextStep || !nextStep.loop) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * 判断是否完成
   */
  _isComplete() {
    // 超过最大轮数
    if (this.state.currentRound > this.config.maxRounds) {
      return true;
    }
    
    // 完成所有步骤
    if (this.state.currentStep >= this.modeConfig.flow.length) {
      return true;
    }
    
    return false;
  }

  /**
   * 获取上下文摘要
   */
  _getContextSummary() {
    if (this.state.messages.length === 0) return '';
    
    const recentMessages = this.state.messages.slice(-3);
    return recentMessages
      .map((m) => `${m.label}: ${m.content.substring(0, 100)}...`)
      .join('\n');
  }

  /**
   * 生成讨论总结
   */
  _generateSummary() {
    const proposals = this.state.messages.filter((m) => m.action === 'full-output' || m.action === 'thesis');
    const reviews = this.state.messages.filter((m) => m.action === 'criticize' || m.action === 'rebut');
    const consensuses = this.state.messages.filter((m) => m.action === 'conclude' || m.action === 'confirm');
    
    return {
      totalMessages: this.state.messages.length,
      totalRounds: this.state.currentRound,
      proposals: proposals.length,
      reviews: reviews.length,
      consensuses: consensuses.length,
      keyPoints: this._extractKeyPoints(),
    };
  }

  /**
   * 提取关键点
   */
  _extractKeyPoints() {
    // 简化实现，实际可以调用AI进行总结
    return this.state.messages
      .filter((m) => m.content.length > 50)
      .slice(-5)
      .map((m) => ({
        role: m.label,
        content: m.content.substring(0, 200),
      }));
  }

  /**
   * 获取当前状态
   */
  getState() {
    return {
      ...this.state,
      config: this.config,
      modeConfig: this.modeConfig,
      depthConfig: this.depthConfig,
    };
  }

  /**
   * 获取讨论记录
   */
  getMessages() {
    return this.state.messages;
  }

  /**
   * 获取进度信息
   */
  getProgress() {
    const totalSteps = this.modeConfig?.flow?.length || 1;
    return {
      currentStep: this.state.currentStep,
      totalSteps: totalSteps,
      currentRound: this.state.currentRound,
      maxRounds: this.config.maxRounds,
      phase: this.state.phase,
      percentage: Math.round((this.state.currentStep / totalSteps) * 100),
    };
  }
}

export default DebateEngine;
