// pages/test/test.js - 添加测试方法
import userService from '../../services/userservice.js';

Page({
  // ... 原有代码 ...

  // 添加测试方法
  testStudentLogin() {
    const user = userService.mockStudentLogin();
    wx.showToast({ 
      title: `已登录为${user.nickname}(${user.role})`, 
      icon: 'success' 
    });
    
    // 刷新页面显示
    setTimeout(() => {
      wx.navigateBack();
    }, 1000);
  },

  testTeacherLogin() {
    const user = userService.mockTeacherLogin();
    wx.showToast({ 
      title: `已登录为${user.nickname}(${user.role})`, 
      icon: 'success' 
    });
    
    // 刷新页面显示
    setTimeout(() => {
      wx.navigateBack();
    }, 1000);
  },

  testLogout() {
    userService.logout();
    wx.showToast({ title: '已注销', icon: 'success' });
    
    // 刷新页面显示
    setTimeout(() => {
      wx.navigateBack();
    }, 1000);
  }
});