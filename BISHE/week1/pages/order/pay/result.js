// result.js 核心逻辑
Page({
  data: {
    status: 'success', // success | fail
    orderId: '',
    amount: 0
  },

  onLoad(options) {
    this.setData({
      status: options.status || 'success',
      orderId: options.id || '',
      amount: parseFloat(options.amount) || 0
    })
  },

  // 查看订单详情
  viewOrderDetail() {
    wx.redirectTo({
      url: `/pages/order/detail/detail?id=${this.data.orderId}`
    })
  },

  // 返回首页
  backToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  // 继续预约
  bookAgain() {
    wx.navigateBack({ delta: 3 }) // 返回到教师列表
  }
})