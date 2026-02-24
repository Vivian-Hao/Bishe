// services/teacherService.js

// 引入标签服务和位置服务
import tagService from './tagService.js';
import locationService from './locationService.js';

// 教师服务 - 包含原有功能和新匹配算法
class TeacherService {
  constructor() {
    // 初始化模拟数据（已添加tags和location字段）
    this.teachers = [
      {
        id: 'teacher_1',
        name: '张老师',
        subject: '数学',
        experience: 5,
        rating: 4.8,
        reviewCount: 128,
        price: 150,
        distance: 1.2,
        // 🔥 修改：添加教学能力标签（101-125）
        tags: [1, 13, 15, 21, 101, 106, 114, 116], // 数学+高中+经验丰富+内向细心+耐心细致+讲解清晰+因材施教+解题能力强
        introduction: '拥有多年教学经验，擅长因材施教，能够根据学生的学习特点制定个性化教学方案。注重培养学生的逻辑思维能力和解题技巧。',
        teachingExperience: '曾任某重点中学数学教师，连续三年获得优秀教师称号。擅长初中、高中数学教学，对高考数学有深入研究。',
        education: '北京师范大学数学系硕士',
        certificates: ['教师资格证', '优秀教师证书'],
        teachTypes: ['线下面授', '线上授课'],
        availableTime: ['周一至周五 18:00-21:00', '周末 9:00-18:00'],
        phone: '13800138001',
        isVerified: true,
        createTime: '2024-01-01',
        updateTime: '2024-01-15',
        // 位置字段
        location: {
          latitude: 39.9042 + 0.03,
          longitude: 116.4074 + 0.02,
          address: '北京市海淀区中关村',
          area: '海淀区'
        },
        // 🔥 新增：教学能力评分
        abilityScores: [
          { tagId: 101, score: 4.8, evidence: '学生评价耐心细致' },
          { tagId: 106, score: 4.9, evidence: '讲解特别清晰' },
          { tagId: 114, score: 4.7, evidence: '个性化教学方案' },
          { tagId: 116, score: 4.9, evidence: '解题思路独特' },
          { tagId: 111, score: 4.5, evidence: '课堂互动频繁' }
        ]
      },
      {
        id: 'teacher_2',
        name: '李老师',
        subject: '英语',
        experience: 3,
        rating: 4.9,
        reviewCount: 95,
        price: 120,
        distance: 2.5,
        // 🔥 修改：添加教学能力标签
        tags: [2, 12, 16, 20, 115, 121, 107, 112], // 英语+初中+活泼型+幽默型+生动有趣+沟通亲和+深入浅出+启发式教学
        introduction: '注重培养学生的英语学习兴趣，课堂氛围轻松活泼。擅长通过情景教学法提高学生的口语表达能力。',
        teachingExperience: '英语专业八级，曾在美国留学一年，熟悉中美文化差异，能够帮助学生更好地理解英语语言环境。',
        education: '北京外国语大学英语系本科',
        certificates: ['教师资格证', '英语专业八级证书'],
        teachTypes: ['线下面授', '线上授课'],
        availableTime: ['周二至周四 17:00-20:00', '周六日 10:00-17:00'],
        phone: '13800138002',
        isVerified: true,
        createTime: '2024-01-10',
        updateTime: '2024-01-18',
        location: {
          latitude: 39.9042 - 0.02,
          longitude: 116.4074 + 0.03,
          address: '北京市朝阳区望京',
          area: '朝阳区'
        },
        // 🔥 新增：教学能力评分
        abilityScores: [
          { tagId: 115, score: 4.9, evidence: '课堂生动有趣' },
          { tagId: 121, score: 4.6, evidence: '沟通亲和力强' },
          { tagId: 107, score: 4.5, evidence: '善于化繁为简' },
          { tagId: 112, score: 4.7, evidence: '启发式教学' },
          { tagId: 110, score: 4.8, evidence: '举例生动形象' }
        ]
      },
      {
        id: 'teacher_3',
        name: '王老师',
        subject: '物理',
        experience: 8,
        rating: 4.7,
        reviewCount: 156,
        price: 180,
        distance: 3.1,
        // 🔥 修改：添加教学能力标签
        tags: [4, 13, 17, 24, 108, 117, 119, 124], // 物理+高中+耐心型+理性逻辑+重点突出+举一反三+错题分析+学习规划
        introduction: '专注于高中物理教学，帮助学生建立物理思维模型。擅长将复杂的物理概念转化为易于理解的生活实例。',
        teachingExperience: '物理竞赛金牌教练，所带学生多次在物理竞赛中获奖。对高考物理命题规律有深入研究。',
        education: '清华大学物理系博士',
        certificates: ['教师资格证', '物理竞赛教练证书'],
        teachTypes: ['线下面授'],
        availableTime: ['周一三五 19:00-21:00', '周日 14:00-18:00'],
        phone: '13800138003',
        isVerified: true,
        createTime: '2024-01-05',
        updateTime: '2024-01-20',
        location: {
          latitude: 39.9042 + 0.01,
          longitude: 116.4074 - 0.04,
          address: '北京市西城区金融街',
          area: '西城区'
        },
        // 🔥 新增：教学能力评分
        abilityScores: [
          { tagId: 108, score: 4.8, evidence: '重点突出明确' },
          { tagId: 117, score: 4.7, evidence: '举一反三能力强' },
          { tagId: 119, score: 4.9, evidence: '错题分析系统' },
          { tagId: 124, score: 4.8, evidence: '学习规划科学' },
          { tagId: 103, score: 4.6, evidence: '积极鼓励学生' }
        ]
      },
      {
        id: 'teacher_4',
        name: '赵老师',
        subject: '化学',
        experience: 4,
        rating: 4.6,
        reviewCount: 75,
        price: 140,
        distance: 1.8,
        // 🔥 修改：添加教学能力标签
        tags: [5, 12, 18, 23, 110, 111, 118, 122], // 化学+初中+严格型+感性热情+举例生动+互动性强+思维导图+情绪支持
        introduction: '实验教学专家，善于通过趣味实验激发学生学习兴趣，考点把握精准。',
        teachingExperience: '化学专业硕士，曾参与编写多本化学教材，教学经验丰富。',
        education: '北京大学化学系硕士',
        certificates: ['教师资格证', '化学实验安全证书'],
        teachTypes: ['线下面授', '线上授课'],
        availableTime: ['周一至周五 16:00-19:00', '周六 9:00-16:00'],
        phone: '13800138004',
        isVerified: true,
        createTime: '2024-01-12',
        updateTime: '2024-01-22',
        location: {
          latitude: 39.9042 - 0.03,
          longitude: 116.4074 - 0.02,
          address: '北京市东城区王府井',
          area: '东城区'
        },
        // 🔥 新增：教学能力评分
        abilityScores: [
          { tagId: 110, score: 4.8, evidence: '举例生动有趣' },
          { tagId: 111, score: 4.7, evidence: '互动性强' },
          { tagId: 118, score: 4.5, evidence: '思维导图教学' },
          { tagId: 122, score: 4.6, evidence: '情绪支持到位' },
          { tagId: 104, score: 4.4, evidence: '严格要求学生' }
        ]
      },
      {
        id: 'teacher_5',
        name: '刘老师',
        subject: '语文',
        experience: 6,
        rating: 4.5,
        reviewCount: 89,
        price: 130,
        distance: 2.3,
        // 🔥 修改：添加教学能力标签
        tags: [3, 11, 19, 21, 102, 109, 113, 125], // 语文+小学+温柔型+内向细心+责任心强+知识渊博+循序渐进+激励引导
        introduction: '小学语文教学专家，注重基础培养，善于引导学生阅读和写作。',
        teachingExperience: '小学语文特级教师，拥有丰富的低年级教学经验。',
        education: '首都师范大学中文系本科',
        certificates: ['教师资格证', '特级教师证书'],
        teachTypes: ['线下面授'],
        availableTime: ['周二至周六 15:00-20:00'],
        phone: '13800138005',
        isVerified: true,
        createTime: '2024-01-08',
        updateTime: '2024-01-25',
        location: {
          latitude: 39.9042 + 0.05,
          longitude: 116.4074 + 0.01,
          address: '北京市丰台区方庄',
          area: '丰台区'
        },
        // 🔥 新增：教学能力评分
        abilityScores: [
          { tagId: 102, score: 4.7, evidence: '责任心强' },
          { tagId: 109, score: 4.8, evidence: '知识渊博' },
          { tagId: 113, score: 4.6, evidence: '循序渐进教学' },
          { tagId: 125, score: 4.9, evidence: '激励引导有效' },
          { tagId: 101, score: 4.7, evidence: '耐心细致' }
        ]
      },
      // 新增更多教师
      {
        id: 'teacher_6',
        name: '陈老师',
        subject: '数学',
        experience: 7,
        rating: 4.9,
        reviewCount: 203,
        price: 200,
        distance: 4.2,
        tags: [1, 13, 15, 24, 106, 116, 117, 119], // 数学+高中+经验丰富+理性逻辑+讲解清晰+解题能力强+举一反三+错题分析
        introduction: '数学竞赛金牌教练，擅长高难度题目讲解，培养数学思维。',
        teachingExperience: '数学竞赛专家，所带学生多次获得国家级奖项。',
        education: '北京大学数学系博士',
        certificates: ['教师资格证', '数学竞赛教练证书'],
        teachTypes: ['线下面授', '线上授课'],
        availableTime: ['周一至周五 19:00-22:00', '周六 9:00-18:00'],
        phone: '13800138006',
        isVerified: true,
        createTime: '2024-01-15',
        updateTime: '2024-01-30',
        location: {
          latitude: 39.9042 - 0.01,
          longitude: 116.4074 + 0.05,
          address: '北京市朝阳区国贸',
          area: '朝阳区'
        },
        abilityScores: [
          { tagId: 106, score: 4.9, evidence: '讲解极其清晰' },
          { tagId: 116, score: 5.0, evidence: '解题能力顶尖' },
          { tagId: 117, score: 4.8, evidence: '举一反三能力强' },
          { tagId: 119, score: 4.7, evidence: '错题分析系统' },
          { tagId: 108, score: 4.8, evidence: '重点突出' }
        ]
      }
    ];
    

    // 🔥 新增：模拟学生数据（用于智能推荐）
    this.mockStudent = {
      id: 'student_001',
      name: '测试学生',
      grade: '高中',
      subjectFocus: '数学',
      expectedPrice: 180,
      tags: [101, 106, 114, 116], // 耐心细致、讲解清晰、因材施教、解题能力强
      location: {
        latitude: 39.9042,
        longitude: 116.4074
      },
      learningStyle: '需要详细讲解和大量练习',
      availability: ['周末全天', '平日晚上']
    };
  }

  // ========== 原有功能（保持不变）==========
  
  // 根据ID获取教师详情
  getTeacherById(id) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const teacher = this.teachers.find(t => t.id === id);
        if (teacher) {
          // 获取标签详细信息
          const tagDetails = teacher.tags.map(tagId => 
            tagService.getTagById(tagId)
          ).filter(tag => tag);
          
          resolve({
            success: true,
            data: {
              ...teacher,
              tagDetails // 添加标签详情
            }
          });
        } else {
          resolve({
            success: false,
            message: '未找到该教师信息',
            data: null
          });
        }
      }, 300);
    });
  }

  // 获取所有教师（不经过网络请求，直接返回）
  getAllTeachers() {
    return this.teachers;
  }

  // 获取教师列表（支持筛选和分页）
  getTeachers(filters = {}, page = 1, pageSize = 10) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let teachers = [...this.teachers];
        
        // 标签筛选
        if (filters.tagIds && filters.tagIds.length > 0) {
          teachers = tagService.filterTeachersByTags(teachers, filters.tagIds);
        }
        
        // 科目筛选
        if (filters.subject) {
          teachers = teachers.filter(t => t.subject === filters.subject);
        }
        
        // 年级筛选
        if (filters.grade) {
          const gradeTagIds = {
            '小学': [11],
            '初中': [12],
            '高中': [13],
            '大学': [14]
          };
          if (gradeTagIds[filters.grade]) {
            teachers = teachers.filter(t => 
              t.tags.some(tagId => gradeTagIds[filters.grade].includes(tagId))
            );
          }
        }
        
        // 价格范围筛选
        if (filters.minPrice) {
          teachers = teachers.filter(t => t.price >= filters.minPrice);
        }
        if (filters.maxPrice) {
          teachers = teachers.filter(t => t.price <= filters.maxPrice);
        }
        
        // 教学类型筛选
        if (filters.teachType) {
          teachers = teachers.filter(t => 
            t.teachTypes && t.teachTypes.includes(filters.teachType)
          );
        }
        
        // 简单排序
        if (filters.sortBy === 'rating') {
          teachers.sort((a, b) => b.rating - a.rating);
        } else if (filters.sortBy === 'price_low') {
          teachers.sort((a, b) => a.price - b.price);
        } else if (filters.sortBy === 'price_high') {
          teachers.sort((a, b) => b.price - a.price);
        } else if (filters.sortBy === 'experience') {
          teachers.sort((a, b) => b.experience - a.experience);
        } else if (filters.sortBy === 'distance') {
          teachers.sort((a, b) => {
            if (a.distance && b.distance) {
              return a.distance - b.distance;
            }
            return 0;
          });
        }
        
        // 🔥 新增：智能匹配排序
        if (filters.sortBy === 'match') {
          const student = this.getCurrentStudent();
          teachers = this.optimizeTeacherMatching(student, teachers, {
            weights: {
              tags: 0.4,
              distance: 0.2,
              rating: 0.25,
              price: 0.1,
              experience: 0.05
            }
          });
        }
        
        // 分页
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const pagedTeachers = teachers.slice(start, end);
        
        // 为每个教师添加标签详情
        const teachersWithTags = pagedTeachers.map(teacher => ({
          ...teacher,
          tagDetails: teacher.tags.map(tagId => 
            tagService.getTagById(tagId)
          ).filter(tag => tag)
        }));
        
        resolve({
          success: true,
          data: teachersWithTags,
          pagination: {
            page,
            pageSize,
            total: teachers.length,
            hasMore: end < teachers.length
          }
        });
      }, 500);
    });
  }

  // 搜索教师
  searchTeachers(keyword, filters = {}, page = 1, pageSize = 10) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = this.teachers.filter(teacher => {
          const nameMatch = teacher.name.includes(keyword);
          const subjectMatch = teacher.subject.includes(keyword);
          
          const tagMatch = teacher.tags.some(tagId => {
            const tag = tagService.getTagById(tagId);
            return tag && tag.name.includes(keyword);
          });
          
          return nameMatch || subjectMatch || tagMatch;
        });
        
        // 应用其他筛选条件
        if (filters.tagIds && filters.tagIds.length > 0) {
          results = tagService.filterTeachersByTags(results, filters.tagIds);
        }
        
        if (filters.subject) {
          results = results.filter(t => t.subject === filters.subject);
        }
        
        if (filters.sortBy) {
          if (filters.sortBy === 'rating') {
            results.sort((a, b) => b.rating - a.rating);
          } else if (filters.sortBy === 'price_low') {
            results.sort((a, b) => a.price - b.price);
          }
        }
        
        // 分页
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        results = results.slice(start, end);
        
        // 为每个教师添加标签详情
        const teachersWithTags = results.map(teacher => ({
          ...teacher,
          tagDetails: teacher.tags.map(tagId => 
            tagService.getTagById(tagId)
          ).filter(tag => tag)
        }));
        
        resolve({
          success: true,
          data: teachersWithTags,
          pagination: {
            page,
            pageSize,
            total: results.length,
            hasMore: results.length === pageSize
          }
        });
      }, 400);
    });
  }

  // 根据标签ID获取相关教师
  getTeachersByTag(tagId, limit = 10) {
    const teachers = tagService.getTeachersByTag(tagId, this.teachers, limit);
    return {
      success: true,
      data: teachers,
      tag: tagService.getTagById(tagId)
    };
  }

  // 获取附近教师
  async getNearbyTeachers(maxDistance = 5000, limit = 20) {
    try {
      const nearbyTeachers = await locationService.getNearbyTeachers(this.teachers, maxDistance);
      return nearbyTeachers.slice(0, limit);
    } catch (error) {
      console.error('获取附近教师失败:', error);
      return this.teachers.slice(0, limit);
    }
  }

  // 按距离排序教师
  async sortTeachersByDistance(teachers = null) {
    try {
      const teachersToSort = teachers || this.teachers;
      return await locationService.sortTeachersByDistance(teachersToSort);
    } catch (error) {
      console.error('按距离排序失败:', error);
      return teachersToSort;
    }
  }

  // 获取热门教师（按评分和评价数量）
  getHotTeachers(limit = 10) {
    return [...this.teachers]
      .sort((a, b) => {
        const scoreA = a.rating * Math.log(a.reviewCount + 1);
        const scoreB = b.rating * Math.log(b.reviewCount + 1);
        return scoreB - scoreA;
      })
      .slice(0, limit);
  }

  // 根据多个条件筛选教师
  async filterTeachersComplex(criteria) {
    let teachers = [...this.teachers];
    
    // 标签筛选
    if (criteria.tagIds && criteria.tagIds.length > 0) {
      teachers = tagService.filterTeachersByTags(teachers, criteria.tagIds);
    }
    
    // 科目筛选
    if (criteria.subject) {
      teachers = teachers.filter(t => t.subject === criteria.subject);
    }
    
    // 价格筛选
    if (criteria.minPrice) {
      teachers = teachers.filter(t => t.price >= criteria.minPrice);
    }
    if (criteria.maxPrice) {
      teachers = teachers.filter(t => t.price <= criteria.maxPrice);
    }
    
    // 评分筛选
    if (criteria.minRating) {
      teachers = teachers.filter(t => t.rating >= criteria.minRating);
    }
    
    // 经验筛选
    if (criteria.minExperience) {
      teachers = teachers.filter(t => t.experience >= criteria.minExperience);
    }
    
    // 教学类型筛选
    if (criteria.teachType) {
      teachers = teachers.filter(t => 
        t.teachTypes && t.teachTypes.includes(criteria.teachType)
      );
    }
    
    // 按距离排序
    if (criteria.sortBy === 'distance') {
      teachers = await this.sortTeachersByDistance(teachers);
    } else if (criteria.sortBy === 'rating') {
      teachers.sort((a, b) => b.rating - a.rating);
    } else if (criteria.sortBy === 'price_low') {
      teachers.sort((a, b) => a.price - b.price);
    } else if (criteria.sortBy === 'price_high') {
      teachers.sort((a, b) => b.price - a.price);
    }
    
    return teachers;
  }

  // 获取教师统计数据
  getTeacherStats() {
    const stats = {
      total: this.teachers.length,
      bySubject: {},
      byRating: {
        excellent: 0, // 4.5以上
        good: 0, // 4.0-4.5
        average: 0 // 4.0以下
      },
      byExperience: {
        junior: 0, // 3年以下
        mid: 0, // 3-5年
        senior: 0 // 5年以上
      }
    };
    
    this.teachers.forEach(teacher => {
      stats.bySubject[teacher.subject] = (stats.bySubject[teacher.subject] || 0) + 1;
      
      if (teacher.rating >= 4.5) {
        stats.byRating.excellent++;
      } else if (teacher.rating >= 4.0) {
        stats.byRating.good++;
      } else {
        stats.byRating.average++;
      }
      
      if (teacher.experience < 3) {
        stats.byExperience.junior++;
      } else if (teacher.experience <= 5) {
        stats.byExperience.mid++;
      } else {
        stats.byExperience.senior++;
      }
    });
    
    return stats;
  }

  // 获取教师标签的字符串表示
  getTeacherTagsString(teacher) {
    if (!teacher.tags || teacher.tags.length === 0) return [];
    return teacher.tags
      .map(tagId => {
        const tag = tagService.getTagById(tagId);
        return tag ? tag.name : null;
      })
      .filter(tagName => tagName);
  }

  // ========== 🔥 新增：智能匹配算法 ==========
  
  /**
   * 🔥 智能推荐主方法（在首页调用）
   * @param {Object} student 学生信息，可选
   * @param {number} limit 推荐数量
   * @returns {Array} 推荐教师列表
   */
  getIntelligentRecommendations(student = null, limit = 6) {
    const targetStudent = student || this.getCurrentStudent();
    const allTeachers = this.getAllTeachers();
    
    // 使用优化匹配算法
    const matchedTeachers = this.optimizeTeacherMatching(
      targetStudent, 
      allTeachers,
      {
        weights: {
          tags: 0.40,     // 标签匹配权重（提高）
          distance: 0.20,  // 距离权重
          rating: 0.25,    // 评分权重
          price: 0.10,     // 价格权重
          experience: 0.05 // 经验权重
        },
        minScore: 0.4,     // 最低匹配分
        maxDistance: 30    // 最大距离30km
      }
    );
    
    // 为每个教师添加推荐理由
    const recommendations = matchedTeachers.slice(0, limit).map(teacher => {
      const reason = this.generateRecommendationReason(teacher, teacher.matchDetails);
      return {
        ...teacher,
        recommendationReason: reason,
        matchPercentage: Math.round(teacher.matchScore * 100), // 转换为百分比
        displayTags: this.getTopAbilityTags(teacher, 2) // 显示前2个能力标签
      };
    });
    
    return recommendations;
  }

  /**
   * 🔥 获取当前学生信息（从本地存储或使用模拟数据）
   */
  getCurrentStudent() {
    try {
      const student = wx.getStorageSync('current_student');
      if (student) return student;
    } catch (error) {
      console.error('获取学生信息失败:', error);
    }
    
    // 返回模拟学生数据
    return this.mockStudent;
  }

  /**
   * 🔥 获取教师的前N个能力标签
   */
  getTopAbilityTags(teacher, limit = 3) {
    if (!teacher.abilityScores || !Array.isArray(teacher.abilityScores)) {
      return [];
    }
    
    return teacher.abilityScores
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => ({
        tagId: item.tagId,
        name: tagService.getTagDisplayName(item.tagId),
        score: item.score
      }));
  }

  /**
   * 🔥 生成推荐理由
   */
  generateRecommendationReason(teacher, matchDetails) {
    const reasons = [];
    
    // 基于标签匹配
    if (matchDetails.tagMatch && matchDetails.tagMatch.matchedTags && matchDetails.tagMatch.matchedTags.length > 0) {
      const matchedTags = matchDetails.tagMatch.matchedTags;
      const tagNames = matchedTags.map(tagId => tagService.getTagDisplayName(tagId));
      if (tagNames.length <= 3) {
        reasons.push(`具备${tagNames.join('、')}等教学特点`);
      } else {
        reasons.push(`具备${tagNames.slice(0, 3).join('、')}等${tagNames.length}项教学能力`);
      }
    }
    
    // 基于距离
    if (teacher.distance < 3) {
      reasons.push('距离较近');
    }
    
    // 基于评分
    if (teacher.rating >= 4.7) {
      reasons.push('评分优秀');
    }
    
    // 基于价格
    if (matchDetails.price > 0.8) {
      reasons.push('价格合适');
    }
    
    return reasons.length > 0 ? reasons.join('，') : '匹配度较高，值得推荐';
  }

  /**
   * 🔥 优化版教师匹配算法（核心算法）
   */
  optimizeTeacherMatching(student, teachers, options = {}) {
    // 默认权重配置
    const defaultWeights = {
      tags: 0.35,
      distance: 0.25,
      rating: 0.20,
      price: 0.10,
      experience: 0.10
    };
    
    const weights = { ...defaultWeights, ...options.weights };
    const minScore = options.minScore || 0.3;
    const maxDistance = options.maxDistance || 50;
    
    // 如果学生没有位置，调整权重
    if (!student || !student.location) {
      weights.distance = 0;
      weights.tags = 0.45;
    }
    
    return teachers.map(teacher => {
      // 转换标签
      const teacherTags = this.convertTagIdsToNames(teacher.tags);
      const studentTags = student.tags || [];
      
      // 1. 标签匹配得分 (0-1)
      const tagScore = this._calculateTagMatchScore(studentTags, teacherTags);
      
      // 2. 距离得分 (0-1)
      const distanceScore = this._calculateDistanceScore(
        student.location,
        teacher.location,
        maxDistance
      );
      
      // 3. 评分得分 (0-1)
      const ratingScore = teacher.rating ? teacher.rating / 5 : 0;
      
      // 4. 价格合理性得分 (0-1)
      const priceScore = this._calculatePriceScore(
        student.expectedPrice || 200,
        teacher.price,
        options.priceTolerance || 0.2
      );
      
      // 5. 教学经验得分 (0-1)
      const experienceScore = this._calculateExperienceScore(teacher.experience);
      
      // 6. 综合加权得分
      const totalScore = 
        tagScore * weights.tags +
        distanceScore * weights.distance +
        ratingScore * weights.rating +
        priceScore * weights.price +
        experienceScore * weights.experience;
      
      // 7. 找到匹配的标签
      const matchedTags = this._getMatchedTags(studentTags, teacher.tags);
      
      // 8. 生成匹配详情
      const matchDetails = {
        tagMatch: {
          score: tagScore,
          matchedTags: matchedTags,
          matchedTagNames: matchedTags.map(tagId => tagService.getTagDisplayName(tagId))
        },
        distance: {
          km: teacher.distance || null,
          score: distanceScore
        },
        rating: ratingScore,
        price: priceScore,
        experience: experienceScore
      };
      
      return {
        ...teacher,
        matchScore: parseFloat(totalScore.toFixed(4)),
        matchDetails,
        displayScore: Math.round(totalScore * 100)
      };
    })
    .filter(teacher => teacher.matchScore >= minScore)
    .sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * 🔥 标签匹配分数计算（私有方法）
   */
  _calculateTagMatchScore(studentTags, teacherTags) {
    if (!studentTags || !teacherTags || studentTags.length === 0) {
      return 0.5;
    }
    
    // 如果studentTags是数字ID数组，转换为标签名称
    const studentTagNames = studentTags.every(tag => typeof tag === 'number') 
      ? this.convertTagIdsToNames(studentTags)
      : studentTags;
    
    const teacherTagNames = teacherTags.every(tag => typeof tag === 'number')
      ? this.convertTagIdsToNames(teacherTags)
      : teacherTags;
    
    const matchedTags = studentTagNames.filter(tag => teacherTagNames.includes(tag));
    
    if (matchedTags.length === 0) return 0;
    
    // 基础匹配率
    const matchRatio = matchedTags.length / studentTagNames.length;
    
    // 重要标签匹配（前两个标签更重要）
    const importantTags = studentTagNames.slice(0, Math.min(2, studentTagNames.length));
    const importantMatchRatio = importantTags.length > 0 
      ? importantTags.filter(tag => teacherTagNames.includes(tag)).length / importantTags.length
      : 0;
    
    return (matchRatio * 0.6 + importantMatchRatio * 0.4);
  }

  /**
   * 🔥 距离分数计算（私有方法）
   */
  _calculateDistanceScore(studentLoc, teacherLoc, maxDistance = 50) {
    if (!studentLoc || !teacherLoc) {
      return 0.7;
    }
    
    let distance = teacher.distance;
    if (!distance && studentLoc.latitude && teacherLoc.latitude) {
      const latDiff = Math.abs(studentLoc.latitude - teacherLoc.latitude);
      const lonDiff = Math.abs(studentLoc.longitude - teacherLoc.longitude);
      distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff) * 111;
    }
    
    if (distance >= maxDistance) return 0;
    
    const sigma = maxDistance / 3;
    const score = Math.exp(-Math.pow(distance, 2) / (2 * Math.pow(sigma, 2)));
    
    return Math.max(0, Math.min(1, score));
  }

  /**
   * 🔥 价格合理性得分（私有方法）
   */
  _calculatePriceScore(expectedPrice, actualPrice, tolerance = 0.2) {
    if (!expectedPrice || expectedPrice === 0) {
      return 0.7;
    }
    
    const ratio = actualPrice / expectedPrice;
    
    if (ratio <= 1) {
      return 1;
    } else if (ratio <= (1 + tolerance)) {
      return 1 - (ratio - 1) / tolerance;
    } else {
      return 0.2;
    }
  }

  /**
   * 🔥 教学经验得分（私有方法）
   */
  _calculateExperienceScore(experienceYears) {
    if (!experienceYears) return 0.5;
    return Math.min(1, experienceYears / 10 * 0.8 + 0.2);
  }

  /**
   * 🔥 获取匹配的标签（私有方法）
   */
  _getMatchedTags(studentTags, teacherTags) {
    if (!studentTags || !teacherTags) return [];
    
    // 如果都是数字ID，直接比较
    if (studentTags.every(tag => typeof tag === 'number') && 
        teacherTags.every(tag => typeof tag === 'number')) {
      return studentTags.filter(tag => teacherTags.includes(tag));
    }
    
    // 否则转换为名称比较
    const studentTagNames = studentTags.every(tag => typeof tag === 'number') 
      ? this.convertTagIdsToNames(studentTags)
      : studentTags;
    
    const teacherTagNames = teacherTags.every(tag => typeof tag === 'number')
      ? this.convertTagIdsToNames(teacherTags)
      : teacherTags;
    
    // 返回匹配的标签ID
    return studentTags.filter((tag, index) => {
      const tagName = studentTagNames[index];
      return teacherTagNames.includes(tagName);
    });
  }

  /**
   * 🔥 转换标签ID数组为标签名称数组
   */
  convertTagIdsToNames(tagIds) {
    if (!tagIds || !Array.isArray(tagIds)) return [];
    return tagIds.map(tagId => {
      const tag = tagService.getTagById(tagId);
      return tag ? tag.name : null;
    }).filter(name => name);
  }

  /**
   * 🔥 获取教师匹配详情（用于教师详情页）
   */
  getTeacherMatchDetails(teacher, student) {
    if (!teacher || !student) return null;
    
    const teacherTags = this.convertTagIdsToNames(teacher.tags);
    const studentTags = student.tags || [];
    
    const tagScore = this._calculateTagMatchScore(studentTags, teacherTags);
    const distanceScore = this._calculateDistanceScore(student.location, teacher.location);
    const ratingScore = teacher.rating ? teacher.rating / 5 : 0;
    const priceScore = this._calculatePriceScore(student.expectedPrice || 200, teacher.price);
    
    const matchScore = tagScore * 0.4 +
                      distanceScore * 0.3 +
                      ratingScore * 0.2 +
                      priceScore * 0.1;
    
    return {
      score: Math.round(matchScore * 100),
      tagMatch: this._getMatchedTags(studentTags, teacher.tags),
      reason: this._generateMatchReason(teacher, student)
    };
  }

  /**
   * 🔥 生成匹配理由（私有方法）
   */
  _generateMatchReason(teacher, student) {
    const reasons = [];
    
    const teacherTags = this.convertTagIdsToNames(teacher.tags);
    const studentTags = student.tags || [];
    const matchedTags = this._getMatchedTags(studentTags, teacher.tags);
    if (matchedTags.length > 0) {
      const tagNames = matchedTags.map(tagId => tagService.getTagDisplayName(tagId));
      reasons.push(`符合你的${tagNames.join('、')}要求`);
    }
    
    if (teacher.distance < 5) {
      reasons.push('距离较近');
    }
    
    if (teacher.price <= (student.expectedPrice || 200)) {
      reasons.push('价格合理');
    } else if (teacher.price <= (student.expectedPrice || 200) * 1.2) {
      reasons.push('价格适中');
    }
    
    if (teacher.rating >= 4.5) {
      reasons.push('评分优秀');
    }
    
    return reasons.length > 0 ? reasons.join('，') : '匹配度较高';
  }

  /**
   * 🔥 保存学生偏好
   */
  saveStudentPreference(preference) {
    try {
      const currentStudent = this.getCurrentStudent();
      const updatedStudent = {
        ...currentStudent,
        ...preference,
        updateTime: new Date().toISOString()
      };
      wx.setStorageSync('current_student', updatedStudent);
      return true;
    } catch (error) {
      console.error('保存学生偏好失败:', error);
      return false;
    }
  }

  /**
   * 🔥 获取推荐算法统计数据
   */
  getRecommendationStats() {
    const student = this.getCurrentStudent();
    const recommendations = this.getIntelligentRecommendations(student, 10);
    
    const stats = {
      totalTeachers: this.teachers.length,
      recommendedCount: recommendations.length,
      avgMatchScore: 0,
      bySubject: {},
      byMatchLevel: {
        high: 0,    // 80%以上
        medium: 0,  // 60%-80%
        low: 0      // 60%以下
      }
    };
    
    if (recommendations.length > 0) {
      const totalScore = recommendations.reduce((sum, teacher) => sum + teacher.matchPercentage, 0);
      stats.avgMatchScore = Math.round(totalScore / recommendations.length);
      
      recommendations.forEach(teacher => {
        // 按科目统计
        stats.bySubject[teacher.subject] = (stats.bySubject[teacher.subject] || 0) + 1;
        
        // 按匹配度等级统计
        if (teacher.matchPercentage >= 80) {
          stats.byMatchLevel.high++;
        } else if (teacher.matchPercentage >= 60) {
          stats.byMatchLevel.medium++;
        } else {
          stats.byMatchLevel.low++;
        }
      });
    }
    
    return stats;
  }
}

// 导出单例
const teacherService = new TeacherService();
export default teacherService;