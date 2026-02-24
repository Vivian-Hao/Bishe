/**
 * 用户反馈工具
 * 用于收集用户遇到的问题和反馈
 */
class FeedbackTool {
  constructor() {
    this.feedbackList = [];
    this.maxFeedback = 100; // 最多保存100条反馈
  }

  // 收集用户反馈
  collectFeedback(type, content, page = '', extraData = {}) {
    const feedback = {
      id: `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type, // error, suggestion, question, other
      content,
      page,
      extraData,
      timestamp: new Date().toISOString(),
      userAgent: wx.getSystemInfoSync(),
      networkType: wx.getNetworkType ? wx.getNetworkType() : 'unknown'
    };

    // 保存到本地
    this.saveFeedback(feedback);
    
    // 实际项目中可以发送到服务器
    // this.sendToServer(feedback);
    
    console.log('📝 用户反馈收集:', feedback);
    return feedback;
  }

  // 保存反馈到本地
  saveFeedback(feedback) {
    let feedbacks = wx.getStorageSync('user_feedbacks') || [];
    
    feedbacks.unshift(feedback);
    
    // 限制数量
    if (feedbacks.length > this.maxFeedback) {
      feedbacks = feedbacks.slice(0, this.maxFeedback);
    }
    
    wx.setStorageSync('user_feedbacks', feedbacks);
    this.feedbackList = feedbacks;
  }

  // 获取所有反馈
  getFeedbacks(limit = 50) {
    const feedbacks = wx.getStorageSync('user_feedbacks') || [];
    return feedbacks.slice(0, limit);
  }

  // 清除反馈
  clearFeedbacks() {
    wx.removeStorageSync('user_feedbacks');
    this.feedbackList = [];
    return {
      success: true,
      message: '反馈数据已清除'
    };
  }

  // 导出反馈数据
  exportFeedbacks() {
    const feedbacks = this.getFeedbacks();
    const exportData = {
      exportTime: new Date().toISOString(),
      count: feedbacks.length,
      data: feedbacks
    };
    
    // 在控制台显示
    console.log('📤 反馈数据导出:', exportData);
    
    // 实际项目中可以生成文件或发送到服务器
    return exportData;
  }

  // 报告问题
  reportProblem(problem, screenshot = '') {
    return this.collectFeedback('error', problem, this.getCurrentPage(), {
      screenshot,
      stack: new Error().stack
    });
  }

  // 提出建议
  submitSuggestion(suggestion) {
    return this.collectFeedback('suggestion', suggestion, this.getCurrentPage());
  }

  // 提问
  askQuestion(question) {
    return this.collectFeedback('question', question, this.getCurrentPage());
  }

  // 获取当前页面
  getCurrentPage() {
    const pages = getCurrentPages();
    return pages.length > 0 ? pages[pages.length - 1].route : '';
  }

  // 显示反馈面板
  showFeedbackPanel() {
    wx.showModal({
      title: '反馈问题',
      content: '请描述你遇到的问题或建议',
      editable: true,
      placeholderText: '请详细描述...',
      success: (res) => {
        if (res.confirm && res.content) {
          this.submitSuggestion(res.content);
          wx.showToast({
            title: '感谢反馈',
            icon: 'success'
          });
        }
      }
    });
  }

  // 显示问题报告面板
  showProblemReport(problem) {
    wx.showModal({
      title: '报告问题',
      content: problem || '遇到了什么问题？',
      editable: true,
      placeholderText: '请描述具体问题...',
      success: (res) => {
        if (res.confirm && res.content) {
          this.reportProblem(res.content);
          wx.showToast({
            title: '问题已报告',
            icon: 'success'
          });
        }
      }
    });
  }
}

module.exports = new FeedbackTool();