/**
 * 多AI讨论Skill - CLI入口
 * 提供命令行交互界面
 * 版本：2.0 - 新增输出前置要求、执行方式处理、流程控制
 */

import { DebateEngine } from '../engine/DebateEngine.js';
import {
  welcome,
  usage,
  askTopic,
  askExecutionMode,
  askOutputRequirements,
  askDepth,
  askWordCount,
  askRounds,
  askRoleCount,
  askModeSelection,
  askRoleSelection,
  confirmConfiguration,
  discussionStarted,
  stepExecuting,
  discussionCompleted,
  exportPrompt,
  exportSuccess,
  error,
  warning,
  info,
  goodbye,
  help,
  showModes,
  showRoles,
  showDepths,
  showConfig,
} from './prompts.js';
import { getAllModes, getModeById } from '../config/discussionModes.js';
import { getAllSouls, getSoulById } from '../config/soulPresets.js';
import { getAllDepths, getDepthById } from '../config/outputDepth.js';
import { ExportService } from '../services/ExportService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * CLI类
 * 处理所有命令行交互
 */
export class CLI {
  constructor() {
    this.engine = null;
    this.rl = null;
    this.state = 'idle'; // idle, topic, execution_mode, requirements, mode_selection, role_selection, confirm, running, export
    this.tempConfig = {};
  }

  /**
   * 启动CLI
   */
  async start() {
    console.log(welcome);
    console.log(usage);

    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    await this.askTopic();
  }

  /**
   * 询问议题
   */
  async askTopic() {
    this.state = 'topic';
    const answer = await this.question(askTopic);

    if (answer.toLowerCase() === '/quit') {
      this.quit();
      return;
    }

    if (answer.toLowerCase() === '/help') {
      console.log(help);
      await this.askTopic();
      return;
    }

    if (!answer.trim()) {
      console.log(error('议题不能为空'));
      await this.askTopic();
      return;
    }

    this.engine = new DebateEngine({ topic: answer.trim() });
    console.log(info(`已设置议题：${answer.trim()}`));

    await this.askExecutionMode();
  }

  /**
   * 询问执行方式
   */
  async askExecutionMode() {
    this.state = 'execution_mode';
    const answer = await this.question(askExecutionMode);

    if (answer === '1') {
      // AI自主决定
      try {
        const result = this.engine.setExecutionMode('ai-auto');
        console.log(info(result.message));

        // AI自动选择配置
        const autoConfig = this.engine.autoSelectConfiguration();
        console.log(info(autoConfig.message));
        console.log(info(`选择的模式：${autoConfig.mode.name}`));
        console.log(info(`配置的角色：${autoConfig.roles.map((r) => r.name).join(', ')}`));

        // 询问输出要求
        await this.askOutputRequirements();
      } catch (err) {
        console.log(error(err.message));
        await this.askExecutionMode();
      }
    } else if (answer === '2') {
      // 自己决定
      try {
        const result = this.engine.setExecutionMode('user-decide');
        console.log(info(result.message));

        // 先询问输出要求
        await this.askOutputRequirements();
      } catch (err) {
        console.log(error(err.message));
        await this.askExecutionMode();
      }
    } else {
      console.log(error('无效选项，请输入 1 或 2'));
      await this.askExecutionMode();
    }
  }

  /**
   * 询问输出要求
   */
  async askOutputRequirements() {
    this.state = 'requirements';

    // 询问深度
    await this.askDepth();
  }

  /**
   * 询问深度
   */
  async askDepth() {
    const answer = await this.question(askDepth);
    const depthMap = {
      '1': 'brief',
      '2': 'normal',
      '3': 'detailed',
      '4': 'deep',
      '5': 'extreme',
    };

    const depthId = depthMap[answer];
    if (!depthId) {
      console.log(error('无效选项'));
      await this.askDepth();
      return;
    }

    // 询问字数
    await this.askWordCount(depthId);
  }

  /**
   * 询问字数
   */
  async askWordCount(depthId) {
    const answer = await this.question(askWordCount);
    const wordCount = parseInt(answer);

    if (isNaN(wordCount)) {
      console.log(error('请输入有效的数字'));
      await this.askWordCount(depthId);
      return;
    }

    const customWordCount = wordCount === 0 ? null : wordCount;

    try {
      this.engine.setDepth(depthId, customWordCount);
      console.log(info(`已设置深度：${getDepthById(depthId)?.name}`));

      // 询问轮次
      await this.askRounds();
    } catch (err) {
      console.log(error(err.message));
      await this.askWordCount(depthId);
    }
  }

  /**
   * 询问轮次
   */
  async askRounds() {
    const answer = await this.question(askRounds);
    const rounds = parseInt(answer);

    if (isNaN(rounds) || rounds < 1) {
      console.log(error('请输入有效的轮次数量'));
      await this.askRounds();
      return;
    }

    try {
      this.engine.setRounds(rounds);
      console.log(info(`已设置轮次：${rounds}`));

      // 如果是用户决定模式，询问模式选择
      if (this.engine.executionDecision === 'user-decide') {
        await this.askModeSelection();
      } else {
        // AI自主模式，直接询问角色数量
        await this.askRoleCount();
      }
    } catch (err) {
      console.log(error(err.message));
      await this.askRounds();
    }
  }

  /**
   * 询问角色数量
   */
  async askRoleCount() {
    const answer = await this.question(askRoleCount);
    const count = parseInt(answer);

    if (isNaN(count) || count < 2 || count > 10) {
      console.log(error('请输入2-10之间的数字'));
      await this.askRoleCount();
      return;
    }

    try {
      this.engine.setRoleCount(count);
      console.log(info(`已设置角色数量：${count}`));

      // 确认配置
      await this.confirmConfiguration();
    } catch (err) {
      console.log(error(err.message));
      await this.askRoleCount();
    }
  }

  /**
   * 询问模式选择（用户决定模式）
   */
  async askModeSelection() {
    this.state = 'mode_selection';
    const answer = await this.question(askModeSelection);
    const modeIndex = parseInt(answer);

    if (isNaN(modeIndex) || modeIndex < 1 || modeIndex > 19) {
      console.log(error('无效选项'));
      await this.askModeSelection();
      return;
    }

    const modes = getAllModes();
    const selectedMode = modes[modeIndex - 1];

    try {
      this.engine.userSelectMode(selectedMode.id);
      console.log(info(`已选择模式：${selectedMode.name}`));

      // 询问角色选择
      await this.askRoleSelection();
    } catch (err) {
      console.log(error(err.message));
      await this.askModeSelection();
    }
  }

  /**
   * 询问角色选择（用户决定模式）
   */
  async askRoleSelection() {
    this.state = 'role_selection';
    const answer = await this.question(askRoleSelection);
    const roleIds = answer.split(',').map((id) => id.trim());

    const roleSelections = [];
    for (const roleId of roleIds) {
      const soul = getSoulById(roleId);
      if (!soul) {
        console.log(error(`无效的角色ID：${roleId}`));
        await this.askRoleSelection();
        return;
      }

      roleSelections.push({
        soulId: roleId,
        roleType: soul.roleType,
      });
    }

    try {
      this.engine.userSelectRoles(roleSelections);
      console.log(info(`已选择 ${roleSelections.length} 个角色`));

      // 确认配置
      await this.confirmConfiguration();
    } catch (err) {
      console.log(error(err.message));
      await this.askRoleSelection();
    }
  }

  /**
   * 确认配置
   */
  async confirmConfiguration() {
    this.state = 'confirm';
    const config = this.engine.getConfigurationSummary();
    const answer = await this.question(confirmConfiguration(config));

    if (answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y') {
      await this.startDiscussion();
    } else {
      console.log(info('请重新配置'));
      await this.askExecutionMode();
    }
  }

  /**
   * 开始讨论
   */
  async startDiscussion() {
    this.state = 'running';

    try {
      const result = await this.engine.start();
      console.log(discussionStarted(result.config));

      // 模拟讨论过程
      await this.simulateDiscussion();
    } catch (err) {
      console.log(error(err.message));
      await this.confirmConfiguration();
    }
  }

  /**
   * 模拟讨论过程
   */
  async simulateDiscussion() {
    const totalSteps = this.engine.mode?.flow?.length || 0;

    for (let i = 0; i < totalSteps; i++) {
      const stepResult = await this.engine.nextStep();
      console.log(stepExecuting(stepResult.step, stepResult.currentStep, totalSteps));

      // 模拟发言
      await this.simulateMessage(stepResult.step);

      // 等待用户输入继续
      if (i < totalSteps - 1) {
        const answer = await this.question('\n按 Enter 继续下一步，或输入 /stop 停止讨论：');
        if (answer.toLowerCase() === '/stop') {
          this.engine.stop();
          console.log(info('讨论已停止'));
          break;
        }
      }
    }

    // 讨论完成
    const result = this.engine.getResult();
    console.log(discussionCompleted(result));

    // 自动保存
    await this.autoSave();

    // 询问导出
    await this.askExport();
  }

  /**
   * 模拟发言
   */
  async simulateMessage(step) {
    // 这里应该调用实际的AI API
    // 现在只是模拟
    const mockContent = `[模拟发言] 这是 ${step.label} 的内容...\n\n在实际使用中，这里会调用AI API生成真实的发言内容。`;

    this.engine.addMessage(step.actor, mockContent, {
      stepLabel: step.label,
      action: step.action,
    });

    console.log(`\n${mockContent}\n`);
  }

  /**
   * 自动保存
   */
  async autoSave() {
    try {
      const exportService = new ExportService();
      const result = this.engine.getResult();

      // 保存为Markdown
      const mdContent = this.engine.exportToMarkdown();
      const mdPath = exportService.exportToMarkdown(mdContent, result.topic);

      console.log(info(`结果已自动保存为Markdown：${mdPath}`));
    } catch (err) {
      console.log(warning(`自动保存失败：${err.message}`));
    }
  }

  /**
   * 询问导出
   */
  async askExport() {
    this.state = 'export';
    const answer = await this.question(exportPrompt);

    const exportService = new ExportService();
    const result = this.engine.getResult();

    try {
      let filePath;
      switch (answer) {
        case '1':
          filePath = exportService.exportToMarkdown(this.engine.exportToMarkdown(), result.topic);
          break;
        case '2':
          filePath = exportService.exportToWord(this.engine.exportToMarkdown(), result.topic);
          break;
        case '3':
          filePath = exportService.exportToHTML(this.engine.exportToMarkdown(), result.topic);
          break;
        case '4':
          filePath = exportService.exportToText(this.engine.exportToText(), result.topic);
          break;
        case '5':
          const mdPath = exportService.exportToMarkdown(this.engine.exportToMarkdown(), result.topic);
          const docPath = exportService.exportToWord(this.engine.exportToMarkdown(), result.topic);
          const htmlPath = exportService.exportToHTML(this.engine.exportToMarkdown(), result.topic);
          const txtPath = exportService.exportToText(this.engine.exportToText(), result.topic);
          console.log(exportSuccess(`\n${mdPath}\n${docPath}\n${htmlPath}\n${txtPath}`));
          break;
        default:
          console.log(error('无效选项'));
          await this.askExport();
          return;
      }

      if (answer !== '5') {
        console.log(exportSuccess(filePath));
      }
    } catch (err) {
      console.log(error(`导出失败：${err.message}`));
    }

    // 询问是否继续
    await this.askContinue();
  }

  /**
   * 询问是否继续
   */
  async askContinue() {
    const answer = await this.question('\n是否开始新的讨论？（yes/no）：');

    if (answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y') {
      await this.askTopic();
    } else {
      this.quit();
    }
  }

  /**
   * 退出
   */
  quit() {
    console.log(goodbye);
    if (this.rl) {
      this.rl.close();
    }
    process.exit(0);
  }

  /**
   * 提问
   */
  question(prompt) {
    return new Promise((resolve) => {
      this.rl.question(prompt, (answer) => {
        resolve(answer);
      });
    });
  }
}

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  const cli = new CLI();
  cli.start().catch((err) => {
    console.error('CLI启动失败：', err);
    process.exit(1);
  });
}

export default CLI;
