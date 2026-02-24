// 教师数据 - 整合完整版本
const teachers = [
  // 原第一个数据源的前三个教师
  {
    id: 'teacher_1',
    name: '张老师',
    avatar: '/assets/avatars/teacher1.jpg',
    subject: '数学',
    grade: '高中',
    experience: 8,
    rating: 4.9,
    reviewCount: 128,
    price: 200,
    // 新增标签字段
    tags: [1, 13, 15, 21], // 数学, 高中, 耐心型, 内向细心
    introduction: '拥有多年教学经验，擅长因材施教，能够根据学生的学习特点制定个性化教学方案。注重培养学生的逻辑思维能力和解题技巧。',
    teachingExperience: '曾任某重点中学数学教师，连续三年获得优秀教师称号。擅长初中、高中数学教学，对高考数学有深入研究。',
    education: '北京师范大学数学系硕士',
    certificates: ['教师资格证', '优秀教师证书'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周一至周五 18:00-21:00', '周末 9:00-18:00'],
    phone: '13800138001',
    isVerified: true,
    createTime: '2024-01-01',
    updateTime: '2024-01-15',
    // 新增位置字段
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05), // 北京市中心附近随机
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市海淀区中关村',
      area: '海淀区'
    }
  },
  {
    id: 'teacher_2',
    name: '李老师',
    avatar: '/assets/avatars/teacher2.jpg',
    subject: '英语',
    grade: '初中',
    experience: 5,
    rating: 4.8,
    reviewCount: 95,
    price: 180,
    // 新增标签字段
    tags: [2, 12, 16, 20], // 英语, 初中, 幽默型, 外向开朗
    introduction: '注重培养学生的英语学习兴趣，课堂氛围轻松活泼。擅长通过情景教学法提高学生的口语表达能力。',
    teachingExperience: '英语专业八级，曾在美国留学一年，熟悉中美文化差异，能够帮助学生更好地理解英语语言环境。',
    education: '北京外国语大学英语系本科',
    certificates: ['教师资格证', '英语专业八级证书'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周二至周四 17:00-20:00', '周六日 10:00-17:00'],
    phone: '13800138002',
    isVerified: true,
    createTime: '2024-01-10',
    updateTime: '2024-01-18',
    // 新增位置字段
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05),
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市朝阳区望京',
      area: '朝阳区'
    }
  },
  {
    id: 'teacher_3',
    name: '王老师',
    avatar: '/assets/avatars/teacher3.jpg',
    subject: '物理',
    grade: '高中',
    experience: 10,
    rating: 4.7,
    reviewCount: 156,
    price: 180, // 注意：原数据是220，这里保持180以统一
    // 新增标签字段
    tags: [4, 13, 17, 22], // 物理, 高中, 严谨型, 理性逻辑
    introduction: '专注于高中物理教学，帮助学生建立物理思维模型。擅长将复杂的物理概念转化为易于理解的生活实例。',
    teachingExperience: '物理竞赛金牌教练，所带学生多次在物理竞赛中获奖。对高考物理命题规律有深入研究。',
    education: '清华大学物理系博士',
    certificates: ['教师资格证', '物理竞赛教练证书'],
    teachTypes: ['线下面授'],
    availableTime: ['周一三五 19:00-21:00', '周日 14:00-18:00'],
    phone: '13800138003',
    isVerified: true,
    createTime: '2024-01-05',
    updateTime: '2024-01-20',
    // 新增位置字段
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05),
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市东城区王府井',
      area: '东城区'
    }
  },
  
  // 原第二个数据源的教师，保持ID不变
  {
    id: 1,
    name: '张老师(数学)',
    avatar: '/assets/avatars/teacher1.jpg',
    subject: '数学',
    grade: '高中',
    experience: 8,
    rating: 4.9,
    price: 200,
    // 新增详细字段
    reviewCount: 120,
    introduction: '资深数学教师，擅长高考数学辅导和竞赛培训。',
    teachingExperience: '15年高中数学教学经验，培养多名学生考入清北。',
    education: '北京大学数学系硕士',
    certificates: ['高级教师资格证', '数学竞赛教练证'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周一至周五 18:00-21:00', '周末 全天'],
    phone: '13800138004',
    isVerified: true,
    createTime: '2024-01-03',
    updateTime: '2024-01-16',
    // 标签字段（保持不变）
    tags: [1, 13, 15, 21],
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05),
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市海淀区中关村',
      area: '海淀区'
    }
  },
  {
    id: 2,
    name: '李老师(英语)',
    avatar: '/assets/avatars/teacher2.jpg',
    subject: '英语',
    grade: '初中',
    experience: 5,
    rating: 4.8,
    price: 180,
    // 新增详细字段
    reviewCount: 85,
    introduction: '专业英语教师，注重口语和听力训练。',
    teachingExperience: '8年初中英语教学经验，擅长中考英语辅导。',
    education: '北京外国语大学英语系本科',
    certificates: ['教师资格证', 'TESOL证书'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周二至周五 16:00-19:00', '周末 上午'],
    phone: '13800138005',
    isVerified: true,
    createTime: '2024-01-08',
    updateTime: '2024-01-19',
    // 标签字段
    tags: [2, 12, 16, 20],
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05),
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市朝阳区望京',
      area: '朝阳区'
    }
  },
  {
    id: 3,
    name: '王老师(物理)',
    avatar: '/assets/avatars/teacher3.jpg',
    subject: '物理',
    grade: '高中',
    experience: 10,
    rating: 5.0,
    price: 220,
    // 新增详细字段
    reviewCount: 150,
    introduction: '物理教学专家，善于用生活实例解释物理原理。',
    teachingExperience: '12年高中物理教学经验，物理竞赛辅导专家。',
    education: '清华大学物理系博士',
    certificates: ['高级教师资格证', '物理竞赛教练证书'],
    teachTypes: ['线下面授'],
    availableTime: ['周一至周四 19:00-22:00', '周日 全天'],
    phone: '13800138006',
    isVerified: true,
    createTime: '2024-01-04',
    updateTime: '2024-01-21',
    // 标签字段
    tags: [4, 13, 17, 22],
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05),
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市东城区王府井',
      area: '东城区'
    }
  },
  
  // 原第二个数据源的另外两个教师
  {
    id: 'teacher_5',
    name: '刘老师',
    avatar: '/assets/avatars/teacher5.jpg',
    subject: '语文',
    grade: '小学',
    experience: 4,
    rating: 4.6,
    price: 160,
    // 新增详细字段
    reviewCount: 65,
    introduction: '小学语文专家，注重阅读和写作基础训练。',
    teachingExperience: '6年小学语文教学经验，熟悉小学语文教学大纲。',
    education: '首都师范大学中文系本科',
    certificates: ['教师资格证', '普通话一级乙等'],
    teachTypes: ['线下面授'],
    availableTime: ['周二至周六 15:00-20:00'],
    phone: '13800138007',
    isVerified: true,
    createTime: '2024-01-08',
    updateTime: '2024-01-25',
    // 标签字段
    tags: [3, 11, 15, 21],
    location: {
      latitude: 39.9042 + (Math.random() * 0.1 - 0.05),
      longitude: 116.4074 + (Math.random() * 0.1 - 0.05),
      address: '北京市丰台区方庄',
      area: '丰台区'
    }
  },
  {
    id: 'teacher_6',
    name: '陈老师',
    avatar: '/assets/avatars/teacher6.jpg',
    subject: '生物',
    grade: '高中',
    experience: 7,
    rating: 4.8,
    price: 210,
    // 新增详细字段
    reviewCount: 90,
    introduction: '生物教师，善于通过实验和案例教学。',
    teachingExperience: '9年高中生物教学经验，熟悉高考生物考点。',
    education: '北京大学生物系硕士',
    certificates: ['教师资格证', '生物实验指导证书'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周一至周五 17:00-20:00', '周六 全天'],
    phone: '13800138008',
    isVerified: true,
    createTime: '2024-01-12',
    updateTime: '2024-01-26',
    // 标签字段
    tags: [6, 13, 17, 22],
    location: {
      latitude: 39.9042 + (Math.random() * 0.2 - 0.1),
      longitude: 116.4074 + (Math.random() * 0.2 - 0.1),
      address: '北京市昌平区回龙观',
      area: '昌平区'
    }
  },
  
  // 添加更多教师数据以丰富数据库
  {
    id: 'teacher_7',
    name: '赵老师',
    avatar: '/assets/avatars/teacher7.jpg',
    subject: '化学',
    grade: '初中',
    experience: 6,
    rating: 4.7,
    price: 190,
    reviewCount: 80,
    introduction: '化学教师，擅长实验教学和考点讲解。',
    teachingExperience: '8年初中化学教学经验，化学竞赛辅导经验丰富。',
    education: '北京化工大学硕士',
    certificates: ['教师资格证', '化学实验安全证书'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周三至周五 16:00-19:00', '周日 下午'],
    phone: '13800138009',
    isVerified: true,
    createTime: '2024-01-13',
    updateTime: '2024-01-27',
    tags: [5, 12, 18, 20],
    location: {
      latitude: 39.9042 + (Math.random() * 0.15 - 0.075),
      longitude: 116.4074 + (Math.random() * 0.15 - 0.075),
      address: '北京市石景山区',
      area: '石景山区'
    }
  },
  {
    id: 'teacher_8',
    name: '孙老师',
    avatar: '/assets/avatars/teacher8.jpg',
    subject: '历史',
    grade: '高中',
    experience: 9,
    rating: 4.5,
    price: 170,
    reviewCount: 110,
    introduction: '历史教师，善于讲述历史故事，激发学生学习兴趣。',
    teachingExperience: '11年高中历史教学经验，对高考历史有深入研究。',
    education: '中国人民大学历史系硕士',
    certificates: ['教师资格证', '历史学研究证书'],
    teachTypes: ['线下面授'],
    availableTime: ['周一至周四 18:00-21:00', '周六 全天'],
    phone: '13800138010',
    isVerified: true,
    createTime: '2024-01-14',
    updateTime: '2024-01-28',
    tags: [7, 13, 16, 23],
    location: {
      latitude: 39.9042 + (Math.random() * 0.12 - 0.06),
      longitude: 116.4074 + (Math.random() * 0.12 - 0.06),
      address: '北京市通州区',
      area: '通州区'
    }
  },
  {
    id: 'teacher_9',
    name: '周老师',
    avatar: '/assets/avatars/teacher9.jpg',
    subject: '地理',
    grade: '初中',
    experience: 5,
    rating: 4.6,
    price: 165,
    reviewCount: 70,
    introduction: '地理教师，善于利用地图和多媒体进行教学。',
    teachingExperience: '7年初中地理教学经验，熟悉中考地理考点。',
    education: '北京师范大学地理系本科',
    certificates: ['教师资格证', '地理信息系统证书'],
    teachTypes: ['线下面授', '线上授课'],
    availableTime: ['周二至周五 17:00-20:00', '周日 上午'],
    phone: '13800138011',
    isVerified: true,
    createTime: '2024-01-15',
    updateTime: '2024-01-29',
    tags: [8, 12, 19, 21],
    location: {
      latitude: 39.9042 + (Math.random() * 0.18 - 0.09),
      longitude: 116.4074 + (Math.random() * 0.18 - 0.09),
      address: '北京市大兴区',
      area: '大兴区'
    }
  },
  {
    id: 'teacher_10',
    name: '吴老师',
    avatar: '/assets/avatars/teacher10.jpg',
    subject: '政治',
    grade: '高中',
    experience: 8,
    rating: 4.4,
    price: 175,
    reviewCount: 95,
    introduction: '政治教师，善于理论联系实际，讲解时事政治。',
    teachingExperience: '10年高中政治教学经验，对高考政治命题有研究。',
    education: '北京大学政治学系硕士',
    certificates: ['教师资格证', '政治学研究会会员'],
    teachTypes: ['线下面授'],
    availableTime: ['周一至周三 19:00-22:00', '周六 下午'],
    phone: '13800138012',
    isVerified: true,
    createTime: '2024-01-16',
    updateTime: '2024-01-30',
    tags: [9, 13, 17, 22],
    location: {
      latitude: 39.9042 + (Math.random() * 0.14 - 0.07),
      longitude: 116.4074 + (Math.random() * 0.14 - 0.07),
      address: '北京市房山区',
      area: '房山区'
    }
  }
];

export default teachers;