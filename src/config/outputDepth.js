/**
 * 输出深度配置
 * 定义讨论输出的详细程度
 */

export const OUTPUT_DEPTH = {
  brief: {
    id: 'brief',
    name: '简短讨论',
    charRange: '50-150字',
    description: '快速结论，适合简单议题',
    instruction: `请用简洁的语言回答，控制在50-150字以内。
要求：
- 一句话表达核心观点
- 可以有一个补充说明
- 不展开详细论证
- 直击要害，不废话`,
  },
  normal: {
    id: 'normal',
    name: '深入讨论',
    charRange: '200-500字',
    description: '平衡深度与效率，适合大多数场景',
    instruction: `请用适中的长度回答，控制在200-500字以内。
要求：
- 清晰表达核心观点
- 给出支撑理由（2-3个要点）
- 可以有一个简短案例
- 逻辑清晰，层次分明`,
  },
  detailed: {
    id: 'detailed',
    name: '详细研究',
    charRange: '800-2000字',
    description: '全面分析，适合复杂议题',
    instruction: `请详细深入地回答，控制在800-2000字以内。
要求：
- 系统性地分析问题
- 多个维度的深度论证
- 引用数据和案例支撑
- 分析风险和不确定性
- 给出前瞻性思考
- 可以使用结构化表达`,
  },
};

export const getDepthConfig = (depthId) => OUTPUT_DEPTH[depthId] || OUTPUT_DEPTH.normal;
export const getAllDepths = () => Object.values(OUTPUT_DEPTH);
