// 小程序入口：初始化本地数据并同步购物车角标。
const store = require('./utils/store');

App({
  globalData: {
    themeColor: '#f2849e'
  },

  onLaunch() {
    store.initStorage();
    // 购物车角标不再展示，启动时清掉可能残留的红点。
    wx.removeTabBarBadge({ index: 2, fail: () => {} });
  }
});
