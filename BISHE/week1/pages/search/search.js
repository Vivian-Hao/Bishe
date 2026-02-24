// 这些路径应该是正确的
const loadingManager = require('../../utils/loading');
const teacherService = require('../../services/teacherService');
const { debounce } = require('../../utils/index');

// ... 其余代码保持不变

Page({
  data: {
    searchText: '',
    searchHistory: ['数学', '英语', '物理辅导'],
    hotSearch: ['高中数学', '英语口语', '物理竞赛', '化学实验', '作文辅导'],
    searchResults: [],
    searching: false
  },

  onLoad() {
    this.loadSearchHistory();
  },

  loadSearchHistory() {
    const history = wx.getStorageSync('searchHistory') || [];
    this.setData({ searchHistory: history });
  },

  saveSearchHistory(keyword) {
    let history = wx.getStorageSync('searchHistory') || [];
    history = history.filter(item => item !== keyword);
    history.unshift(keyword);
    history = history.slice(0, 10); // 只保留最近10条
    wx.setStorageSync('searchHistory', history);
    this.setData({ searchHistory: history });
  },

  onSearchInput(e) {
    const text = e.detail.value;
    this.setData({ searchText: text });
    
    // 延迟搜索，避免频繁请求
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.searchTeachers(text);
    }, 300);
  },

  onSearchConfirm(e) {
    const text = e.detail.value;
    if (text.trim()) {
      this.saveSearchHistory(text);
      this.searchTeachers(text);
    }
  },

  searchTeachers(keyword) {
    if (!keyword.trim()) {
      this.setData({ 
        searchResults: [],
        searching: false
      });
      return;
    }

    this.setData({ searching: true });
    loadingManager.show('搜索中...');

    // 模拟搜索
    setTimeout(() => {
      const mockResults = [
        {
          id: 'search_1',
          name: '张老师',
          subject: '数学',
          experience: 5,
          price: 150,
          rating: 4.8
        },
        {
          id: 'search_2', 
          name: '李老师',
          subject: '英语',
          experience: 3,
          price: 120,
          rating: 4.9
        },
        {
          id: 'search_3',
          name: '王老师',
          subject: '物理',
          experience: 8,
          price: 180,
          rating: 4.7
        }
      ].filter(teacher => 
        teacher.name.includes(keyword) || 
        teacher.subject.includes(keyword)
      );

      this.setData({ 
        searchResults: mockResults,
        searching: false
      });
      loadingManager.hide();
      
      if (mockResults.length === 0) {
        // 修复：使用微信原生 API 替代 loadingManager.toast
        wx.showToast({
          title: '没有找到相关教师',
          icon: 'none',
          duration: 2000
        });
      }
    }, 1000);
  },

  searchByHistory(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({ searchText: keyword });
    this.searchTeachers(keyword);
  },

  searchByHot(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({ searchText: keyword });
    this.saveSearchHistory(keyword);
    this.searchTeachers(keyword);
  },

  clearSearch() {
    this.setData({ 
      searchText: '',
      searchResults: [],
      searching: false
    });
  },

  clearHistory() {
    wx.removeStorageSync('searchHistory');
    this.setData({ searchHistory: [] });
    // 修复：使用微信原生 API 替代 loadingManager.toast
    wx.showToast({
      title: '搜索历史已清除',
      icon: 'none',
      duration: 2000
    });
  },

  // 修改：搜索结果跳转到教师详情页面
  viewTeacherDetail(e) {
    const teacher = e.currentTarget.dataset.teacher;
    wx.navigateTo({
      url: `/pages/teacher/detail/detail?id=${teacher.id}`
    });
  },

  goBack() {
    wx.navigateBack();
  }
});