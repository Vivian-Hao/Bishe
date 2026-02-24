// pages/order/create/create.js
const orderService = require('../../../services/orderService.js');
const teacherService = require('../../../services/teacherService.js');
const userService = require('../../../services/userservice.js');
const dataService = require('../../../services/dataService.js'); // 新增

Page({
  data: {
    teacherId: '',
    teacher: {},
    typeIndex: 0,
    typeOptions: ['单次课', '套餐课（5节）', '套餐课（10节）'],
    duration: 2,
    classDate: '',
    classTime: '18:00',
    addressIndex: 0,
    addressOptions: ['线上授课', '线下面授'],
    remark: '',
    totalPrice: 0,
    userInfo: null,
    isLoggedIn: false
  },

  onLoad(options) {
    // 检查登录状态
    this.checkLoginStatus();
    
    const teacherId = options.teacherId;
    if (!teacherId) {
      wx.showToast({ title: '参数错误', icon: 'error' });
      wx.navigateBack();
      return;
    }

    this.setData({ teacherId });
    this.loadTeacher(teacherId);
    
    // 设置默认日期（明天）
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.setData({
      classDate: tomorrow.toISOString().split('T')[0]
    });
  },

  onShow() {
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    const userInfo = userService.getUserInfo();
    const isLoggedIn = userService.isLoggedIn();
    
    this.setData({
      userInfo: userInfo,
      isLoggedIn: isLoggedIn
    });
    
    if (!isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      });
    }
  },

  async loadTeacher(teacherId) {
    try {
      const res = await teacherService.getTeacherById(teacherId);
      if (res.success) {
        this.setData({ 
          teacher: res.data,
          totalPrice: res.data.price * this.data.duration 
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'error' });
    }
  },

  onTypeChange(e) {
    const index = e.detail.value;
    this.setData({ typeIndex: index });
    this.updatePrice();
  },

  onDurationChange(e) {
    const duration = parseInt(e.detail.value) || 1;
    if (duration < 1) {
      wx.showToast({ title: '时长不能小于1小时', icon: 'none' });
      return;
    }
    if (duration > 8) {
      wx.showToast({ title: '时长不能超过8小时', icon: 'none' });
      return;
    }
    this.setData({ duration });
    this.updatePrice();
  },

  onDateChange(e) {
    const selectedDate = e.detail.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(selectedDate);
    
    if (selected < today) {
      wx.showToast({ title: '不能选择过去的日期', icon: 'none' });
      return;
    }
    
    this.setData({ classDate: selectedDate });
  },

  onTimeChange(e) {
    this.setData({ classTime: e.detail.value });
  },

  onAddressChange(e) {
    this.setData({ addressIndex: e.detail.value });
  },

  onRemarkChange(e) {
    this.setData({ remark: e.detail.value });
  },

  updatePrice() {
    const { teacher, duration, typeIndex } = this.data;
    
    if (!teacher || !teacher.price) {
      return;
    }
    
    let price = teacher.price * duration;
    
    // 套餐折扣
    if (typeIndex === 1) price = teacher.price * 5 * 0.9;  // 5节9折
    if (typeIndex === 2) price = teacher.price * 10 * 0.85; // 10节85折
    
    this.setData({ totalPrice: Math.round(price) });
  },

  goToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  async onSubmitOrder() {
    // 检查登录状态
    if (!this.data.isLoggedIn || !this.data.userInfo) {
      wx.showModal({
        title: '请先登录',
        content: '需要登录后才能下单',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.goToLogin();
          }
        }
      });
      return;
    }
    
    const { teacher, duration, classDate, classTime, addressOptions, addressIndex, remark, totalPrice, typeIndex, userInfo } = this.data;
    
    // 验证必填项
    if (!classDate || !classTime) {
      wx.showToast({ title: '请选择上课时间', icon: 'none' });
      return;
    }
    
    if (duration < 1 || duration > 8) {
      wx.showToast({ title: '请选择1-8小时内的时长', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '创建中...' });

    try {
      // 生成唯一订单ID
      const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const orderData = {
        id: orderId,
        studentId: userInfo.id,
        studentName: userInfo.name || userInfo.nickname || '微信用户',
        teacherId: teacher.id,
        teacherName: teacher.name,
        orderType: typeIndex === 0 ? 'single' : 'package',
        price: teacher.price,
        totalPrice: totalPrice,
        duration: duration,
        subject: teacher.subject,
        grade: teacher.grade || '未指定',
        classTime: {
          date: classDate,
          startTime: classTime,
          endTime: this.calculateEndTime(classTime, duration)
        },
        address: addressOptions[addressIndex],
        remark: remark || '无',
        status: 'pending'
      };

      console.log('正在创建的订单数据:', orderData);
      
      // ========== 关键修改：同时调用服务并保存到本地存储 ==========
      
      // 1. 先保存到本地存储（确保数据不会丢失）
      const localSaveResult = dataService.saveOrder(orderData);
      
      // 2. 再调用订单服务（模拟数据）
      let serviceResult;
      if (orderService && orderService.createOrder) {
        serviceResult = await orderService.createOrder(orderData);
      } else {
        // 如果服务不存在，使用模拟结果
        serviceResult = { success: true, data: orderData };
      }
      
      wx.hideLoading();
      
      if (serviceResult.success || localSaveResult.success) {
        wx.showToast({ 
          title: '订单创建成功', 
          icon: 'success',
          duration: 2000 
        });
        
        console.log('订单创建成功，即将跳转到支付页面，订单ID:', orderId);
        
        // 延迟跳转，让用户看到成功提示
        setTimeout(() => {
          wx.redirectTo({
            url: `/pages/order/pay/pay?orderId=${orderId}`
          });
        }, 1500);
      } else {
        wx.showToast({ 
          title: '创建失败，请重试', 
          icon: 'error',
          duration: 3000 
        });
      }
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ 
        title: '网络错误，请稍后重试', 
        icon: 'error',
        duration: 3000 
      });
      console.error('订单创建错误:', error);
    }
  },

  calculateEndTime(startTime, duration) {
    const [hour, minute] = startTime.split(':').map(Number);
    const endHour = hour + duration;
    return `${endHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  },

  goBack() {
    wx.navigateBack();
  }
});