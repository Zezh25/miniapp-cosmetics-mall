const store = require('../../utils/store');

Page({
  data: {
    order: {},
    paid: false,
    paying: false
  },

  onLoad(options) {
    const orders = store.read(store.KEYS.orders, []);
    const latest = store.read(store.KEYS.latestOrder, {});
    this.setData({ order: orders.find(item => item.id === options.id) || latest });
  },

  pay() {
    if (this.data.paying || !this.data.order.id) return;
    this.setData({ paying: true });
    wx.showLoading({ title: '正在确认支付', mask: true });
    // 使用本地模拟支付结果，不发起真实资金交易。
    setTimeout(() => {
      const orders = store.read(store.KEYS.orders, []);
      const index = orders.findIndex(item => item.id === this.data.order.id);
      const paidOrder = Object.assign({}, this.data.order, { status: '待发货' });
      if (index > -1) orders[index] = paidOrder;
      store.write(store.KEYS.orders, orders);
      store.write(store.KEYS.latestOrder, paidOrder);
      wx.hideLoading();
      this.setData({ order: paidOrder, paid: true, paying: false });
    }, 800);
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  goMine() {
    wx.switchTab({ url: '/pages/mine/mine' });
  }
});
