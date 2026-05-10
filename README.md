# 多AI讨论 Skill (many-ai-debate-skill)

## 项目简介

多AI讨论Skill是一个**结构化多AI讨论流程编排引擎**，专为WorkBuddy、OpenClaw、Claude Code等AI Agent框架设计。它不直接调用AI API，而是负责讨论流程的编排、角色分配、提示词生成和报告输出，由外部Agent负责实际的AI调用。

## 核心特性

- **19种讨论模式**：覆盖辩论、头脑风暴、评审、决策、协商等多种场景
- **35个Soul角色预设**：7大类角色，每类5个不同性格预设
- **安全设计**：不内置API KEY，完全由外部Agent驱动
- **流式输出支持**：支持逐字显示AI回复
- **多格式导出**：Markdown（默认）、HTML、Word
- **PRD文档分析**：自动分析文档并推荐讨论配置
- **Soul版本管理**：支持保存和切换不同Soul版本

## 快速开始

### 安装

```bash
# 克隆项目
git clone <repository-url>
cd many-ai-debate-skill

# 安装依赖
bun install
```

### 在Agent中使用

```javascript
import { MultiAIDebateSkill } from 'many-ai-debate-skill';

// 创建Skill实例
const skill = new MultiAIDebateSkill();

// 初始化配置
skill.initialize({
  topic: 'AI会取代人类工作吗？',
  mode: 'standard-debate',
  depth: 'normal',
  maxRounds: 5,
  roles: [
    { roleType: 'host', label: '主持人', soul: '中立协调型主持人...' },
    { roleType: 'pro-side', label: '正方', soul: '支持AI不会取代人类...' },
    { roleType: 'con-side', label: '反方', soul: '认为AI会取代人类...' },
  ],
});

// 循环执行讨论
let isComplete = false;
while (!isComplete) {
  // 获取下一步配置
  const step = skill.getNextStep();
  
  if (step.isComplete) {
    isComplete = true;
    break;
  }
  
  // 外部Agent调用AI（使用自己的API KEY）
  const aiResponse = await callDeepSeek(step.prompt);
  
  // 执行步骤
  const result = skill.executeStep(aiResponse);
  isComplete = result.isComplete;
}

// 生成报告
const report = skill.generateMarkdownReport();
console.log(report);
```

### CLI使用

```bash
# 启动交互式CLI
bun start

# 或
node src/cli/index.js
```

## 讨论模式

### 一对一双向商量（3种）
- **双向自由对谈式**：两人简单交换想法
- **一问一答追问式**：精准答疑，缩小信息差
- **互补完善式**：整合双方优势，补充漏洞

### 多人圆桌合议（4种）
- **圆桌自由研讨式**：发散创意，广集观点
- **轮值发言合议式**：避免混乱，确保各方表达
- **分头立论再汇总式**：分工覆盖多维度
- **分工专项研讨式**：严谨把控漏洞，适合PRD评审

### 正式对抗辩论（4种）
- **标准正反方辩论赛制**：非黑即白，明确立场
- **质询答辩辩论制**：审核方案，深挖漏洞
- **三方三角辩论制**：客观权衡利弊，折中结论
- **驳论复盘辩论制**：优化初步结论/方案

### 结构化议事决策（3种）
- **提案表决式**：多方案快速决策
- **问题拆解逐级研讨式**：复杂问题逐层突破
- **优缺点分列合议式**：评估单一对象优劣

### 头脑风暴共创（2种）
- **发散头脑风暴式**：收集大量创意
- **创意接龙讨论式**：迭代优化基础创意

### 多AI专属协同（3种）
- **主AI牵头+副AI补位式**：核心主导，快速落地
- **平行AI独立输出再整合式**：多维度无干扰观点
- **角色模拟合议式**：多专业视角覆盖

## 角色系统

### 主持人类（5个）
- 中立协调型、效率优先型、温和鼓励型、严格控场型、创意激发型

### 提案/立论类（6个）
- 逻辑严谨型、创新激进型、务实可行型、理论深度型、经验丰富型、用户导向型

### 审查/质疑类（5个）
- 挑剔细节型、风险意识型、成本效益型、用户导向型、技术可行型

### 补位/补充类（5个）
- 全面覆盖型、细节丰富型、案例驱动型、扩展思考型、实操落地型

### 总结类（4个）
- 简明扼要型、系统整合型、行动导向型、共识构建型

### 辩手/对抗类（5个）
- 进攻型、防守型、逻辑型、情感型、综合型

### 头脑风暴类（5个）
- 点子王型、批判型、执行型、用户型、商业型

## API文档

### MultiAIDebateSkill

#### 构造函数

```javascript
const skill = new MultiAIDebateSkill(options);
```

**参数：**
- `options.outputDir` - 输出目录（默认：'./output'）
- `options.autoSave` - 自动保存（默认：true）

#### 方法

##### initialize(config)
初始化讨论引擎。

**参数：**
- `config.topic` - 讨论话题（必填）
- `config.mode` - 讨论模式ID（默认：'standard-debate'）
- `config.depth` - 输出深度（默认：'normal'）
- `config.maxRounds` - 最大轮数（默认：5）
- `config.roles` - 角色配置数组
- `config.goal` - 讨论目标（可选）

##### getNextStep(lastResponse)
获取下一步讨论配置。

**返回：**
```javascript
{
  step: 1,              // 当前步骤
  totalSteps: 7,        // 总步骤
  role: { ... },        // 角色配置
  prompt: '...',        // AI提示词
  context: { ... },     // 上下文信息
  isComplete: false     // 是否完成
}
```

##### executeStep(aiResponse)
执行一步讨论。

**参数：**
- `aiResponse` - AI的回复内容

##### generateMarkdownReport()
生成Markdown格式报告。

##### generateHtmlReport()
生成HTML格式报告。

##### getProgress()
获取当前进度。

### 配置API

```javascript
import { Config } from 'many-ai-debate-skill';

// 获取所有讨论模式
Config.getAllModes();

// 获取指定模式
Config.getModeById('standard-debate');

// 获取所有Soul预设
Config.getAllSouls();

// 获取指定Soul
Config.getSoulById('host-neutral');
```

## 项目结构

```
many-ai-debate-skill/
├── src/
│   ├── index.js              # 主入口
│   ├── skill.js              # Skill主类
│   ├── config/
│   │   ├── constants.js      # 共享常量
│   │   ├── discussionModes.js # 19种讨论模式
│   │   ├── soulPresets.js    # 35个Soul预设
│   │   └── outputDepth.js    # 输出深度配置
│   ├── engine/
│   │   └── DebateEngine.js   # 辩论引擎
│   ├── cli/
│   │   ├── index.js          # CLI入口
│   │   ├── prompts.js        # 交互式提示
│   │   └── display.js        # 终端显示
│   └── services/
│       └── DocumentAnalyzer.js # 文档分析
├── test/
│   └── skill.test.js         # 测试文件
├── output/                   # 默认输出目录
├── package.json
└── README.md
```

## 测试

```bash
# 运行测试
bun test

# 或
node --test test/**/*.test.js
```

## 贡献指南

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## 许可证

MIT License

## 作者

Kimi-K2.6 (Trae IDE)

## 版本历史

### v1.0.0 (2026-05-10)
- 初始版本
- 实现19种讨论模式
- 实现35个Soul预设
- 实现流程编排引擎
- 实现Markdown/HTML导出
- 实现PRD文档分析
- 实现CLI交互界面
