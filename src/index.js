/**
 * 多AI讨论Skill - 主入口
 * 提供简洁的API接口
 */

import { MultiAIDebateSkill } from './skill.js';
import { getModeById, getAllModes, getModeCategories } from './config/discussionModes.js';
import { getDepthConfig, getAllDepths } from './config/outputDepth.js';
import { getSoulById, getSoulsByRoleType, getAllSouls } from './config/soulPresets.js';
import { PHASES, ROLES, MESSAGE_TYPES } from './config/constants.js';

// 导出主类
export { MultiAIDebateSkill };

// 导出配置
export const Config = {
  getModeById,
  getAllModes,
  getModeCategories,
  getDepthConfig,
  getAllDepths,
  getSoulById,
  getSoulsByRoleType,
  getAllSouls,
};

// 导出常量
export const Constants = {
  PHASES,
  ROLES,
  MESSAGE_TYPES,
};

// 默认导出
export default {
  MultiAIDebateSkill,
  Config,
  Constants,
};
