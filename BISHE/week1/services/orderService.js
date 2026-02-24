// services/orderService.js

import teacherService from './teacherService.js';
import notifyService from './notifyService.js';

/**
 * 订单服务
 */
class OrderService {
  constructor() {
    // 模拟订单数据
    this.orders = [
      {
        id: 'order_001',
        orderNo: 'T202401200001',
        studentId: 'student_001',
        studentName: '小明',
        teacherId: 'teacher_1',
        teacherName: '张老师',
        subject: '数学',
        orderType: 'single',      // single: 单次课, package: 套餐
        price: 150,
        discount: 0,
        totalAmount: 150,
        duration: 2,              // 课时长（小时）
        classTime: {
          date: '2024-01-25',
          startTime: '18:00',
          endTime: '20:00'
        },
        address: '线上（腾讯会议）',
        remark: '希望讲解三角函数部分',
        status: 'completed',      // pending, paid, confirmed, in_progress, completed, cancelled
        payment: {
          method: 'wechat',
          transactionId: 'wx202401200001',
          paidTime: '2024-01-20 10:30:00'
        },
        rating: 5,
        review: '老师讲解得很详细，方法很实用！',
        reviewTime: '2024-01-25 20:30:00',
        createdAt: '2024-01-20 10:00:00',
        updatedAt: '2024-01-25 20:30:00'
      }
    ];
    
    // 订单状态流转
    this.statusFlow = {
      pending: ['paid', 'cancelled'],
      paid: ['confirmed', 'refunded'],
      confirmed: ['in_progress', 'cancelled'],
      in_progress: ['completed'],
      completed: [],
      cancelled: [],
      refunded: []
    };
  }

  /**
   * 创建订单
   */
  createOrder(orderData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // 1. 验证教师信息
          const teacher = teacherService.getAllTeachers().find(t => t.id === orderData.teacherId);
          if (!teacher) {
            throw new Error('教师不存在');
          }
          
          // 2. 生成订单号
          const orderNo = this._generateOrderNo();
          
          // 3. 创建订单对象
          const newOrder = {
            id: `order_${Date.now()}`,
            orderNo,
            studentId: orderData.studentId || 'student_001',
            studentName: orderData.studentName || '测试学生',
            teacherId: orderData.teacherId,
            teacherName: teacher.name,
            subject: teacher.subject,
            orderType: orderData.orderType || 'single',
            price: orderData.price || teacher.price,
            discount: orderData.discount || 0,
            totalAmount: (orderData.price || teacher.price) - (orderData.discount || 0),
            duration: orderData.duration || 2,
            classTime: orderData.classTime,
            address: orderData.address || '线上授课',
            remark: orderData.remark || '',
            status: 'pending',
            payment: null,
            rating: null,
            review: null,
            reviewTime: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          // 4. 保存订单
          this.orders.unshift(newOrder);
          
          // 5. 发送通知
          notifyService.sendOrderCreated(newOrder);
          
          resolve({
            success: true,
            data: newOrder,
            message: '订单创建成功'
          });
        } catch (error) {
          reject({
            success: false,
            message: error.message || '创建订单失败'
          });
        }
      }, 300);
    });
  }

  /**
   * 获取订单详情
   */
  getOrderById(orderId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
          resolve({
            success: true,
            data: order
          });
        } else {
          resolve({
            success: false,
            message: '订单不存在'
          });
        }
      }, 200);
    });
  }

  /**
   * 获取用户订单列表
   */
  getUserOrders(userId, role = 'student', filters = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let userOrders;
        
        if (role === 'student') {
          userOrders = this.orders.filter(order => order.studentId === userId);
        } else if (role === 'teacher') {
          userOrders = this.orders.filter(order => order.teacherId === userId);
        } else {
          userOrders = [];
        }
        
        // 状态筛选
        if (filters.status) {
          userOrders = userOrders.filter(order => order.status === filters.status);
        }
        
        // 按时间倒序排序
        userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        resolve({
          success: true,
          data: userOrders,
          total: userOrders.length
        });
      }, 300);
    });
  }

  /**
   * 更新订单状态
   */
  updateOrderStatus(orderId, status, extraData = {}) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const orderIndex = this.orders.findIndex(o => o.id === orderId);
        if (orderIndex === -1) {
          reject({ success: false, message: '订单不存在' });
          return;
        }
        
        const order = this.orders[orderIndex];
        const allowedStatus = this.statusFlow[order.status];
        
        if (!allowedStatus || !allowedStatus.includes(status)) {
          reject({ success: false, message: '不允许的状态变更' });
          return;
        }
        
        // 更新订单
        this.orders[orderIndex] = {
          ...order,
          status,
          updatedAt: new Date().toISOString(),
          ...extraData
        };
        
        // 发送通知
        notifyService.sendOrderStatusChanged(
          this.orders[orderIndex],
          order.status,
          status
        );
        
        resolve({
          success: true,
          data: this.orders[orderIndex],
          message: '订单状态更新成功'
        });
      }, 200);
    });
  }

  /**
   * 支付订单
   */
  async payOrder(orderId, paymentMethod = 'wechat') {
    try {
      // 模拟支付
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const paymentData = {
        method: paymentMethod,
        transactionId: `WX${Date.now()}${Math.floor(Math.random() * 1000)}`,
        paidTime: new Date().toISOString()
      };
      
      return await this.updateOrderStatus(orderId, 'paid', {
        payment: paymentData
      });
    } catch (error) {
      return {
        success: false,
        message: error.message || '支付失败'
      };
    }
  }

  /**
   * 教师确认订单
   */
  confirmOrder(orderId) {
    return this.updateOrderStatus(orderId, 'confirmed');
  }

  /**
   * 开始上课
   */
  startClass(orderId) {
    return this.updateOrderStatus(orderId, 'in_progress');
  }

  /**
   * 完成订单
   */
  completeOrder(orderId) {
    return this.updateOrderStatus(orderId, 'completed', {
      completedAt: new Date().toISOString()
    });
  }

  /**
   * 取消订单
   */
  cancelOrder(orderId, reason = '') {
    return this.updateOrderStatus(orderId, 'cancelled', {
      cancelReason: reason,
      cancelledAt: new Date().toISOString()
    });
  }

  /**
   * 评价订单
   */
  reviewOrder(orderId, rating, review) {
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          const order = await this.getOrderById(orderId);
          if (!order.success || order.data.status !== 'completed') {
            throw new Error('只能评价已完成的订单');
          }
          
          if (rating < 1 || rating > 5) {
            throw new Error('评分必须在1-5分之间');
          }
          
          const result = await this.updateOrderStatus(orderId, 'completed', {
            rating,
            review,
            reviewTime: new Date().toISOString()
          });
          
          resolve(result);
        } catch (error) {
          reject({
            success: false,
            message: error.message
          });
        }
      }, 300);
    });
  }
  // 在orderService中添加
async completeReview(orderId, reviewData) {
  console.log('完成评价，订单ID:', orderId, '评价数据:', reviewData)
  
  // 1. 更新订单状态为已完成评价
  const order = await this.updateOrderStatus(orderId, 'reviewed')
  
  // 2. 更新教师评分（这里需要调用教师服务）
  // 3. 保存评价内容
  
  return order
}

  /**
   * 生成订单号
   */
  _generateOrderNo() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `T${year}${month}${day}${randomNum}`;
  }
}

// 导出单例
export default new OrderService();