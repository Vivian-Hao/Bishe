// services/knowledgeGraph.js
class KnowledgeGraphService {
  constructor() {
    // 1. 学科知识点图谱
    this.subjectKnowledge = {
      '数学': {
        '高中数学': ['函数与导数', '立体几何', '概率统计', '数列与极限'],
        '初中数学': ['代数基础', '几何证明', '函数概念', '数据分析'],
        '小学数学': ['计算能力', '应用题', '几何直观', '逻辑推理']
      },
      '英语': {
        '高中英语': ['阅读理解', '写作技巧', '语法高级', '听力训练'],
        '初中英语': ['基础语法', '词汇积累', '口语表达', '阅读技巧'],
        '小学英语': ['字母发音', '基础词汇', '简单对话', '兴趣培养']
      }
    };
    
    // 2. 教学能力与知识点关联
    this.skillKnowledgeMapping = {
      // 教学能力标签ID -> 适合的知识点
      101: ['函数与导数', '立体几何', '概率统计'], // 耐心细致 -> 复杂知识点
      106: ['代数基础', '几何证明', '函数概念'],    // 讲解清晰 -> 基础知识点
      114: ['计算能力', '应用题', '几何直观'],      // 因材施教 -> 个性化教学
      116: ['函数与导数', '立体几何', '概率统计']   // 解题能力强 -> 高难度知识点
    };
    
    // 3. 图谱关系权重
    this.relationWeights = {
      'requires': 0.8,      // A需要B
      'enhances': 0.7,      // A增强B
      'related_to': 0.6,    // A与B相关
      'optional': 0.3       // A可选B
    };
  }
  
  // 获取知识点向量
  getKnowledgeVector(knowledgePoints) {
    // 简化的向量表示（实际应用需要嵌入模型）
    const vector = {};
    knowledgePoints.forEach(point => {
      vector[point] = 1;
    });
    return vector;
  }
  
  // 计算知识点相似度
  calculateKnowledgeSimilarity(studentNeeds, teacherExpertise) {
    if (!studentNeeds || !teacherExpertise) return 0;
    
    const studentVector = this.getKnowledgeVector(studentNeeds);
    const teacherVector = this.getKnowledgeVector(teacherExpertise);
    
    // 计算余弦相似度（简化版）
    let dotProduct = 0;
    let studentNorm = 0;
    let teacherNorm = 0;
    
    for (const key in studentVector) {
      studentNorm += studentVector[key] * studentVector[key];
      if (teacherVector[key]) {
        dotProduct += studentVector[key] * teacherVector[key];
      }
    }
    
    for (const key in teacherVector) {
      teacherNorm += teacherVector[key] * teacherVector[key];
    }
    
    if (studentNorm === 0 || teacherNorm === 0) return 0;
    
    return dotProduct / (Math.sqrt(studentNorm) * Math.sqrt(teacherNorm));
  }
  
  // 根据教学能力推荐知识点
  recommendKnowledgeBySkills(teacherSkills) {
    const recommendedKnowledge = new Set();
    
    teacherSkills.forEach(skillId => {
      const knowledges = this.skillKnowledgeMapping[skillId] || [];
      knowledges.forEach(knowledge => recommendedKnowledge.add(knowledge));
    });
    
    return Array.from(recommendedKnowledge);
  }
  
  // 获取完整图谱信息（用于展示）
  getFullGraphInfo(subject, grade) {
    return {
      subject: subject,
      grade: grade,
      knowledgePoints: this.subjectKnowledge[subject]?.[grade] || [],
      recommendedSkills: this.getRecommendedSkills(subject, grade)
    };
  }
  
  // 获取推荐的教学能力
  getRecommendedSkills(subject, grade) {
    const skillMapping = {
      '高中数学': [101, 106, 116, 117, 119], // 耐心、讲解、解题、举一反三、错题分析
      '初中数学': [101, 106, 111, 114, 121], // 耐心、讲解、互动、因材施教、沟通
      '小学数学': [101, 103, 115, 122, 125]  // 耐心、鼓励、生动、情绪支持、激励
    };
    
    const key = `${subject}${grade}`.replace('小学', '').replace('初中', '').replace('高中', '');
    return skillMapping[key] || [];
  }
}

export default new KnowledgeGraphService();