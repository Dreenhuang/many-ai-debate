/**
 * 多AI讨论Skill - CLI交互提示词
 * 定义所有用户交互提示和确认流程
 * 版本：2.0 - 新增输出前置要求、执行方式处理
 */

// 欢迎信息
export const welcome = `
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║           🤖 多AI讨论系统 - Multi-AI Discussion Skill          ║
║                                                              ║
║   通过多个AI角色的协作讨论，获得更深入、全面的分析和建议      ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
`;

// 使用说明
export const usage = `
【使用说明】
1. 输入讨论议题
2. 选择执行方式（AI自主决定 / 自己决定）
3. 配置输出要求（深度、字数、轮次、角色数）
4. 确认配置后开始讨论
5. 导出讨论结果

【命令】
- /help     显示帮助
- /modes    查看所有讨论模式
- /roles    查看所有角色
- /depths   查看所有深度级别
- /config   查看当前配置
- /start    开始讨论
- /stop     停止讨论
- /export   导出结果
- /quit     退出
`;

// 议题输入提示
export const askTopic = `
【第一步】请输入讨论议题

您可以输入任何想要讨论的话题，例如：
- "如何优化我们的产品设计？"
- "评审这份PRD文档"
- "讨论技术架构选型"
- "头脑风暴新功能创意"

请输入议题（或输入 /quit 退出）：
`;

// 执行方式选择提示
export const askExecutionMode = `
【第二步】请选择执行方式

请选择您希望如何配置讨论：

1. 🤖 由AI自主决定
   - AI将根据议题特征自动选择最优讨论模式
   - 自动配置适当的参与人数及匹配的角色Soul
   - 基于AI的最优策略生成讨论内容

2. 🎛️ 自己决定
   - 您可以从所有可用的讨论模式中选择
   - 您可以从所有可用的角色中选择
   - 完全按照您的偏好配置讨论

请输入选项（1 或 2）：
`;

// 输出前置要求提示
export const askOutputRequirements = `
【第三步】请配置输出要求

在生成讨论内容之前，请明确以下要求：

📊 1. 输出内容的深度级别和字数范围
   - 简要：200-500字（快速概述）
   - 标准：500-1500字（完整论述）
   - 详细：1500-3000字（深度分析）
   - 深度：3000-8000字（专业水准）
   - 极致：8000-20000字（专著级别）

🔄 2. 计划进行的讨论轮次数量
   - 建议：2-5轮（根据议题复杂度调整）

👥 3. 参与讨论的角色数量
   - 最少2个角色，最多10个角色
   - 角色类型：主持人、提案者、审查者、补充者、总结者、辩论者、头脑风暴者

请输入您的配置（格式：深度,字数,轮次,角色数）：
例如：标准,800,3,4
`;

// 深度选择提示
export const askDepth = `
请选择输出深度级别：

1. 简要    - 200-500字   - 快速概述，核心要点
2. 标准    - 500-1500字  - 完整论述，逻辑清晰
3. 详细    - 1500-3000字 - 深度分析，全面展开
4. 深度    - 3000-8000字 - 专业深度，学术水准
5. 极致    - 8000-20000字- 专著级别，全面彻底

请输入选项（1-5）：
`;

// 字数选择提示
export const askWordCount = `
请选择具体字数（在选定深度的范围内）：

输入具体字数，或输入 0 使用默认字数：
`;

// 轮次选择提示
export const askRounds = `
请选择讨论轮次数量：

建议：
- 简单议题：2-3轮
- 一般议题：3-5轮
- 复杂议题：5-8轮

请输入轮次数量：
`;

// 角色数量选择提示
export const askRoleCount = `
请选择参与讨论的角色数量：

注意：
- 最少2个角色
- 最多10个角色
- 角色越多，讨论越全面，但耗时越长

请输入角色数量：
`;

// 讨论模式选择提示（用于"自己决定"模式）
export const askModeSelection = `
【模式选择】请从以下讨论模式中选择：

一对一双向商量类：
1. 💬 双向自由对谈式 - 两人简单交换想法
2. ❓ 一问一答追问式 - 精准答疑，缩小信息差
3. 🔧 互补完善式 - 整合双方优势，补充漏洞

多人圆桌合议类：
4. 👥 圆桌自由研讨式 - 发散创意，广集观点
5. 🔄 轮值发言合议式 - 避免混乱，确保各方表达
6. 📋 分头立论再汇总式 - 分工覆盖多维度
7. ⚙️ 分工专项研讨式 - 严谨把控漏洞，适合PRD评审

正式对抗辩论类：
8. ⚔️ 标准正反方辩论赛制 - 非黑即白，明确立场
9. 🔍 质询答辩辩论制 - 审核方案，深挖漏洞
10. 🔺 三方三角辩论制 - 客观权衡利弊，折中结论
11. 🔄 驳论复盘辩论制 - 优化初步结论/方案

结构化议事决策类：
12. 🗳️ 提案表决式 - 多方案快速决策
13. 📊 问题拆解逐级研讨式 - 复杂问题逐层突破
14. ⚖️ 优缺点分列合议式 - 评估单一对象优劣

头脑风暴共创类：
15. 💡 发散头脑风暴式 - 收集大量创意
16. 🔗 创意接龙讨论式 - 迭代优化基础创意

多AI专属协同类：
17. 🤖 主AI牵头+副AI补位式 - 核心主导，快速落地
18. ⚡ 平行AI独立输出再整合式 - 多维度无干扰观点
19. 🎭 角色模拟合议式 - 多专业视角覆盖

请输入选项（1-19）：
`;

// 角色选择提示（用于"自己决定"模式）
export const askRoleSelection = `
【角色选择】请从以下角色类型中选择：

主持人类：
- host-neutral: 中立协调型
- host-efficiency: 效率优先型
- host-encouraging: 温和鼓励型
- host-strict: 严格控场型
- host-creative: 创意激发型

提案/立论类：
- proposer-logical: 逻辑严谨型
- proposer-innovative: 创新激进型
- proposer-practical: 务实可行型
- proposer-theoretical: 理论深度型
- proposer-experienced: 经验丰富型
- proposer-user-centric: 用户导向型

审查/质疑类：
- reviewer-detailed: 挑剔细节型
- reviewer-risk: 风险意识型
- reviewer-cost-benefit: 成本效益型
- reviewer-user: 用户导向型
- reviewer-technical: 技术可行型

补位/补充类：
- supplementer-comprehensive: 全面覆盖型
- supplementer-detailed: 细节丰富型
- supplementer-case-based: 案例驱动型
- supplementer-extended: 扩展思考型
- supplementer-practical: 实操落地型

总结类：
- summarizer-concise: 简明扼要型
- summarizer-systematic: 系统整合型
- summarizer-action: 行动导向型
- summarizer-consensus: 共识构建型

辩手/对抗类：
- debater-aggressive: 进攻型
- debater-defensive: 防守型
- debater-logical: 逻辑型
- debater-emotional: 情感型
- debater-balanced: 综合型

头脑风暴类：
- brainstormer-idea-generator: 点子王型
- brainstormer-critic: 批判型
- brainstormer-executor: 执行型
- brainstormer-user-voice: 用户型
- brainstormer-business: 商业型

请输入角色ID（多个角色用逗号分隔）：
`;

// 配置确认提示
export const confirmConfiguration = (config) => `
【配置确认】请确认以下配置：

📋 议题：${config.topic}
🎯 讨论模式：${config.mode?.name || '未选择'}
📊 输出深度：${config.depth?.name || '未选择'} (${config.depth?.wordRange || ''})
🔄 讨论轮次：${config.rounds || '未选择'}
👥 角色数量：${config.roleCount || '未选择'}

参与角色：
${config.roles?.map((r) => `  - ${r.name} (${r.roleType})`).join('\n') || '未配置'}

📄 输出格式：${config.outputFormat?.join(', ') || 'md, doc'}

是否确认并开始讨论？（yes/no）：
`;

// 讨论开始提示
export const discussionStarted = (config) => `
╔══════════════════════════════════════════════════════════════╗
║                     🚀 讨论开始                               ║
╚══════════════════════════════════════════════════════════════╝

议题：${config.topic}
模式：${config.mode?.name}
深度：${config.depth?.name}
轮次：${config.rounds}
角色：${config.roleCount}个

正在生成角色提示词...
`;

// 步骤执行提示
export const stepExecuting = (step, current, total) => `
【步骤 ${current}/${total}】${step.label}
${step.description}
`;

// 讨论完成提示
export const discussionCompleted = (result) => `
╔══════════════════════════════════════════════════════════════╗
║                  ✅ 讨论完成                                  ║
╚══════════════════════════════════════════════════════════════╝

📊 讨论统计：
- 总步骤：${result.totalSteps}
- 发言数量：${result.messages.length}
- 参与角色：${result.config.roleCount}个

💾 结果已自动保存
`;

// 导出提示
export const exportPrompt = `
【导出选项】

请选择导出格式：
1. 📄 Markdown (.md)
2. 📝 Word文档 (.docx)
3. 🌐 HTML页面 (.html)
4. 📋 纯文本 (.txt)
5. 全部导出

请输入选项（1-5）：
`;

// 导出成功提示
export const exportSuccess = (filePath) => `
✅ 导出成功！

文件路径：${filePath}

您可以：
- 查看文件内容
- 分享给团队成员
- 打印或存档
`;

// 错误提示
export const error = (message) => `
❌ 错误：${message}

请检查输入并重试，或输入 /help 查看帮助。
`;

// 警告提示
export const warning = (message) => `
⚠️ 警告：${message}
`;

// 信息提示
export const info = (message) => `
ℹ️ ${message}
`;

// 退出提示
export const goodbye = `
感谢使用多AI讨论系统！

希望这次讨论对您有所帮助。
期待下次再见！ 👋
`;

// 帮助信息
export const help = `
【帮助信息】

可用命令：
/help     - 显示此帮助信息
/modes    - 查看所有讨论模式
/roles    - 查看所有角色
/depths   - 查看所有深度级别
/config   - 查看当前配置
/start    - 开始讨论
/stop     - 停止讨论
/export   - 导出讨论结果
/quit     - 退出系统

【使用流程】
1. 输入议题
2. 选择执行方式（AI自主 / 自己决定）
3. 配置输出要求（深度、字数、轮次、角色数）
4. 确认配置
5. 开始讨论
6. 导出结果

【提示】
- 输入 /quit 可随时退出
- 讨论过程中输入 /stop 可停止
- 结果会自动保存为Markdown格式
`;

// 模式列表显示
export const showModes = (modes) => {
  let output = '\n【讨论模式列表】\n\n';
  const categories = {};

  modes.forEach((mode) => {
    if (!categories[mode.category]) {
      categories[mode.category] = [];
    }
    categories[mode.category].push(mode);
  });

  Object.entries(categories).forEach(([category, modeList]) => {
    output += `\n${category}：\n`;
    modeList.forEach((mode) => {
      output += `  ${mode.icon} ${mode.name}\n`;
      output += `     ${mode.description}\n`;
      output += `     角色范围：${mode.minRoles}-${mode.maxRoles}人\n`;
    });
  });

  return output;
};

// 角色列表显示
export const showRoles = (roles) => {
  let output = '\n【角色列表】\n\n';
  const categories = {};

  roles.forEach((role) => {
    if (!categories[role.category]) {
      categories[role.category] = [];
    }
    categories[role.category].push(role);
  });

  Object.entries(categories).forEach(([category, roleList]) => {
    output += `\n${category}：\n`;
    roleList.forEach((role) => {
      output += `  ${role.name}\n`;
      output += `     ID: ${role.id}\n`;
      output += `     ${role.description}\n`;
      output += `     优势：${role.strengths?.join(', ')}\n`;
    });
  });

  return output;
};

// 深度级别显示
export const showDepths = (depths) => {
  let output = '\n【深度级别列表】\n\n';

  depths.forEach((depth) => {
    output += `${depth.name}\n`;
    output += `  范围：${depth.wordRange.min}-${depth.wordRange.max}字\n`;
    output += `  描述：${depth.description}\n`;
    output += `  适用：${depth.suitableFor?.join(', ')}\n\n`;
  });

  return output;
};

// 当前配置显示
export const showConfig = (config) => `
【当前配置】

议题：${config.topic || '未设置'}
模式：${config.mode?.name || '未选择'}
深度：${config.depth?.name || '未选择'}
轮次：${config.rounds || '未设置'}
角色数：${config.roleCount || '未设置'}
执行方式：${config.executionMode || '未选择'}
输出格式：${config.outputFormat?.join(', ') || 'md, doc'}
`;

export default {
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
};
