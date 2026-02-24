// pages/order/detail/detail.js

// 使用 require 而不是 import
const orderService = require('../../../services/orderService.js');
const teacherService = require('../../../services/teacherService.js');
const userService = require('../../../services/userservice.js');
const notifyService = require('../../../services/notifyService.js');

// ========== 修改这里：移除对 utils/utils.js 的依赖 ==========
// 原来的代码：
// const { formatDate } = require('../../../utils/utils.js');

// 改为本地实现 formatDate 函数
const localFormatDate = (dateString, format = 'datetime') => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  switch(format) {
    case 'date':
      return `${year}-${month}-${day}`;
    case 'time':
      return `${hours}:${minutes}`;
    case 'datetime':
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    case 'short':
      return `${month}-${day} ${hours}:${minutes}`;
    default:
      return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
};

// 添加调试信息，检查模块加载状态
console.log('=== 订单详情页模块加载状态 ===');
console.log('orderService:', orderService ? '加载成功' : '加载失败');
console.log('teacherService:', teacherService ? '加载成功' : '加载失败');
console.log('userService:', userService ? '加载成功' : '加载失败');
console.log('notifyService:', notifyService ? '加载成功' : '加载失败');
console.log('localFormatDate:', typeof localFormatDate);
console.log('==============================');

Page({
  data: {
    orderId: '',
    order: null,
    teacher: null,
    userRole: 'student',
    currentUser: null,
    isLoggedIn: false,
    
    // 状态映射
    statusMap: {
      pending: { text: '待支付', color: '#ff6b00', bgColor: '#fff3e8' },
      paid: { text: '已支付', color: '#1890ff', bgColor: '#e6f7ff' },
      confirmed: { text: '已确认', color: '#52c41a', bgColor: '#f6ffed' },
      in_progress: { text: '进行中', color: '#722ed1', bgColor: '#f9f0ff' },
      completed: { text: '已完成', color: '#999', bgColor: '#fafafa' },
      cancelled: { text: '已取消', color: '#ff4d4f', bgColor: '#fff2f0' },
      refunded: { text: '已退款', color: '#ff4d4f', bgColor: '#fff2f0' }
    },
    
    // 操作按钮配置
    actionButtons: []
  },

  onLoad(options) {
    console.log('订单详情页onLoad，参数:', options);
    const orderId = options.orderId || options.id;
    if (!orderId) {
      wx.showToast({ title: '参数错误', icon: 'error' });
      wx.navigateBack();
      return;
    }
    
    this.setData({ orderId });
    this.checkLoginStatus();
  },

  onShow() {
    console.log('订单详情页onShow，登录状态:', this.data.isLoggedIn);
    if (this.data.isLoggedIn) {
      this.loadOrderDetail();
    } else {
      // 即使未登录也尝试加载数据
      this.loadOrderDetail();
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    try {
      const currentUser = userService.getUserInfo ? userService.getUserInfo() : null;
      const isLoggedIn = userService.isLoggedIn ? userService.isLoggedIn() : false;
      
      console.log('检查登录状态:', { currentUser, isLoggedIn });
      
      this.setData({
        currentUser,
        isLoggedIn,
        userRole: currentUser ? currentUser.role : 'student'
      });
      
      if (!isLoggedIn) {
        console.log('用户未登录，允许查看订单详情');
        // 不强制跳转，允许查看订单详情
      }
    } catch (error) {
      console.error('检查登录状态出错:', error);
      // 设置默认值继续
      this.setData({
        currentUser: null,
        isLoggedIn: false,
        userRole: 'student'
      });
    }
  },

  // 加载订单详情
  async loadOrderDetail() {
    console.log('=== 订单详情页加载开始 ===');
    console.log('订单ID:', this.data.orderId);
    
    wx.showLoading({ title: '加载中...' });
    
    try {
      // ========== 关键修改：优先从本地存储获取真实数据 ==========
      
      // 1. 先尝试从本地缓存直接获取
      const cachedOrder = wx.getStorageSync(`order_${this.data.orderId}`);
      console.log('从缓存获取的订单:', cachedOrder);
      
      let order;
      
      if (cachedOrder) {
        console.log('✅ 从缓存加载订单成功');
        order = cachedOrder;
      } else {
        // 2. 尝试从订单列表查找
        const allOrders = wx.getStorageSync('orders') || [];
        console.log('所有订单数量:', allOrders.length);
        
        const orderFromList = allOrders.find(o => o.id === this.data.orderId);
        if (orderFromList) {
          console.log('✅ 从订单列表找到订单');
          // 缓存这个订单
          wx.setStorageSync(`order_${this.data.orderId}`, orderFromList);
          order = orderFromList;
        } else {
          // 3. 如果本地都没有，尝试使用orderService（模拟数据）
          console.log('本地无订单数据，尝试使用orderService');
          if (orderService && orderService.getOrderById) {
            const orderRes = await orderService.getOrderById(this.data.orderId);
            if (orderRes && orderRes.success) {
              order = orderRes.data;
              console.log('从orderService获取订单:', order);
              
              // 保存到本地存储，避免下次找不到
              this.saveOrderToLocal(order);
            } else {
              throw new Error('订单服务返回失败');
            }
          } else {
            throw new Error('orderService不可用');
          }
        }
      }
      
      // 检查订单状态
      console.log('订单当前状态:', order.status);
      console.log('订单完整数据:', order);
      
      // 格式化日期字段
      order.formattedCreatedAt = this._formatDate(order.createdAt);
      
      if (order.payment && order.payment.paidTime) {
        order.formattedPaidTime = this._formatDate(order.payment.paidTime);
        console.log('支付时间:', order.formattedPaidTime);
      } else {
        console.log('订单未支付或没有支付时间');
      }
      
      if (order.completedAt) {
        order.formattedCompletedAt = this._formatDate(order.completedAt);
      }
      
      if (order.reviewTime) {
        order.formattedReviewTime = this._formatDate(order.reviewTime);
      }
      
      this.setData({ order });
      
      // 加载教师信息
      if (order.teacherId) {
        await this.loadTeacherInfo(order.teacherId);
      } else {
        console.log('订单中没有教师ID');
      }
      
      // 更新操作按钮
      this.updateActionButtons(order);
      
      wx.hideLoading();
      
      // 调试：打印当前页面栈
      const pages = getCurrentPages();
      console.log('当前页面栈:', pages.map(p => p.route));
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 加载订单详情失败:', error);
      
      // 使用模拟数据作为最后手段
      console.log('使用模拟数据作为备用');
      const mockOrder = this.createMockOrder();
      
      // 保存模拟订单到本地，避免重复失败
      this.saveOrderToLocal(mockOrder);
      
      // 格式化模拟订单
      mockOrder.formattedCreatedAt = this._formatDate(mockOrder.createdAt);
      this.setData({ order: mockOrder });
      this.updateActionButtons(mockOrder);
      
      wx.showToast({ 
        title: '加载订单失败，显示模拟数据', 
        icon: 'none',
        duration: 2000 
      });
    }
  },
  
  // 新增：保存订单到本地存储
  saveOrderToLocal(order) {
    try {
      if (!order || !order.id) return false;
      
      // 保存到单独缓存
      wx.setStorageSync(`order_${order.id}`, order);
      
      // 保存到订单列表
      let allOrders = wx.getStorageSync('orders') || [];
      const existingIndex = allOrders.findIndex(o => o.id === order.id);
      
      if (existingIndex >= 0) {
        allOrders[existingIndex] = order;
      } else {
        allOrders.push(order);
      }
      
      wx.setStorageSync('orders', allOrders);
      
      console.log(`✅ 订单已保存到本地: ${order.id}`);
      return true;
    } catch (error) {
      console.error('保存订单到本地失败:', error);
      return false;
    }
  },
  
  // 新增：加载教师信息
  async loadTeacherInfo(teacherId) {
    try {
      let teacher;
      
      if (teacherService && teacherService.getTeacherById) {
        const teacherRes = await teacherService.getTeacherById(teacherId);
        if (teacherRes.success) {
          teacher = teacherRes.data;
        }
      }
      
      // 如果服务失败，使用模拟数据
      if (!teacher) {
        teacher = {
          id: teacherId,
          name: '张老师',
          subject: '数学',
          avatar: '/images/default-avatar.png',
          rating: 4.8,
          price: 200
        };
      }
      
      this.setData({ teacher });
      console.log('教师信息加载完成:', teacher);
    } catch (error) {
      console.error('加载教师信息失败:', error);
    }
  },
  
  // 修改createMockOrder方法，确保有正确格式
  createMockOrder() {
    console.log('创建模拟订单，订单ID:', this.data.orderId);
    
    const now = new Date();
    const orderId = this.data.orderId || `mock_${Date.now()}`;
    
    // 检查本地存储是否有支付状态记录
    const paymentRecord = wx.getStorageSync(`payment_${orderId}`);
    const isPaid = paymentRecord === 'paid';
    
    console.log('支付记录:', paymentRecord, '是否已支付:', isPaid);
    
    const mockOrder = {
      id: orderId,
      orderNo: `MOCK${Date.now().toString().slice(-8)}`,
      studentId: 'student_001',
      teacherId: 'teacher_001',
      teacherName: '张老师',
      subject: '数学',
      grade: '高中一年级',
      duration: 2,
      price: 20000,
      totalPrice: 40000,
      status: isPaid ? 'paid' : 'pending', // 根据支付记录决定状态
      createdAt: now.toISOString(),
      classTime: {
        date: now.toISOString().split('T')[0],
        startTime: '18:00',
        endTime: '20:00'
      },
      address: '线上授课',
      remark: '这是一个模拟订单',
      type: 'single'
    };
    
    // 如果是已支付状态，添加支付信息
    if (isPaid) {
      mockOrder.payment = {
        paidTime: now.toISOString(),
        paymentMethod: 'wechat',
        status: 'success'
      };
    }
    
    return mockOrder;
  },
  
  // 新增：调试方法，在控制台调用
  debugCheckPaymentStatus() {
    const orderId = this.data.orderId;
    console.log('=== 调试支付状态检查 ===');
    console.log('订单ID:', orderId);
    
    // 检查本地缓存
    const cachedOrder = wx.getStorageSync(`order_${orderId}`);
    console.log('本地缓存订单:', cachedOrder);
    
    // 检查订单列表
    const allOrders = wx.getStorageSync('orders') || [];
    const orderInList = allOrders.find(o => o.id === orderId);
    console.log('订单列表中的订单:', orderInList);
    
    // 检查支付记录
    const paymentRecord = wx.getStorageSync(`payment_${orderId}`);
    console.log('支付记录:', paymentRecord);
    
    // 检查订单服务
    if (orderService && orderService.getOrderById) {
      orderService.getOrderById(orderId).then(res => {
        console.log('orderService返回:', res);
      });
    }
    
    console.log('当前页面订单:', this.data.order);
    console.log('========================');
  },
  
  // 新增：强制更新订单状态为已支付（调试用）
  debugForcePaid() {
    const orderId = this.data.orderId;
    const now = new Date().toISOString();
    
    // 更新当前页面的订单
    const updatedOrder = {
      ...this.data.order,
      status: 'paid',
      payment: {
        paidTime: now,
        paymentMethod: 'wechat',
        status: 'success'
      }
    };
    
    this.setData({ order: updatedOrder });
    this.updateActionButtons(updatedOrder);
    
    // 保存到本地存储
    this.saveOrderToLocal(updatedOrder);
    
    // 记录支付状态
    wx.setStorageSync(`payment_${orderId}`, 'paid');
    
    wx.showToast({
      title: '已强制设为已支付',
      icon: 'success'
    });
    
    console.log('订单已强制设为已支付:', orderId);
  },

  // 创建模拟订单数据
  createMockOrder() {
    const now = new Date();
    const mockOrder = {
      id: this.data.orderId || 'mock_order_' + Date.now(),
      orderNo: 'MO' + Date.now().toString().slice(-8),
      studentId: 'student_001',
      teacherId: 'teacher_001',
      teacherName: '张老师',
      subject: '数学',
      grade: '高中一年级',
      duration: 60,
      price: 20000, // 分
      status: 'pending',
      createdAt: now.toISOString(),
      address: '北京市海淀区',
      studentName: '李同学',
      studentPhone: '13800138000',
      teacherPhone: '13900139000',
      note: '需要重点讲解二次函数',
      formattedCreatedAt: this._formatDate(now.toISOString())
    };
    
    return mockOrder;
  },

  // 私有方法：格式化日期（使用本地 formatDate 函数）
  _formatDate(dateString) {
    if (!dateString) return '';
    console.log('格式化日期:', dateString);
    
    try {
      // 使用本地实现的 formatDate 函数
      return localFormatDate(dateString, 'datetime');
    } catch (error) {
      console.warn('格式化日期失败，使用备用方案:', error);
      // 备用方案
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    }
  },

  // 根据订单状态和用户角色更新操作按钮
  updateActionButtons(order) {
    const { userRole, currentUser, isLoggedIn } = this.data;
    const buttons = [];
    
    console.log('更新操作按钮:', { userRole, currentUser, isLoggedIn, orderStatus: order.status });
    
    // 如果未登录，显示登录按钮
    if (!isLoggedIn) {
      buttons.push(
        { text: '登录后操作', type: 'primary', action: 'login' }
      );
      this.setData({ actionButtons: buttons });
      return;
    }
    
    // 检查当前用户是否有权限操作此订单
    const isOrderOwner = (userRole === 'student' && order.studentId === currentUser?.id) ||
                        (userRole === 'teacher' && order.teacherId === currentUser?.id);
    
    if (!isOrderOwner) {
      console.log('用户没有操作权限');
      this.setData({ actionButtons: buttons });
      return;
    }
    
    switch(order.status) {
      case 'pending':
        if (userRole === 'student') {
          buttons.push(
            { text: '取消订单', type: 'secondary', action: 'cancel' },
            { text: '去支付', type: 'primary', action: 'pay' }
          );
        }
        break;
        
      case 'paid':
        if (userRole === 'teacher') {
          buttons.push(
            { text: '拒绝订单', type: 'secondary', action: 'cancel' },
            { text: '确认接单', type: 'primary', action: 'confirm' }
          );
        }
        break;
        
      case 'confirmed':
        if (userRole === 'teacher') {
          buttons.push(
            { text: '开始上课', type: 'primary', action: 'start' }
          );
        } else if (userRole === 'student') {
          buttons.push(
            { text: '联系老师', type: 'secondary', action: 'contact' }
          );
        }
        break;
        
      case 'in_progress':
        if (userRole === 'teacher') {
          buttons.push(
            { text: '完成课程', type: 'primary', action: 'complete' }
          );
        }
        break;
        
      case 'completed':
        if (userRole === 'student' && !order.rating) {
          buttons.push(
            { text: '评价订单', type: 'primary', action: 'review' }
          );
        }
        buttons.push(
          { text: '再次预约', type: 'secondary', action: 'reorder' }
        );
        break;
        
      case 'cancelled':
      case 'refunded':
        buttons.push(
          { text: '重新预约', type: 'primary', action: 'reorder' }
        );
        break;
    }
    
    // 总是显示联系按钮（除了特定状态）
    if (order.status !== 'cancelled' && order.status !== 'refunded') {
      buttons.push({ text: '联系客服', type: 'secondary', action: 'contactService' });
    }
    
    console.log('最终操作按钮:', buttons);
    this.setData({ actionButtons: buttons });
  },

  // 处理操作按钮点击
  async handleAction(e) {
    const action = e.currentTarget.dataset.action;
    const { order, userRole, isLoggedIn } = this.data;
    
    console.log('操作按钮点击:', action, { isLoggedIn });
    
    // 处理登录按钮
    if (action === 'login') {
      this.goToLogin();
      return;
    }
    
    // 检查登录状态
    if (!isLoggedIn) {
      wx.showModal({
        title: '请先登录',
        content: '需要登录后才能操作订单',
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            this.goToLogin();
          }
        }
      });
      return;
    }
    
    switch(action) {
      case 'pay':
        this.goToPay();
        break;
        
      case 'cancel':
        await this.cancelOrder();
        break;
        
      case 'confirm':
        await this.confirmOrder();
        break;
        
      case 'start':
        await this.startClass();
        break;
        
      case 'complete':
        await this.completeOrder();
        break;
        
      case 'review':
        this.goToReview();
        break;
        
      case 'reorder':
        this.reorder();
        break;
        
      case 'contact':
        this.contactTeacher();
        break;
        
      case 'contactService':
        this.contactCustomerService();
        break;
    }
  },

  // 跳转到登录页
  goToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  // 跳转到支付页面
  goToPay() {
    const orderId = this.data.order.id;
    console.log('跳转到支付页面，订单ID:', orderId);
    
    wx.navigateTo({
      url: `/pages/order/pay/pay?id=${orderId}`,
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '无法打开支付页面',
          icon: 'error'
        });
      }
    });
  },

  // 取消订单
  async cancelOrder() {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个订单吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            let result;
            if (orderService && orderService.cancelOrder) {
              result = await orderService.cancelOrder(this.data.orderId, '用户主动取消');
            } else {
              result = { success: true, message: '模拟取消成功' };
            }
            
            wx.hideLoading();
            if (result.success) {
              wx.showToast({ title: '取消成功', icon: 'success' });
              this.loadOrderDetail(); // 重新加载订单详情
            } else {
              wx.showToast({ title: result.message || '取消失败', icon: 'error' });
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
  async confirmOrder() {
    wx.showModal({
      title: '确认接单',
      content: '确定要接受这个订单吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            let result;
            if (orderService && orderService.confirmOrder) {
              result = await orderService.confirmOrder(this.data.orderId);
            } else {
              result = { success: true, message: '模拟确认成功' };
            }
            
            wx.hideLoading();
            if (result.success) {
              wx.showToast({ title: '接单成功', icon: 'success' });
              this.loadOrderDetail();
            } else {
              wx.showToast({ title: result.message || '操作失败', icon: 'error' });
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
  async startClass() {
    wx.showModal({
      title: '开始上课',
      content: '确定要开始上课吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            let result;
            if (orderService && orderService.startClass) {
              result = await orderService.startClass(this.data.orderId);
            } else {
              result = { success: true, message: '模拟开始上课' };
            }
            
            wx.hideLoading();
            if (result.success) {
              wx.showToast({ title: '开始上课', icon: 'success' });
              this.loadOrderDetail();
            } else {
              wx.showToast({ title: result.message || '操作失败', icon: 'error' });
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
  async completeOrder() {
    wx.showModal({
      title: '完成课程',
      content: '确定要完成这个课程吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          
          try {
            let result;
            if (orderService && orderService.completeOrder) {
              result = await orderService.completeOrder(this.data.orderId);
            } else {
              result = { success: true, message: '模拟课程完成' };
            }
            
            wx.hideLoading();
            if (result.success) {
              wx.showToast({ title: '课程完成', icon: 'success' });
              this.loadOrderDetail();
            } else {
              wx.showToast({ title: result.message || '操作失败', icon: 'error' });
            }
          } catch (error) {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'error' });
          }
        }
      }
    });
  },

  // 跳转到评价页面
  goToReview() {
    const orderId = this.data.order.id;
    console.log('跳转到评价页面，订单ID:', orderId);
    
    wx.navigateTo({
      url: `/pages/order/review/review?id=${orderId}`,
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '无法打开评价页面',
          icon: 'error'
        });
      }
    });
  },

  // 重新预约
  reorder() {
    const { order } = this.data;
    if (order && order.teacherId) {
      wx.navigateTo({
        url: `/pages/order/create/create?teacherId=${order.teacherId}`
      });
    }
  },

  // 联系教师
  contactTeacher() {
    const { order } = this.data;
    if (order && order.teacherId) {
      wx.makePhoneCall({
        phoneNumber: order.teacherPhone || '13800138000' // 模拟电话
      });
    }
  },

  // 联系客服
  contactCustomerService() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567' // 模拟客服电话
    });
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  },

  // 复制订单号
  copyOrderNo() {
    const { order } = this.data;
    if (order) {
      wx.setClipboardData({
        data: order.orderNo,
        success: () => {
          wx.showToast({ title: '订单号已复制', icon: 'success' });
        }
      });
    }
  },

  // 分享订单
  onShareAppMessage() {
    const { order } = this.data;
    return {
      title: `我正在预约${order.teacherName}的${order.subject}课程`,
      path: `/pages/order/detail/detail?orderId=${order.id}`
    };
  },

  // 调试方法：快速创建测试订单（控制台调用）
  debugCreateTestOrder() {
    const testOrder = this.createMockOrder();
    this.setData({ order: testOrder });
    this.updateActionButtons(testOrder);
    console.log('测试订单已创建:', testOrder);
    wx.showToast({ title: '测试订单已加载', icon: 'success' });
  }
});