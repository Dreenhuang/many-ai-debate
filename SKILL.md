---
name: many-ai-debate-skill
description: 多AI讨论Skill - 结构化多AI讨论流程编排引擎，支持19种讨论模式和35个Soul角色预设
---

# 多AI讨论 Skill

## [任务]

为AI Agent框架（WorkBuddy、OpenClaw、Claude Code等）提供结构化多AI讨论流程编排能力。

核心能力：
- 根据话题自动推荐讨论模式和角色配置
- 编排多轮讨论流程，生成每个角色的AI提示词
- 管理讨论状态，跟踪进度
- 生成讨论报告（Markdown/HTML/Word）
- 分析PRD文档并推荐专家角色

## [依赖检测]

必需：
- Node.js 18+
- 外部AI Agent框架（提供AI调用能力）

可选：
- PRD文档（用于文档分析模式）

## [第一性原则]

1. **安全优先**：不内置任何API KEY，完全由外部Agent驱动
2. **流程编排**：只负责讨论流程编排，不直接调用AI API
3. **配置即代码**：所有讨论模式、角色预设都是纯数据配置
4. **可扩展**：支持自定义讨论模式和Soul角色
5. **流式支持**：支持流式输出接口，适配各种AI Agent

## [文件结构]

```
many-ai-debate-skill/
├── src/
│   ├── index.js              # 主入口，导出所有API
│   ├── skill.js              # Skill主类，核心API
│   ├── config/
│   │   ├── constants.js      # 共享常量（角色类型、消息类型等）
│   │   ├── discussionModes.js # 19种讨论模式配置
│   │   ├── soulPresets.js    # 35个Soul角色预设
│   │   └── outputDepth.js    # 输出深度配置
│   ├── engine/
│   │   └── DebateEngine.js   # 辩论引擎，流程编排核心
│   ├── cli/
│   │   ├── index.js          # CLI入口
│   │   ├── prompts.js        # 交互式提示（意图澄清、角色配置）
│   │   └── display.js        # 终端显示工具
│   └── services/
│       └── DocumentAnalyzer.js # PRD文档分析服务
├── test/
│   └── skill.test.js         # 单元测试
├── output/                   # 默认输出目录
├── package.json
└── README.md
```

## [初始化]

### 在Agent中使用

```javascript
import { MultiAIDebateSkill } from 'many-ai-debate-skill';

// 创建实例
const skill = new MultiAIDebateSkill();

// 初始化
skill.initialize({
  topic: '讨论话题',
  mode: 'standard-debate',
  depth: 'normal',
  maxRounds: 5,
  roles: [...]
});

// 循环执行
while (!isComplete) {
  const step = skill.getNextStep();
  if (step.isComplete) break;
  
  // 外部Agent调用AI
  const response = await callDeepSeek(step.prompt);
  
  // 执行步骤
  skill.executeStep(response);
}

// 生成报告
const report = skill.generateMarkdownReport();
```

### CLI使用

```bash
bun start
```

## [讨论模式维度清单]

### 必须维度
- [ ] 话题明确性：话题是否清晰具体
- [ ] 模式匹配度：选择的模式是否适合话题
- [ ] 角色完整性：角色配置是否完整
- [ ] 流程可执行性：流程步骤是否可执行

### 推荐维度
- [ ] 输出深度：brief/normal/detailed
- [ ] 轮数设置：是否足够深入
- [ ] Soul匹配：角色性格是否匹配话题

### 可选维度
- [ ] PRD文档：是否需要文档分析
- [ ] 自定义指令：是否需要额外约束

## [角色配置策略]

### 自动推荐
根据话题关键词自动推荐讨论模式：
- 包含"辩论/正反/观点" → 标准正反方辩论赛制
- 包含"头脑风暴/创意/想法" → 发散头脑风暴式
- 包含"评审/审查/审核" → 分工专项研讨式
- 包含"决策/投票/选择" → 提案表决式
- 其他 → 圆桌自由研讨式

### 手动配置
支持用户手动选择：
1. 选择讨论模式分类
2. 选择具体模式
3. 配置角色数量和类型
4. 选择Soul预设或自定义

## [工作流程]

### 标准流程

1. **意图澄清**
   - 收集话题
   - 确认目标
   - 推荐模式
   - 选择深度

2. **角色配置**
   - 显示默认角色
   - 选择Soul预设
   - 确认配置

3. **执行讨论**
   - 初始化引擎
   - 循环执行步骤
   - 外部Agent调用AI
   - 记录消息

4. **生成报告**
   - 生成Markdown（默认）
   - 可选生成HTML
   - 可选生成Word

### PRD评审流程

1. **文档分析**
   - 读取PRD文档
   - 分析文档类型
   - 提取关键信息

2. **自动配置**
   - 推荐PRD评审模式
   - 推荐专家角色
   - 设置详细输出

3. **执行评审**
   - 按照PRD评审流程
   - 立论→补漏→挑错→修正→总结

## [输出风格]

### 实时显示
- 显示当前阶段和轮次
- 显示当前角色和任务
- 显示进度百分比
- 流式输出AI回复

### 报告格式
- Markdown：默认格式，包含完整记录
- HTML：可在浏览器查看
- Word：可打印的精美文档

## [信息充足度判断]

### 充足
- 话题明确
- 模式已选
- 角色已配
- 深度已设

### 不足
- 话题模糊 → 追问具体化
- 模式不匹配 → 推荐其他模式
- 角色不足 → 补充角色
- 深度不当 → 调整深度

## [回退策略]

### 模式不匹配
- 允许中途切换模式
- 保留已讨论内容
- 重新编排后续流程

### AI调用失败
- 记录错误
- 允许重试
- 支持跳过当前步骤

### 用户取消
- 保存已讨论内容
- 生成部分报告
- 允许后续恢复

## [Phase完成度判断]

### Phase 1: 需求探查
- [ ] 话题明确
- [ ] 目标清晰
- [ ] 约束条件已知

### Phase 2: 方案设计
- [ ] 多方观点已表达
- [ ] 关键争议已识别
- [ ] 方案框架已形成

### Phase 3: 实现规划
- [ ] 详细步骤已制定
- [ ] 资源需求已明确
- [ ] 风险已评估

### Phase 4: 验证确认
- [ ] 共识已达成
- [ ] 行动计划已制定
- [ ] 报告已生成
