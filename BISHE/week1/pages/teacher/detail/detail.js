// 路径正确：从 detail.js 到 services 目录需要向上三层
const loadingManager = require('../../../utils/loading');
const teacherService = require('../../../services/teacherService');

Page({
  data: {
    teacherId: '',
    teacherInfo: null,
    loading: false
  },

  onLoad(options) {
    console.log('🎯 测试开始 - detail.js 已加载');
    console.log('传入参数:', options);
    
    // 测试 teacherService 导入
    console.log('teacherService 对象:', teacherService);
    console.log('getTeacherById 方法:', typeof teacherService.getTeacherById);
    
    // 调试：检查 teacherService
    console.log('teacherService:', teacherService);
    console.log('getTeacherById:', typeof teacherService.getTeacherById);
    
    if (!options.id) {
      // 使用 wx.showToast 替代 loadingManager.error
      wx.showToast({
        title: '教师ID不能为空',
        icon: 'error',
        duration: 2000
      });
      wx.navigateBack();
      return;
    }
    
    this.setData({ teacherId: options.id });
    this.loadTeacherDetail();
  },

  async loadTeacherDetail() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    // 使用 wx.showLoading 替代 loadingManager.show
    wx.showLoading({
      title: '加载教师详情...',
      mask: true
    });
    
    try {
      console.log('开始调用 getTeacherById...');
      
      // 检查 teacherService 是否有效
      if (!teacherService || typeof teacherService.getTeacherById !== 'function') {
        throw new Error('teacherService 无效或 getTeacherById 不是函数');
      }
      
      const result = await teacherService.getTeacherById(this.data.teacherId);
      console.log('调用结果:', result);
      
      if (result && result.success) {
        this.setData({ 
          teacherInfo: result.data 
        });
      } else {
        const message = result ? result.message : '教师不存在';
        wx.showToast({
          title: message,
          icon: 'error',
          duration: 2000
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }
    } catch (error) {
      console.error('加载教师详情失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'error',
        duration: 2000
      });
    } finally {
      wx.hideLoading();
      this.setData({ loading: false });
    }
  },

  contactTeacher() {
    if (!this.data.teacherInfo) return;
    
    wx.showModal({
      title: '联系老师',
      content: `联系电话：${this.data.teacherInfo.phone}`,
      confirmText: '拨打',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.makePhoneCall({
            phoneNumber: this.data.teacherInfo.phone
          });
        }
      }
    });
  },

  createOrder() {
    // 检查登录状态
    const userInfo = wx.getStorageSync('current_user');
    if (!userInfo) {
      wx.showModal({
        title: '需要登录',
        content: '请先登录后再进行预约',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            });
          }
        }
      });
      return;
    }

    // 跳转到预约页面
    wx.navigateTo({
      url: `/pages/order/create/create?teacherId=${this.data.teacherId}`
    });
  }
});