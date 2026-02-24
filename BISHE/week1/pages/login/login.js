// pages/login/login.js
Page({
  data: {
    role: 'student', // 默认选择学生
    loading: false,
    userInfo: null
  },

  onLoad(options) {
    console.log('登录页面加载');
    
    // 检查是否已登录，如果已登录直接跳转
    const userInfo = wx.getStorageSync('current_user');
    if (userInfo) {
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  // 角色选择
  onRoleChange(e) {
    console.log('选择角色:', e.detail.value);
    this.setData({
      role: e.detail.value
    });
  },

  // 微信登录
  async login() {
    console.log('开始微信登录，角色:', this.data.role);
    
    // 防止重复点击
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      // 显示加载提示
      wx.showLoading({
        title: '登录中...',
        mask: true
      });
      
      // 方法1：尝试使用微信原生登录（需要用户授权）
      await this.tryWechatLogin();
      
    } catch (error) {
      console.error('微信登录失败:', error);
      
      // 如果微信登录失败，使用模拟登录
      await this.mockLogin();
      
    } finally {
      wx.hideLoading();
      this.setData({ loading: false });
    }
  },

  // 尝试微信原生登录
  async tryWechatLogin() {
    return new Promise((resolve, reject) => {
      // 先检查是否支持 getUserProfile
      if (wx.getUserProfile) {
        wx.getUserProfile({
          desc: '用于完善用户资料',
          success: (res) => {
            console.log('微信授权成功:', res.userInfo);
            this.saveUserInfo(res.userInfo, true);
            resolve();
          },
          fail: (err) => {
            console.warn('用户拒绝了微信授权:', err);
            reject(new Error('用户拒绝了授权'));
          }
        });
      } else {
        // 旧版本兼容：使用 getSetting 和 getUserInfo
        wx.getSetting({
          success: (res) => {
            if (res.authSetting['scope.userInfo']) {
              // 已经授权过
              wx.getUserInfo({
                success: (userRes) => {
                  console.log('获取用户信息成功:', userRes.userInfo);
                  this.saveUserInfo(userRes.userInfo, true);
                  resolve();
                },
                fail: (err) => {
                  console.error('获取用户信息失败:', err);
                  reject(err);
                }
              });
            } else {
              // 未授权，引导用户授权
              wx.authorize({
                scope: 'scope.userInfo',
                success: () => {
                  wx.getUserInfo({
                    success: (userRes) => {
                      this.saveUserInfo(userRes.userInfo, true);
                      resolve();
                    },
                    fail: reject
                  });
                },
                fail: reject
              });
            }
          },
          fail: reject
        });
      }
    });
  },

  // 模拟登录（当微信登录失败时使用）
  async mockLogin() {
    console.log('使用模拟登录');
    
    return new Promise((resolve) => {
      // 根据角色生成不同的模拟用户
      const mockUsers = {
        student: {
          id: 'student_001',
          nickname: '小明同学',
          role: 'student',
          avatar: '/assets/images/student-avatar.png',
          tags: ['数学', '耐心细致', '初中'],
          expectedPrice: 200,
          location: {
            latitude: 39.9042,
            longitude: 116.4074
          }
        },
        teacher: {
          id: 'teacher_001',
          nickname: '张老师',
          role: 'teacher',
          avatar: '/assets/images/teacher-avatar.png',
          subject: '数学',
          experience: 5,
          rating: 4.8,
          price: 150
        }
      };
      
      const userInfo = mockUsers[this.data.role];
      if (!userInfo) {
        userInfo = {
          id: 'user_' + Date.now(),
          nickname: '测试用户',
          role: this.data.role,
          avatar: '/assets/images/default-avatar.png'
        };
      }
      
      // 保存用户信息
      this.saveUserInfo(userInfo, false);
      resolve();
    });
  },

  // 保存用户信息并跳转
  saveUserInfo(userInfo, isRealWechat) {
    // 补充角色信息
    const userData = {
      ...userInfo,
      role: this.data.role,
      loginTime: new Date().toISOString(),
      isWechatLogin: isRealWechat
    };
    
    console.log('保存用户信息:', userData);
    
    // 存储到本地
    wx.setStorageSync('current_user', userData);
    wx.setStorageSync('userInfo', userData);
    
    // 显示成功提示
    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500
    });
    
    // 延迟跳转到首页
    setTimeout(() => {
      wx.switchTab({
        url: '/pages/index/index'
      });
    }, 1500);
  },

  // 页面卸载时清理
  onUnload() {
    this.setData({ loading: false });
  }
});