const app = getApp()

Page({
  data: {
    // 订单信息
    orderId: '',
    order: null,
    teacher: null,
    
    // 评分数据
    rating: 5, // 默认5星
    ratings: [
      { value: 1, label: '非常差' },
      { value: 2, label: '差' },
      { value: 3, label: '一般' },
      { value: 4, label: '好' },
      { value: 5, label: '非常好' }
    ],
    currentRatingLabel: '非常好',
    
    // 评价内容
    content: '',
    contentLength: 0,
    maxContentLength: 500,
    
    // 标签选择
    tags: [
      { id: 1, name: '讲解清晰', selected: false },
      { id: 2, name: '耐心细致', selected: false },
      { id: 3, name: '经验丰富', selected: false },
      { id: 4, name: '方法独特', selected: false },
      { id: 5, name: '态度亲切', selected: false },
      { id: 6, name: '备课充分', selected: false },
      { id: 7, name: '互动良好', selected: false },
      { id: 8, name: '准时守时', selected: false }
    ],
    
    // 匿名评价
    isAnonymous: false,
    
    // 状态
    isSubmitting: false,
    isSubmitted: false,
    
    // 表单验证
    validation: {
      ratingValid: true,
      contentValid: true,
      minContentLength: 10
    }
  },

  onLoad(options) {
    console.log('📝 评价页面加载，参数:', options)
    
    // 获取订单ID
    const orderId = options.id || options.orderId
    if (!orderId) {
      this.showError('订单ID不存在，无法评价')
      return
    }
    
    this.setData({ orderId })
    this.loadOrderAndTeacher(orderId)
  },

  // 加载订单和教师信息
  async loadOrderAndTeacher(orderId) {
    wx.showLoading({ title: '加载中...' })
    
    try {
      // 模拟加载订单数据
      const order = this.getMockOrder(orderId)
      
      // 模拟加载教师数据
      const teacher = this.getMockTeacher(order.teacherId)
      
      this.setData({
        order,
        teacher
      })
      
      wx.hideLoading()
      
    } catch (error) {
      wx.hideLoading()
      this.showError('加载失败: ' + (error.message || '未知错误'))
    }
  },

  // 获取模拟订单数据
  getMockOrder(orderId) {
    const now = new Date()
    return {
      id: orderId,
      teacherId: 'T001',
      teacherName: '张老师',
      subject: '高中数学',
      amount: 299.00,
      startTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2天前
      endTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
      status: 'completed',
      studentName: '王同学'
    }
  },

  // 获取模拟教师数据
  getMockTeacher(teacherId) {
    return {
      id: teacherId,
      name: '张老师',
      avatar: '', // 可以留空或使用默认头像
      subject: '高中数学',
      rating: 4.8,
      totalReviews: 128,
      tags: ['讲解清晰', '耐心细致', '经验丰富']
    }
  },

  // 选择评分
  selectRating(e) {
    const rating = parseInt(e.currentTarget.dataset.rating)
    const ratingLabel = this.data.ratings.find(r => r.value === rating)?.label || ''
    
    this.setData({
      rating,
      currentRatingLabel: ratingLabel,
      'validation.ratingValid': true
    })
  },

  // 输入评价内容
  onContentInput(e) {
    const content = e.detail.value
    const length = content.length
    const isValid = length >= this.data.validation.minContentLength
    
    this.setData({
      content,
      contentLength: length,
      'validation.contentValid': isValid
    })
  },

  // 选择标签
  toggleTag(e) {
    const tagId = parseInt(e.currentTarget.dataset.id)
    const tags = this.data.tags.map(tag => {
      if (tag.id === tagId) {
        return { ...tag, selected: !tag.selected }
      }
      return tag
    })
    
    this.setData({ tags })
  },

  // 切换匿名
  toggleAnonymous() {
    this.setData({ isAnonymous: !this.data.isAnonymous })
  },

  // 验证表单
  validateForm() {
    const { rating, content, validation } = this.data
    
    const errors = []
    
    if (rating < 1 || rating > 5) {
      errors.push('请选择评分')
      this.setData({ 'validation.ratingValid': false })
    }
    
    if (content.length < validation.minContentLength) {
      errors.push(`评价内容至少${validation.minContentLength}个字`)
      this.setData({ 'validation.contentValid': false })
    }
    
    return errors
  },

  // 提交评价
  async submitReview() {
    console.log('📤 提交评价')
    
    // 验证表单
    const errors = this.validateForm()
    if (errors.length > 0) {
      wx.showToast({
        title: errors[0],
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 防止重复提交
    if (this.data.isSubmitting) return
    
    this.setData({ isSubmitting: true })
    wx.showLoading({ title: '提交中...', mask: true })
    
    try {
      // 模拟提交延迟
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // 获取选中的标签
      const selectedTags = this.data.tags
        .filter(tag => tag.selected)
        .map(tag => tag.name)
      
      // 构建评价数据
      const reviewData = {
        orderId: this.data.orderId,
        teacherId: this.data.order.teacherId,
        rating: this.data.rating,
        content: this.data.content.trim(),
        tags: selectedTags,
        isAnonymous: this.data.isAnonymous,
        submittedAt: new Date().toISOString()
      }
      
      console.log('✅ 提交的评价数据:', reviewData)
      
      // 这里应该调用API提交评价
      // await reviewService.submitReview(reviewData)
      
      // 模拟API调用成功
      const isSuccess = Math.random() < 0.95 // 95%成功率
      
      if (isSuccess) {
        // 提交成功
        this.setData({ isSubmitted: true })
        
        wx.hideLoading()
        
        // 显示成功提示
        wx.showToast({
          title: '评价成功！',
          icon: 'success',
          duration: 2000
        })
        
        // 延迟跳转
        setTimeout(() => {
          this.navigateAfterSubmit()
        }, 1500)
        
      } else {
        throw new Error('提交失败，请重试')
      }
      
    } catch (error) {
      console.error('❌ 提交评价失败:', error)
      
      this.setData({ isSubmitting: false })
      wx.hideLoading()
      
      wx.showModal({
        title: '提交失败',
        content: error.message || '网络错误，请稍后重试',
        showCancel: false,
        confirmText: '知道了'
      })
    }
  },

  // 提交后的跳转
  navigateAfterSubmit() {
    // 可以根据需要跳转到不同页面
    const pages = getCurrentPages()
    
    // 尝试返回订单详情页
    if (pages.length >= 2) {
      wx.navigateBack({ delta: 1 })
    } else {
      // 如果无法返回，跳转到订单列表
      wx.redirectTo({
        url: '/pages/order/list/list'
      })
    }
  },

  // 显示错误
  showError(message) {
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
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  },

  // 跳转到教师详情
  goToTeacherDetail() {
    if (this.data.teacher) {
      wx.navigateTo({
        url: `/pages/teacher/teacher?id=${this.data.teacher.id}`
      })
    }
  },

  // 查看评价示例
  showExample() {
    const examples = [
      "老师讲解非常清晰，让我对之前困惑的知识点有了新的理解。",
      "课堂互动很好，老师能够根据我的情况调整教学节奏。",
      "备课充分，解答问题很有耐心，推荐！",
      "教学方法独特，让我对学习产生了更大的兴趣。"
    ]
    
    const randomExample = examples[Math.floor(Math.random() * examples.length)]
    
    this.setData({
      content: randomExample,
      contentLength: randomExample.length,
      'validation.contentValid': randomExample.length >= this.data.validation.minContentLength
    })
    
    wx.showToast({
      title: '已填充示例',
      icon: 'none',
      duration: 1500
    })
  },

  // 清空评价
  clearContent() {
    this.setData({
      content: '',
      contentLength: 0,
      'validation.contentValid': false
    })
  }
})