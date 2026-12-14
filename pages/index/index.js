const { banners, quickLinks, products } = require('../../utils/data');
const store = require('../../utils/store');

Page({
  data: {
    banners,
    quickLinks,
    displayProducts: [],
    page: 1,
    pageSize: 6,
    hasMore: true
  },

  onLoad() {
    this.refreshProducts();
  },

  onPullDownRefresh() {
    // 本地数据直接重置分页；接入接口时可在这里重新请求。
    this.refreshProducts();
    wx.stopPullDownRefresh();
  },

  onReachBottom() {
    if (!this.data.hasMore) return;
    const source = this.getSourceProducts();
    const nextPage = this.data.page + 1;
    const nextList = source.slice(0, nextPage * this.data.pageSize);
    this.setData({
      page: nextPage,
      displayProducts: nextList,
      hasMore: nextList.length < source.length
    });
  },

  getSourceProducts() {
    return products.filter(item => item.hot);
  },

  refreshProducts() {
    const source = this.getSourceProducts();
    const list = source.slice(0, this.data.pageSize);
    this.setData({
      page: 1,
      displayProducts: list,
      hasMore: list.length < source.length
    });
  },

  goDetail(event) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${event.detail.product.id}` });
  },

  goQuickCategory(event) {
    // tabBar 页面不能携带 query，通过缓存传递分类意图并保存选中状态。
    store.write('mall_category_intent', event.currentTarget.dataset.item);
    wx.switchTab({ url: '/pages/category/category' });
  },

  showBanner(event) {
    wx.showToast({ title: event.currentTarget.dataset.title, icon: 'none' });
  }
});
