// pages/order/pay/pay.js
const app = getApp()
const dataService = require('../../../services/dataService.js'); // 新增

Page({
  data: {
    orderId: '',
    order: null,
    loading: true,
    error: null,
    
    selectedMethod: 'wechat',
    paymentMethods: [
      { id: 'wechat', name: '微信支付', desc: '推荐使用，快速安全', icon: '💳' },
      { id: 'balance', name: '余额支付', desc: '使用账户余额支付', icon: '💰' }
    ],
    userBalance: 256.50,
    isPaying: false,
    agreed: true
  },

  onLoad(options) {
    console.log('支付页面加载，参数:', options)
    
    // 获取订单ID
    const orderId = options.orderId || options.id
    if (!orderId) {
      this.showError('订单ID不存在，请返回重新操作')
      return
    }
    
    this.setData({ orderId })
    this.loadOrderDetail(orderId)
  },

  onShow() {
    if (this.data.orderId && !this.data.loading) {
      this.loadOrderDetail(this.data.orderId, false)
    }
  },

  // 加载订单详情
  async loadOrderDetail(orderId, showLoading = true) {
    console.log('加载订单详情:', orderId)
    
    this.setData({ 
      loading: true,
      error: null 
    })
    
    if (showLoading) {
      wx.showLoading({ title: '加载中...', mask: true })
    }
    
    try {
      // ========== 关键修改：优先从本地存储加载订单 ==========
      const orderResult = dataService.getOrderById(orderId);
      
      let orderData;
      if (orderResult.success) {
        // 从本地存储加载成功
        orderData = orderResult.data;
        console.log('从本地存储加载订单成功:', orderData);
      } else {
        // 本地没有，使用模拟数据
        console.log('本地无订单数据，使用模拟数据');
        orderData = this.getMockOrder(orderId);
        
        // 保存模拟数据到本地（便于后续测试）
        dataService.saveOrder(orderData);
      }
      
      // 确保订单有需要的字段
      if (!orderData.status) {
        orderData.status = 'pending';
      }
      
      // 格式化显示数据
      const displayOrder = {
        ...orderData,
        statusText: this.getStatusText(orderData.status),
        statusColor: this.getStatusColor(orderData.status),
        formattedAmount: this.formatAmount(orderData.totalPrice || orderData.price || 0),
        formattedDate: this.formatDate(orderData.createdAt)
      };
      
      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      
      this.setData({
        order: displayOrder,
        loading: false
      })
      
      if (showLoading) {
        wx.hideLoading()
      }
      
    } catch (error) {
      console.error('加载订单失败:', error)
      
      this.setData({
        error: error.message || '加载失败',
        loading: false
      })
      
      if (showLoading) {
        wx.hideLoading()
      }
      
      wx.showToast({
        title: '加载失败',
        icon: 'error',
        duration: 2000
      })
    }
  },

  // 获取模拟订单数据（备用）
  getMockOrder(orderId) {
    const now = new Date();
    const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    
    return {
      id: orderId || 'ORD' + Date.now(),
      orderNo: 'MOCK' + Date.now().toString().slice(-8),
      teacherName: '张老师',
      teacherId: 'T001',
      studentName: '王同学',
      studentId: 'S001',
      subject: '高中数学',
      grade: '高三',
      price: 20000,
      totalPrice: 40000,
      status: 'pending',
      createdAt: now.toISOString(),
      classTime: {
        date: later.toISOString().split('T')[0],
        startTime: '18:00',
        endTime: '20:00'
      },
      address: '线上授课',
      remark: '测试订单'
    };
  },

  // 选择支付方式
  selectMethod(e) {
    const method = e.currentTarget.dataset.method
    console.log('选择支付方式:', method)
    
    this.setData({ selectedMethod: method })
    
    // 如果选择余额支付且余额不足，提示
    if (method === 'balance' && this.data.userBalance < (this.data.order.totalPrice / 100)) {
      const needAmount = (this.data.order.totalPrice / 100) - this.data.userBalance;
      wx.showModal({
        title: '余额不足',
        content: `当前余额 ¥${this.data.userBalance.toFixed(2)}，还需充值 ¥${needAmount.toFixed(2)}`,
        confirmText: '更换方式',
        cancelText: '去充值',
        success: (res) => {
          if (res.confirm) {
            this.setData({ selectedMethod: 'wechat' })
          } else if (res.cancel) {
            wx.showToast({
              title: '充值功能开发中',
              icon: 'none'
            })
          }
        }
      })
    }
  },

  // ========== 关键修改：支付处理函数 ==========
  async handlePay() {
    console.log('开始支付处理')
    
    // 检查协议
    if (!this.data.agreed) {
      wx.showToast({
        title: '请同意支付协议',
        icon: 'none'
      })
      return
    }
    
    // 防止重复点击
    if (this.data.isPaying) return
    
    const { orderId, selectedMethod, order } = this.data;
    
    this.setData({ isPaying: true })
    wx.showLoading({ title: '支付处理中...', mask: true })
    
    try {
      // 模拟支付处理延迟
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // ========== 关键：更新订单状态为已支付 ==========
      const updateResult = dataService.updateOrderStatus(orderId, 'paid', {
        paymentMethod: selectedMethod,
        paidTime: new Date().toISOString()
      });
      
      if (!updateResult.success) {
        throw new Error('更新订单状态失败');
      }
      
      console.log('✅ 支付成功，订单状态已更新');
      
      // 隐藏加载
      wx.hideLoading();
      this.setData({ isPaying: false });
      
      // 跳转到支付成功页面
      wx.redirectTo({
        url: `/pages/order/pay/result/result?orderId=${orderId}&status=success&amount=${order.totalPrice || order.price || 0}`
      })
      
    } catch (error) {
      console.error('支付异常:', error)
      
      this.setData({ isPaying: false })
      wx.hideLoading()
      
      wx.showModal({
        title: '支付失败',
        content: error.message || '支付失败，请稍后重试',
        showCancel: false,
        confirmText: '知道了'
      })
    }
  },

  // 状态文本
  getStatusText(status) {
    const map = {
      'pending': '待支付',
      'paid': '已支付',
      'confirmed': '已确认',
      'in_progress': '进行中',
      'completed': '已完成',
      'cancelled': '已取消'
    };
    return map[status] || status;
  },

  // 状态颜色
  getStatusColor(status) {
    const map = {
      'pending': '#fa6400',
      'paid': '#1890ff',
      'confirmed': '#52c41a',
      'in_progress': '#722ed1',
      'completed': '#999',
      'cancelled': '#ff4d4f'
    };
    return map[status] || '#999';
  },

  // 切换协议同意状态
  toggleAgreement() {
    this.setData({ agreed: !this.data.agreed })
  },

  // 显示协议
  showAgreement() {
    wx.showModal({
      title: '支付服务协议',
      content: `1. 支付成功后，订单将进入教师确认流程\n2. 如需退款，请在课程开始前24小时申请\n3. 最终解释权归平台所有`,
      showCancel: false,
      confirmText: '我知道了'
    })
  },

  // 重试加载
  retryLoad() {
    if (this.data.orderId) {
      this.loadOrderDetail(this.data.orderId)
    } else {
      wx.navigateBack()
    }
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 显示错误
  showError(message) {
    this.setData({ error: message })
    
    wx.showModal({
      title: '错误',
      content: message,
      showCancel: false,
      confirmText: '返回',
      success: () => {
        wx.navigateBack()
      }
    })
  },

  // 格式化日期
  formatDate(dateString) {
    if (!dateString) return ''
    
    const date = new Date(dateString)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    
    if (isToday) {
      return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    }
  },

  // 格式化金额（分转元）
  formatAmount(amountInCents) {
    const amountInYuan = amountInCents / 100;
    return amountInYuan.toFixed(2);
  }
}
);