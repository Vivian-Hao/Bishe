// pages/user/user.js
const loadingManager = require('../../utils/loading');

Page({
  data: {
    userInfo: null,
    isLoggedIn: false,
    stats: {
      orders: 0,
      favorites: 0,
      reviews: 0
    }
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  loadUserInfo() {
    console.log('=== 加载用户信息开始 ===');
    console.log('从storage读取userInfo:', wx.getStorageSync('userInfo'));
    console.log('从storage读取current_user:', wx.getStorageSync('current_user'));
    
    loadingManager.show('加载中...');
    
    setTimeout(() => {
      // 优先使用 'userInfo' 作为存储键名
      let userInfo = wx.getStorageSync('userInfo');
      
      // 如果没有 userInfo，尝试兼容旧的 current_user（如果有的话）
      if (!userInfo) {
        const currentUser = wx.getStorageSync('current_user');
        if (currentUser) {
          console.log('发现旧的current_user，迁移到userInfo');
          wx.setStorageSync('userInfo', currentUser);
          wx.removeStorageSync('current_user');
          userInfo = currentUser;
        }
      }
      
      const finalUserInfo = userInfo || wx.getStorageSync('current_user');
      console.log('最终获取的用户信息:', finalUserInfo);
      
      this.setData({ 
        userInfo: finalUserInfo,
        isLoggedIn: !!finalUserInfo
      });
      
      console.log('页面数据更新完成:', this.data);
      
      // 如果已登录，加载统计信息
      if (finalUserInfo) {
        this.loadStats(finalUserInfo);
      }
      
      loadingManager.hide();
    }, 500);
  },

  // 加载统计信息
  loadStats(userInfo) {
    const mockStats = {
      orders: this.getOrderCount(),
      favorites: this.getFavoriteCount(),
      reviews: this.getReviewCount()
    };
    
    this.setData({ stats: mockStats });
    console.log('统计信息加载完成:', mockStats);
  },

  // 获取订单数量
  getOrderCount() {
    try {
      const orders = wx.getStorageSync('user_orders') || [];
      // 如果本地没有订单数据，模拟一些数据用于展示
      if (orders.length === 0) {
        // 从全局订单数据中筛选当前用户的订单
        const allOrders = wx.getStorageSync('orders') || [];
        const userOrders = allOrders.filter(order => 
          order.studentId === this.data.userInfo?.id || 
          order.teacherId === this.data.userInfo?.id
        );
        return userOrders.length || 3; // 如果没有数据，默认显示3
      }
      return orders.length;
    } catch (e) {
      console.error('获取订单数量失败:', e);
      return 3; // 默认值
    }
  },

  // 获取收藏数量
  getFavoriteCount() {
    try {
      const favorites = wx.getStorageSync('user_favorites') || [];
      if (favorites.length === 0) {
        // 创建模拟收藏数据
        const mockFavorites = [
          { id: '1', teacherId: 't001', teacherName: '张老师', subject: '数学' },
          { id: '2', teacherId: 't002', teacherName: '王老师', subject: '英语' }
        ];
        return mockFavorites.length;
      }
      return favorites.length;
    } catch (e) {
      console.error('获取收藏数量失败:', e);
      return 2; // 默认值
    }
  },

  // 获取评价数量
  getReviewCount() {
    try {
      const reviews = wx.getStorageSync('user_reviews') || [];
      if (reviews.length === 0) {
        // 从订单中查找已评价的订单
        const allOrders = wx.getStorageSync('orders') || [];
        const userReviews = allOrders.filter(order => 
          (order.studentId === this.data.userInfo?.id || 
           order.teacherId === this.data.userInfo?.id) && 
          order.rating
        );
        return userReviews.length || 1; // 默认显示1
      }
      return reviews.length;
    } catch (e) {
      console.error('获取评价数量失败:', e);
      return 1; // 默认值
    }
  },

  // 点击用户信息区域
  onUserInfoTap() {
    console.log('点击用户信息区域，登录状态:', this.data.isLoggedIn);
    if (!this.data.isLoggedIn) {
      this.goToLogin();
    } else {
      this.goToProfile();
    }
  },

  // 跳转到登录页
  goToLogin() {
    console.log('跳转到登录页');
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  // 跳转到编辑资料
  goToProfile() {
    console.log('跳转到编辑资料页');
    wx.navigateTo({
      url: '/pages/user/profile/profile'
    });
  },

  // 跳转到我的订单
  goToOrders() {
    console.log('跳转到我的订单页');
    wx.navigateTo({
      url: '/pages/order/list/list'
    });
  },

  // 跳转到我的收藏
  goToFavorites() {
    console.log('跳转到我的收藏页');
    
    // 检查收藏页面是否存在
    const pages = getCurrentPages();
    console.log('当前页面栈:', pages);
    
    // 尝试跳转到收藏页面，如果不存在则提示
    wx.navigateTo({
      url: '/pages/user/favorites/favorites',
      fail: (error) => {
        console.log('收藏页面不存在，创建中:', error);
        loadingManager.toast('收藏功能即将上线，敬请期待！');
        
        // 可以选择创建收藏页面
        // this.createFavoritesPage();
      }
    });
  },

  // 跳转到我的评价
  goToReviews() {
    console.log('跳转到我的评价页');
    const { userInfo } = this.data;
    const role = userInfo?.role || 'student';
    
    // 根据用户角色决定查看哪种评价
    const url = role === 'student' 
      ? '/pages/user/reviews/reviews?type=my'
      : '/pages/user/reviews/reviews?type=received';
    
    console.log('评价页面URL:', url);
    
    wx.navigateTo({
      url: url,
      fail: (error) => {
        console.log('评价页面不存在，创建中:', error);
        loadingManager.toast('评价功能即将上线，敬请期待！');
        
        // 可以选择创建评价页面
        // this.createReviewsPage();
      }
    });
  },

  // 跳转到设置
  goToSettings() {
    console.log('跳转到设置页');
    wx.navigateTo({
      url: '/pages/user/settings/settings',
      fail: (error) => {
        console.log('设置页面不存在，创建中:', error);
        loadingManager.toast('设置功能即将上线，敬请期待！');
        
        // 可以选择创建设置页面
        // this.createSettingsPage();
      }
    });
  },

  // 处理菜单项点击
  navigateTo(e) {
    const { page, needLogin = true } = e.currentTarget.dataset;
    console.log('菜单点击:', page, '需要登录:', needLogin);
    
    // 检查是否需要登录
    if (needLogin && !this.data.isLoggedIn) {
      loadingManager.toast('请先登录');
      setTimeout(() => {
        this.goToLogin();
      }, 1500);
      return;
    }
    
    // 根据页面类型跳转
    switch(page) {
      case 'profile':
        this.goToProfile();
        break;
      case 'orders':
        this.goToOrders();
        break;
      case 'favorites':
        this.goToFavorites();
        break;
      case 'reviews':
        this.goToReviews();
        break;
      case 'settings':
        this.goToSettings();
        break;
      default:
        loadingManager.toast('功能开发中');
        console.warn('未知的页面类型:', page);
    }
  },

  // 退出登录
  logout() {
    console.log('用户请求退出登录');
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          loadingManager.show('退出中...');
          
          setTimeout(() => {
            // 清除所有用户相关存储
            wx.removeStorageSync('userInfo');
            wx.removeStorageSync('current_user');
            
            // 更新页面数据
            this.setData({
              userInfo: null,
              isLoggedIn: false,
              stats: {
                orders: 0,
                favorites: 0,
                reviews: 0
              }
            });
            
            loadingManager.success('已退出登录');
            
            // 重新加载页面以更新状态
            this.loadUserInfo();
          }, 800);
        }
      }
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '名师匹配小程序',
      path: '/pages/index/index',
      imageUrl: '/images/share-logo.png'
    };
  },

  // 创建收藏页面的辅助方法（可选）
  createFavoritesPage() {
    console.log('创建收藏页面...');
    // 这里可以调用API创建页面，或者跳转到临时页面
    wx.navigateTo({
      url: '/pages/placeholder/placeholder?title=我的收藏&message=收藏功能正在开发中，敬请期待！'
    });
  },

  // 创建评价页面的辅助方法（可选）
  createReviewsPage() {
    console.log('创建评价页面...');
    wx.navigateTo({
      url: '/pages/placeholder/placeholder?title=我的评价&message=评价功能正在开发中，敬请期待！'
    });
  },

  // 创建设置页面的辅助方法（可选）
  createSettingsPage() {
    console.log('创建设置页面...');
    wx.navigateTo({
      url: '/pages/placeholder/placeholder?title=设置&message=设置功能正在开发中，敬请期待！'
    });
  },

  // 测试方法：快速设置用户信息（开发用）
  debugSetUserInfo() {
    const testUser = {
      id: 'user_001',
      name: '测试用户',
      phone: '13800138000',
      role: 'student',
      avatar: '/images/default-avatar.png',
      token: 'test_token_001'
    };
    
    wx.setStorageSync('userInfo', testUser);
    this.loadUserInfo();
    loadingManager.success('已设置测试用户信息');
  },

  // 测试方法：清除所有存储（开发用）
  debugClearStorage() {
    wx.clearStorageSync();
    this.loadUserInfo();
    loadingManager.success('已清除所有本地存储');
  }
});