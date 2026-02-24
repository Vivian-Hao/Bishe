// 模拟数据生成器

// 生成模拟用户数据
const generateMockUsers = () => {
  return [
    {
      id: 'user_1',
      phone: '13800138001',
      nickname: '学生小明',
      avatar: '/assets/images/student1.png',
      role: 'student',
      grade: '初中二年级',
      subjects: ['数学', '英语'],
      location: '北京市海淀区'
    },
    {
      id: 'user_2',
      phone: '13800138002',
      nickname: '教师张伟',
      avatar: '/assets/images/teacher1.png',
      role: 'teacher',
      subject: '数学',
      experience: 5,
      rating: 4.8
    }
  ];
};

// 生成模拟订单数据
const generateMockOrders = () => {
  return [
    {
      id: 'order_1',
      studentId: 'user_1',
      teacherId: 'user_2',
      subject: '数学',
      hours: 2,
      price: 300,
      status: 'completed',
      createTime: '2024-01-15 10:00:00',
      completeTime: '2024-01-15 12:00:00'
    }
  ];
};

// 初始化所有模拟数据
const initMockData = () => {
  const storage = require('../utils/storage');
  
  if (!storage.get('users')) {
    storage.set('users', generateMockUsers());
  }
  
  if (!storage.get('orders')) {
    storage.set('orders', generateMockOrders());
  }
};

module.exports = {
  generateMockUsers,
  generateMockOrders,
  initMockData
};