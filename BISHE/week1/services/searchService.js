/**
 * 高级搜索服务
 */

// 导入距离计算工具
import { calculateDistanceInKm } from '../utils/locationUtils';

/**
 * 高级搜索服务
 */
class AdvancedSearchService {
  constructor() {
    this.searchHistory = [];
    this.maxHistoryLength = 10;
    this.loadHistory();
  }
  
  /**
   * 高级搜索
   * @param {Object} criteria 搜索条件
   * @param {Array} teachers 教师列表
   * @returns {Object} 搜索结果
   */
  search(criteria, teachers) {
    // 记录搜索历史（如果有关键词）
    if (criteria.keywords && criteria.keywords.length > 0) {
      this.addToHistory(criteria);
    }
    
    // 第一步：基础过滤
    let results = this.applyBasicFilters(criteria, teachers);
    
    // 第二步：关键词搜索
    if (criteria.keywords && criteria.keywords.length > 0) {
      results = this.applyKeywordSearch(criteria.keywords, results);
    }
    
    // 第三步：智能排序
    results = this.intelligentSort(criteria, results);
    
    // 第四步：分页（如果不需要分页，直接返回所有结果）
    if (criteria.page && criteria.pageSize) {
      return this.paginate(results, criteria.page, criteria.pageSize);
    }
    
    return {
      items: results,
      total: results.length,
      page: 1,
      pageSize: results.length,
      totalPages: 1
    };
  }
  
  /**
   * 应用基础过滤器
   */
  applyBasicFilters(criteria, teachers) {
    return teachers.filter(teacher => {
      // 1. 科目过滤
      if (criteria.subject && teacher.subject !== criteria.subject) {
        return false;
      }
      
      // 2. 年级过滤
      if (criteria.grade && !teacher.grades?.includes(criteria.grade)) {
        return false;
      }
      
      // 3. 标签过滤（需要包含所有指定标签）
      if (criteria.tags && criteria.tags.length > 0) {
        const hasAllTags = criteria.tags.every(tag => 
          teacher.tags?.includes(tag)
        );
        if (!hasAllTags) return false;
      }
      
      // 4. 价格范围过滤
      if (criteria.minPrice && teacher.price < criteria.minPrice) {
        return false;
      }
      if (criteria.maxPrice && teacher.price > criteria.maxPrice) {
        return false;
      }
      
      // 5. 评分过滤
      if (criteria.minRating && teacher.rating < criteria.minRating) {
        return false;
      }
      
      // 6. 距离过滤
      if (criteria.maxDistance && teacher.location && criteria.location) {
        const distance = calculateDistanceInKm(criteria.location, teacher.location);
        if (distance > criteria.maxDistance) return false;
      }
      
      // 7. 教学经验过滤
      if (criteria.minExperience && teacher.experience < criteria.minExperience) {
        return false;
      }
      
      return true;
    });
  }
  
  /**
   * 关键词搜索
   */
  applyKeywordSearch(keywords, teachers) {
    return teachers.map(teacher => {
      let relevanceScore = 0;
      const maxScorePerKeyword = 100;
      
      keywords.forEach(keyword => {
        keyword = keyword.toLowerCase();
        
        // 1. 姓名匹配（权重最高）
        if (teacher.name.toLowerCase().includes(keyword)) {
          relevanceScore += maxScorePerKeyword * 0.8;
        }
        
        // 2. 科目匹配
        if (teacher.subject.toLowerCase().includes(keyword)) {
          relevanceScore += maxScorePerKeyword * 0.6;
        }
        
        // 3. 标签匹配
        if (teacher.tags?.some(tag => tag.toLowerCase().includes(keyword))) {
          relevanceScore += maxScorePerKeyword * 0.4;
        }
        
        // 4. 教学风格匹配
        if (teacher.teachingStyle && teacher.teachingStyle.toLowerCase().includes(keyword)) {
          relevanceScore += maxScorePerKeyword * 0.3;
        }
        
        // 5. 简介匹配
        if (teacher.introduction && teacher.introduction.toLowerCase().includes(keyword)) {
          relevanceScore += maxScorePerKeyword * 0.2;
        }
      });
      
      return {
        ...teacher,
        relevanceScore: Math.min(100, relevanceScore)
      };
    })
    .filter(teacher => teacher.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }
  
  /**
   * 智能排序
   */
  intelligentSort(criteria, teachers) {
    return [...teachers].sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      
      // 1. 按用户选择的排序方式
      switch (criteria.sortBy) {
        case 'match':
          scoreA = a.matchScore || 0;
          scoreB = b.matchScore || 0;
          break;
        case 'distance':
          if (criteria.location) {
            const distA = calculateDistanceInKm(criteria.location, a.location);
            const distB = calculateDistanceInKm(criteria.location, b.location);
            return distA - distB;
          }
          break;
        case 'rating':
          scoreA = a.rating || 0;
          scoreB = b.rating || 0;
          break;
        case 'price_low':
          scoreA = -(a.price || 0); // 价格升序
          scoreB = -(b.price || 0);
          break;
        case 'price_desc':
          scoreA = a.price || 0; // 价格降序
          scoreB = b.price || 0;
          break;
        case 'experience':
          scoreA = a.experience || 0;
          scoreB = b.experience || 0;
          break;
        case 'relevance':
          scoreA = a.relevanceScore || 0;
          scoreB = b.relevanceScore || 0;
          break;
        default:
          // 默认按综合评分
          scoreA = (a.rating || 0) * 20 + (100 - (a.price || 0)) * 0.1;
          scoreB = (b.rating || 0) * 20 + (100 - (b.price || 0)) * 0.1;
      }
      
      // 2. 如果评分相同，考虑其他因素
      if (scoreA === scoreB) {
        // 2.1 教学经验
        if (a.experience !== b.experience) {
          return b.experience - a.experience;
        }
        
        // 2.2 成功案例数
        if (a.successCases !== b.successCases) {
          return b.successCases - a.successCases;
        }
        
        // 2.3 响应速度
        if (a.responseRate !== b.responseRate) {
          return b.responseRate - a.responseRate;
        }
      }
      
      return criteria.sortOrder === 'asc' ? scoreA - scoreB : scoreB - scoreA;
    });
  }
  
  /**
   * 分页
   */
  paginate(items, page, pageSize) {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    return {
      items: items.slice(startIndex, endIndex),
      total: items.length,
      page,
      pageSize,
      totalPages: Math.ceil(items.length / pageSize)
    };
  }
  
  /**
   * 添加搜索历史
   */
  addToHistory(criteria) {
    const historyItem = {
      ...criteria,
      timestamp: Date.now()
    };
    
    this.searchHistory.unshift(historyItem);
    
    // 保持历史记录长度
    if (this.searchHistory.length > this.maxHistoryLength) {
      this.searchHistory.pop();
    }
    
    // 保存到本地存储
    this.saveHistory();
  }
  
  /**
   * 保存历史到本地存储
   */
  saveHistory() {
    try {
      wx.setStorageSync('searchHistory', this.searchHistory);
    } catch (error) {
      console.error('保存搜索历史失败:', error);
    }
  }
  
  /**
   * 加载历史记录
   */
  loadHistory() {
    try {
      const history = wx.getStorageSync('searchHistory') || [];
      this.searchHistory = history;
    } catch (error) {
      console.error('加载搜索历史失败:', error);
    }
  }
  
  /**
   * 获取搜索历史
   */
  getSearchHistory() {
    return this.searchHistory;
  }
  
  /**
   * 清空搜索历史
   */
  clearSearchHistory() {
    this.searchHistory = [];
    try {
      wx.removeStorageSync('searchHistory');
    } catch (error) {
      console.error('清空搜索历史失败:', error);
    }
  }
  
}


// 创建单例
const searchService = new AdvancedSearchService();
export { searchService, AdvancedSearchService };