/**
 * 多AI讨论Skill - 提示词构建器
 * 为不同模式和深度生成专业的提示词
 */

import { getDepthInstruction } from '../config/outputDepth.js';

/**
 * 提示词构建器类
 */
export class PromptBuilder {
  constructor() {
    this.modePrompts = {
      'free-dialogue': {
        intro: '这是一次自由对谈，请自然、真诚地表达观点。',
        style: '对话式、自然流畅',
      },
      'qa-chase': {
        intro: '这是一次问答对话，请精准回答对方的问题。',
        style: '问答式、精准直接',
      },
      'complement': {
        intro: '这是一次互补讨论，请补充对方未覆盖的内容。',
        style: '补充式、建设性',
      },
      'roundtable-free': {
        intro: '这是一次圆桌讨论，请自由发言但保持尊重。',
        style: '研讨式、开放包容',
      },
      'rotating-speaker': {
        intro: '这是一次轮值发言，请按顺序表达观点。',
        style: '轮值式、有序表达',
      },
      'split-thesis': {
        intro: '这是一次分头立论，请聚焦分配的维度。',
        style: '分工式、聚焦维度',
      },
      'specialized': {
        intro: '这是一次专项研讨，请严格按角色职责发言。',
        style: '专业式、严谨细致',
      },
      'standard-debate': {
        intro: '这是一次正式辩论，请明确立场并逻辑论证。',
        style: '辩论式、逻辑严密',
      },
      'qa-defense': {
        intro: '这是一次质询答辩，请直接回应问题。',
        style: '答辩式、直接回应',
      },
      'triangular': {
        intro: '这是一次三方辩论，请客观分析各方观点。',
        style: '分析式、客观中立',
      },
      'rebuttal-review': {
        intro: '这是一次驳论复盘，请指出问题并优化方案。',
        style: '复盘式、批判优化',
      },
      'proposal-vote': {
        intro: '这是一次提案表决，请清晰阐述立场。',
        style: '表决式、立场明确',
      },
      'problem-breakdown': {
        intro: '这是一次问题拆解，请逐层深入分析。',
        style: '拆解式、逐层深入',
      },
      'pros-cons': {
        intro: '这是一次优缺点分析，请客观罗列。',
        style: '分析式、客观罗列',
      },
      'brainstorm': {
        intro: '这是一次头脑风暴，请大胆提出创意。',
        style: '创意式、发散思维',
      },
      'idea-chain': {
        intro: '这是一次创意接龙，请基于上一位的想法延伸。',
        style: '接龙式、延伸发展',
      },
      'ai-lead-supplement': {
        intro: '这是一次AI协作，主AI主导，副AI补充。',
        style: '协作式、主次分明',
      },
      'ai-parallel': {
        intro: '这是一次平行输出，请独立完成任务。',
        style: '独立式、并行工作',
      },
      'ai-role-simulation': {
        intro: '这是一次角色模拟，请严格代入角色。',
        style: '角色式、代入感强',
      },
    };
  }

  /**
   * 构建角色提示词
   */
  buildPrompt(role, mode, topic, config, allRoles, stepInfo = null) {
    const soul = role.soul;
    const modePrompt = this.modePrompts[mode.id] || this.modePrompts['free-dialogue'];
    const depthInstruction = getDepthInstruction(config.depth, config.customWordCount);

    let prompt = this.buildHeader(soul, modePrompt);
    prompt += this.buildTaskSection(topic, mode, role, config);
    prompt += this.buildRulesSection(mode, soul);
    prompt += this.buildParticipantsSection(allRoles, role);
    prompt += this.buildOutputSection(depthInstruction, config, stepInfo);
    prompt += this.buildFooter(soul);

    return prompt;
  }

  /**
   * 构建头部
   */
  buildHeader(soul, modePrompt) {
    return `${soul.soul}\n\n` +
           `=== 讨论场景 ===\n` +
           `${modePrompt.intro}\n` +
           `讨论风格：${modePrompt.style}\n\n`;
  }

  /**
   * 构建任务部分
   */
  buildTaskSection(topic, mode, role, config) {
    let section = `=== 讨论任务 ===\n`;
    section += `议题：${topic}\n`;
    section += `讨论模式：${mode.name}\n`;
    section += `你的角色：${role.roleType}（${role.soul.name}）\n`;
    
    if (config.rounds) {
      section += `讨论轮次：${config.rounds}轮\n`;
    }
    
    section += `\n`;
    return section;
  }

  /**
   * 构建规则部分
   */
  buildRulesSection(mode, soul) {
    let section = `=== 讨论规则 ===\n`;
    
    // 模式特定规则
    if (mode.rules) {
      Object.entries(mode.rules).forEach(([key, value]) => {
        section += `- ${this.translateRule(key)}: ${value ? '是' : '否'}\n`;
      });
    }

    // 头脑风暴规则
    if (mode.brainstormRules) {
      mode.brainstormRules.forEach((rule) => {
        section += `- ${rule}\n`;
      });
    }

    // 角色特定规则
    section += `- 你的性格：${soul.character?.personality || '未指定'}\n`;
    section += `- 你的发言风格：${soul.character?.speakingStyle || '未指定'}\n`;
    section += `- 你的思考方式：${soul.character?.thinkingStyle || '未指定'}\n`;
    
    section += `\n`;
    return section;
  }

  /**
   * 构建参与者部分
   */
  buildParticipantsSection(allRoles, currentRole) {
    let section = `=== 其他参与者 ===\n`;
    
    allRoles
      .filter((r) => r.index !== currentRole.index)
      .forEach((r) => {
        section += `- ${r.roleType}: ${r.soul.name}（${r.soul.description}）\n`;
      });
    
    section += `\n`;
    return section;
  }

  /**
   * 构建输出部分
   */
  buildOutputSection(depthInstruction, config, stepInfo) {
    let section = `=== 输出要求 ===\n`;
    section += `${depthInstruction}\n`;
    
    if (stepInfo) {
      section += `\n当前步骤：${stepInfo.label}\n`;
      section += `步骤说明：${stepInfo.description}\n`;
      section += `期望动作：${stepInfo.action}\n`;
    }
    
    section += `\n`;
    return section;
  }

  /**
   * 构建底部
   */
  buildFooter(soul) {
    return `=== 提醒 ===\n` +
           `- 保持角色一致性，始终代入${soul.name}的视角\n` +
           `- 发言要有逻辑性和说服力\n` +
           `- 尊重其他参与者，即使观点不同\n` +
           `- 聚焦议题，避免偏离主题\n`;
  }

  /**
   * 翻译规则键
   */
  translateRule(key) {
    const translations = {
      'supplementerMustNotRepeat': '补充者不可重复',
      'supplementerMustNotDeny': '补充者不可否定',
      'rolesAreEqual': '角色平等',
      'needsHost': '需要主持人',
    };
    return translations[key] || key;
  }
}

// 默认实例
export const promptBuilder = new PromptBuilder();

export default PromptBuilder;
