// pages/order/detail/detail.js

// 修改导入方式 - 使用 require
const utils = require('../../../utils/utils.js');

Page({
  data: {
    // ... 数据
  },

  onLoad(options) {
    // 测试导入是否成功
    console.log('utils模块:', utils);
    console.log('formatDate函数是否存在:', typeof utils.formatDate);
    console.log('formatTime函数:', typeof utils.formatTime);
    
    // 如果导入失败，使用备用方案
    if (!utils || !utils.formatDate) {
      console.warn('utils模块导入失败，使用备用方案');
      // 创建备用工具函数
      this.utils = {
        formatDate: this._fallbackFormatDate
      };
    } else {
      this.utils = utils;
    }
    
    // 继续其他逻辑...
  },

  // 私有方法：使用导入的 formatDate
  _formatDate(dateString) {
    if (!dateString) return '';
    
    try {
      // 使用导入的 formatDate 函数
      return this.utils.formatDate(dateString, 'datetime');
    } catch (error) {
      console.warn('使用 formatDate 失败，使用备用方案:', error);
      // 备用方案
      return this._fallbackFormatDate(dateString);
    }
  },

  // 备用格式化函数
  _fallbackFormatDate(dateString) {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '';
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  // ... 其他方法
});