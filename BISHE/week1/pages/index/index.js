// 引入加载管理器
const loadingManager = require('../../utils/loading');
// 引入标签服务和教师服务
import tagService from '../../services/tagService.js';
import teacherService from '../../services/teacherService.js';

Page({
  data: {
    currentTime: '',
    isLoggedIn: false,
    loading: true,
    currentFilter: 'recommend',
    subjects: [
      { name: '数学', icon: '📐', color: '#ff6b6b' },
      { name: '英语', icon: '🔤', color: '#4ecdc4' },
      { name: '物理', icon: '⚡', color: '#45b7d1' },
      { name: '化学', icon: '🧪', color: '#96ceb4' },
      { name: '语文', icon: '📖', color: '#feca57' },
      { name: '生物', icon: '🧬', color: '#ff9ff3' },
      { name: '历史', icon: '📜', color: '#54a0ff' },
      { name: '地理', icon: '🌍', color: '#5f27cd' }
    ],
    teachers: [], // 普通推荐教师
    // 新增热门标签相关字段
    hotTags: [], // 热门标签
    selectedHotTags: [], // 用户选中的热门标签
    selectedTagIds: [],     // 已选中的标签ID数组
    tagRecommendedTeachers: [], // 标签推荐教师
    showTagRecommend: false, // 是否显示标签推荐
    hasSelectedTags: false // 是否有选中的标签
  },

  onLoad() {
    this.updateTime();
    this.checkLoginStatus();
    this.loadAllData();
  },

  onShow() {
    this.checkLoginStatus();
    // 重新加载标签选择状态
    this.loadHotTags();
  },

  onPullDownRefresh() {
    // 下拉刷新
    console.log('下拉刷新');
    this.loadAllData().then(() => {
      wx.stopPullDownRefresh();
      loadingManager.toast('刷新成功', 'success');
    }).catch(() => {
      wx.stopPullDownRefresh();
      loadingManager.error('刷新失败');
    });
  },

  onUnload() {
    // 页面卸载时重置加载状态
    loadingManager.reset();
  },

  updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    this.setData({ currentTime: timeString });
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('current_user');
    this.setData({
      isLoggedIn: !!userInfo
    });
  },

  // 新增：加载所有数据
  loadAllData() {
    this.setData({ loading: true });
    loadingManager.show('加载数据...');
    
    // 并行加载数据
    return Promise.all([
      this.loadHotTags(),
      this.loadTeachers(),
      this.loadTagRecommendations()
    ]).then(() => {
      this.setData({ loading: false });
      loadingManager.hide();
    }).catch(error => {
      console.error('加载数据失败:', error);
      loadingManager.error('加载失败');
      this.setData({ loading: false });
    });
  },

  // 加载普通推荐教师（保持原有逻辑）
  loadTeachers() {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const mockTeachers = [
            {
              id: 'teacher_1',
              name: '张老师',
              subject: '数学',
              experience: 5,
              rating: 4.8,
              price: 150,
              distance: 1.2,
              tags: ['耐心细致', '经验丰富', '提分快']
            },
            {
              id: 'teacher_2',
              name: '李老师',
              subject: '英语',
              experience: 3,
              rating: 4.9,
              price: 120,
              distance: 2.5,
              tags: ['口语流利', '互动性强', '趣味教学']
            },
            {
              id: 'teacher_3',
              name: '王老师',
              subject: '物理',
              experience: 8,
              rating: 4.7,
              price: 180,
              distance: 3.1,
              tags: ['解题技巧', '竞赛辅导', '深入浅出']
            },
            {
              id: 'teacher_4',
              name: '赵老师',
              subject: '化学',
              experience: 4,
              rating: 4.6,
              price: 140,
              distance: 1.8,
              tags: ['实验教学', '生动有趣', '考点精准']
            }
          ];

          this.setData({
            teachers: mockTeachers
          });
          resolve();
        } catch (error) {
          console.error('加载教师失败:', error);
          resolve(); // 即使失败也继续其他加载
        }
      }, 800);
    });
  },

  // 新增：加载热门标签
  loadHotTags() {
    return new Promise((resolve) => {
      try {
        const hotTags = tagService.getHotTags(8);
        const selectedTags = tagService.getUserSelectedTagsDetail();
        const selectedTagIds = selectedTags.map(tag => tag.id);
        
        this.setData({ 
          hotTags,
          selectedHotTags: selectedTags,
          selectedTagIds,
          hasSelectedTags: selectedTags.length > 0
        }, resolve);
      } catch (error) {
        console.error('加载热门标签失败:', error);
        resolve();
      }
    });
  },

  // 新增：加载标签推荐教师
  loadTagRecommendations() {
    return new Promise((resolve) => {
      try {
        const { selectedHotTags } = this.data;
        
        if (selectedHotTags.length === 0) {
          this.setData({ 
            tagRecommendedTeachers: [],
            showTagRecommend: false 
          });
          return resolve();
        }
        
        const tagIds = selectedHotTags.map(tag => tag.id);
        const allTeachers = teacherService.getAllTeachers();
        
        // 根据标签筛选教师
        const filteredTeachers = tagService.filterTeachersByTags(allTeachers, tagIds);
        
        // 计算匹配度并排序，取前4个
        const teachersWithMatchScore = filteredTeachers.map(teacher => {
          const matchScore = tagService.calculateTagMatchScore(teacher, tagIds);
          return {
            ...teacher,
            matchScore: Math.round(matchScore)
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 4);
        
        this.setData({ 
          tagRecommendedTeachers: teachersWithMatchScore,
          showTagRecommend: teachersWithMatchScore.length > 0
        }, resolve);
      } catch (error) {
        console.error('加载标签推荐失败:', error);
        resolve();
      }
    });
  },

  // 搜索功能
  goToSearch() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  },

  // 快速服务
  quickAction(e) {
    const type = e.currentTarget.dataset.type;
    const actions = {
      findTeacher: () => this.goToSearch(),
      publishNeed: () => this.publishNeed(),
      nearby: () => this.findNearby(),
      emergency: () => this.emergencyMatch()
    };
    
    if (actions[type]) {
      actions[type]();
    }
  },

  publishNeed() {
    if (!this.data.isLoggedIn) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
      return;
    }
    loadingManager.toast('发布需求功能开发中');
  },

  // 修改：附近老师跳转到教师列表页面
  findNearby() {
    wx.navigateTo({
      url: '/pages/teachers/teachers'
    });
  },

  emergencyMatch() {
    loadingManager.toast('急单速配功能开发中');
  },

  // 修改：学科筛选跳转到教师列表页面并传递科目参数
  filterBySubject(e) {
    const subject = e.currentTarget.dataset.subject;
    wx.navigateTo({
      url: `/pages/teachers/teachers?subject=${subject}`
    });
  },

  // 修改：查看全部学科跳转到教师列表页面
  viewAllSubjects() {
    wx.navigateTo({
      url: '/pages/teachers/teachers'
    });
  },

  // 筛选切换
  changeFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({ 
      currentFilter: filter,
      loading: true 
    });
    
    loadingManager.show('切换筛选...');
    
    // 模拟筛选加载
    setTimeout(() => {
      this.setData({ loading: false });
      loadingManager.hide();
    }, 1000);
  },

  // 修改：教师详情跳转到教师详情页面
  viewTeacherDetail(e) {
    const teacher = e.currentTarget.dataset.teacher;
    if (!teacher || !teacher.id) return;
    
    wx.navigateTo({
      url: `/pages/teacher/detail/detail?id=${teacher.id}`
    });
  },

  // 标签教师详情跳转
  viewTagTeacherDetail(e) {
    const teacher = e.currentTarget.dataset.teacher;
    if (!teacher || !teacher.id) return;
    
    wx.navigateTo({
      url: `/pages/teacher/detail/detail?id=${teacher.id}`
    });
  },

  // 修改：查看全部教师跳转到教师列表页面
  viewAllTeachers() {
    wx.navigateTo({
      url: '/pages/teachers/teachers'
    });
  },

  // 刷新教师列表
  refreshTeachers() {
    this.loadAllData().then(() => {
      loadingManager.toast('刷新成功', 'success');
    }).catch(() => {
      loadingManager.error('刷新失败');
    });
  },

  // 新增：热门标签点击事件
  onHotTagTap(e) {
    const tagId = e.currentTarget.dataset.tagId;
    const tag = tagService.getTagById(tagId);
    
    if (!tag) return;
    
    // 从 data 中获取 selectedTagIds，确保它被定义
    const { selectedHotTags, selectedTagIds = [] } = this.data;
    
    const tagIndex = selectedTagIds.indexOf(tagId);
    const hotTagIndex = selectedHotTags.findIndex(t => t.id === tagId);
    
    if (tagIndex > -1) {
      // 已选中，移除
      selectedTagIds.splice(tagIndex, 1);
      if (hotTagIndex > -1) {
        selectedHotTags.splice(hotTagIndex, 1);
      }
      tagService.toggleTagSelection(tagId);
    } else {
      // 未选中，添加（限制最多选3个）
      if (selectedTagIds.length < 3) {
        selectedTagIds.push(tagId);
        selectedHotTags.push(tag);
        tagService.toggleTagSelection(tagId);
      } else {
        // 使用 wx.showToast 替代 loadingManager.toast
        wx.showToast({
          title: '最多选择3个标签',
          icon: 'none'
        });
        return;
      }
    }
    
    this.setData({ 
      selectedHotTags,
      selectedTagIds,
      hasSelectedTags: selectedTagIds.length > 0
    });
    
    // 重新加载标签推荐
    this.loadTagRecommendations();
  },
  
  // 新增：清空选择的标签
  clearHotTags() {
    tagService.clearUserSelectedTags();
    this.setData({ 
      selectedHotTags: [],
      selectedTagIds: [],
      showTagRecommend: false,
      hasSelectedTags: false
    });
  },
  
  // 新增：根据标签搜索教师（跳转到标签搜索页）
  searchByTags() {
    const { selectedHotTags } = this.data;
    if (selectedHotTags.length === 0) {
      wx.showToast({
        title: '请先选择标签',
        icon: 'none'
      });
      return;
    }
    
    const tagIds = selectedHotTags.map(tag => tag.id).join(',');
    // 跳转到教师列表页面，传递标签参数
    wx.navigateTo({
      url: `/pages/teachers/list/list?tagIds=${tagIds}`
    });
  }
});