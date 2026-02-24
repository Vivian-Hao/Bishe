// services/userservice.js - 简化版本，添加角色支持
class UserService {
  getUserInfo() {
    try {
      return wx.getStorageSync('current_user');
    } catch (e) {
      return null;
    }
  }

  // 微信登录
  wechatLogin(role) {
    const userInfo = {
      id: 'user_' + Date.now(),
      nickname: '微信用户',
      role: role, // student 或 teacher
      avatar: '/assets/images/default-avatar.png'
    };
    
    wx.setStorageSync('current_user', userInfo);
    return userInfo;
  }

  // 学生登录
  studentLogin() {
    return this.wechatLogin('student');
  }

  // 教师登录
  teacherLogin() {
    return this.wechatLogin('teacher');
  }

  // 检查是否登录
  isLoggedIn() {
    return !!this.getUserInfo();
  }

  // 获取当前用户ID
  getUserId() {
    const userInfo = this.getUserInfo();
    return userInfo ? userInfo.id : null;
  }

  // 获取当前用户角色
  getUserRole() {
    const userInfo = this.getUserInfo();
    return userInfo ? userInfo.role : null;
  }

  // 更新用户信息
  updateUserInfo(userData) {
    const currentUser = this.getUserInfo();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      wx.setStorageSync('current_user', updatedUser);
      return updatedUser;
    }
    return null;
  }

  // 注销
  logout() {
    try {
      wx.removeStorageSync('current_user');
      return true;
    } catch (e) {
      return false;
    }
  }

  // 模拟学生用户（用于测试）
  mockStudentLogin() {
    const studentInfo = {
      id: 'student_001',
      nickname: '测试学生',
      role: 'student',
      avatar: '/assets/images/default-avatar.png',
      phone: '13800138000'
    };
    
    wx.setStorageSync('current_user', studentInfo);
    return studentInfo;
  }

  // 模拟教师用户（用于测试）
  mockTeacherLogin() {
    const teacherInfo = {
      id: 'teacher_1',
      nickname: '测试教师',
      role: 'teacher',
      avatar: '/assets/images/default-avatar.png',
      phone: '13800138001'
    };
    
    wx.setStorageSync('current_user', teacherInfo);
    return teacherInfo;
  }
}

// 导出实例
module.exports = new UserService();