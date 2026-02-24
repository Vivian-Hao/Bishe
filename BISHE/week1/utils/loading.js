class LoadingManager {
  constructor() {
    this.loadingCount = 0;
  }

  show(title = '加载中...') {
    if (this.loadingCount === 0) {
      wx.showLoading({
        title,
        mask: true
      });
    }
    this.loadingCount++;
  }

  hide() {
    if (this.loadingCount > 0) {
      this.loadingCount--;
    }
    if (this.loadingCount === 0) {
      wx.hideLoading();
    }
  }

  reset() {
    this.loadingCount = 0;
    wx.hideLoading();
  }
  success(message = '操作成功') {
    wx.showToast({
      title: message,
      icon: 'success',
      duration: 2000
    });
  }

  // 添加 error 方法
  error(message = '加载失败') {
    wx.showToast({
      title: message,
      icon: 'error',
      duration: 2000
    });
  }

  // 添加 toast 方法（如果你在别处用了）
  toast(title, icon = 'success') {
    wx.showToast({
      title,
      icon,
      duration: 2000
    });
  }
}

module.exports = new LoadingManager();