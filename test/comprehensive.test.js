/**
 * 多AI讨论Skill - 全面测试脚本
 * 覆盖功能完整性、内容质量、模式合规性、异常处理
 * 版本：2.0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ManyAIDebateSkill } from '../src/skill.js';
import { DebateEngine } from '../src/engine/DebateEngine.js';
import { getAllModes, getModeById } from '../src/config/discussionModes.js';
import { getAllSouls, getSoulById } from '../src/config/soulPresets.js';
import { getAllDepths, getDepthById, validateWordCount } from '../src/config/outputDepth.js';
import { ExportService } from '../src/services/ExportService.js';
import fs from 'fs';
import path from 'path';

// 测试数据记录
const testResults = {
  passed: 0,
  failed: 0,
  errors: [],
  modeTests: [],
  qualityTests: [],
  boundaryTests: []
};

describe('=== 多AI讨论Skill 全面测试 ===', () => {
  
  // ========== 1. 讨论模式功能完整性测试 ==========
  describe('【测试套件1】讨论模式功能完整性', () => {
    const modes = getAllModes();
    
    modes.forEach(mode => {
      it(`模式 "${mode.name}" 应该有完整的配置`, () => {
        // 验证基本属性
        assert.ok(mode.id, `${mode.name} 应该有id`);
        assert.ok(mode.name, `${mode.name} 应该有名称`);
        assert.ok(mode.category, `${mode.name} 应该有分类`);
        assert.ok(mode.description, `${mode.name} 应该有描述`);
        
        // 验证角色配置
        assert.ok(mode.minRoles, `${mode.name} 应该有最小角色数`);
        assert.ok(mode.maxRoles, `${mode.name} 应该有最大角色数`);
        assert.ok(mode.minRoles >= 2, `${mode.name} 最小角色数应>=2`);
        assert.ok(mode.maxRoles <= 20, `${mode.name} 最大角色数应<=20`);
        assert.ok(mode.minRoles <= mode.maxRoles, `${mode.name} 最小角色数应<=最大角色数`);
        
        // 验证流程配置
        assert.ok(mode.flow && mode.flow.length > 0, `${mode.name} 应该有流程步骤`);
        
        // 验证默认角色
        assert.ok(mode.defaultRoles && mode.defaultRoles.length > 0, `${mode.name} 应该有默认角色`);
        
        // 验证显示样式
        assert.ok(mode.displayStyle, `${mode.name} 应该有显示样式`);
        
        // 验证默认深度
        assert.ok(mode.defaultDepth, `${mode.name} 应该有默认深度`);
        
        testResults.modeTests.push({ mode: mode.name, status: 'passed' });
      });
    });

    it('应该能获取所有模式分类', () => {
      const categories = {};
      modes.forEach(mode => {
        if (!categories[mode.category]) {
          categories[mode.category] = 0;
        }
        categories[mode.category]++;
      });
      
      // 验证分类数量
      assert.ok(Object.keys(categories).length >= 5, '应该有至少5个分类');
      
      // 验证每个分类都有模式
      Object.entries(categories).forEach(([category, count]) => {
        assert.ok(count > 0, `${category} 分类应该有模式`);
      });
    });

    it('PRD评审模式应该有特殊配置', () => {
      const prdMode = getModeById('specialized');
      assert.ok(prdMode, '应该有PRD评审模式');
      assert.ok(prdMode.defaultRoles.length >= 5, 'PRD模式应该有至少5个默认角色');
      assert.ok(prdMode.flow.length >= 6, 'PRD模式应该有至少6个步骤');
    });
  });

  // ========== 2. Soul角色预设测试 ==========
  describe('【测试套件2】Soul角色预设完整性', () => {
    const souls = getAllSouls();
    
    it('应该有35个Soul预设', () => {
      assert.strictEqual(souls.length, 35, '应该有35个Soul预设');
    });

    souls.forEach(soul => {
      it(`Soul "${soul.name}" 应该有完整的配置`, () => {
        assert.ok(soul.id, `${soul.name} 应该有id`);
        assert.ok(soul.name, `${soul.name} 应该有名称`);
        assert.ok(soul.roleType, `${soul.name} 应该有角色类型`);
        assert.ok(soul.category, `${soul.name} 应该有分类`);
        assert.ok(soul.soul, `${soul.name} 应该有soul内容`);
        assert.ok(soul.description, `${soul.name} 应该有描述`);
        assert.ok(soul.strengths && soul.strengths.length > 0, `${soul.name} 应该有优势`);
        assert.ok(soul.suitableFor && soul.suitableFor.length > 0, `${soul.name} 应该有适用场景`);
        
        // 验证character配置
        assert.ok(soul.character, `${soul.name} 应该有character配置`);
        assert.ok(soul.character.personality, `${soul.name} 应该有性格描述`);
        assert.ok(soul.character.speakingStyle, `${soul.name} 应该有发言风格`);
        assert.ok(soul.character.thinkingStyle, `${soul.name} 应该有思考风格`);
      });
    });

    it('应该有7种角色类型', () => {
      const roleTypes = new Set(souls.map(s => s.roleType));
      assert.strictEqual(roleTypes.size, 7, '应该有7种角色类型');
    });

    it('每种角色类型应该有预设', () => {
      const roleTypeCounts = {};
      souls.forEach(soul => {
        if (!roleTypeCounts[soul.roleType]) {
          roleTypeCounts[soul.roleType] = 0;
        }
        roleTypeCounts[soul.roleType]++;
      });
      
      // 验证每种类型都有至少4个预设
      Object.entries(roleTypeCounts).forEach(([type, count]) => {
        assert.ok(count >= 4, `${type} 类型应该有至少4个预设`);
      });
    });
  });

  // ========== 3. 输出深度配置测试 ==========
  describe('【测试套件3】输出深度配置', () => {
    const depths = getAllDepths();
    
    it('应该有5个深度级别', () => {
      assert.strictEqual(depths.length, 5, '应该有5个深度级别');
    });

    depths.forEach(depth => {
      it(`深度 "${depth.name}" 应该有完整的配置`, () => {
        assert.ok(depth.id, `${depth.name} 应该有id`);
        assert.ok(depth.name, `${depth.name} 应该有名称`);
        assert.ok(depth.description, `${depth.name} 应该有描述`);
        assert.ok(depth.wordRange, `${depth.name} 应该有字数范围`);
        assert.ok(depth.wordRange.min > 0, `${depth.name} 最小字数应>0`);
        assert.ok(depth.wordRange.max > depth.wordRange.min, `${depth.name} 最大字数应>最小字数`);
        assert.ok(depth.defaultWords, `${depth.name} 应该有默认字数`);
        assert.ok(depth.quality, `${depth.name} 应该有质量标准`);
        assert.ok(depth.suitableFor && depth.suitableFor.length > 0, `${depth.name} 应该有适用场景`);
        assert.ok(depth.instruction, `${depth.name} 应该有指令模板`);
      });
    });

    it('应该正确验证字数范围', () => {
      // 有效字数
      assert.strictEqual(validateWordCount('brief', 300).valid, true, '300字应在简要范围内');
      assert.strictEqual(validateWordCount('normal', 1000).valid, true, '1000字应在标准范围内');
      assert.strictEqual(validateWordCount('detailed', 2000).valid, true, '2000字应在详细范围内');
      
      // 无效字数
      assert.strictEqual(validateWordCount('brief', 1000).valid, false, '1000字不应在简要范围内');
      assert.strictEqual(validateWordCount('normal', 100).valid, false, '100字不应在标准范围内');
      assert.strictEqual(validateWordCount('extreme', 1000).valid, false, '1000字不应在极致范围内');
    });

    it('深度级别应该有序', () => {
      const depthIds = ['brief', 'normal', 'detailed', 'deep', 'extreme'];
      const minWords = [200, 500, 1500, 3000, 8000];
      
      depthIds.forEach((id, index) => {
        const depth = getDepthById(id);
        assert.strictEqual(depth.wordRange.min, minWords[index], `${id} 的最小字数应正确`);
      });
    });
  });

  // ========== 4. 引擎功能测试 ==========
  describe('【测试套件4】DebateEngine核心功能', () => {
    it('应该正确初始化', () => {
      const engine = new DebateEngine({ topic: '测试议题' });
      assert.strictEqual(engine.topic, '测试议题');
      assert.strictEqual(engine.config.depth, 'normal');
      assert.strictEqual(engine.isRunning, false);
      assert.deepStrictEqual(engine.requiredInfo, {
        depth: false,
        wordCount: false,
        rounds: false,
        roleCount: false
      });
    });

    it('应该正确设置深度', () => {
      const engine = new DebateEngine({ topic: '测试' });
      const result = engine.setDepth('detailed', 2000);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.config.depth, 'detailed');
      assert.strictEqual(engine.config.customWordCount, 2000);
      assert.strictEqual(engine.requiredInfo.depth, true);
      assert.strictEqual(engine.requiredInfo.wordCount, true);
    });

    it('应该正确设置轮次', () => {
      const engine = new DebateEngine({ topic: '测试' });
      const result = engine.setRounds(5);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.config.rounds, 5);
      assert.strictEqual(engine.requiredInfo.rounds, true);
    });

    it('应该正确设置角色数量', () => {
      const engine = new DebateEngine({ topic: '测试' });
      const result = engine.setRoleCount(4);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.config.roleCount, 4);
      assert.strictEqual(engine.requiredInfo.roleCount, true);
    });

    it('应该正确检查需求收集状态', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.strictEqual(engine.hasAllRequirements(), false);
      
      engine.setDepth('normal');
      engine.setRounds(3);
      engine.setRoleCount(3);
      assert.strictEqual(engine.hasAllRequirements(), true);
    });

    it('应该正确获取缺失需求', () => {
      const engine = new DebateEngine({ topic: '测试' });
      const missing = engine.getMissingRequirements();
      assert.ok(missing.includes('输出内容的深度级别'));
      assert.ok(missing.includes('具体字数范围'));
      assert.ok(missing.includes('讨论轮次数量'))
      assert.ok(missing.includes('参与讨论的角色数量'));
    });

    it('应该正确设置执行方式', () => {
      const engine = new DebateEngine({ topic: '测试' });
      
      const aiResult = engine.setExecutionMode('ai-auto');
      assert.strictEqual(aiResult.mode, 'ai-auto');
      
      const userResult = engine.setExecutionMode('user-decide');
      assert.strictEqual(userResult.mode, 'user-decide');
      assert.ok(userResult.availableModes);
      assert.ok(userResult.availableRoles);
    });

    it('应该自动选择最优配置', () => {
      const engine = new DebateEngine({ topic: '如何优化产品设计？' });
      engine.setExecutionMode('ai-auto');
      const result = engine.autoSelectConfiguration();
      
      assert.strictEqual(result.success, true);
      assert.ok(result.mode);
      assert.ok(result.roles);
      assert.ok(result.roles.length >= 2);
      assert.strictEqual(engine.hasAllRequirements(), true);
    });

    it('应该根据议题特征选择模式', () => {
      const testCases = [
        { topic: '评审PRD文档', expectedMode: 'specialized' },
        { topic: '辩论AI是否会取代人类', expectedMode: 'standard-debate' },
        { topic: '头脑风暴新功能', expectedMode: 'brainstorm' },
        { topic: '如何决策技术选型', expectedMode: 'proposal-vote' },
        { topic: '问答系统设计', expectedMode: 'qa-chase' }
      ];
      
      testCases.forEach(({ topic, expectedMode }) => {
        const engine = new DebateEngine({ topic });
        const mode = engine.selectOptimalMode();
        assert.strictEqual(mode.id, expectedMode, `议题"${topic}"应选择"${expectedMode}"模式`);
      });
    });

    it('应该正确选择模式', () => {
      const engine = new DebateEngine({ topic: '测试' });
      const result = engine.userSelectMode('standard-debate');
      
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.mode.id, 'standard-debate');
    });

    it('应该正确选择角色', () => {
      const engine = new DebateEngine({ topic: '测试' });
      engine.userSelectMode('standard-debate');
      
      const roleSelections = [
        { soulId: 'host-neutral', roleType: 'host' },
        { soulId: 'debater-aggressive', roleType: 'pro-side' },
        { soulId: 'debater-defensive', roleType: 'con-side' },
        { soulId: 'debater-logical', roleType: 'judge' }
      ];
      
      const result = engine.userSelectRoles(roleSelections);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.roles.length, 4);
    });

    it('应该正确检查是否可以开始', () => {
      const engine = new DebateEngine({ topic: '测试' });
      
      // 未配置时
      let check = engine.canStartDiscussion();
      assert.strictEqual(check.canStart, false);
      
      // 配置完成后
      engine.setDepth('normal');
      engine.setRounds(3);
      engine.setRoleCount(3);
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();
      
      check = engine.canStartDiscussion();
      assert.strictEqual(check.canStart, true);
    });

    it('应该正确生成提示词', () => {
      const engine = new DebateEngine({ topic: '测试议题' });
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();
      
      const prompts = engine.generatePrompts();
      assert.ok(prompts.length > 0);
      
      prompts.forEach(prompt => {
        assert.ok(prompt.role);
        assert.ok(prompt.soul);
        assert.ok(prompt.prompt);
        assert.ok(prompt.prompt.includes('测试议题'));
      });
    });

    it('应该正确管理消息', () => {
      const engine = new DebateEngine({ topic: '测试' });
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();
      
      const msg1 = engine.addMessage('host', '测试消息1');
      assert.ok(msg1.id);
      assert.strictEqual(msg1.role, 'host');
      assert.strictEqual(msg1.content, '测试消息1');
      
      const msg2 = engine.addMessage('pro-side', '测试消息2');
      assert.strictEqual(engine.getMessages().length, 2);
      
      const result = engine.getResult();
      assert.strictEqual(result.messages.length, 2);
    });

    it('应该正确导出Markdown', () => {
      const engine = new DebateEngine({ topic: '测试议题' });
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();
      engine.addMessage('host', '测试发言');
      
      const markdown = engine.exportToMarkdown();
      assert.ok(markdown.includes('多AI讨论报告'));
      assert.ok(markdown.includes('测试议题'));
      assert.ok(markdown.includes('测试发言'));
    });

    it('应该正确导出纯文本', () => {
      const engine = new DebateEngine({ topic: '测试议题' });
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();
      engine.addMessage('host', '测试发言');
      
      const text = engine.exportToText();
      assert.ok(text.includes('多AI讨论报告'));
      assert.ok(text.includes('测试议题'));
    });
  });

  // ========== 5. Skill类功能测试 ==========
  describe('【测试套件5】ManyAIDebateSkill功能', () => {
    it('应该正确初始化', () => {
      const skill = new ManyAIDebateSkill();
      const result = skill.init('测试议题');
      
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.topic, '测试议题');
      assert.ok(result.nextSteps);
    });

    it('应该支持快速开始', async () => {
      const skill = new ManyAIDebateSkill();
      const result = await skill.quickStart('测试议题', {
        depth: 'normal',
        rounds: 2
      });
      
      assert.strictEqual(result.status, 'started');
      assert.ok(result.config);
      assert.ok(result.prompts);
    });

    it('应该支持完整配置', async () => {
      const skill = new ManyAIDebateSkill();
      const result = await skill.fullConfigure('测试议题', {
        depth: 'detailed',
        customWordCount: 2000,
        rounds: 5,
        roleCount: 4,
        modeId: 'brainstorm',
        roleSelections: [
          { soulId: 'host-neutral', roleType: 'host' },
          { soulId: 'brainstormer-idea-generator', roleType: 'ideator' },
          { soulId: 'brainstormer-critic', roleType: 'brainstormer' },
          { soulId: 'brainstormer-executor', roleType: 'brainstormer' }
        ]
      });
      
      assert.strictEqual(result.status, 'started');
    });

    it('应该正确获取所有模式', () => {
      const skill = new ManyAIDebateSkill();
      const modes = skill.getAllModes();
      assert.strictEqual(modes.length, 19);
    });

    it('应该正确获取所有角色', () => {
      const skill = new ManyAIDebateSkill();
      const roles = skill.getAllRoles();
      assert.strictEqual(roles.length, 35);
    });

    it('应该正确获取所有深度', () => {
      const skill = new ManyAIDebateSkill();
      const depths = skill.getAllDepths();
      assert.strictEqual(depths.length, 5);
    });

    it('应该正确保存文件', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试议题');
      skill.setAIAutoMode();
      skill.setDepth('normal');
      skill.setRounds(3);
      skill.setRoleCount(3);
      skill.autoConfigure();
      
      const filePath = skill.saveToFile('md', '测试');
      assert.ok(fs.existsSync(filePath));
      
      // 清理
      fs.unlinkSync(filePath);
    });
  });

  // ========== 6. 导出服务测试 ==========
  describe('【测试套件6】导出服务', () => {
    const exportService = new ExportService();
    const testContent = '# 测试内容\n\n这是测试内容。';
    const testTopic = '测试议题';
    
    it('应该正确导出Markdown', () => {
      const filePath = exportService.exportToMarkdown(testContent, testTopic);
      assert.ok(fs.existsSync(filePath));
      
      const content = fs.readFileSync(filePath, 'utf-8');
      assert.ok(content.includes('多AI讨论报告'));
      assert.ok(content.includes('测试议题'));
      assert.ok(content.includes('测试内容'));
      
      // 清理
      fs.unlinkSync(filePath);
    });

    it('应该正确导出Word', () => {
      const filePath = exportService.exportToWord(testContent, testTopic);
      assert.ok(fs.existsSync(filePath));
      
      const content = fs.readFileSync(filePath, 'utf-8');
      assert.ok(content.includes('多AI讨论报告'));
      
      // 清理
      fs.unlinkSync(filePath);
    });

    it('应该正确导出HTML', () => {
      const filePath = exportService.exportToHTML(testContent, testTopic);
      assert.ok(fs.existsSync(filePath));
      
      const content = fs.readFileSync(filePath, 'utf-8');
      assert.ok(content.includes('<!DOCTYPE html>'));
      assert.ok(content.includes('多AI讨论报告'));
      
      // 清理
      fs.unlinkSync(filePath);
    });

    it('应该正确导出纯文本', () => {
      const filePath = exportService.exportToText(testContent, testTopic);
      assert.ok(fs.existsSync(filePath));
      
      const content = fs.readFileSync(filePath, 'utf-8');
      assert.ok(content.includes('多AI讨论报告'));
      
      // 清理
      fs.unlinkSync(filePath);
    });

    it('应该正确获取导出文件列表', () => {
      // 创建测试文件
      const filePath = exportService.exportToMarkdown(testContent, testTopic);
      
      const files = exportService.getExportedFiles();
      assert.ok(files.length > 0);
      
      // 清理
      fs.unlinkSync(filePath);
    });
  });

  // ========== 7. 边界条件测试 ==========
  describe('【测试套件7】边界条件和异常处理', () => {
    it('应该处理空议题', () => {
      const skill = new ManyAIDebateSkill();
      assert.throws(() => {
        skill.init('');
      }, /议题不能为空/);
    });

    it('应该处理无效深度', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.setDepth('invalid');
      }, /无效的深度级别/);
    });

    it('应该处理超出范围的字数', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.setDepth('brief', 1000);
      }, /字数必须在/);
    });

    it('应该处理无效轮次', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.setRounds(0);
      }, /轮次必须大于0/);
    });

    it('应该处理无效角色数量', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.setRoleCount(1);
      }, /角色数量至少为2/);
    });

    it('应该处理过多角色', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.setRoleCount(11);
      }, /角色数量不能超过10/);
    });

    it('应该处理无效执行方式', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.setExecutionMode('invalid');
      }, /执行方式必须是/);
    });

    it('应该处理无效模式', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.userSelectMode('invalid');
      }, /无效的讨论模式/);
    });

    it('应该处理无效角色ID', () => {
      const engine = new DebateEngine({ topic: '测试' });
      engine.userSelectMode('standard-debate');
      
      assert.throws(() => {
        engine.userSelectRoles([
          { soulId: 'invalid-id', roleType: 'host' }
        ]);
      }, /无效的角色ID/);
    });

    it('应该处理角色数量不足', () => {
      const engine = new DebateEngine({ topic: '测试' });
      engine.userSelectMode('standard-debate');
      
      assert.throws(() => {
        engine.userSelectRoles([
          { soulId: 'host-neutral', roleType: 'host' }
        ]);
      }, /角色数量不能少于/);
    });

    it('应该处理未初始化', () => {
      const skill = new ManyAIDebateSkill();
      assert.throws(() => {
        skill.setAIAutoMode();
      }, /请先初始化讨论/);
    });

    it('应该处理未开始讨论', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.nextStep();
      }, /讨论未开始/);
    });

    it('应该处理未配置模式时选择角色', () => {
      const engine = new DebateEngine({ topic: '测试' });
      assert.throws(() => {
        engine.userSelectRoles([
          { soulId: 'host-neutral', roleType: 'host' }
        ]);
      }, /请先选择讨论模式/);
    });
  });

  // ========== 8. 配置一致性测试 ==========
  describe('【测试套件8】配置一致性', () => {
    it('模式ID应该唯一', () => {
      const modes = getAllModes();
      const ids = modes.map(m => m.id);
      const uniqueIds = [...new Set(ids)];
      assert.strictEqual(ids.length, uniqueIds.length, '模式ID应该唯一');
    });

    it('Soul ID应该唯一', () => {
      const souls = getAllSouls();
      const ids = souls.map(s => s.id);
      const uniqueIds = [...new Set(ids)];
      assert.strictEqual(ids.length, uniqueIds.length, 'Soul ID应该唯一');
    });

    it('深度ID应该唯一', () => {
      const depths = getAllDepths();
      const ids = depths.map(d => d.id);
      const uniqueIds = [...new Set(ids)];
      assert.strictEqual(ids.length, uniqueIds.length, '深度ID应该唯一');
    });

    it('模式分类应该一致', () => {
      const modes = getAllModes();
      const validCategories = [
        '一对一双向商量',
        '多人圆桌合议',
        '正式对抗辩论',
        '结构化议事决策',
        '头脑风暴共创',
        '多AI专属协同'
      ];
      
      modes.forEach(mode => {
        assert.ok(validCategories.includes(mode.category), 
          `${mode.name} 的分类应该有效`);
      });
    });

    it('角色类型应该一致', () => {
      const souls = getAllSouls();
      const validTypes = [
        'host',
        'proposer',
        'reviewer',
        'supplementer',
        'summarizer',
        'debater',
        'brainstormer'
      ];
      
      souls.forEach(soul => {
        assert.ok(validTypes.includes(soul.roleType),
          `${soul.name} 的角色类型应该有效`);
      });
    });
  });

  // ========== 9. 性能测试 ==========
  describe('【测试套件9】性能测试', () => {
    it('应该快速初始化', () => {
      const start = Date.now();
      const skill = new ManyAIDebateSkill();
      skill.init('测试议题');
      const end = Date.now();
      
      assert.ok(end - start < 100, '初始化应该<100ms');
    });

    it('应该快速配置', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试议题');
      
      const start = Date.now();
      skill.setAIAutoMode();
      skill.setDepth('normal');
      skill.setRounds(3);
      skill.setRoleCount(3);
      skill.autoConfigure();
      const end = Date.now();
      
      assert.ok(end - start < 500, '配置应该<500ms');
    });

    it('应该快速导出', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试议题');
      skill.setAIAutoMode();
      skill.setDepth('normal');
      skill.setRounds(3);
      skill.setRoleCount(3);
      skill.autoConfigure();
      
      const start = Date.now();
      skill.exportToMarkdown();
      const end = Date.now();
      
      assert.ok(end - start < 100, '导出应该<100ms');
    });
  });
});

// 输出测试报告
process.on('exit', () => {
  console.log('\n=== 测试报告 ===');
  console.log(`总测试数: ${testResults.passed + testResults.failed}`);
  console.log(`通过: ${testResults.passed}`);
  console.log(`失败: ${testResults.failed}`);
  
  if (testResults.errors.length > 0) {
    console.log('\n错误详情:');
    testResults.errors.forEach(err => console.log(`  - ${err}`));
  }
});
