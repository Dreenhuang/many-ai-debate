/**
 * 多AI讨论Skill - 测试文件
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MultiAIDebateSkill } from '../src/skill.js';
import { getModeById, getAllModes } from '../src/config/discussionModes.js';
import { getDepthConfig } from '../src/config/outputDepth.js';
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
      const depth = getDepthConfig('detailed');
      assert.ok(depth, '应该能获取详细深度配置');
      assert.strictEqual(depth.id, 'detailed');
    });

    it('应该能获取指定Soul', () => {
      const soul = getSoulById('host-neutral');
      assert.ok(soul, '应该能获取中立主持人类型');
      assert.strictEqual(soul.name, '中立协调型');
    });
  });

  describe('Skill功能测试', () => {
    it('应该能初始化Skill', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '测试话题',
        mode: 'standard-debate',
        depth: 'normal',
        maxRounds: 3,
        roles: [
          { roleType: 'host', label: '主持人' },
          { roleType: 'pro-side', label: '正方' },
          { roleType: 'con-side', label: '反方' },
        ],
      };

      skill.initialize(config);
      assert.ok(skill.engine, '引擎应该被初始化');
      assert.strictEqual(skill.config.topic, '测试话题');
    });

    it('应该能获取下一步配置', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '测试话题',
        mode: 'standard-debate',
        depth: 'normal',
        maxRounds: 3,
        roles: [
          { roleType: 'host', label: '主持人' },
          { roleType: 'pro-side', label: '正方' },
          { roleType: 'con-side', label: '反方' },
        ],
      };

      skill.initialize(config);
      const nextStep = skill.getNextStep();
      
      assert.ok(nextStep, '应该返回下一步配置');
      assert.ok(nextStep.prompt, '应该包含提示词');
      assert.ok(nextStep.role, '应该包含角色配置');
      assert.strictEqual(nextStep.isComplete, false);
    });

    it('应该能执行步骤', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '测试话题',
        mode: 'standard-debate',
        depth: 'normal',
        maxRounds: 3,
        roles: [
          { roleType: 'host', label: '主持人' },
          { roleType: 'pro-side', label: '正方' },
          { roleType: 'con-side', label: '反方' },
        ],
      };

      skill.initialize(config);
      
      // 模拟执行几步
      const response1 = '正方观点：AI不会取代人类工作';
      const result1 = skill.executeStep(response1);
      
      assert.ok(result1, '应该返回执行结果');
      assert.strictEqual(skill.getMessages().length, 1);
      
      const response2 = '反方观点：AI会取代人类工作';
      const result2 = skill.executeStep(response2);
      
      assert.strictEqual(skill.getMessages().length, 2);
    });

    it('应该能生成Markdown报告', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '测试话题',
        mode: 'standard-debate',
        depth: 'normal',
        maxRounds: 3,
        roles: [
          { roleType: 'host', label: '主持人' },
          { roleType: 'pro-side', label: '正方' },
          { roleType: 'con-side', label: '反方' },
        ],
      };

      skill.initialize(config);
      
      // 模拟执行几步
      skill.executeStep('正方观点');
      skill.executeStep('反方观点');
      
      const report = skill.generateMarkdownReport();
      
      assert.ok(report, '应该生成报告');
      assert.ok(report.includes('测试话题'), '报告应该包含话题');
      assert.ok(report.includes('正方观点'), '报告应该包含讨论内容');
    });

    it('应该能获取进度', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '测试话题',
        mode: 'standard-debate',
        depth: 'normal',
        maxRounds: 3,
        roles: [
          { roleType: 'host', label: '主持人' },
          { roleType: 'pro-side', label: '正方' },
          { roleType: 'con-side', label: '反方' },
        ],
      };

      skill.initialize(config);
      
      const progress = skill.getProgress();
      
      assert.ok(progress, '应该返回进度');
      assert.ok(typeof progress.percentage === 'number', '进度应该是数字');
    });
  });

  describe('边界测试', () => {
    it('应该处理无效模式', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '测试话题',
        mode: 'invalid-mode',
        depth: 'normal',
        maxRounds: 3,
        roles: [],
      };

      assert.throws(() => {
        skill.initialize(config);
      }, /未知的讨论模式/);
    });

    it('应该处理空话题', () => {
      const skill = new MultiAIDebateSkill();
      const config = {
        topic: '',
        mode: 'standard-debate',
        depth: 'normal',
        maxRounds: 3,
        roles: [],
      };

      // 空话题不应该抛出错误，但可能产生警告
      assert.doesNotThrow(() => {
        skill.initialize(config);
      });
    });
  });
});
