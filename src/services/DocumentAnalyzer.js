/**
 * 多AI讨论Skill - 文档分析服务
 * 分析PRD文档并推荐合适的讨论配置
 */

import fs from 'fs-extra';
import path from 'path';

export class DocumentAnalyzer {
  constructor() {
    this.prdKeywords = [
      '需求', '功能', '用户', '场景', '流程', '接口', '设计', '原型',
      'PRD', '产品', '文档', '规格', '说明', '定义', '目标',
      'requirement', 'feature', 'user', 'scenario', 'flow', 'api', 'design',
    ];
    
    this.techKeywords = [
      '技术', '架构', '数据库', '接口', 'API', '性能', '安全', '部署',
      'technology', 'architecture', 'database', 'performance', 'security',
    ];
    
    this.businessKeywords = [
      '商业', '市场', '用户', '收入', '成本', '竞品', '策略',
      'business', 'market', 'revenue', 'cost', 'competitor', 'strategy',
    ];
  }

  /**
   * 分析文档
   * @param {string} filePath - 文档路径
   * @returns {Object} 分析结果
   */
  async analyzeDocument(filePath) {
    try {
      const content = await this._readDocument(filePath);
      const stats = this._analyzeContent(content);
      const recommendations = this._generateRecommendations(stats);
      
      return {
        filePath,
        fileName: path.basename(filePath),
        isPRD: stats.isPRD,
        confidence: stats.confidence,
        documentType: stats.documentType,
        stats,
        recommendations,
        summary: this._generateSummary(stats),
      };
    } catch (error) {
      throw new Error(`文档分析失败: ${error.message}`);
    }
  }

  /**
   * 读取文档内容
   */
  async _readDocument(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.md' || ext === '.txt' || ext === '.doc') {
      return await fs.readFile(filePath, 'utf-8');
    } else if (ext === '.json') {
      const data = await fs.readJson(filePath);
      return JSON.stringify(data, null, 2);
    } else {
      // 尝试作为文本读取
      try {
        return await fs.readFile(filePath, 'utf-8');
      } catch {
        throw new Error(`不支持的文件格式: ${ext}`);
      }
    }
  }

  /**
   * 分析内容
   */
  _analyzeContent(content) {
    const text = content.toLowerCase();
    const words = text.split(/\s+/);
    
    // 统计关键词出现次数
    const prdMatches = this._countKeywords(text, this.prdKeywords);
    const techMatches = this._countKeywords(text, this.techKeywords);
    const businessMatches = this._countKeywords(text, this.businessKeywords);
    
    const totalWords = words.length;
    const prdDensity = prdMatches / totalWords;
    const techDensity = techMatches / totalWords;
    const businessDensity = businessMatches / totalWords;
    
    // 判断是否为PRD
    const isPRD = prdDensity > 0.01 || prdMatches > 10;
    const confidence = Math.min(prdDensity * 100, 100);
    
    // 判断文档类型
    let documentType = 'general';
    if (techDensity > businessDensity && techDensity > 0.005) {
      documentType = 'technical';
    } else if (businessDensity > techDensity && businessDensity > 0.005) {
      documentType = 'business';
    } else if (isPRD) {
      documentType = 'prd';
    }
    
    // 提取关键信息
    const sections = this._extractSections(content);
    const requirements = this._extractRequirements(content);
    
    return {
      totalWords,
      prdMatches,
      techMatches,
      businessMatches,
      prdDensity,
      techDensity,
      businessDensity,
      isPRD,
      confidence,
      documentType,
      sections,
      requirements,
    };
  }

  /**
   * 统计关键词
   */
  _countKeywords(text, keywords) {
    let count = 0;
    keywords.forEach((keyword) => {
      const regex = new RegExp(keyword, 'gi');
      const matches = text.match(regex);
      if (matches) {
        count += matches.length;
      }
    });
    return count;
  }

  /**
   * 提取文档结构
   */
  _extractSections(content) {
    const sections = [];
    const lines = content.split('\n');
    
    lines.forEach((line) => {
      // 匹配Markdown标题
      const match = line.match(/^(#{1,3})\s+(.+)$/);
      if (match) {
        sections.push({
          level: match[1].length,
          title: match[2].trim(),
        });
      }
    });
    
    return sections;
  }

  /**
   * 提取需求
   */
  _extractRequirements(content) {
    const requirements = [];
    const lines = content.split('\n');
    
    lines.forEach((line) => {
      // 匹配常见的需求描述格式
      const patterns = [
        /^(?:需求|功能|要求)\s*[:：]\s*(.+)$/i,
        /^(?:用户|系统)\s*(?:需要|应该|必须)\s*(.+)$/i,
        /^(?:支持|实现|提供)\s*(.+)$/i,
      ];
      
      patterns.forEach((pattern) => {
        const match = line.match(pattern);
        if (match) {
          requirements.push(match[1].trim());
        }
      });
    });
    
    return requirements.slice(0, 20); // 最多返回20个
  }

  /**
   * 生成推荐配置
   */
  _generateRecommendations(stats) {
    const recommendations = {
      mode: null,
      roles: [],
      depth: 'normal',
      reason: '',
    };

    if (stats.isPRD) {
      // PRD文档推荐使用分工专项研讨式
      recommendations.mode = {
        id: 'specialized',
        name: '分工专项研讨式',
        description: '严谨把控漏洞，适合PRD评审',
      };
      
      recommendations.roles = [
        { roleType: 'host', label: '主持人', reason: '控场协调' },
        { roleType: 'proposer', label: '立论方', reason: '提出基础方案' },
        { roleType: 'supplementer', label: '补漏方', reason: '补充未覆盖细节' },
        { roleType: 'critic', label: '挑错方', reason: '排查漏洞风险' },
        { roleType: 'summarizer', label: '总结方', reason: '整合输出最终版本' },
      ];
      
      recommendations.depth = 'detailed';
      recommendations.reason = '检测到PRD文档，推荐使用PRD评审模式进行专业审查';
    } else if (stats.documentType === 'technical') {
      recommendations.mode = {
        id: 'ai-expert-panel',
        name: '角色模拟合议式',
        description: '多专业视角覆盖',
      };
      
      recommendations.roles = [
        { roleType: 'main-ai', label: '主AI', reason: '分配角色、汇总整合' },
        { roleType: 'expert-tech', label: '技术专家AI', reason: '技术视角' },
        { roleType: 'expert-risk', label: '风险专家AI', reason: '风险视角' },
      ];
      
      recommendations.reason = '检测到技术文档，推荐使用专家合议模式';
    } else if (stats.documentType === 'business') {
      recommendations.mode = {
        id: 'pros-cons',
        name: '优缺点分列合议式',
        description: '评估单一对象优劣',
      };
      
      recommendations.roles = [
        { roleType: 'host', label: '主持人', reason: '主持讨论' },
        { roleType: 'pros-side', label: '优点方', reason: '罗列优点' },
        { roleType: 'cons-side', label: '缺点方', reason: '罗列缺点' },
        { roleType: 'neutral', label: '综合方', reason: '给出结论' },
      ];
      
      recommendations.reason = '检测到商业文档，推荐使用优缺点分析模式';
    } else {
      recommendations.mode = {
        id: 'roundtable-free',
        name: '圆桌自由研讨式',
        description: '发散创意，广集观点',
      };
      
      recommendations.roles = [
        { roleType: 'host', label: '主持人', reason: '协调讨论' },
        { roleType: 'member', label: '成员', reason: '参与讨论' },
      ];
      
      recommendations.reason = '通用文档，推荐使用圆桌讨论模式';
    }

    return recommendations;
  }

  /**
   * 生成摘要
   */
  _generateSummary(stats) {
    const parts = [];
    
    parts.push(`文档分析完成。`);
    parts.push(`共 ${stats.totalWords} 个词。`);
    
    if (stats.isPRD) {
      parts.push(`检测到PRD文档特征（置信度: ${stats.confidence.toFixed(1)}%）。`);
      parts.push(`发现 ${stats.requirements.length} 个需求点。`);
    } else {
      parts.push(`文档类型: ${stats.documentType}。`);
    }
    
    return parts.join('');
  }

  /**
   * 获取推荐的Soul
   */
  getRecommendedSouls(roleType, documentType) {
    const recommendations = {
      host: ['host-neutral', 'host-efficiency'],
      proposer: ['proposer-logical', 'proposer-practical'],
      reviewer: ['reviewer-detailed', 'reviewer-risk'],
      supplementer: ['supplementer-comprehensive', 'supplementer-detailed'],
      summarizer: ['summarizer-systematic', 'summarizer-action'],
      debater: ['debater-logical', 'debater-balanced'],
      brainstormer: ['brainstormer-idea-generator', 'brainstormer-critic'],
    };

    // 根据文档类型调整
    if (documentType === 'technical') {
      recommendations.proposer = ['proposer-theoretical', 'proposer-logical'];
      recommendations.reviewer = ['reviewer-technical', 'reviewer-detailed'];
    } else if (documentType === 'business') {
      recommendations.proposer = ['proposer-user-centric', 'proposer-practical'];
      recommendations.reviewer = ['reviewer-cost-benefit', 'reviewer-user'];
    }

    return recommendations[roleType] || recommendations.proposer;
  }
}

export default DocumentAnalyzer;
