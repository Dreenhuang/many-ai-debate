/**
 * 多AI讨论Skill - 交互式提示
 * 提供用户交互功能
 */

import inquirer from 'inquirer';
import { getAllModes, getModeCategories } from '../config/discussionModes.js';
import { getAllDepths } from '../config/outputDepth.js';
import { getAllSouls, getSoulsByRoleType } from '../config/soulPresets.js';

/**
 * 意图澄清
 */
export async function intentClarification() {
  const questions = [
    {
      type: 'input',
      name: 'topic',
      message: '💬 请输入您想讨论的话题:',
      validate: (input) => input.trim().length > 0 || '话题不能为空',
    },
    {
      type: 'input',
      name: 'goal',
      message: '🎯 您希望通过这次讨论达成什么目标? (可选)',
      default: '',
    },
    {
      type: 'list',
      name: 'mode',
      message: '📋 请选择讨论模式:',
      choices: getModeChoices(),
      pageSize: 10,
    },
    {
      type: 'list',
      name: 'depth',
      message: '📊 请选择输出深度:',
      choices: getDepthChoices(),
      default: 'normal',
    },
  ];

  const answers = await inquirer.prompt(questions);
  
  // 根据话题推荐模式
  if (!answers.mode) {
    const recommendedMode = recommendMode(answers.topic);
    console.log(`\n💡 根据您的话题，推荐使用: ${recommendedMode.name}`);
    answers.mode = recommendedMode.id;
  }

  return answers;
}

/**
 * 角色配置
 */
export async function roleConfiguration(intent) {
  const modeConfig = getAllModes().find((m) => m.id === intent.mode);
  
  if (!modeConfig) {
    throw new Error(`未知的讨论模式: ${intent.mode}`);
  }

  console.log(`\n📋 已选择模式: ${modeConfig.name}`);
  console.log(`📝 模式说明: ${modeConfig.description}`);
  console.log(`👥 需要角色数: ${modeConfig.minRoles}-${modeConfig.maxRoles}`);

  // 显示默认角色
  const defaultRoles = modeConfig.defaultRoles || [];
  console.log('\n🎭 默认角色配置:');
  defaultRoles.forEach((role, index) => {
    console.log(`  ${index + 1}. ${role.label} (${role.roleType}) - ${role.description}`);
  });

  // 询问是否使用默认角色
  const { useDefaultRoles } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'useDefaultRoles',
      message: '是否使用默认角色配置?',
      default: true,
    },
  ]);

  let roles = [];

  if (useDefaultRoles) {
    // 使用默认角色，但可以选择Soul
    roles = await configureDefaultRoles(defaultRoles);
  } else {
    // 自定义角色
    roles = await configureCustomRoles(modeConfig);
  }

  // 配置轮数
  const { maxRounds } = await inquirer.prompt([
    {
      type: 'number',
      name: 'maxRounds',
      message: '🔄 设置最大讨论轮数:',
      default: modeConfig.maxRounds || 5,
      validate: (input) => input > 0 || '轮数必须大于0',
    },
  ]);

  return {
    ...intent,
    roles,
    maxRounds,
  };
}

/**
 * 配置默认角色的Soul
 */
async function configureDefaultRoles(defaultRoles) {
  const roles = [];

  for (const defaultRole of defaultRoles) {
    const soulChoices = getSoulsByRoleType(defaultRole.roleType).map((soul) => ({
      name: `${soul.name} - ${soul.description}`,
      value: soul,
    }));

    // 添加自定义选项
    soulChoices.push({
      name: '自定义Soul...',
      value: 'custom',
    });

    const { selectedSoul } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedSoul',
        message: `为 ${defaultRole.label} 选择Soul:`,
        choices: soulChoices,
        default: soulChoices[0]?.value,
      },
    ]);

    let soul = selectedSoul;
    if (selectedSoul === 'custom') {
      const { customSoul } = await inquirer.prompt([
        {
          type: 'editor',
          name: 'customSoul',
          message: '请输入自定义Soul描述:',
          default: `你是一位${defaultRole.label}，请积极参与讨论。`,
        },
      ]);
      soul = { soul: customSoul, name: '自定义', id: 'custom' };
    }

    roles.push({
      ...defaultRole,
      soul: soul.soul,
      soulName: soul.name,
      soulId: soul.id,
    });
  }

  return roles;
}

/**
 * 配置自定义角色
 */
async function configureCustomRoles(modeConfig) {
  const roles = [];
  const numRoles = await inquirer.prompt([
    {
      type: 'number',
      name: 'count',
      message: `请输入角色数量 (${modeConfig.minRoles}-${modeConfig.maxRoles}):`,
      default: modeConfig.minRoles,
      validate: (input) => {
        if (input < modeConfig.minRoles) return `至少需要${modeConfig.minRoles}个角色`;
        if (input > modeConfig.maxRoles) return `最多${modeConfig.maxRoles}个角色`;
        return true;
      },
    },
  ]);

  for (let i = 0; i < numRoles.count; i++) {
    const role = await inquirer.prompt([
      {
        type: 'input',
        name: 'label',
        message: `角色 ${i + 1} 的名称:`,
        default: `参与者${i + 1}`,
      },
      {
        type: 'list',
        name: 'roleType',
        message: `角色 ${i + 1} 的类型:`,
        choices: getRoleTypeChoices(),
      },
      {
        type: 'editor',
        name: 'soul',
        message: `角色 ${i + 1} 的Soul描述:`,
        default: `你是一位积极参与讨论的参与者。`,
      },
    ]);

    roles.push(role);
  }

  return roles;
}

/**
 * 确认配置
 */
export async function confirmConfiguration(config) {
  console.log('\n📋 配置确认');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`话题: ${config.topic}`);
  console.log(`目标: ${config.goal || '无'}`);
  console.log(`模式: ${config.mode}`);
  console.log(`深度: ${config.depth}`);
  console.log(`轮数: ${config.maxRounds}`);
  console.log('\n角色配置:');
  config.roles.forEach((role, index) => {
    console.log(`  ${index + 1}. ${role.label} (${role.roleType}) - Soul: ${role.soulName || '默认'}`);
  });
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const { confirmed } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmed',
      message: '以上配置是否正确?',
      default: true,
    },
  ]);

  return confirmed;
}

/**
 * 通用确认提示
 */
export async function confirm(message) {
  const { confirmed } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmed',
      message,
      default: false,
    },
  ]);
  return { confirmed };
}

/**
 * 获取模式选择项
 */
function getModeChoices() {
  const categories = getModeCategories();
  const choices = [];

  for (const [category, modes] of Object.entries(categories)) {
    choices.push(new inquirer.Separator(`── ${category} ──`));
    modes.forEach((mode) => {
      choices.push({
        name: `${mode.name} (${mode.description})`,
        value: mode.id,
      });
    });
  }

  return choices;
}

/**
 * 获取深度选择项
 */
function getDepthChoices() {
  return getAllDepths().map((depth) => ({
    name: `${depth.name} (${depth.charRange}) - ${depth.description}`,
    value: depth.id,
  }));
}

/**
 * 获取角色类型选择项
 */
function getRoleTypeChoices() {
  const roleTypes = [
    { name: '主持人 (host)', value: 'host' },
    { name: '提案者 (proposer)', value: 'proposer' },
    { name: '审查者 (reviewer)', value: 'reviewer' },
    { name: '补充者 (supplementer)', value: 'supplementer' },
    { name: '总结者 (summarizer)', value: 'summarizer' },
    { name: '辩论者 (debater)', value: 'debater' },
    { name: '头脑风暴者 (brainstormer)', value: 'brainstormer' },
  ];
  return roleTypes;
}

/**
 * 推荐模式
 */
function recommendMode(topic) {
  const topicLower = topic.toLowerCase();
  
  // 根据关键词推荐
  if (topicLower.includes('辩论') || topicLower.includes('正反') || topicLower.includes('观点')) {
    return { id: 'standard-debate', name: '标准正反方辩论赛制' };
  }
  if (topicLower.includes('头脑风暴') || topicLower.includes('创意') || topicLower.includes('想法')) {
    return { id: 'brainstorm', name: '发散头脑风暴式' };
  }
  if (topicLower.includes('评审') || topicLower.includes('审查') || topicLower.includes('审核')) {
    return { id: 'specialized', name: '分工专项研讨式' };
  }
  if (topicLower.includes('决策') || topicLower.includes('投票') || topicLower.includes('选择')) {
    return { id: 'proposal-vote', name: '提案表决式' };
  }
  if (topicLower.includes('问题') || topicLower.includes('分析') || topicLower.includes('拆解')) {
    return { id: 'problem-breakdown', name: '问题拆解逐级研讨式' };
  }
  
  // 默认推荐
  return { id: 'roundtable-free', name: '圆桌自由研讨式' };
}

export default {
  intentClarification,
  roleConfiguration,
  confirmConfiguration,
  confirm,
};
