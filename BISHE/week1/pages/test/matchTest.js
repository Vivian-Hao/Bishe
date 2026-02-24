/**
 * 匹配算法测试文件
 */

// 导入算法
const teacherService = require('../services/teacherService');
const locationUtils = require('../utils/locationUtils');

// 模拟数据
const mockStudent = {
  id: 'student_001',
  name: '张三',
  tags: ['耐心细致', '启发式教学', '初中数学'],
  location: {
    latitude: 39.9042,
    longitude: 116.4074 // 北京
  },
  expectedPrice: 200
};

const mockTeachers = [
  {
    id: 'teacher_001',
    name: '李老师',
    tags: ['耐心细致', '启发式教学', '初中数学', '竞赛辅导'],
    location: {
      latitude: 39.9142,
      longitude: 116.4174 // 距离约1.5km
    },
    rating: 4.8,
    price: 180,
    experience: 5,
    subject: '数学',
    distance: 1.5
  },
  {
    id: 'teacher_002',
    name: '王老师',
    tags: ['严格认真', '系统教学', '高中数学', '高考冲刺'],
    location: {
      latitude: 39.9542,
      longitude: 116.5074 // 距离约10km
    },
    rating: 4.9,
    price: 250,
    experience: 8,
    subject: '数学',
    distance: 10
  },
  {
    id: 'teacher_003',
    name: '赵老师',
    tags: ['互动性强', '趣味教学', '初中数学', '英语'],
    location: {
      latitude: 39.8042,
      longitude: 116.3074 // 距离约15km
    },
    rating: 4.5,
    price: 150,
    experience: 3,
    subject: '数学',
    distance: 15
  }
];

/**
 * 运行匹配测试
 */
function runMatchTests() {
  console.log('🧪 开始匹配算法测试...\n');
  
  // 测试1：基础匹配
  console.log('=== 测试1：基础匹配 ===');
  try {
    const matchedTeachers = teacherService.optimizeTeacherMatching(
      mockStudent,
      mockTeachers,
      {
        weights: {
          tags: 0.35,
          distance: 0.25,
          rating: 0.20,
          price: 0.10,
          experience: 0.10
        }
      }
    );
    
    console.log('匹配结果：');
    matchedTeachers.forEach((teacher, index) => {
      console.log(`${index + 1}. ${teacher.name}`);
      console.log(`   匹配度: ${teacher.displayScore}%`);
      console.log(`   匹配标签: ${teacher.matchDetails.tagMatch.matchedTags.join(', ')}`);
      console.log(`   距离: ${teacher.matchDetails.distance.km ? teacher.matchDetails.distance.km + 'km' : '未知'}`);
      console.log(`   价格得分: ${(teacher.matchDetails.price * 100).toFixed(0)}%`);
      console.log('---');
    });
    
    console.log('✅ 测试1通过\n');
  } catch (error) {
    console.error('❌ 测试1失败:', error);
  }
  
  // 测试2：距离计算
  console.log('=== 测试2：距离计算 ===');
  try {
    const distance = locationUtils.calculateDistanceInKm(
      mockStudent.location,
      mockTeachers[0].location
    );
    console.log(`距离计算结果: ${distance}km`);
    
    const formatted = locationUtils.formatDistance(distance);
    console.log(`格式化距离: ${formatted}`);
    
    console.log('✅ 测试2通过\n');
  } catch (error) {
    console.error('❌ 测试2失败:', error);
  }
  
  // 测试3：边缘情况
  console.log('=== 测试3：边缘情况测试 ===');
  try {
    // 测试无位置的学生
    const studentWithoutLocation = {
      ...mockStudent,
      location: null
    };
    
    const resultWithoutLocation = teacherService.optimizeTeacherMatching(
      studentWithoutLocation,
      mockTeachers
    );
    
    console.log(`无位置学生匹配结果数: ${resultWithoutLocation.length}`);
    console.log('✅ 测试3通过\n');
  } catch (error) {
    console.error('❌ 测试3失败:', error);
  }
  
  console.log('🎉 所有测试完成！');
}

// 导出测试函数
module.exports = {
  runMatchTests
};

// 如果直接运行此文件，执行测试
if (typeof wx !== 'undefined') {
  // 在小程序环境中
  runMatchTests();
}