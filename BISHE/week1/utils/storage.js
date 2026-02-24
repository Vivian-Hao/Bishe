// 本地存储工具类
class Storage {
  // 设置存储数据，支持过期时间（秒）
  set(key, data, expire = null) {
    const storageData = {
      data,
      expire: expire ? Date.now() + expire * 1000 : null
    };
    try {
      wx.setStorageSync(key, storageData);
      return true;
    } catch (e) {
      console.error('存储数据失败:', e);
      return false;
    }
  }

  // 获取存储数据
  get(key) {
    try {
      const storageData = wx.getStorageSync(key);
      if (!storageData) return null;
      
      // 检查是否过期
      if (storageData.expire && Date.now() > storageData.expire) {
        this.remove(key);
        return null;
      }
      
      return storageData.data;
    } catch (e) {
      console.error('获取数据失败:', e);
      return null;
    }
  }

  // 删除存储数据
  remove(key) {
    try {
      wx.removeStorageSync(key);
      return true;
    } catch (e) {
      console.error('删除数据失败:', e);
      return false;
    }
  }

  // 清空所有存储数据
  clear() {
    try {
      wx.clearStorageSync();
      return true;
    } catch (e) {
      console.error('清空数据失败:', e);
      return false;
    }
  }

  // 获取存储信息
  getInfo() {
    try {
      return wx.getStorageInfoSync();
    } catch (e) {
      console.error('获取存储信息失败:', e);
      return null;
    }
  }
}

module.exports = new Storage();