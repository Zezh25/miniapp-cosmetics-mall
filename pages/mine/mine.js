const store = require('../../utils/store');

const orderEntries = [
  { name: '全部订单', icon: '全' },
  { name: '待付款', icon: '付' },
  { name: '待发货', icon: '发' },
  { name: '待收货', icon: '收' },
  { name: '待评价', icon: '评' }
];

const menus = [
  { name: '收货地址管理', icon: '址', url: '/pages/address/address' },
  { name: '优惠券', icon: '券' },
  { name: '客服中心', icon: '客' },
  { name: '设置', icon: '设' }
];

Page({
  data: {
    orderEntries,
    menus,
    loggedIn: false,
    userInfo: {},
    defaultAvatar: '/assets/tabbar/mine.png',
    loginAvatar: '/assets/images/avatar/3.jpg'
  },

  onShow() {
    const userInfo = store.read(store.KEYS.user, null);
    this.setData({
      loggedIn: !!userInfo,
      userInfo: userInfo || {}
    });
  },

  login() {
    // 获取公开头像昵称必须由用户主动点击触发。
    wx.getUserProfile({
      desc: '用于展示商城会员头像和昵称',
      success: result => {
        store.write(store.KEYS.user, result.userInfo);
        this.setData({ loggedIn: true, userInfo: result.userInfo });
        wx.showToast({ title: '登录成功', icon: 'success' });
      },
      fail: error => {
        console.info('[Auth] 用户未完成资料授权', error.errMsg);
        wx.showToast({ title: '登录已取消', icon: 'none' });
      }
    });
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      confirmColor: '#f2849e',
      success: result => {
        if (!result.confirm) return;
        wx.removeStorageSync(store.KEYS.user);
        this.setData({ loggedIn: false, userInfo: {} });
      }
    });
  },

  openMenu(event) {
    const item = event.currentTarget.dataset.item;
    if (item.url) {
      wx.navigateTo({ url: item.url });
      return;
    }
    if (item.name === '客服中心') {
      wx.showModal({ title: '客服中心', content: '在线客服时间：每日 09:00—22:00', showCancel: false, confirmColor: '#f2849e' });
      return;
    }
    wx.showToast({ title: `${item.name}暂无更多内容`, icon: 'none' });
  },

  // 全部订单查看所有订单，其余入口按订单状态筛选。
  showOrder(event) {
    const name = event.currentTarget.dataset.name;
    const status = name === '全部订单' ? '' : name;
    wx.navigateTo({
      url: `/pages/orders/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`
    });
  }
});
