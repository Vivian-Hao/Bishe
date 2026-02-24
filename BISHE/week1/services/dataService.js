// /services/dataService.js

const dataService = {
  // ========== 订单管理 ==========
  
  // 获取所有订单
  getAllOrders() {
    try {
      return wx.getStorageSync('orders') || [];
    } catch (error) {
      console.error('获取订单失败:', error);
      return [];
    }
  },
  
  // 根据ID获取订单
  getOrderById(orderId) {
    try {
      // 先尝试从专用缓存获取
      const cachedOrder = wx.getStorageSync(`order_${orderId}`);
      if (cachedOrder) {
        return { success: true, data: cachedOrder };
      }
      
      // 从订单列表查找
      const allOrders = this.getAllOrders();
      const order = allOrders.find(o => o.id === orderId);
      
      if (order) {
        // 缓存这个订单
        wx.setStorageSync(`order_${orderId}`, order);
        return { success: true, data: order };
      }
      
      return { success: false, message: '订单不存在' };
    } catch (error) {
      console.error('获取订单详情失败:', error);
      return { success: false, message: '系统错误' };
    }
  },
  
  // 保存订单
  saveOrder(order) {
    try {
      if (!order || !order.id) {
        console.error('无效的订单数据');
        return { success: false, message: '订单数据无效' };
      }
      
      const now = new Date().toISOString();
      const allOrders = this.getAllOrders();
      
      // 完善订单数据
      const orderToSave = {
        ...order,
        createdAt: order.createdAt || now,
        updatedAt: now,
        // 确保必要字段
        orderNo: order.orderNo || `ORD${Date.now()}${Math.random().toString().slice(2, 6)}`,
        status: order.status || 'pending'
      };
      
      // 查找是否已存在
      const existingIndex = allOrders.findIndex(o => o.id === order.id);
      
      if (existingIndex >= 0) {
        // 更新现有订单
        allOrders[existingIndex] = orderToSave;
      } else {
        // 添加新订单
        allOrders.push(orderToSave);
      }
      
      // 保存到本地存储
      wx.setStorageSync('orders', allOrders);
      
      // 单独缓存这个订单
      wx.setStorageSync(`order_${order.id}`, orderToSave);
      
      console.log(`✅ 订单已保存: ${order.id}`, orderToSave);
      return { success: true, data: orderToSave };
    } catch (error) {
      console.error('保存订单失败:', error);
      return { success: false, message: '保存失败' };
    }
  },
  
  // 更新订单状态
  updateOrderStatus(orderId, newStatus, paymentInfo = {}) {
    try {
      const allOrders = this.getAllOrders();
      const orderIndex = allOrders.findIndex(o => o.id === orderId);
      
      if (orderIndex === -1) {
        return { success: false, message: '订单不存在' };
      }
      
      // 更新订单
      const updatedOrder = {
        ...allOrders[orderIndex],
        status: newStatus,
        updatedAt: new Date().toISOString()
      };
      
      // 如果状态是paid，添加支付信息
      if (newStatus === 'paid') {
        updatedOrder.payment = {
          ...updatedOrder.payment,
          ...paymentInfo,
          paidTime: paymentInfo.paidTime || new Date().toISOString(),
          paymentMethod: paymentInfo.paymentMethod || 'wechat'
        };
      }
      
      allOrders[orderIndex] = updatedOrder;
      
      // 保存更新
      wx.setStorageSync('orders', allOrders);
      wx.setStorageSync(`order_${orderId}`, updatedOrder);
      
      console.log(`✅ 订单状态更新: ${orderId} -> ${newStatus}`);
      return { success: true, data: updatedOrder };
    } catch (error) {
      console.error('更新订单状态失败:', error);
      return { success: false, message: '更新失败' };
    }
  },
  
  // 获取用户订单
  getUserOrders(userId, userRole = 'student', filters = {}) {
    try {
      const allOrders = this.getAllOrders();
      
      // 根据用户角色筛选
      let userOrders;
      if (userRole === 'student') {
        userOrders = allOrders.filter(order => order.studentId === userId);
      } else if (userRole === 'teacher') {
        userOrders = allOrders.filter(order => order.teacherId === userId);
      } else {
        userOrders = [];
      }
      
      // 应用其他筛选条件
      if (filters.status) {
        userOrders = userOrders.filter(order => order.status === filters.status);
      }
      
      // 按创建时间倒序排列
      userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      return { success: true, data: userOrders };
    } catch (error) {
      console.error('获取用户订单失败:', error);
      return { success: false, message: '获取失败', data: [] };
    }
  },
  
  // 创建模拟订单（用于测试）
  createMockOrder(userId, userRole = 'student') {
    const now = new Date();
    const orderId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const mockOrder = {
      id: orderId,
      orderNo: `MOCK${now.getTime().toString().slice(-8)}`,
      studentId: userId,
      studentName: '测试学生',
      teacherId: 'teacher_001',
      teacherName: '张老师',
      subject: '数学',
      grade: '高中一年级',
      duration: 2,
      price: 20000, // 单位：分
      totalPrice: 40000,
      status: 'pending',
      createdAt: now.toISOString(),
      classTime: {
        date: now.toISOString().split('T')[0],
        startTime: '18:00',
        endTime: '20:00'
      },
      address: '线上授课',
      remark: '测试订单',
      type: 'single'
    };
    
    // 如果是教师角色，创建教师视角的订单
    if (userRole === 'teacher') {
      mockOrder.teacherId = userId;
      mockOrder.studentId = 'student_001';
      mockOrder.studentName = '李同学';
    }
    
    return mockOrder;
  }
};

module.exports = dataService;