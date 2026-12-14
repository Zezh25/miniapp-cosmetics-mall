const store = require('../../utils/store');

Page({
  data: {
    status: '',
    orders: []
  },

  onLoad(options) {
    this.setData({ status: options.status ? decodeURIComponent(options.status) : '' });
  },

  onShow() {
    this.loadOrders();
  },

  // 按入口状态筛选订单，全部订单不传状态。
  loadOrders() {
    const status = this.data.status;
    const orders = store.read(store.KEYS.orders, [])
      .filter(order => !status || order.status === status)
      .map(order => Object.assign({}, order, {
        itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0)
      }));
    this.setData({ orders });
  },

  backShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
