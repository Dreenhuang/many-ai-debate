/**
 * 多AI讨论Skill - 终端显示工具
 * 提供美观的终端输出
 */

import chalk from 'chalk';
import ora from 'ora';

/**
 * 显示欢迎横幅
 */
export function displayBanner() {
  console.clear();
  console.log(chalk.cyan('╔══════════════════════════════════════════════════════════════╗'));
  console.log(chalk.cyan('║                                                              ║'));
  console.log(chalk.cyan('║') + chalk.white.bold('           🤖 多AI讨论 Skill v1.0                    ') + chalk.cyan('║'));
  console.log(chalk.cyan('║') + chalk.gray('        结构化多AI讨论流程编排引擎                 ') + chalk.cyan('║'));
  console.log(chalk.cyan('║                                                              ║'));
  console.log(chalk.cyan('╚══════════════════════════════════════════════════════════════╝'));
  console.log();
}

/**
 * 显示进度条
 */
export function displayProgress(progress) {
  const { currentStep, totalSteps, currentRound, maxRounds, phase, percentage } = progress;
  
  const filled = Math.round(percentage / 5);
  const empty = 20 - filled;
  const bar = chalk.green('█'.repeat(filled)) + chalk.gray('░'.repeat(empty));
  
  console.log(chalk.blue('\n📊 讨论进度'));
  console.log(chalk.gray('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
  console.log(`阶段: ${getPhaseEmoji(phase)} ${getPhaseName(phase)}`);
  console.log(`轮次: ${currentRound}/${maxRounds}`);
  console.log(`步骤: ${currentStep}/${totalSteps}`);
  console.log(`进度: ${bar} ${percentage}%`);
  console.log(chalk.gray('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
}

/**
 * 显示消息
 */
export function displayMessage(role, content) {
  const roleName = role?.label || role?.roleType || '参与者';
  const roleColor = getRoleColor(role?.roleType);
  
  console.log(chalk.bold(roleColor(`\n🎭 ${roleName}:`)));
  console.log(chalk.white(content));
  console.log();
}

/**
 * 显示完成信息
 */
export function displayComplete(state) {
  const { messages, currentRound } = state;
  
  console.log(chalk.green('\n✅ 讨论完成！'));
  console.log(chalk.gray('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
  console.log(`总轮次: ${currentRound}`);
  console.log(`总消息: ${messages.length}`);
  console.log(chalk.gray('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
}

/**
 * 显示错误
 */
export function displayError(message) {
  console.log(chalk.red(`\n❌ 错误: ${message}\n`));
}

/**
 * 显示警告
 */
export function displayWarning(message) {
  console.log(chalk.yellow(`\n⚠️  警告: ${message}\n`));
}

/**
 * 显示信息
 */
export function displayInfo(message) {
  console.log(chalk.blue(`\nℹ️  ${message}\n`));
}

/**
 * 显示成功
 */
export function displaySuccess(message) {
  console.log(chalk.green(`\n✅ ${message}\n`));
}

/**
 * 获取阶段表情
 */
function getPhaseEmoji(phase) {
  const emojis = {
    probe: '🔍',
    design: '📐',
    impl: '🔨',
    validate: '✅',
    init: '🚀',
  };
  return emojis[phase] || '📝';
}

/**
 * 获取阶段名称
 */
function getPhaseName(phase) {
  const names = {
    probe: '需求探查',
    design: '方案设计',
    impl: '实现规划',
    validate: '验证确认',
    init: '初始化',
  };
  return names[phase] || phase;
}

/**
 * 获取角色颜色
 */
function getRoleColor(roleType) {
  const colors = {
    host: chalk.cyan,
    proposer: chalk.green,
    reviewer: chalk.red,
    supplementer: chalk.yellow,
    summarizer: chalk.magenta,
    debater: chalk.blue,
    brainstormer: chalk.cyan,
  };
  return colors[roleType] || chalk.white;
}

/**
 * 创建加载动画
 */
export function createSpinner(text) {
  return ora({
    text: chalk.blue(text),
    spinner: 'dots',
  });
}

/**
 * 显示表格
 */
export function displayTable(headers, rows) {
  // 简单的表格显示
  console.log(chalk.bold('\n' + headers.join(' | ')));
  console.log(chalk.gray('-'.repeat(50)));
  rows.forEach((row) => {
    console.log(row.join(' | '));
  });
  console.log();
}

/**
 * 显示分隔线
 */
export function displaySeparator() {
  console.log(chalk.gray('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
}

/**
 * 显示角色卡片
 */
export function displayRoleCard(role) {
  console.log(chalk.cyan('\n┌─────────────────────────────────────┐'));
  console.log(chalk.cyan('│') + chalk.bold(`  🎭 ${role.label || role.roleType}`).padEnd(37) + chalk.cyan('│'));
  console.log(chalk.cyan('├─────────────────────────────────────┤'));
  console.log(chalk.cyan('│') + `  类型: ${role.roleType}`.padEnd(37) + chalk.cyan('│'));
  console.log(chalk.cyan('│') + `  描述: ${role.description || '无'}`.padEnd(37) + chalk.cyan('│'));
  console.log(chalk.cyan('└─────────────────────────────────────┘'));
}

export default {
  displayBanner,
  displayProgress,
  displayMessage,
  displayComplete,
  displayError,
  displayWarning,
  displayInfo,
  displaySuccess,
  createSpinner,
  displayTable,
  displaySeparator,
  displayRoleCard,
};
