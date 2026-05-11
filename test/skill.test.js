/**
 * 多AI讨论Skill - 测试文件
 * 版本：2.0 - 测试新的API和功能
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ManyAIDebateSkill } from '../src/skill.js';
import { DebateEngine } from '../src/engine/DebateEngine.js';
import { getModeById, getAllModes } from '../src/config/discussionModes.js';
import { getDepthById, getAllDepths, validateWordCount } from '../src/config/outputDepth.js';
import { getSoulById, getAllSouls } from '../src/config/soulPresets.js';

describe('多AI讨论Skill测试', () => {
  describe('配置测试', () => {
    it('应该包含19种讨论模式', () => {
      const modes = getAllModes();
      assert.strictEqual(modes.length, 19, '应该有19种讨论模式');
    });

    it('应该包含35个Soul预设', () => {
      const souls = getAllSouls();
      assert.strictEqual(souls.length, 35, '应该有35个Soul预设');
    });

    it('应该能获取指定模式', () => {
      const mode = getModeById('standard-debate');
      assert.ok(mode, '应该能获取标准辩论模式');
      assert.strictEqual(mode.name, '标准正反方辩论赛制');
    });

    it('应该能获取指定深度配置', () => {
      const depth = getDepthById('detailed');
      assert.ok(depth, '应该能获取详细深度配置');
      assert.strictEqual(depth.id, 'detailed');
    });

    it('应该能获取指定Soul', () => {
      const soul = getSoulById('host-neutral');
      assert.ok(soul, '应该能获取中立主持人类型');
      assert.strictEqual(soul.name, '中立协调型');
    });

    it('应该验证字数范围', () => {
      const valid = validateWordCount('normal', 800);
      assert.strictEqual(valid.valid, true, '800字在标准范围内');

      const invalid = validateWordCount('brief', 1000);
      assert.strictEqual(invalid.valid, false, '1000字超出简要范围');
    });
  });

  describe('DebateEngine功能测试', () => {
    it('应该能初始化引擎', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      assert.strictEqual(engine.topic, '测试话题');
      assert.strictEqual(engine.config.depth, 'normal');
    });

    it('应该能设置深度', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      const result = engine.setDepth('detailed', 2000);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.config.depth, 'detailed');
      assert.strictEqual(engine.config.customWordCount, 2000);
    });

    it('应该能设置轮次', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      const result = engine.setRounds(5);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.config.rounds, 5);
    });

    it('应该能设置角色数量', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      const result = engine.setRoleCount(4);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.config.roleCount, 4);
    });

    it('应该能设置执行方式', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      const result = engine.setExecutionMode('ai-auto');
      assert.strictEqual(result.mode, 'ai-auto');
    });

    it('应该能自动选择配置', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      engine.setExecutionMode('ai-auto');
      const result = engine.autoSelectConfiguration();
      assert.strictEqual(result.success, true);
      assert.ok(result.mode);
      assert.ok(result.roles);
    });

    it('应该能选择模式', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      const result = engine.userSelectMode('standard-debate');
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.mode.id, 'standard-debate');
    });

    it('应该能选择角色', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      engine.userSelectMode('standard-debate');

      const roleSelections = [
        { soulId: 'host-neutral', roleType: 'host' },
        { soulId: 'debater-aggressive', roleType: 'pro-side' },
        { soulId: 'debater-defensive', roleType: 'con-side' },
        { soulId: 'debater-logical', roleType: 'judge' },
      ];

      const result = engine.userSelectRoles(roleSelections);
      assert.strictEqual(result.success, true);
      assert.strictEqual(engine.roles.length, 4);
    });

    it('应该检查是否可以开始', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      const check = engine.canStartDiscussion();
      assert.strictEqual(check.canStart, false, '缺少必要信息，不能开始');

      // 设置必要信息
      engine.setDepth('normal');
      engine.setRounds(3);
      engine.setRoleCount(3);
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();

      const check2 = engine.canStartDiscussion();
      assert.strictEqual(check2.canStart, true, '信息完整，可以开始');
    });

    it('应该能导出Markdown', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      engine.setExecutionMode('ai-auto');
      engine.autoSelectConfiguration();
      engine.addMessage('host', '测试发言');

      const markdown = engine.exportToMarkdown();
      assert.ok(markdown.includes('测试话题'), '应该包含话题');
      assert.ok(markdown.includes('测试发言'), '应该包含发言');
    });
  });

  describe('ManyAIDebateSkill功能测试', () => {
    it('应该能初始化Skill', () => {
      const skill = new ManyAIDebateSkill();
      const result = skill.init('测试话题');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.topic, '测试话题');
    });

    it('应该能设置AI自动模式', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试话题');
      const result = skill.setAIAutoMode();
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.mode, 'ai-auto');
    });

    it('应该能设置用户决定模式', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试话题');
      const result = skill.setUserDecideMode();
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.mode, 'user-decide');
      assert.ok(result.availableModes);
      assert.ok(result.availableRoles);
    });

    it('应该能配置输出要求', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试话题');

      const depthResult = skill.setDepth('detailed', 2000);
      assert.strictEqual(depthResult.success, true);

      const roundsResult = skill.setRounds(5);
      assert.strictEqual(roundsResult.success, true);

      const roleCountResult = skill.setRoleCount(4);
      assert.strictEqual(roleCountResult.success, true);
    });

    it('应该能获取当前配置', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试话题');
      skill.setDepth('normal');
      skill.setRounds(3);

      const config = skill.getCurrentConfig();
      assert.strictEqual(config.topic, '测试话题');
      assert.strictEqual(config.depth.name, '标准');
      assert.strictEqual(config.rounds, 3);
    });

    it('应该能检查是否可以开始', () => {
      const skill = new ManyAIDebateSkill();
      const check = skill.canStart();
      assert.strictEqual(check.canStart, false);

      skill.init('测试话题');
      skill.setAIAutoMode();
      skill.setDepth('normal');
      skill.setRounds(3);
      skill.setRoleCount(3);
      skill.autoConfigure();

      const check2 = skill.canStart();
      assert.strictEqual(check2.canStart, true);
    });

    it('应该能使用快速开始', async () => {
      const skill = new ManyAIDebateSkill();
      const result = await skill.quickStart('测试话题', {
        depth: 'normal',
        rounds: 2,
      });
      assert.strictEqual(result.status, 'started');
    });

    it('应该能导出结果', () => {
      const skill = new ManyAIDebateSkill();
      skill.init('测试话题');
      skill.setAIAutoMode();
      skill.setDepth('normal');
      skill.setRounds(3);
      skill.setRoleCount(3);
      skill.autoConfigure();

      const markdown = skill.exportToMarkdown();
      assert.ok(markdown.includes('测试话题'));
    });
  });

  describe('边界测试', () => {
    it('应该处理无效深度', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      assert.throws(() => {
        engine.setDepth('invalid-depth');
      }, /无效的深度级别/);
    });

    it('应该处理无效轮次', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      assert.throws(() => {
        engine.setRounds(0);
      }, /轮次必须大于0/);
    });

    it('应该处理无效角色数量', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      assert.throws(() => {
        engine.setRoleCount(1);
      }, /角色数量至少为2/);
    });

    it('应该处理无效执行方式', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      assert.throws(() => {
        engine.setExecutionMode('invalid');
      }, /执行方式必须是/);
    });

    it('应该处理无效模式', () => {
      const engine = new DebateEngine({ topic: '测试话题' });
      assert.throws(() => {
        engine.userSelectMode('invalid-mode');
      }, /无效的讨论模式/);
    });

    it('应该处理未初始化', () => {
      const skill = new ManyAIDebateSkill();
      assert.throws(() => {
        skill.setAIAutoMode();
      }, /请先初始化讨论/);
    });
  });
});
