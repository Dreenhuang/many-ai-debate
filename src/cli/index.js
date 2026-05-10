/**
 * 多AI讨论Skill - CLI入口
 * 提供交互式命令行界面
 */

import { MultiAIDebateSkill } from '../skill.js';
import { displayBanner, displayProgress, displayMessage, displayComplete } from './display.js';
import { askQuestions } from './prompts.js';
import fs from 'fs-extra';
import path from 'path';

// 默认输出目录
const DEFAULT_OUTPUT_DIR = './output';

/**
 * 主入口函数
 */
export async function main() {
  try {
    // 显示欢迎横幅
    displayBanner();
    
    // 创建Skill实例
    const skill = new MultiAIDebateSkill();
    
    // 步骤1: 意图澄清
    console.log('\n📋 步骤1/3: 意图澄清');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const intent = await askQuestions.intentClarification();
    
    // 步骤2: 角色配置
    console.log('\n📋 步骤2/3: 角色配置');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const config = await askQuestions.roleConfiguration(intent);
    
    // 步骤3: 确认并开始
    console.log('\n📋 步骤3/3: 确认配置');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    const confirmed = await askQuestions.confirmConfiguration(config);
    
    if (!confirmed) {
      console.log('\n❌ 已取消讨论');
      return;
    }
    
    // 初始化引擎
    console.log('\n🚀 初始化讨论引擎...');
    skill.initialize(config);
    
    // 执行讨论
    console.log('\n💬 开始讨论！\n');
    await runDebate(skill, config);
    
    // 生成报告
    console.log('\n📄 生成报告...');
    await generateReports(skill, config);
    
    console.log('\n✅ 讨论完成！');
    
  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    process.exit(1);
  }
}

/**
 * 运行讨论
 */
async function runDebate(skill, config) {
  const engine = skill.engine;
  let isComplete = false;
  let lastResponse = null;
  
  while (!isComplete) {
    // 获取下一步配置
    const stepConfig = engine.getNextStep(lastResponse);
    
    if (stepConfig.isComplete) {
      isComplete = true;
      break;
    }
    
    // 显示进度
    displayProgress(engine.getProgress());
    
    // 显示当前步骤信息
    console.log(`\n🎭 当前角色: ${stepConfig.role?.label || stepConfig.role?.roleType || '参与者'}`);
    console.log(`📝 任务: ${stepConfig.label}`);
    console.log(`📋 说明: ${stepConfig.description}`);
    console.log('\n💡 提示词预览:');
    console.log(stepConfig.prompt.substring(0, 200) + '...');
    
    // 模拟AI调用（实际由外部Agent处理）
    console.log('\n⏳ 等待AI回复...');
    
    // 这里应该由外部Agent调用AI并返回结果
    // 为了演示，我们模拟一个回复
    const aiResponse = await simulateAIResponse(stepConfig);
    
    // 显示AI回复
    displayMessage(stepConfig.role, aiResponse);
    
    // 执行步骤
    const result = engine.executeStep(aiResponse);
    lastResponse = aiResponse;
    
    if (result.isComplete) {
      isComplete = true;
    }
    
    // 模拟延迟
    await sleep(1000);
  }
  
  displayComplete(engine.getState());
}

/**
 * 生成报告
 */
async function generateReports(skill, config) {
  const outputDir = path.join(DEFAULT_OUTPUT_DIR, `${Date.now()}_${sanitizeFilename(config.topic)}`);
  await fs.ensureDir(outputDir);
  
  // 生成Markdown报告
  const mdReport = skill.generateMarkdownReport();
  const mdPath = path.join(outputDir, '辩论记录.md');
  await fs.writeFile(mdPath, mdReport);
  console.log(`✅ Markdown报告已保存: ${mdPath}`);
  
  // 询问是否生成其他格式
  const { generateDocx } = await askQuestions.confirm('是否需要生成Word版本?');
  if (generateDocx) {
    // 这里可以调用docx生成服务
    console.log('📄 Word版本生成中...');
    // await skill.generateDocxReport(outputDir);
  }
  
  const { generateHtml } = await askQuestions.confirm('是否需要生成HTML版本?');
  if (generateHtml) {
    // 这里可以调用html生成服务
    console.log('🌐 HTML版本生成中...');
    // await skill.generateHtmlReport(outputDir);
  }
  
  return outputDir;
}

/**
 * 模拟AI响应（用于演示）
 */
async function simulateAIResponse(stepConfig) {
  // 在实际使用中，这里会由外部Agent调用真实的AI API
  // 这里仅用于演示流程
  const responses = {
    '正方立论': '我认为AI不会完全取代人类工作。首先，AI目前只能处理特定类型的任务，缺乏人类的创造力和情感智能。其次，历史表明技术进步通常创造更多新岗位。最后，人类在复杂决策、伦理判断等方面具有不可替代的优势。',
    '反方立论': '我不同意正方的观点。AI正在以指数级速度发展，已经在很多领域超越人类。自动驾驶、医疗诊断、法律分析等领域，AI已经展现出超越人类的能力。未来10-20年，大部分重复性工作都会被AI取代。',
    '正方驳论': '反方过于乐观地估计了AI的发展速度。目前的AI仍然是窄AI，只能在特定领域工作。而且，即使AI能够完成某些任务，人类在监督、维护、创新等方面仍然不可或缺。',
    '反方驳论': '正方低估了技术发展的速度。GPT-4的出现已经证明AI的能力在快速提升。而且，即使需要人类监督，所需的人数也会大幅减少，导致大规模失业。',
    '自由辩论': '双方都有道理。关键在于我们如何适应这个变化。也许我们应该讨论的不是AI是否会取代人类，而是人类如何与AI协作，创造更大的价值。',
    '总结': '经过充分讨论，我们达成以下共识：1）AI将改变工作性质，但不会完全取代人类；2）人类需要提升与AI协作的能力；3）社会需要为转型期做好准备。',
  };
  
  // 模拟延迟
  await sleep(2000);
  
  return responses[stepConfig.label] || `这是${stepConfig.label}的模拟回复内容。在实际使用中，这里会显示真实的AI生成内容。`;
}

/**
 * 工具函数：延迟
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 工具函数：清理文件名
 */
function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_').substring(0, 50);
}

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default main;
