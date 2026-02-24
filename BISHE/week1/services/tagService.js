// services/tagService.js

class TagService {
  constructor() {
    // 原有学科标签（1-25）
    this.tags = [
      // 学科标签
      { id: 1, name: '数学', category: 'subject', hot: 95 },
      { id: 2, name: '英语', category: 'subject', hot: 90 },
      { id: 3, name: '语文', category: 'subject', hot: 85 },
      { id: 4, name: '物理', category: 'subject', hot: 80 },
      { id: 5, name: '化学', category: 'subject', hot: 78 },
      { id: 6, name: '生物', category: 'subject', hot: 75 },
      { id: 7, name: '历史', category: 'subject', hot: 72 },
      { id: 8, name: '地理', category: 'subject', hot: 70 },
      { id: 9, name: '政治', category: 'subject', hot: 68 },
      { id: 10, name: '科学', category: 'subject', hot: 65 },
      
      // 年级标签
      { id: 11, name: '小学', category: 'grade', hot: 82 },
      { id: 12, name: '初中', category: 'grade', hot: 88 },
      { id: 13, name: '高中', category: 'grade', hot: 85 },
      { id: 14, name: '大学', category: 'grade', hot: 70 },
      
      // 教师类型标签
      { id: 15, name: '经验丰富', category: 'teacher_type', hot: 89 },
      { id: 16, name: '活泼型', category: 'teacher_type', hot: 78 },
      { id: 17, name: '耐心型', category: 'teacher_type', hot: 86 },
      { id: 18, name: '严格型', category: 'teacher_type', hot: 74 },
      { id: 19, name: '温柔型', category: 'teacher_type', hot: 79 },
      { id: 20, name: '幽默型', category: 'teacher_type', hot: 81 },
      { id: 21, name: '内向细心', category: 'teacher_type', hot: 72 },
      { id: 22, name: '外向开朗', category: 'teacher_type', hot: 83 },
      { id: 23, name: '感性热情', category: 'teacher_type', hot: 76 },
      { id: 24, name: '理性逻辑', category: 'teacher_type', hot: 84 },
      { id: 25, name: '提分快', category: 'teacher_type', hot: 90 }
    ];
    
    // 🔥 新增教学能力标签（101-125）
    this.teachingAbilityTags = [
      // 教学态度与责任心
      { id: 101, name: '耐心细致', category: 'teaching_ability', dimension: 'attitude', hot: 88 },
      { id: 102, name: '责任心强', category: 'teaching_ability', dimension: 'attitude', hot: 85 },
      { id: 103, name: '积极鼓励', category: 'teaching_ability', dimension: 'attitude', hot: 82 },
      { id: 104, name: '严格要求', category: 'teaching_ability', dimension: 'attitude', hot: 80 },
      { id: 105, name: '尊重学生', category: 'teaching_ability', dimension: 'attitude', hot: 78 },
      
      // 知识传授能力
      { id: 106, name: '讲解清晰', category: 'teaching_ability', dimension: 'knowledge', hot: 92 },
      { id: 107, name: '深入浅出', category: 'teaching_ability', dimension: 'knowledge', hot: 90 },
      { id: 108, name: '重点突出', category: 'teaching_ability', dimension: 'knowledge', hot: 87 },
      { id: 109, name: '知识渊博', category: 'teaching_ability', dimension: 'knowledge', hot: 85 },
      { id: 110, name: '举例生动', category: 'teaching_ability', dimension: 'knowledge', hot: 83 },
      
      // 教学风格
      { id: 111, name: '互动性强', category: 'teaching_ability', dimension: 'style', hot: 89 },
      { id: 112, name: '启发式教学', category: 'teaching_ability', dimension: 'style', hot: 86 },
      { id: 113, name: '循序渐进', category: 'teaching_ability', dimension: 'style', hot: 84 },
      { id: 114, name: '因材施教', category: 'teaching_ability', dimension: 'style', hot: 91 },
      { id: 115, name: '生动有趣', category: 'teaching_ability', dimension: 'style', hot: 88 },
      
      // 问题解决
      { id: 116, name: '解题能力强', category: 'teaching_ability', dimension: 'problem', hot: 87 },
      { id: 117, name: '举一反三', category: 'teaching_ability', dimension: 'problem', hot: 85 },
      { id: 118, name: '思维导图', category: 'teaching_ability', dimension: 'problem', hot: 82 },
      { id: 119, name: '错题分析', category: 'teaching_ability', dimension: 'problem', hot: 84 },
      { id: 120, name: '应变灵活', category: 'teaching_ability', dimension: 'problem', hot: 81 },
      
      // 沟通能力
      { id: 121, name: '沟通亲和', category: 'teaching_ability', dimension: 'communication', hot: 86 },
      { id: 122, name: '情绪支持', category: 'teaching_ability', dimension: 'communication', hot: 83 },
      { id: 123, name: '家校沟通', category: 'teaching_ability', dimension: 'communication', hot: 80 },
      { id: 124, name: '学习规划', category: 'teaching_ability', dimension: 'communication', hot: 85 },
      { id: 125, name: '激励引导', category: 'teaching_ability', dimension: 'communication', hot: 82 }
    ];
    
    // 合并所有标签
    this.allTags = [...this.tags, ...this.teachingAbilityTags];
    
    // 用户选择的标签（使用localStorage模拟）
    this.userSelectedTags = this.loadUserSelectedTags();
  }

  // ========== 原有方法 ==========
  
  // 获取所有标签
  getAllTags() {
    return this.allTags;
  }

  // 根据ID获取标签
  getTagById(tagId) {
    return this.allTags.find(tag => tag.id === tagId);
  }

  // 根据名称获取标签
  getTagByName(name) {
    return this.allTags.find(tag => tag.name === name);
  }

  // 根据分类获取标签
  getTagsByCategory(category) {
    return this.allTags.filter(tag => tag.category === category);
  }

  // 获取热门标签
  getHotTags(limit = 12) {
    return [...this.allTags]
      .sort((a, b) => b.hot - a.hot)
      .slice(0, limit);
  }

  // 筛选教师根据标签
  filterTeachersByTags(teachers, tagIds) {
    if (!tagIds || tagIds.length === 0) return teachers;
    
    return teachers.filter(teacher => {
      if (!teacher.tags || !Array.isArray(teacher.tags)) return false;
      // 至少匹配一个标签
      return tagIds.some(tagId => teacher.tags.includes(tagId));
    });
  }

  // 根据标签获取相关教师
  getTeachersByTag(tagId, teachers, limit = 10) {
    const filteredTeachers = teachers.filter(teacher => 
      teacher.tags && teacher.tags.includes(tagId)
    );
    return filteredTeachers.slice(0, limit);
  }

  // 用户标签选择相关
  toggleTagSelection(tagId) {
    const index = this.userSelectedTags.indexOf(tagId);
    if (index > -1) {
      this.userSelectedTags.splice(index, 1);
    } else {
      if (this.userSelectedTags.length < 5) {
        this.userSelectedTags.push(tagId);
      }
    }
    this.saveUserSelectedTags();
  }

  // 获取用户选择的标签详情
  getUserSelectedTagsDetail() {
    return this.userSelectedTags
      .map(tagId => this.getTagById(tagId))
      .filter(tag => tag);
  }

  // 清空用户选择的标签
  clearUserSelectedTags() {
    this.userSelectedTags = [];
    this.saveUserSelectedTags();
  }

  // 保存用户选择的标签到本地存储
  saveUserSelectedTags() {
    try {
      wx.setStorageSync('user_selected_tags', this.userSelectedTags);
    } catch (error) {
      console.error('保存用户标签失败:', error);
    }
  }

  // 从本地存储加载用户选择的标签
  loadUserSelectedTags() {
    try {
      return wx.getStorageSync('user_selected_tags') || [];
    } catch (error) {
      console.error('加载用户标签失败:', error);
      return [];
    }
  }

  // ========== 🔥 新增方法 ==========
  
  // 获取教学能力标签
  getTeachingAbilityTags() {
    return this.teachingAbilityTags;
  }

  // 按维度获取教学能力标签
  getTagsByDimension(dimension) {
    return this.teachingAbilityTags.filter(tag => tag.dimension === dimension);
  }

  // 获取热门教学能力标签
  getHotTeachingTags(limit = 8) {
    return [...this.teachingAbilityTags]
      .sort((a, b) => b.hot - a.hot)
      .slice(0, limit);
  }

  // 计算教师标签匹配度
  calculateTeacherMatchScore(teacher, studentTagIds) {
    if (!teacher.tags || teacher.tags.length === 0) return 0;
    if (!studentTagIds || studentTagIds.length === 0) return 0;
    
    // 找到匹配的标签
    const matchedTags = teacher.tags.filter(tagId => 
      studentTagIds.includes(tagId)
    );
    
    // 计算匹配度（0-100）
    const matchRatio = matchedTags.length / studentTagIds.length;
    return Math.round(matchRatio * 100);
  }

  // 获取标签的显示名称
  getTagDisplayName(tagId) {
    const tag = this.getTagById(tagId);
    return tag ? tag.name : `标签${tagId}`;
  }

  // 批量获取标签名称
  getTagNames(tagIds) {
    if (!tagIds || !Array.isArray(tagIds)) return [];
    return tagIds.map(id => this.getTagDisplayName(id));
  }

  // 获取标签分类统计
  getTagCategoryStats() {
    const stats = {};
    this.allTags.forEach(tag => {
      if (!stats[tag.category]) {
        stats[tag.category] = 0;
      }
      stats[tag.category]++;
    });
    return stats;
  }
}

// 导出单例
const tagService = new TagService();
export default tagService;