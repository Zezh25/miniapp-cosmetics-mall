const { categories, products } = require('../../utils/data');
const store = require('../../utils/store');

Page({
  data: {
    categories,
    activePrimary: categories[0].name,
    activeSub: categories[0].children[0].name,
    children: categories[0].children,
    keyword: '',
    filteredProducts: []
  },

  onLoad() {
    // 恢复上次选中的一级、二级分类。
    const saved = store.read('mall_category_state', null);
    if (saved && this.findCategory(saved.primary)) {
      const category = this.findCategory(saved.primary);
      const validSub = category.children.some(item => item.name === saved.sub);
      this.setData({
        activePrimary: category.name,
        activeSub: validSub ? saved.sub : category.children[0].name,
        children: category.children
      });
    }
    this.applyFilters();
  },

  onShow() {
    // 接收首页快捷入口的分类意图，仅消费一次。
    const intent = store.read('mall_category_intent', null);
    if (!intent) return;
    wx.removeStorageSync('mall_category_intent');
    const category = this.findCategory(intent.primary);
    if (!category) return;
    const validSub = category.children.some(item => item.name === intent.sub);
    this.setData({
      activePrimary: category.name,
      activeSub: validSub ? intent.sub : category.children[0].name,
      children: category.children,
      keyword: ''
    });
    this.saveState();
    this.applyFilters();
  },

  findCategory(name) {
    return categories.find(item => item.name === name);
  },

  selectPrimary(event) {
    const category = this.findCategory(event.currentTarget.dataset.name);
    if (!category) return;
    this.setData({
      activePrimary: category.name,
      activeSub: category.children[0].name,
      children: category.children,
      keyword: ''
    });
    this.saveState();
    this.applyFilters();
  },

  selectSub(event) {
    this.setData({ activeSub: event.currentTarget.dataset.name, keyword: '' });
    this.saveState();
    this.applyFilters();
  },

  saveState() {
    store.write('mall_category_state', {
      primary: this.data.activePrimary,
      sub: this.data.activeSub
    });
  },

  applyFilters() {
    const keyword = this.data.keyword.trim().toLowerCase();
    const list = products.filter(item => {
      if (keyword) {
        const text = `${item.name}${item.primary}${item.sub}${item.tags.join('')}`.toLowerCase();
        return text.indexOf(keyword) > -1;
      }
      return item.primary === this.data.activePrimary && item.sub === this.data.activeSub;
    });
    this.setData({ filteredProducts: list });
  },

  onKeywordInput(event) {
    this.setData({ keyword: event.detail.value });
  },

  onSearch() {
    this.applyFilters();
  },

  clearSearch() {
    this.setData({ keyword: '' });
    this.applyFilters();
  },

  goDetail(event) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${event.detail.product.id}` });
  }
});
