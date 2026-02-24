// 使用小写路径
const userservice = require('./services/userservice');

App({
  globalData: {
    userInfo: null,
    isLoggedIn: false
  },

  onLaunch() {
    console.log('小程序初始化完成');
    // 初始化用户状态
    this.checkLoginStatus();
  },

  onShow() {
    console.log('小程序显示');
  },

  onHide() {
    console.log('小程序隐藏');
  },

  checkLoginStatus() {
    const userInfo = userservice.getUserInfo();
    this.globalData.userInfo = userInfo;
    this.globalData.isLoggedIn = !!userInfo;
    
    console.log('登录状态:', this.globalData.isLoggedIn);
  },

  // 全局登录状态检查
  requireLogin() {
    if (!this.globalData.isLoggedIn) {
      wx.showModal({
        title: '需要登录',
        content: '请先登录后再进行操作',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            });
          }
        }
      });
      return false;
    }
    return true;
  }
  
}
);