/**
 * 地理位置工具函数
 */

/**
 * 计算两个坐标点之间的距离（公里）
 * 使用Haversine公式
 * @param {Object} loc1 - 位置1 {latitude, longitude}
 * @param {Object} loc2 - 位置2 {latitude, longitude}
 * @returns {number} 距离（公里）
 */
export const calculateDistanceInKm = (loc1, loc2) => {
  if (!loc1 || !loc2 || !loc1.latitude || !loc1.longitude || !loc2.latitude || !loc2.longitude) {
    return Infinity;
  }
  
  const R = 6371; // 地球半径（公里）
  const dLat = toRadians(loc2.latitude - loc1.latitude);
  const dLon = toRadians(loc2.longitude - loc1.longitude);
  
  const lat1 = toRadians(loc1.latitude);
  const lat2 = toRadians(loc2.latitude);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return parseFloat(distance.toFixed(2));
};

/**
 * 获取当前位置
 * @returns {Promise} 位置信息
 */
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        resolve({
          latitude: res.latitude,
          longitude: res.longitude
        });
      },
      fail: (err) => {
        console.error('获取位置失败:', err);
        reject(err);
      }
    });
  });
};

/**
 * 获取城市信息
 * @param {number} latitude - 纬度
 * @param {number} longitude - 经度
 * @returns {Promise} 城市信息
 */
export const getCityInfo = (latitude, longitude) => {
  return new Promise((resolve, reject) => {
    // 注意：这里需要替换为你的腾讯地图密钥
    const key = 'YOUR_TENCENT_MAP_KEY';
    
    if (!key || key === 'YOUR_TENCENT_MAP_KEY') {
      console.warn('未设置腾讯地图密钥，返回模拟城市信息');
      // 模拟数据
      resolve({
        address_component: {
          city: '北京市',
          district: '海淀区'
        }
      });
      return;
    }
    
    wx.request({
      url: 'https://apis.map.qq.com/ws/geocoder/v1/',
      data: {
        location: `${latitude},${longitude}`,
        key: key,
        get_poi: 0
      },
      success: (res) => {
        if (res.data.status === 0) {
          resolve(res.data.result);
        } else {
          reject(new Error('获取城市信息失败'));
        }
      },
      fail: reject
    });
  });
};

/**
 * 度转弧度
 * @param {number} degrees - 角度
 * @returns {number} 弧度
 */
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * 格式化距离显示
 * @param {number} distance - 距离（公里）
 * @returns {string} 格式化后的距离
 */
export const formatDistance = (distance) => {
  if (distance === Infinity || distance === undefined || distance === null) {
    return '未知';
  }
  
  if (distance < 1) {
    return `${Math.round(distance * 1000)}米`;
  } else if (distance < 10) {
    return `${distance.toFixed(1)}公里`;
  } else {
    return `${Math.round(distance)}公里`;
  }
};

/**
 * 检查位置权限
 * @returns {Promise} 权限状态
 */
export const checkLocationPermission = () => {
  return new Promise((resolve) => {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userLocation'] === undefined) {
          // 未询问过
          resolve('notAsked');
        } else if (res.authSetting['scope.userLocation']) {
          // 已授权
          resolve('authorized');
        } else {
          // 已拒绝
          resolve('denied');
        }
      },
      fail: () => {
        resolve('error');
      }
    });
  });
};

/**
 * 请求位置权限
 * @returns {Promise} 授权结果
 */
export const requestLocationPermission = () => {
  return new Promise((resolve, reject) => {
    wx.authorize({
      scope: 'scope.userLocation',
      success: resolve,
      fail: reject
    });
  });
};

export default {
  calculateDistanceInKm,
  getCurrentLocation,
  getCityInfo,
  formatDistance,
  checkLocationPermission,
  requestLocationPermission
};