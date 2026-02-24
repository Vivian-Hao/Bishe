// pages/order/list/list.js
const orderService = require('../../../services/orderService.js');
const userService = require('../../../services/userservice.js');
const dataService = require('../../../services/dataService.js'); // 新增

Page({
  data: {
    activeStatus: '', // 当前筛选状态
    orders: [],
    userRole: 'student', // student 或 teacher
    userInfo: null, // 用户信息
    statusMap: {
      pending: '待支付',
      paid: '已支付',
      confirmed: '已确认',
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消',
      refunded: '已退款'
    },
    isLoading: false,
    isEmpty: false
  },

  onLoad(options) {
    // 从参数获取筛选状态
    const status = options.status || '';
    this.setData({ activeStatus: status });
    
    // 检查登录状态
    this.checkLogin();
  },

  onShow() {
    // 每次显示页面时重新检查用户信息和加载订单
    this.checkLogin();
    if (this.data.userInfo) {
      this.loadOrders();
    }
  },

  // 检查登录状态
  checkLogin() {
    const userInfo = userService.getUserInfo();
    if (!userInfo) {
      // 未登录，跳转到登录页
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/user/user'
            });
          }
        }
      });
      return false;
    }
    
    this.setData({
      userInfo: userInfo,
      userRole: userInfo.role || 'student'
    });
    
    return true;
  },

  // ========== 关键修改：加载订单数据 ==========
  async loadOrders() {
    if (this.data.isLoading) return;
    
    if (!this.checkLogin()) return;
    
    this.setData({ isLoading: true, isEmpty: false });
    wx.showLoading({ title: '加载中...' });
    
    const userId = this.data.userInfo.id;
    const userRole = this.data.userRole;
    
    try {
      // 从本地存储获取用户订单
      const filters = this.data.activeStatus ? { status: this.data.activeStatus } : {};
      const localResult = dataService.getUserOrders(userId, userRole, filters);
      
      let orders = [];
      
      if (localResult.success && localResult.data.length > 0) {
        // 本地有数据，使用本地数据
        orders = localResult.data;
        console.log('从本地存储加载订单成功，数量:', orders.length);
      } else {
        // 本地没有数据，尝试从服务加载
        console.log('本地无订单数据，尝试从服务加载');
        
        let serviceResult;
        if (orderService && orderService.getUserOrders) {
          serviceResult = await orderService.getUserOrders(userId, userRole, filters);
        }
        
        if (serviceResult && serviceResult.success) {
          orders = serviceResult.data;
          console.log('从服务加载订单成功，数量:', orders.length);
          
          // 将服务数据保存到本地
          orders.forEach(order => {
            dataService.saveOrder(order);
          });
        } else {
          // 服务也没有数据，创建模拟数据用于测试
          console.log('服务无数据，创建模拟订单用于测试');
          const mockOrder = dataService.createMockOrder(userId, userRole);
          
          // 保存模拟订单
          dataService.saveOrder(mockOrder);
          orders = [mockOrder];
        }
      }
      
      // 格式化订单数据用于显示
      const formattedOrders = orders.map(order => ({
        ...order,
        formattedPrice: this.formatPrice(order.totalPrice || order.price || 0),
        formattedDate: this.formatDate(order.createdAt),
        statusText: this.data.statusMap[order.status] || order.status,
        canPay: order.status === 'pending',
        canReview: order.status === 'completed' && !order.rating && userRole === 'student',
        canConfirm: order.status === 'paid' && userRole === 'teacher',
        canStart: order.status === 'confirmed' && userRole === 'teacher',
        canComplete: order.status === 'in_progress' && userRole === 'teacher',
        canCancel: order.status === 'pending' || order.status === 'paid'
      }));
      
      this.setData({
        orders: formattedOrders,
        isLoading: false,
        isEmpty: formattedOrders.length === 0
      });
      
      wx.hideLoading();
      
    } catch (error) {
      console.error('加载订单失败:', error);
      this.setData({ isLoading: false, isEmpty: true });
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'error' });
    }
  },

  // 状态筛选切换
  onStatusChange(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ activeStatus: status }, () => {
      this.loadOrders();
    });
  },

  // 状态文本转换
  getStatusText(status) {
    return this.data.statusMap[status] || status;
  },

  // 跳转到订单详情
  goToDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order/detail/detail?orderId=${orderId}`
    });
  },

  // 跳转到支付页面
  // 在 list.js 中修改 goToPay 方法
goToPay(e) {
  const orderId = e.currentTarget.dataset.id;
  console.log('列表页去支付，订单ID:', orderId);
  
  // 先验证订单是否存在
  const orderResult = dataService.getOrderById(orderId);
  if (!orderResult.success) {
    wx.showToast({
      title: '订单不存在或已失效',
      icon: 'error'
    });
    return;
  }
  
  // 使用 redirectTo 而不是 navigateTo，避免返回栈问题
  wx.redirectTo({
    url: `/pages/order/pay/pay?orderId=${orderId}`,
    success: () => {
      console.log('跳转到支付页面成功');
    },
    fail: (error) => {
      console.error('跳转到支付页面失败:', error);
      
      // 备用方案：使用 navigateTo
      wx.navigateTo({
        url: `/pages/order/pay/pay?orderId=${orderId}`,
        fail: (err) => {
          wx.showToast({
            title: '无法打开支付页面',
            icon: 'error'
          });
        }
      });
    }
  });
},
  // 跳转到评价页面
  goToReview(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order/review/review?orderId=${orderId}`
    });
  },

  // 跳转到教师列表
  goToTeachers() {
    wx.switchTab({
      url: '/pages/teachers/teachers'
    });
  },

  // 取消订单
  async cancelOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            // 更新本地订单状态
            const updateResult = dataService.updateOrderStatus(orderId, 'cancelled');
            
            if (updateResult.success) {
              wx.showToast({ title: '取消成功', icon: 'success' });
              this.loadOrders(); // 重新加载列表
            } else {
              wx.showToast({ title: '取消失败', icon: 'error' });
            }
          } catch (error) {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'error' });
          }
        }
      }
    });
  },

  // 确认订单（教师）
  async confirmOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认接单',
      content: '确定要接受这个订单吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            // 更新本地订单状态
            const updateResult = dataService.updateOrderStatus(orderId, 'confirmed');
            
            if (updateResult.success) {
              wx.showToast({ title: '接单成功', icon: 'success' });
              this.loadOrders();
            } else {
              wx.showToast({ title: '操作失败', icon: 'error' });
            }
          } catch (error) {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'error' });
          }
        }
      }
    });
  },

  // 开始上课（教师）
  async startClass(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '开始上课',
      content: '确定要开始上课吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            // 更新本地订单状态
            const updateResult = dataService.updateOrderStatus(orderId, 'in_progress');
            
            if (updateResult.success) {
              wx.showToast({ title: '开始上课', icon: 'success' });
              this.loadOrders();
            } else {
              wx.showToast({ title: '操作失败', icon: 'error' });
            }
          } catch (error) {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'error' });
          }
        }
      }
    });
  },

  // 完成课程（教师）
  async completeOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '完成课程',
      content: '确定要完成这个课程吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            // 更新本地订单状态
            const updateResult = dataService.updateOrderStatus(orderId, 'completed');
            
            if (updateResult.success) {
              wx.showToast({ title: '课程完成', icon: 'success' });
              this.loadOrders();
            } else {
              wx.showToast({ title: '操作失败', icon: 'error' });
            }
          } catch (error) {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'error' });
          }
        }
      }
    });
  },

  // 格式化价格（分转元）
  formatPrice(priceInCents) {
    if (!priceInCents) return '0.00';
    const priceInYuan = priceInCents / 100;
    return priceInYuan.toFixed(2);
  },

  // 格式化日期
  formatDate(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return '今天';
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return `${date.getMonth() + 1}-${date.getDate()}`;
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    if (this.data.userInfo) {
      this.loadOrders();
    }
    wx.stopPullDownRefresh();
  },

  // 调试：添加测试订单
  addTestOrder() {
    if (!this.data.userInfo) return;
    
    const mockOrder = dataService.createMockOrder(this.data.userInfo.id, this.data.userRole);
    dataService.saveOrder(mockOrder);
    
    wx.showToast({
      title: '已添加测试订单',
      icon: 'success'
    });
    
    // 重新加载
    setTimeout(() => {
      this.loadOrders();
    }, 1000);
  }
});