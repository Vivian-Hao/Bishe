// 通用工具函数

// 防抖函数
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// 节流函数
const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// 深拷贝
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const clonedObj = {};
    Object.keys(obj).forEach(key => {
      clonedObj[key] = deepClone(obj[key]);
    });
    return clonedObj;
  }
};

// 验证手机号
const validatePhone = (phone) => {
  return /^1[3-9]\d{9}$/.test(phone);
};

// 验证邮箱
const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// 计算距离文本
const getDistanceText = (distance) => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}米`;
  } else {
    return `${distance.toFixed(1)}公里`;
  }
};

module.exports = {
  debounce,
  throttle,
  deepClone,
  validatePhone,
  validateEmail,
  getDistanceText
};