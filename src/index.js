/**
 * 多AI讨论Skill - 主入口文件
 * 版本：2.0.0
 */

// 导出核心类
export { ManyAIDebateSkill, debateSkill } from './skill.js';

// 导出引擎
export { DebateEngine } from './engine/DebateEngine.js';

// 导出配置
export {
  DISCUSSION_MODES,
  getAllModes,
  getModeById,
  getModesByCategory,
  getModeCategories,
  PRD_REVIEW_MODE,
} from './config/discussionModes.js';

export {
  soulPresets,
  getAllSouls,
  getSoulById,
  getRandomSoul,
  getSoulPresets,
  getSoulsByRoleType,
  getRoleTypeCount,
  getTotalSoulCount,
  roleTypeNames,
} from './config/soulPresets.js';

export {
  OUTPUT_DEPTH,
  getAllDepths,
  getDepthById,
  getDefaultDepth,
  validateWordCount,
  getDepthInstruction,
  depthList,
} from './config/outputDepth.js';

// 导出服务
export { ExportService } from './services/ExportService.js';
export { DocumentAnalyzer } from './services/DocumentAnalyzer.js';

// 导出CLI
export { CLI } from './cli/index.js';

// 版本信息
export const VERSION = '2.0.0';
export const NAME = '多AI讨论系统';
export const DESCRIPTION = '通过多个AI角色的协作讨论，获得更深入、全面的分析和建议';

// 默认导出
export { debateSkill as default } from './skill.js';
