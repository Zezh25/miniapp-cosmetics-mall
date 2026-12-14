const store = require('../../utils/store');

Page({
  data: {
    type: 'cart',
    items: [],
    itemCount: 0,
    address: {},
    subtotal: 0,
    subtotalText: '0.00',
    shippingText: '0.00',
    totalText: '0.00'
  },

  onLoad(options) {
    const type = options.type === 'buyNow' ? 'buyNow' : 'cart';
    const items = type === 'buyNow'
      ? store.read(store.KEYS.buyNow, [])
      : store.getCart().filter(item => item.checked);
    this.setData({ type, items });
    this.recalculate();
  },

  onShow() {
    const addresses = store.getAddresses();
    const selectedId = store.read(store.KEYS.selectedAddress, '');
    const selected = addresses.find(item => item.id === selectedId);
    const defaultAddress = addresses.find(item => item.isDefault) || addresses[0] || {};
    this.setData({ address: selected || defaultAddress });
  },

  chooseAddress() {
    wx.navigateTo({ url: '/pages/address/address?select=1' });
  },

  recalculate() {
    const items = this.data.items || [];
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const shipping = 0;
    const total = subtotal + shipping;
    this.setData({
      itemCount,
      subtotal,
      subtotalText: subtotal.toFixed(2),
      shippingText: shipping.toFixed(2),
      totalText: total.toFixed(2)
    });
  },

  submitOrder() {
    if (!this.data.items.length) {
      wx.showToast({ title: '暂无结算商品', icon: 'none' });
      return;
    }
    if (!this.data.address.id) {
      wx.showToast({ title: '请先选择收货地址', icon: 'none' });
      return;
    }
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    const order = {
      id: `M${now.getTime()}`,
      createdAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      items: this.data.items,
      address: this.data.address,
      subtotal: this.data.subtotalText,
      shipping: this.data.shippingText,
      total: this.data.totalText,
      status: '待付款'
    };
    const orders = store.read(store.KEYS.orders, []);
    orders.unshift(order);
    store.write(store.KEYS.orders, orders);
    store.write(store.KEYS.latestOrder, order);

    // 购物车结算仅移除已勾选商品；立即购买不影响原购物车。
    if (this.data.type === 'cart') {
      store.saveCart(store.getCart().filter(item => !item.checked));
    } else {
      wx.removeStorageSync(store.KEYS.buyNow);
    }
    wx.navigateTo({ url: `/pages/payment/payment?id=${order.id}` });
  },

  backShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
