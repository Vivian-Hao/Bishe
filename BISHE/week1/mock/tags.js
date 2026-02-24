// 标签数据结构定义
const tags = {
  // 按类型分类的标签
  categories: [
    {
      id: 'subject',
      name: '科目',
      tags: [
        { id: 1, name: '数学', hot: 95 },
        { id: 2, name: '英语', hot: 90 },
        { id: 3, name: '语文', hot: 85 },
        { id: 4, name: '物理', hot: 80 },
        { id: 5, name: '化学', hot: 75 },
        { id: 6, name: '生物', hot: 70 },
        { id: 7, name: '历史', hot: 65 },
        { id: 8, name: '地理', hot: 60 },
        { id: 9, name: '政治', hot: 55 },
        { id: 10, name: '计算机', hot: 85 }
      ]
    },
    {
      id: 'grade',
      name: '年级',
      tags: [
        { id: 11, name: '小学', hot: 80 },
        { id: 12, name: '初中', hot: 90 },
        { id: 13, name: '高中', hot: 85 },
        { id: 14, name: '大学', hot: 70 }
      ]
    },
    {
      id: 'style',
      name: '教学风格',
      tags: [
        { id: 15, name: '耐心型', hot: 88 },
        { id: 16, name: '幽默型', hot: 92 },
        { id: 17, name: '严谨型', hot: 75 },
        { id: 18, name: '活泼型', hot: 80 },
        { id: 19, name: '温柔型', hot: 85 }
      ]
    },
    {
      id: 'personality',
      name: '教师性格',
      tags: [
        { id: 20, name: '外向开朗', hot: 82 },
        { id: 21, name: '内向细心', hot: 78 },
        { id: 22, name: '理性逻辑', hot: 76 },
        { id: 23, name: '感性热情', hot: 81 }
      ]
    }
  ],
  
  // 热门标签推荐（综合热度前10）
  hotTags: [
    { id: 2, name: '英语', type: 'subject', hot: 90 },
    { id: 1, name: '数学', type: 'subject', hot: 95 },
    { id: 12, name: '初中', type: 'grade', hot: 90 },
    { id: 16, name: '幽默型', type: 'style', hot: 92 },
    { id: 13, name: '高中', type: 'grade', hot: 85 },
    { id: 3, name: '语文', type: 'subject', hot: 85 },
    { id: 19, name: '温柔型', type: 'style', hot: 85 },
    { id: 10, name: '计算机', type: 'subject', hot: 85 },
    { id: 15, name: '耐心型', type: 'style', hot: 88 },
    { id: 20, name: '外向开朗', type: 'personality', hot: 82 }
  ]
};

export default tags;