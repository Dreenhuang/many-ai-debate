/**
 * 多AI讨论Skill - 输出深度配置
 * 定义不同深度级别的字数范围和质量标准
 * 版本：2.0 - 与项目最新内容同步
 */

// 输出深度配置
export const OUTPUT_DEPTH = {
  // 简要 - 适合快速讨论、头脑风暴
  brief: {
    id: 'brief',
    name: '简要',
    description: '快速概述，核心要点',
    wordRange: { min: 200, max: 500 },
    defaultWords: 300,
    quality: '概括性输出，抓住核心要点',
    suitableFor: ['头脑风暴', '快速讨论', '初步探讨'],
    instruction: '请简要输出，抓住核心要点，不要展开细节。字数控制在200-500字之间。',
  },

  // 标准 - 适合一般讨论
  normal: {
    id: 'normal',
    name: '标准',
    description: '标准深度，完整论述',
    wordRange: { min: 500, max: 1500 },
    defaultWords: 800,
    quality: '完整论述，逻辑清晰，有论据支撑',
    suitableFor: ['一般讨论', '方案评审', '决策支持'],
    instruction: '请进行标准深度的输出，完整论述观点，提供必要的论据和逻辑支撑。字数控制在500-1500字之间。',
  },

  // 详细 - 适合深度分析
  detailed: {
    id: 'detailed',
    name: '详细',
    description: '深度分析，全面展开',
    wordRange: { min: 1500, max: 3000 },
    defaultWords: 2000,
    quality: '深度分析，全面展开，多维度论证',
    suitableFor: ['深度分析', 'PRD评审', '战略讨论'],
    instruction: '请进行详细深度的输出，全面展开论述，从多个维度进行论证，提供充分的细节和案例。字数控制在1500-3000字之间。',
  },

  // 深度 - 适合专业研究
  deep: {
    id: 'deep',
    name: '深度',
    description: '专业深度，学术水准',
    wordRange: { min: 3000, max: 8000 },
    defaultWords: 5000,
    quality: '专业深度，学术水准，引用理论框架',
    suitableFor: ['专业研究', '学术讨论', '深度评审'],
    instruction: '请进行专业深度的输出，达到学术水准，引用相关理论框架，进行系统性分析和论证。字数控制在3000-8000字之间。',
  },

  // 极致 - 适合专著级别
  extreme: {
    id: 'extreme',
    name: '极致',
    description: '专著级别，全面彻底',
    wordRange: { min: 8000, max: 20000 },
    defaultWords: 10000,
    quality: '专著级别，全面彻底，构建完整体系',
    suitableFor: ['专著撰写', '全面复盘', '体系构建'],
    instruction: '请进行极致深度的输出，达到专著级别，全面彻底地论述，构建完整的知识体系和理论框架。字数控制在8000-20000字之间。',
  },
};

// 获取所有深度级别
export const getAllDepths = () => Object.values(OUTPUT_DEPTH);

// 根据ID获取深度配置
export const getDepthById = (id) => OUTPUT_DEPTH[id];

// 获取深度名称映射
export const getDepthNames = () => {
  const names = {};
  Object.values(OUTPUT_DEPTH).forEach((depth) => {
    names[depth.id] = depth.name;
  });
  return names;
};

// 获取默认深度
export const getDefaultDepth = () => OUTPUT_DEPTH.normal;

// 验证字数是否在范围内
export const validateWordCount = (depthId, wordCount) => {
  const depth = OUTPUT_DEPTH[depthId];
  if (!depth) return { valid: false, message: '无效的深度级别' };

  if (wordCount < depth.wordRange.min || wordCount > depth.wordRange.max) {
    return {
      valid: false,
      message: `字数必须在 ${depth.wordRange.min}-${depth.wordRange.max} 之间`,
    };
  }

  return { valid: true, message: '字数符合要求' };
};

// 获取深度级别的提示词
export const getDepthInstruction = (depthId, customWordCount) => {
  const depth = OUTPUT_DEPTH[depthId];
  if (!depth) return OUTPUT_DEPTH.normal.instruction;

  if (customWordCount) {
    return `请进行${depth.name}深度的输出。字数控制在${customWordCount}字左右。${depth.quality}`;
  }

  return depth.instruction;
};

// 获取字数范围提示
export const getWordRangeHint = (depthId) => {
  const depth = OUTPUT_DEPTH[depthId];
  if (!depth) return '';
  return `${depth.wordRange.min}-${depth.wordRange.max}字`;
};

// 深度级别列表（用于UI展示）
export const depthList = [
  { id: 'brief', name: '简要', range: '200-500字', description: '快速概述' },
  { id: 'normal', name: '标准', range: '500-1500字', description: '完整论述' },
  { id: 'detailed', name: '详细', range: '1500-3000字', description: '深度分析' },
  { id: 'deep', name: '深度', range: '3000-8000字', description: '专业水准' },
  { id: 'extreme', name: '极致', range: '8000-20000字', description: '专著级别' },
];

export default OUTPUT_DEPTH;
