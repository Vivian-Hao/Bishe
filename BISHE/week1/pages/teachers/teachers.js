// 引入所需服务
const loadingManager = require('../../utils/loading');
// 引入优化后的匹配算法服务
const teacherService = require('../../services/teacherService');
// 引入高级搜索服务
const searchService = require('../../services/searchService');

Page({
  data: {
    // ========== 筛选条件 ==========
    selectedSubject: '',
    selectedGrade: '',
    selectedTagId: null,
    selectedTagName: '',
    selectedSort: 'match', // 默认按匹配度排序
    showNearbyOnly: false,
    userLocation: null,
    distanceFilter: 5000,
    distanceFilterLabel: '5公里内',
    // 算法配置相关
    showAlgorithmConfigModal: false,
    previewTeachers: [], // 实时预览的教师
    weightTotal: 100, // 权重总和
    
    // ========== 学生信息（用于智能匹配） ==========
    studentInfo: {
      location: null,
      tags: [1, 11, 12], // 数学 + 小学 + 初中
      expectedPrice: 150,
    },
    
    // ========== 匹配算法权重配置 ==========
    matchWeights: {
      tags: 0.35,
      distance: 0.25,
      rating: 0.20,
      price: 0.10,
      experience: 0.10
    },
    
    // ========== 筛选数据 ==========
    subjects: ['全部科目', '数学', '英语', '物理', '化学', '语文', '生物', '历史', '地理', '政治'],
    grades: ['全部年级', '小学', '初中', '高中', '大学'],
    hotTags: [],
    tagCategories: [],
    distanceOptions: [
      { value: 1000, label: '1公里内' },
      { value: 3000, label: '3公里内' },
      { value: 5000, label: '5公里内' },
      { value: 10000, label: '10公里内' },
      { value: 0, label: '不限距离' }
    ],
    sortOptions: {
      'match': '匹配度最高',
      'recommend': '推荐排序',
      'distance': '距离最近',
      'rating': '评分最高',
      'price_low': '价格最低',
      'price_high': '价格最高',
      'experience': '经验最丰富'
    },
    
    // ========== 教师数据 ==========
    teachers: [],
    filteredTeachers: [],
    loading: true,
    loadingMore: false,
    hasMore: false,
    page: 1,
    pageSize: 10,
    
    // ========== 筛选弹窗 ==========
    showFilterModal: false,
    filterType: '',
    filterModalTitle: '',
    
    // ========== 临时筛选值 ==========
    tempSelectedSubject: '',
    tempSelectedGrade: '',
    tempSelectedTagId: null,
    tempSelectedTagName: '',
    tempDistanceFilter: 5000,
    tempSelectedSort: 'match',
    
    // ========== 搜索条件 ==========
    searchKeywords: ''
  },
  // ========== 算法配置相关方法 ==========

  // 显示算法配置弹窗
  showAlgorithmConfig() {
    // 从本地存储读取保存的权重
    const savedWeights = wx.getStorageSync('algorithmWeights');
    if (savedWeights) {
      const weights = { ...this.data.matchWeights, ...savedWeights };
      this.setData({
        matchWeights: weights,
        weightTotal: this.calculateWeightTotal(weights),
        showAlgorithmConfigModal: true
      });
    } else {
      this.setData({
        showAlgorithmConfigModal: true,
        weightTotal: this.calculateWeightTotal(this.data.matchWeights)
      });
    }
    
    // 生成预览数据
    this.generatePreviewData();
  },

  // 隐藏算法配置弹窗
  hideAlgorithmConfig() {
    this.setData({
      showAlgorithmConfigModal: false
    });
  },

  // 计算权重总和
  calculateWeightTotal(weights) {
    return (weights.tags || 0) + 
           (weights.distance || 0) + 
           (weights.rating || 0) + 
           (weights.price || 0) + 
           (weights.experience || 0);
  },

  // 各个权重滑块变化事件
  onTagsWeightChange(e) {
    const value = e.detail.value;
    const newWeights = { ...this.data.matchWeights, tags: value };
    this.setData({
      'matchWeights.tags': value,
      weightTotal: this.calculateWeightTotal(newWeights)
    });
    this.generatePreviewData();
  },

  onDistanceWeightChange(e) {
    const value = e.detail.value;
    const newWeights = { ...this.data.matchWeights, distance: value };
    this.setData({
      'matchWeights.distance': value,
      weightTotal: this.calculateWeightTotal(newWeights)
    });
    this.generatePreviewData();
  },

  onRatingWeightChange(e) {
    const value = e.detail.value;
    const newWeights = { ...this.data.matchWeights, rating: value };
    this.setData({
      'matchWeights.rating': value,
      weightTotal: this.calculateWeightTotal(newWeights)
    });
    this.generatePreviewData();
  },

  onPriceWeightChange(e) {
    const value = e.detail.value;
    const newWeights = { ...this.data.matchWeights, price: value };
    this.setData({
      'matchWeights.price': value,
      weightTotal: this.calculateWeightTotal(newWeights)
    });
    this.generatePreviewData();
  },

  onExperienceWeightChange(e) {
    const value = e.detail.value;
    const newWeights = { ...this.data.matchWeights, experience: value };
    this.setData({
      'matchWeights.experience': value,
      weightTotal: this.calculateWeightTotal(newWeights)
    });
    this.generatePreviewData();
  },

  // 生成预览数据
  generatePreviewData() {
    const teacherService = require('../../services/teacherService');
    const allTeachers = teacherService.getAllTeachers();
    
    // 只取前5个教师进行预览
    const sampleTeachers = allTeachers.slice(0, 5);
    
    // 应用当前权重重新计算匹配度
    const previewTeachers = teacherService.optimizeTeacherMatching(
      this.data.studentInfo,
      sampleTeachers,
      {
        weights: {
          tags: this.data.matchWeights.tags / 100,
          distance: this.data.matchWeights.distance / 100,
          rating: this.data.matchWeights.rating / 100,
          price: this.data.matchWeights.price / 100,
          experience: this.data.matchWeights.experience / 100
        },
        maxDistance: 50
      }
    );
    
    this.setData({ previewTeachers });
  },

  // 重置为默认权重
  resetAlgorithmWeights() {
    const defaultWeights = {
      tags: 35,
      distance: 25,
      rating: 20,
      price: 10,
      experience: 10
    };
    
    this.setData({
      matchWeights: defaultWeights,
      weightTotal: 100
    });
    
    // 重新生成预览
    this.generatePreviewData();
  },

  // 应用算法配置
  applyAlgorithmConfig() {
    // 保存到本地存储
    wx.setStorageSync('algorithmWeights', this.data.matchWeights);
    
    // 显示成功提示
    wx.showToast({
      title: '配置已保存',
      icon: 'success',
      duration: 1500
    });
    
    // 关闭弹窗
    this.hideAlgorithmConfig();
    
    // 重新加载教师列表（应用新权重）
    this.loadTeachers(true);
  },
  // ========== 生命周期函数 ==========
  onLoad(options) {
    console.log('教师列表页面加载，参数:', options);
    
    // 从URL参数获取初始筛选条件
    if (options.subject) {
      this.setData({ selectedSubject: options.subject });
    }
    if (options.grade) {
      this.setData({ selectedGrade: options.grade });
    }
    if (options.tag) {
      this.setData({ selectedTagName: options.tag });
    }
    
    // 初始化数据
    this.initData();
    
    // 获取学生位置信息
    this.getUserLocation();
    
    // 加载教师数据
    this.loadTeachers(true);
  },

  onShow() {
    // 页面显示时刷新数据
    if (this.data.teachers.length > 0) {
      this.applyFilters();
    }
  },

  // ========== 初始化函数 ==========
  
  // 初始化数据
  initData() {
    // 加载标签数据
    try {
      const tagService = require('../../services/tagService.js');
      if (tagService && tagService.default) {
        const hotTags = tagService.default.getHotTags(6);
        const tagCategories = tagService.default.getAllTags();
        
        this.setData({
          hotTags: hotTags || [],
          tagCategories: tagCategories || []
        });
      }
    } catch (error) {
      console.log('标签服务未加载或出错，使用默认数据:', error);
      this.setData({
        hotTags: [
          { id: 1, name: '数学', hot: 95 },
          { id: 2, name: '英语', hot: 90 },
          { id: 16, name: '幽默型', hot: 92 }
        ],
        tagCategories: [
          {
            id: 'subject',
            name: '科目',
            tags: [
              { id: 1, name: '数学', hot: 95 },
              { id: 2, name: '英语', hot: 90 },
              { id: 3, name: '语文', hot: 85 }
            ]
          }
        ]
      });
    }
  },

  // 获取用户位置
  getUserLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const location = {
          latitude: res.latitude,
          longitude: res.longitude
        };
        
        // 更新学生信息中的位置
        this.setData({
          'studentInfo.location': location,
          userLocation: location
        });
        
        // 位置获取成功后重新加载教师
        if (this.data.teachers.length > 0) {
          this.applyFilters();
        }
      },
      fail: (err) => {
        console.warn('获取位置失败:', err);
        // 使用默认位置（北京）
        const defaultLocation = {
          latitude: 39.9042,
          longitude: 116.4074
        };
        this.setData({
          'studentInfo.location': defaultLocation,
          userLocation: defaultLocation
        });
        
        // 即使获取失败也继续加载教师
        if (this.data.teachers.length === 0) {
          this.loadTeachers(true);
        }
      }
    });
  },

  // ========== 核心教师加载函数 ==========
  
  // 加载教师数据
  async loadTeachers(reset = false) {
    if (this.data.loading && !reset) return;
    
    if (reset) {
      this.setData({ 
        loading: true,
        page: 1,
        teachers: [],
        filteredTeachers: []
      });
    } else {
      this.setData({ loadingMore: true });
    }
    
    // 显示加载提示
    if (reset) {
      loadingManager.show('加载教师...');
    }
    
    try {
      // 获取所有教师数据（从teacherService）
      const allTeachers = teacherService.getAllTeachers();
      
      // 根据筛选条件处理教师数据
      let processedTeachers;
      
      if (this.data.searchKeywords && this.data.searchKeywords.trim()) {
        // 使用高级搜索
        processedTeachers = await this.applyAdvancedSearch(allTeachers);
      } else if (this.hasActiveFilters()) {
        // 使用基础筛选
        processedTeachers = this.applyFiltersToData(allTeachers);
      } else {
        // 使用智能匹配算法
        processedTeachers = await this.applyIntelligentMatching(allTeachers);
      }
      
      // 分页处理
      const startIndex = (this.data.page - 1) * this.data.pageSize;
      const endIndex = startIndex + this.data.pageSize;
      const pagedTeachers = processedTeachers.slice(startIndex, endIndex);
      
      // 添加匹配原因
      const enhancedTeachers = pagedTeachers.map(teacher => ({
        ...teacher,
        matchReasons: this.generateMatchReasons(teacher)
      }));
      
      // 更新数据
      const newTeachers = reset ? enhancedTeachers : [...this.data.filteredTeachers, ...enhancedTeachers];
      const hasMore = endIndex < processedTeachers.length;
      
      this.setData({
        teachers: allTeachers,
        filteredTeachers: newTeachers,
        page: reset ? 2 : this.data.page + 1,
        hasMore,
        loading: false,
        loadingMore: false
      });
      
      if (reset) {
        loadingManager.hide();
        if (processedTeachers.length === 0) {
          loadingManager.toast('暂无符合条件的教师', 'none');
        }
      }
      
    } catch (error) {
      console.error('加载教师失败:', error);
      loadingManager.error('加载失败');
      this.setData({
        loading: false,
        loadingMore: false
      });
    }
  },

  // ========== 核心算法函数 ==========
  
  // 应用智能匹配算法
  async applyIntelligentMatching(teachers) {
    console.log('应用智能匹配算法');
    
    // 检查匹配算法服务是否可用
     if (teacherService && teacherService.optimizeTeacherMatching) {
    const options = {
      // 使用配置的权重，转换为小数（因为滑块是百分比）
      weights: {
        tags: this.data.matchWeights.tags / 100,
        distance: this.data.matchWeights.distance / 100,
        rating: this.data.matchWeights.rating / 100,
        price: this.data.matchWeights.price / 100,
        experience: this.data.matchWeights.experience / 100
      },
      maxDistance: this.data.showNearbyOnly ? this.data.distanceFilter / 1000 : 50,
      priceTolerance: 0.2,
      minScore: 0.3
    };
      
      try {
        // 执行智能匹配
        const matchedTeachers = teacherService.optimizeTeacherMatching(
          this.data.studentInfo,
          teachers,
          options
        );
        
        // 根据选择的排序方式排序
        return this.sortTeachers(matchedTeachers);
      } catch (error) {
        console.error('智能匹配失败:', error);
        return this.applyFiltersToData(teachers);
      }
    }
    
    // 如果服务不可用，使用基础筛选
    return this.applyFiltersToData(teachers);
  },

  // 应用高级搜索
  async applyAdvancedSearch(teachers) {
    console.log('应用高级搜索:', this.data.searchKeywords);
    
    if (!searchService || !searchService.search) {
      console.warn('高级搜索服务不可用，使用基础搜索');
      return this.applyFiltersToData(teachers);
    }
    
    // 构建搜索条件
    const searchCriteria = {
      keywords: this.data.searchKeywords.trim().split(/\s+/),
      subject: this.data.selectedSubject !== '全部科目' ? this.data.selectedSubject : '',
      grade: this.data.selectedGrade !== '全部年级' ? this.data.selectedGrade : '',
      minRating: 0,
      maxDistance: this.data.showNearbyOnly ? this.data.distanceFilter / 1000 : 50,
      location: this.data.studentInfo.location,
      sortBy: this.data.selectedSort,
      page: this.data.page,
      pageSize: this.data.pageSize
    };
    
    try {
      const result = searchService.search(searchCriteria, teachers);
      return result.items;
    } catch (error) {
      console.error('高级搜索失败:', error);
      return this.applyFiltersToData(teachers);
    }
  },

  // 应用筛选到数据
  applyFiltersToData(teachers) {
    let filtered = [...teachers];
    
    console.log('应用基础筛选，教师总数:', filtered.length);
    
    // 科目筛选
    if (this.data.selectedSubject && this.data.selectedSubject !== '全部科目') {
      filtered = filtered.filter(t => t.subject === this.data.selectedSubject);
    }
    
    // 年级筛选
    if (this.data.selectedGrade && this.data.selectedGrade !== '全部年级') {
      filtered = filtered.filter(t => t.grade === this.data.selectedGrade);
    }
    
    // 标签筛选
    if (this.data.selectedTagName) {
      filtered = filtered.filter(t => 
        t.tags && t.tags.some(tag => 
          tag.includes(this.data.selectedTagName) || 
          this.data.selectedTagName.includes(tag)
        )
      );
    }
    
    // 附近筛选
    if (this.data.showNearbyOnly && this.data.distanceFilter > 0) {
      filtered = filtered.filter(t => t.distance <= this.data.distanceFilter);
    }
    
    // 关键词搜索（基础版本）
    if (this.data.searchKeywords && this.data.searchKeywords.trim()) {
      const keywords = this.data.searchKeywords.trim().toLowerCase().split(/\s+/);
      
      filtered = filtered.filter(teacher => {
        // 在姓名、科目、教学风格、标签中搜索
        const searchableText = [
          teacher.name,
          teacher.subject,
          teacher.teachingStyle || '',
          teacher.tags ? teacher.tags.join(' ') : ''
        ].join(' ').toLowerCase();
        
        return keywords.every(keyword => searchableText.includes(keyword));
      });
    }
    
    // 为每个教师计算匹配度（如果还没有）
    filtered = filtered.map(teacher => {
      if (!teacher.displayScore) {
        const matchScore = this.calculateSimpleMatchScore(teacher);
        return {
          ...teacher,
          matchScore: matchScore,
          displayScore: Math.round(matchScore * 100)
        };
      }
      return teacher;
    });
    
    // 排序
    filtered = this.sortTeachers(filtered);
    
    console.log('筛选完成，剩余教师:', filtered.length);
    return filtered;
  },

  // 排序教师
  sortTeachers(teachers) {
    const sortBy = this.data.selectedSort;
    
    switch (sortBy) {
      case 'distance':
        return [...teachers].sort((a, b) => (a.distance || 0) - (b.distance || 0));
      case 'rating':
        return [...teachers].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'price_low':
        return [...teachers].sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price_high':
        return [...teachers].sort((a, b) => (b.price || 0) - (a.price || 0));
      case 'experience':
        return [...teachers].sort((a, b) => (b.experience || 0) - (a.experience || 0));
      case 'match':
      case 'recommend':
      default:
        // 按匹配度降序排序
        return [...teachers].sort((a, b) => (b.displayScore || 0) - (a.displayScore || 0));
    }
  },

  // ========== 辅助函数 ==========
  
  // 检查是否有激活的筛选条件
  hasActiveFilters() {
    return (
      (this.data.selectedSubject && this.data.selectedSubject !== '全部科目') ||
      (this.data.selectedGrade && this.data.selectedGrade !== '全部年级') ||
      (this.data.selectedTagName) ||
      (this.data.showNearbyOnly) ||
      (this.data.searchKeywords && this.data.searchKeywords.trim())
    );
  },

  // 生成匹配原因
  generateMatchReasons(teacher) {
    const reasons = [];
    const student = this.data.studentInfo;

    // 标签匹配原因
    if (teacher.matchDetails?.tagMatch?.matchedTags?.length > 0) {
      const tagNames = teacher.matchDetails.tagMatch.matchedTags
        .slice(0, 2)
        .map(tag => tag.name || tag);
      if (tagNames.length > 0) {
        reasons.push(`擅长${tagNames.join('、')}`);
      }
    }

    // 距离原因
    if (teacher.matchDetails?.distance?.km && teacher.matchDetails.distance.km < 3) {
      reasons.push('距离很近');
    } else if (teacher.matchDetails?.distance?.km && teacher.matchDetails.distance.km < 10) {
      reasons.push('距离适中');
    }

    // 价格原因
    const priceRatio = teacher.price / (student.expectedPrice || 200);
    if (priceRatio <= 0.8) {
      reasons.push('价格实惠');
    } else if (priceRatio <= 1.0) {
      reasons.push('价格合理');
    }

    // 评分原因
    if (teacher.rating >= 4.8) {
      reasons.push('评分超高');
    } else if (teacher.rating >= 4.5) {
      reasons.push('评分优秀');
    }

    // 经验原因
    if (teacher.experience >= 8) {
      reasons.push('经验丰富');
    } else if (teacher.experience >= 5) {
      reasons.push('教学资深');
    }

    // 如果没有匹配原因，添加一个默认的
    if (reasons.length === 0 && teacher.displayScore >= 70) {
      reasons.push('综合匹配度高');
    }

    return reasons.slice(0, 3); // 最多显示3个原因
  },

  // 简单的匹配度计算（后备方案）
  calculateSimpleMatchScore(teacher) {
    let score = 0;
    let totalWeight = 0;
    
    // 科目匹配
    if (this.data.selectedSubject && this.data.selectedSubject !== '全部科目') {
      totalWeight += 40;
      if (teacher.subject === this.data.selectedSubject) {
        score += 40;
      }
    }
    
    // 标签匹配
    if (this.data.selectedTagName) {
      totalWeight += 30;
      const tagMatch = teacher.tags && teacher.tags.some(tag => 
        tag.includes(this.data.selectedTagName) || 
        this.data.selectedTagName.includes(tag)
      );
      if (tagMatch) {
        score += 30;
      }
    }
    
    // 年级匹配
    if (this.data.selectedGrade && this.data.selectedGrade !== '全部年级') {
      totalWeight += 20;
      if (teacher.grade === this.data.selectedGrade) {
        score += 20;
      }
    }
    
    // 距离匹配
    if (this.data.showNearbyOnly && this.data.distanceFilter > 0) {
      totalWeight += 10;
      if (teacher.distance <= this.data.distanceFilter) {
        const distanceScore = 10 * (1 - (teacher.distance / this.data.distanceFilter));
        score += Math.max(0, distanceScore);
      }
    }
    
    // 如果没有筛选条件，使用综合评分
    if (totalWeight === 0) {
      const ratingScore = (teacher.rating / 5) * 50;
      const priceScore = Math.max(0, 50 - (teacher.price / 300) * 50);
      return (ratingScore + priceScore) / 100;
    }
    
    return score / totalWeight;
  },

  // ========== 筛选弹窗相关方法 ==========
  
  // 显示科目筛选弹窗
  showSubjectFilter() {
    this.setData({
      showFilterModal: true,
      filterType: 'subject',
      filterModalTitle: '选择科目',
      tempSelectedSubject: this.data.selectedSubject || ''
    });
  },

  // 显示年级筛选弹窗
  showGradeFilter() {
    this.setData({
      showFilterModal: true,
      filterType: 'grade',
      filterModalTitle: '选择年级',
      tempSelectedGrade: this.data.selectedGrade || ''
    });
  },

  // 显示标签筛选弹窗
  showTagFilter() {
    this.setData({
      showFilterModal: true,
      filterType: 'tag',
      filterModalTitle: '选择标签',
      tempSelectedTagId: this.data.selectedTagId,
      tempSelectedTagName: this.data.selectedTagName
    });
  },

  // 显示排序筛选弹窗
  showSortFilter() {
    this.setData({
      showFilterModal: true,
      filterType: 'sort',
      filterModalTitle: '选择排序方式',
      tempSelectedSort: this.data.selectedSort
    });
  },

  // 隐藏筛选弹窗
  hideFilterModal() {
    this.setData({
      showFilterModal: false,
      filterType: '',
      filterModalTitle: ''
    });
  },

  // ========== 筛选选择方法 ==========
  
  // 选择科目
  selectSubject(e) {
    const subject = e.currentTarget.dataset.subject;
    this.setData({ 
      tempSelectedSubject: subject
    });
  },

  // 选择年级
  selectGrade(e) {
    const grade = e.currentTarget.dataset.grade;
    this.setData({ 
      tempSelectedGrade: grade
    });
  },

  // 选择标签
  selectTag(e) {
    const tagId = e.currentTarget.dataset.tagId;
    const tagName = e.currentTarget.dataset.tagName;
    
    this.setData({
      tempSelectedTagId: tagId,
      tempSelectedTagName: tagName
    });
  },

  // 选择距离
  selectDistance(e) {
    const value = parseInt(e.currentTarget.dataset.value);
    
    this.setData({
      tempDistanceFilter: value
    });
  },

  // 选择排序方式
  selectSort(e) {
    const sort = e.currentTarget.dataset.sort;
    this.setData({ tempSelectedSort: sort });
  },

  // 确认筛选
  confirmFilter() {
    switch (this.data.filterType) {
      case 'subject':
        this.setData({ 
          selectedSubject: this.data.tempSelectedSubject === '全部科目' ? '' : this.data.tempSelectedSubject 
        });
        break;
      case 'grade':
        this.setData({ 
          selectedGrade: this.data.tempSelectedGrade === '全部年级' ? '' : this.data.tempSelectedGrade 
        });
        break;
      case 'tag':
        this.setData({ 
          selectedTagId: this.data.tempSelectedTagId,
          selectedTagName: this.data.tempSelectedTagName
        });
        break;
      case 'distance':
        const option = this.data.distanceOptions.find(opt => opt.value === this.data.tempDistanceFilter);
        this.setData({
          distanceFilter: this.data.tempDistanceFilter,
          distanceFilterLabel: option ? option.label : '不限距离'
        });
        break;
      case 'sort':
        this.setData({ selectedSort: this.data.tempSelectedSort });
        break;
    }
    
    this.hideFilterModal();
    this.applyFilters();
  },

  // 重置当前筛选
  resetCurrentFilter() {
    switch (this.data.filterType) {
      case 'subject':
        this.setData({ tempSelectedSubject: '' });
        break;
      case 'grade':
        this.setData({ tempSelectedGrade: '' });
        break;
      case 'tag':
        this.setData({ tempSelectedTagId: null, tempSelectedTagName: '' });
        break;
      case 'distance':
        this.setData({ tempDistanceFilter: 5000 });
        break;
      case 'sort':
        this.setData({ tempSelectedSort: 'match' });
        break;
    }
  },

  // ========== 其他筛选方法 ==========
  
  // 应用筛选（重新加载数据）
  applyFilters() {
    this.loadTeachers(true);
  },

  // 切换附近教师筛选
  toggleNearbyFilter() {
    const newValue = !this.data.showNearbyOnly;
    this.setData({ showNearbyOnly: newValue });
    this.applyFilters();
  },

  // 清除标签筛选
  clearTagFilter() {
    this.setData({
      selectedTagId: null,
      selectedTagName: ''
    });
    this.applyFilters();
  },

  // 清除距离筛选
  clearDistanceFilter() {
    this.setData({
      showNearbyOnly: false
    });
    this.applyFilters();
  },

  // 刷新位置
  refreshLocation() {
    this.getUserLocation();
    loadingManager.toast('位置已刷新', 'success');
    this.applyFilters();
  },

  // 打开位置设置
  openLocationSetting() {
    wx.openSetting({
      success: (res) => {
        if (res.authSetting['scope.userLocation']) {
          this.getUserLocation();
        }
      }
    });
  },

  // ========== 搜索相关方法 ==========
  
  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchKeywords: e.detail.value
    });
  },

  // 执行搜索
  onSearchConfirm() {
    this.applyFilters();
  },

  // 清除搜索
  clearSearch() {
    this.setData({
      searchKeywords: ''
    });
    this.applyFilters();
  },

  // ========== 教师详情相关 ==========
  
  // 查看教师详情
  viewTeacherDetail(e) {
    const teacher = e.currentTarget.dataset.teacher;
    if (!teacher || !teacher.id) {
      console.error('教师数据无效:', teacher);
      return;
    }
    
    console.log('跳转到教师详情:', teacher.id);
    wx.navigateTo({
      url: `/pages/teacher/detail/detail?id=${teacher.id}`
    });
  },

  // 显示匹配详情弹窗
  onShowMatchDetails(e) {
    const index = e.currentTarget.dataset.index;
    const teacher = this.data.filteredTeachers[index];
    
    if (!teacher || !teacher.matchDetails) return;

    wx.showModal({
      title: `匹配详情 - ${teacher.displayScore || 0}分`,
      content: this.formatMatchDetails(teacher.matchDetails),
      showCancel: false,
      confirmText: '确定'
    });
  },

  // 格式化匹配详情
  formatMatchDetails(details) {
    const lines = [];
    
    if (details.tagMatch) {
      const tagScore = Math.round(details.tagMatch.score * 100);
      const tags = details.tagMatch.matchedTags.map(t => t.name || t).join('、');
      lines.push(`标签匹配：${tagScore}分`);
      if (tags) lines.push(`匹配标签：${tags}`);
    }
    
    if (details.distance?.km) {
      const distScore = Math.round(details.distance.score * 100);
      lines.push(`距离匹配：${distScore}分 (${details.distance.km.toFixed(1)}km)`);
    }
    
    if (details.rating) {
      const ratingScore = Math.round(details.rating * 100);
      lines.push(`评分匹配：${ratingScore}分`);
    }
    
    if (details.price) {
      const priceScore = Math.round(details.price * 100);
      lines.push(`价格匹配：${priceScore}分`);
    }
    
    if (details.experience) {
      const expScore = Math.round(details.experience * 100);
      lines.push(`经验匹配：${expScore}分`);
    }
    
    return lines.join('\n');
  },

  // ========== 其他功能方法 ==========
  
  // 重置所有筛选
  resetFilters() {
    this.setData({
      selectedSubject: '',
      selectedGrade: '',
      selectedTagId: null,
      selectedTagName: '',
      selectedSort: 'match',
      showNearbyOnly: false,
      distanceFilter: 5000,
      distanceFilterLabel: '5公里内',
      searchKeywords: '',
      page: 1
    });
    this.loadTeachers(true);
  },

  // 加载更多
  loadMore() {
    if (this.data.hasMore && !this.data.loadingMore) {
      this.loadTeachers();
    }
  },

  // 刷新教师列表
  refreshTeachers() {
    this.loadTeachers(true);
  },

  // 页面滚动监听
  onPageScroll(e) {
    // 可以在这里实现滚动隐藏筛选栏等效果
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshTeachers();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 上拉触底
  onReachBottom() {
    this.loadMore();
  }
});