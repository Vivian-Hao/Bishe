Component({
  properties: {
    // 组件属性
    selectedTags: {
      type: Array,
      value: [],
      observer: 'onSelectedTagsChange'
    },
    showClear: {
      type: Boolean,
      value: true
    }
  },

  data: {
    tagCategories: [], // 标签分类
    expandedCategories: [], // 展开的分类
    showAllTags: false // 是否显示所有标签
  },

  lifetimes: {
    attached() {
      this.loadTagData();
    }
  },

  methods: {
    // 加载标签数据
    loadTagData() {
      const tagService = require('../../services/tagService.js').default;
      const tagCategories = tagService.getAllTags();
      
      // 默认展开第一个分类
      const expandedCategories = tagCategories.length > 0 ? [tagCategories[0].id] : [];
      
      this.setData({
        tagCategories,
        expandedCategories
      });
    },

    // 切换分类展开状态
    toggleCategory(e) {
      const categoryId = e.currentTarget.dataset.categoryId;
      const { expandedCategories } = this.data;
      const index = expandedCategories.indexOf(categoryId);
      
      if (index > -1) {
        // 已展开，则收起
        expandedCategories.splice(index, 1);
      } else {
        // 未展开，则展开
        expandedCategories.push(categoryId);
      }
      
      this.setData({ expandedCategories });
    },

    // 标签点击事件
    onTagTap(e) {
      const tagId = e.currentTarget.dataset.tagId;
      this.triggerEvent('tagtoggle', { tagId });
    },

    // 清空选择的标签
    clearTags() {
      this.triggerEvent('clear');
    },

    // 显示/隐藏所有标签
    toggleShowAll() {
      this.setData({
        showAllTags: !this.data.showAllTags
      });
    },

    // 当选择的标签变化时
    onSelectedTagsChange(newVal) {
      // 可以在这里处理一些逻辑，比如高亮已选标签
    }
  }
});