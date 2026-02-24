// 地理坐标工具类
class LocationService {
  constructor() {
    this.userLocation = null;
    this.hasLocationPermission = false;
  }

  // 检查并请求位置权限
  async checkAndRequestLocationPermission() {
    return new Promise((resolve, reject) => {
      wx.getSetting({
        success: (res) => {
          const authSetting = res.authSetting;
          
          // 检查是否已有位置权限
          if (authSetting['scope.userLocation'] === true) {
            this.hasLocationPermission = true;
            resolve(true);
          } else if (authSetting['scope.userLocation'] === false) {
            // 已拒绝过，需要引导用户手动开启
            this.hasLocationPermission = false;
            resolve(false);
          } else {
            // 从未询问过，发起请求
            this.requestLocationPermission().then(resolve).catch(reject);
          }
        },
        fail: (err) => {
          console.error('检查权限失败:', err);
          reject(err);
        }
      });
    });
  }

  // 请求位置权限
  async requestLocationPermission() {
    return new Promise((resolve, reject) => {
      wx.authorize({
        scope: 'scope.userLocation',
        success: () => {
          this.hasLocationPermission = true;
          resolve(true);
        },
        fail: (err) => {
          console.error('授权失败:', err);
          this.hasLocationPermission = false;
          resolve(false);
        }
      });
    });
  }

  // 获取用户当前位置
  async getCurrentLocation(type = 'gcj02') {
    return new Promise((resolve, reject) => {
      if (!this.hasLocationPermission) {
        reject(new Error('未获得位置权限'));
        return;
      }

      wx.getLocation({
        type: type, // wgs84/gcj02
        success: (res) => {
          this.userLocation = {
            latitude: res.latitude,
            longitude: res.longitude,
            accuracy: res.accuracy,
            timestamp: Date.now()
          };
          resolve(this.userLocation);
        },
        fail: (err) => {
          console.error('获取位置失败:', err);
          
          // 如果失败，使用模拟位置（北京市中心）
          if (err.errMsg.includes('auth deny') || err.errMsg.includes('permission denied')) {
            this.hasLocationPermission = false;
          }
          
          reject(err);
        }
      });
    });
  }

  // 打开位置设置页
  openLocationSetting() {
    return new Promise((resolve, reject) => {
      wx.openSetting({
        success: (res) => {
          if (res.authSetting['scope.userLocation'] === true) {
            this.hasLocationPermission = true;
            resolve(true);
          } else {
            this.hasLocationPermission = false;
            resolve(false);
          }
        },
        fail: (err) => {
          reject(err);
        }
      });
    });
  }

  // 计算两个坐标点之间的距离（单位：米）
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // 地球半径（米）
    const toRadians = (degrees) => degrees * Math.PI / 180;

    const φ1 = toRadians(lat1);
    const φ2 = toRadians(lat2);
    const Δφ = toRadians(lat2 - lat1);
    const Δλ = toRadians(lon2 - lon1);

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }

  // 格式化距离显示
  formatDistance(distanceInMeters) {
    if (distanceInMeters < 1000) {
      return Math.round(distanceInMeters) + 'm';
    } else {
      return (distanceInMeters / 1000).toFixed(1) + 'km';
    }
  }

  // 获取用户位置（带缓存）
  async getUserLocation() {
    // 如果有缓存且不超过30分钟，使用缓存
    const CACHE_EXPIRY = 30 * 60 * 1000; // 30分钟
    if (this.userLocation && 
        Date.now() - this.userLocation.timestamp < CACHE_EXPIRY) {
      return this.userLocation;
    }

    try {
      const location = await this.getCurrentLocation();
      return location;
    } catch (error) {
      // 获取失败，返回模拟位置（北京市中心）
      return {
        latitude: 39.9042,
        longitude: 116.4074,
        accuracy: 0,
        timestamp: Date.now(),
        isMock: true
      };
    }
  }

  // 根据用户位置排序教师
  async sortTeachersByDistance(teachers) {
    try {
      const userLocation = await this.getUserLocation();
      
      return teachers.map(teacher => {
        if (teacher.location && teacher.location.latitude && teacher.location.longitude) {
          const distance = this.calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            teacher.location.latitude,
            teacher.location.longitude
          );
          
          return {
            ...teacher,
            distance: distance,
            formattedDistance: this.formatDistance(distance)
          };
        }
        
        // 如果没有位置信息，返回默认值
        return {
          ...teacher,
          distance: 999999, // 很大的距离
          formattedDistance: '未知距离'
        };
      }).sort((a, b) => a.distance - b.distance); // 按距离升序排序
    } catch (error) {
      console.error('排序教师失败:', error);
      return teachers;
    }
  }

  // 获取附近教师（距离范围内）
  async getNearbyTeachers(teachers, maxDistance = 5000) {
    try {
      const userLocation = await this.getUserLocation();
      const nearbyTeachers = [];

      for (const teacher of teachers) {
        if (teacher.location && teacher.location.latitude && teacher.location.longitude) {
          const distance = this.calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            teacher.location.latitude,
            teacher.location.longitude
          );

          if (distance <= maxDistance) {
            nearbyTeachers.push({
              ...teacher,
              distance: distance,
              formattedDistance: this.formatDistance(distance)
            });
          }
        }
      }

      // 按距离排序
      return nearbyTeachers.sort((a, b) => a.distance - b.distance);
    } catch (error) {
      console.error('获取附近教师失败:', error);
      return [];
    }
  }

  // 显示位置权限引导弹窗
  showLocationPermissionGuide() {
    wx.showModal({
      title: '需要位置权限',
      content: '请允许访问您的位置信息，以便为您推荐附近的家教老师',
      confirmText: '去设置',
      cancelText: '稍后再说',
      success: (res) => {
        if (res.confirm) {
          this.openLocationSetting();
        }
      }
    });
  }

  // 检查是否可以获取位置
  async canGetLocation() {
    await this.checkAndRequestLocationPermission();
    return this.hasLocationPermission;
  }
}

// 创建单例
const locationService = new LocationService();
export default locationService;