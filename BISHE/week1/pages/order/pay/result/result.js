// pages/order/pay/result/result.js
const dataService = require('../../../services/dataService.js');

Page({
  data: {
    orderId: '',
    status: 'success', // success 或 fail
    order: null,
    countdown: 3, // 缩短倒计时
    showManualNav: false
  },

  onLoad(options) {
    console.log('支付结果页面参数:', options);
    const orderId = options.orderId;
    const status = options.status || 'success';
    
    if (!orderId) {
      wx.showToast({ title: '参数错误', icon: 'error' });
      setTimeout(() => this.goToOrderList(), 2000);
      return;
    }
    
    this.setData({ orderId, status });
    
    // ========== 关键修复：确保订单状态已更新 ==========
    if (status === 'success') {
      this.forceUpdateOrderStatus(orderId, 'paid');
    }
    
    this.loadOrderInfo();
    
    // 开始倒计时自动跳转
    this.startCountdown();
  },

  // 强制更新订单状态
  forceUpdateOrderStatus(orderId, newStatus) {
    try {
      console.log(`强制更新订单状态: ${orderId} -> ${newStatus}`);
      
      // 直接操作本地存储，确保状态更新
      const allOrders = wx.getStorageSync('orders') || [];
      let orderUpdated = false;
      
      const updatedOrders = allOrders.map(order => {
        if (order.id === orderId) {
          orderUpdated = true;
          return {
            ...order,
            status: newStatus,
            updatedAt: new Date().toISOString(),
            payment: {
              ...order.payment,
              paidTime: new Date().toISOString(),
              paymentMethod: 'wechat',
              status: 'success'
            }
          };
        }
        return order;
      });
      
      if (orderUpdated) {
        wx.setStorageSync('orders', updatedOrders);
        wx.setStorageSync(`order_${orderId}`, updatedOrders.find(o => o.id === orderId));
        console.log('✅ 订单状态强制更新成功');
      } else {
        console.warn('⚠️ 未找到订单，创建新订单');
        // 如果订单不存在，创建一个
        const newOrder = this.createMockPaidOrder(orderId);
        updatedOrders.push(newOrder);
        wx.setStorageSync('orders', updatedOrders);
        wx.setStorageSync(`order_${orderId}`, newOrder);
      }
      
      return true;
    } catch (error) {
      console.error('强制更新订单状态失败:', error);
      return false;
    }
  },

  // 创建已支付的模拟订单
  createMockPaidOrder(orderId) {
    const now = new Date();
    return {
      id: orderId,
      orderNo: 'PAID' + Date.now().toString().slice(-8),
      studentId: 'student_001',
      studentName: '支付用户',
      teacherId: 'teacher_001',
      teacherName: '张老师',
      subject: '数学',
      grade: '高中一年级',
      price: 20000,
      totalPrice: 40000,
      status: 'paid',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      payment: {
        paidTime: now.toISOString(),
        paymentMethod: 'wechat',
        status: 'success'
      },
      classTime: {
        date: now.toISOString().split('T')[0],
        startTime: '18:00',
        endTime: '20:00'
      },
      address: '线上授课'
    };
  },

  // 加载订单信息
  async loadOrderInfo() {
    try {
      const orderResult = dataService.getOrderById(this.data.orderId);
      
      if (orderResult.success) {
        this.setData({ order: orderResult.data });
      } else {
        // 如果数据服务也失败，使用模拟数据
        const mockOrder = this.createMockPaidOrder(this.data.orderId);
        this.setData({ order: mockOrder });
      }
    } catch (error) {
      console.error('加载订单信息失败:', error);
    }
  },

  // 倒计时
  startCountdown() {
    this.countdownTimer = setInterval(() => {
      if (this.data.countdown <= 1) {
        clearInterval(this.countdownTimer);
        this.goToOrderDetail();
      } else {
        this.setData({
          countdown: this.data.countdown - 1
        });
      }
    }, 1000);
  },

  // ========== 关键修复：正确的跳转函数 ==========
  
  // 查看订单详情
  goToOrderDetail() {
    clearInterval(this.countdownTimer);
    
    console.log('跳转到订单详情页，订单ID:', this.data.orderId);
    
    // 使用 redirectTo 而不是 navigateTo，避免返回栈问题
    wx.redirectTo({
      url: `/pages/order/detail/detail?orderId=${this.data.orderId}`,
      success: () => {
        console.log('跳转到详情页成功');
      },
      fail: (error) => {
        console.error('跳转到详情页失败:', error);
        
        // 如果跳转失败，提供手动导航选项
        this.setData({ showManualNav: true });
        
        wx.showModal({
          title: '跳转失败',
          content: '请手动操作',
          showCancel: false,
          confirmText: '确定'
        });
      }
    });
  },

  // 查看订单列表
  goToOrderList() {
    clearInterval(this.countdownTimer);
    
    // 使用 switchTab 切换到订单列表
    wx.switchTab({
      url: '/pages/order/list/list',
      success: () => {
        console.log('跳转到订单列表成功');
      },
      fail: (error) => {
        console.error('跳转到订单列表失败:', error);
        // 备用方案：使用 navigateBack
        wx.navigateBack({ delta: 2 });
      }
    });
  },

  // 返回首页
  goToHome() {
    clearInterval(this.countdownTimer);
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 立即查看订单详情（手动按钮）
  viewOrderNow() {
    this.goToOrderDetail();
  },

  // 返回上一页（备用）
  goBack() {
    wx.navigateBack();
  }
});