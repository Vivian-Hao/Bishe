// utils/teachingTags.js

/**
 * 完整的教学能力标签体系
 */
const TEACHING_ABILITY_TAGS = {
  // 教学态度与责任心
  TA001: { id: 'TA001', name: '耐心细致', dimension: 'attitude', icon: '❤️' },
  TA002: { id: 'TA002', name: '责任心强', dimension: 'attitude', icon: '✅' },
  TA003: { id: 'TA003', name: '积极鼓励', dimension: 'attitude', icon: '🎉' },
  TA004: { id: 'TA004', name: '严格要求', dimension: 'attitude', icon: '🎯' },
  TA005: { id: 'TA005', name: '尊重学生', dimension: 'attitude', icon: '🤝' },
  
  // 知识传授能力
  KE001: { id: 'KE001', name: '讲解清晰', dimension: 'knowledge', icon: '📖' },
  KE002: { id: 'KE002', name: '深入浅出', dimension: 'knowledge', icon: '🔍' },
  KE003: { id: 'KE003', name: '重点突出', dimension: 'knowledge', icon: '📍' },
  KE004: { id: 'KE004', name: '知识渊博', dimension: 'knowledge', icon: '🧠' },
  KE005: { id: 'KE005', name: '举例生动', dimension: 'knowledge', icon: '💡' },
  
  // 教学风格
  ST001: { id: 'ST001', name: '互动性强', dimension: 'style', icon: '💬' },
  ST002: { id: 'ST002', name: '启发式教学', dimension: 'style', icon: '💭' },
  ST003: { id: 'ST003', name: '循序渐进', dimension: 'style', icon: '📈' },
  ST004: { id: 'ST004', name: '因材施教', dimension: 'style', icon: '🎨' },
  ST005: { id: 'ST005', name: '生动有趣', dimension: 'style', icon: '🎭' },
  
  // 问题解决
  PS001: { id: 'PS001', name: '解题能力强', dimension: 'problem', icon: '🔧' },
  PS002: { id: 'PS002', name: '举一反三', dimension: 'problem', icon: '🔄' },
  PS003: { id: 'PS003', name: '思维导图', dimension: 'problem', icon: '🗺️' },
  PS004: { id: 'PS004', name: '错题分析', dimension: 'problem', icon: '📝' },
  PS005: { id: 'PS005', name: '应变灵活', dimension: 'problem', icon: '🎪' },
  
  // 沟通能力
  CO001: { id: 'CO001', name: '沟通亲和', dimension: 'communication', icon: '💬' },
  CO002: { id: 'CO002', name: '情绪支持', dimension: 'communication', icon: '🤗' },
  CO003: { id: 'CO003', name: '家校沟通', dimension: 'communication', icon: '🏠' },
  CO004: { id: 'CO004', name: '学习规划', dimension: 'communication', icon: '📅' },
  CO005: { id: 'CO005', name: '激励引导', dimension: 'communication', icon: '🚀' }
};

/**
 * 按维度分类的标签
 */
const TAGS_BY_DIMENSION = {
  attitude: ['TA001', 'TA002', 'TA003', 'TA004', 'TA005'],
  knowledge: ['KE001', 'KE002', 'KE003', 'KE004', 'KE005'],
  style: ['ST001', 'ST002', 'ST003', 'ST004', 'ST005'],
  problem: ['PS001', 'PS002', 'PS003', 'PS004', 'PS005'],
  communication: ['CO001', 'CO002', 'CO003', 'CO004', 'CO005']
};

/**
 * 获取所有标签
 */
const getAllTags = () => {
  return Object.values(TEACHING_ABILITY_TAGS);
};

/**
 * 按维度获取标签
 */
const getTagsByDimension = (dimension) => {
  return TAGS_BY_DIMENSION[dimension]?.map(tagId => TEACHING_ABILITY_TAGS[tagId]) || [];
};

/**
 * 获取随机标签（用于模拟数据）
 */
const getRandomTags = (count = 3) => {
  const allTags = getAllTags();
  const shuffled = [...allTags].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * 获取标签信息
 */
const getTagInfo = (tagId) => {
  return TEACHING_ABILITY_TAGS[tagId] || { id: tagId, name: '未知标签', dimension: 'other', icon: '❓' };
};

module.exports = {
  TEACHING_ABILITY_TAGS,
  TAGS_BY_DIMENSION,
  getAllTags,
  getTagsByDimension,
  getRandomTags,
  getTagInfo
};