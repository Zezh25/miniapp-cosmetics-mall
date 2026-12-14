const store = require('../../utils/store');

Page({
  data: {
    cartList: [],
    allChecked: false,
    selectedCount: 0,
    totalPrice: '0.00'
  },

  onShow() {
    this.loadCart();
  },

  loadCart() {
    this.refresh(store.getCart());
  },

  // 每次变更统一写缓存、刷新角标并重算勾选金额。
  // 勾选类操作不允许把缓存写成空数组，避免误清空购物车。
  refresh(cart, options) {
    const allowEmpty = options && options.allowEmpty;
    const source = !allowEmpty && !cart.length ? store.getCart() : cart;
    const selected = source.filter(item => item.checked);
    const amount = selected.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const selectedCount = selected.reduce((sum, item) => sum + item.quantity, 0);
    store.saveCart(source);
    this.setData({
      // 每项展示小计，随数量变化。
      cartList: source.map(item => Object.assign({}, item, {
        totalText: (item.price * item.quantity).toFixed(2)
      })),
      allChecked: source.length > 0 && selected.length === source.length,
      selectedCount,
      totalPrice: amount.toFixed(2)
    });
  },

  // 所有勾选/数量操作都以缓存数据为准，页面数据只负责展示。
  toggleItem(event) {
    const key = event.currentTarget.dataset.key;
    const checked = event.detail.value.indexOf(key) > -1;
    const cart = store.getCart();
    const item = cart.find(entry => entry.key === key);
    if (!item) return;
    item.checked = checked;
    this.refresh(cart);
  },

  // 全选只切换勾选标记，数据取自缓存，避免页面数据异常时清空购物车。
  toggleAll() {
    const cart = store.getCart();
    if (!cart.length) return;
    const checked = !this.data.allChecked;
    cart.forEach(item => { item.checked = checked; });
    this.refresh(cart);
  },

  decrease(event) {
    const key = event.currentTarget.dataset.key;
    const cart = store.getCart();
    const item = cart.find(entry => entry.key === key);
    if (!item) return;
    if (item.quantity <= 1) {
      wx.showToast({ title: '该宝贝不能减少了噢~', icon: 'none' });
      return;
    }
    item.quantity -= 1;
    this.refresh(cart);
  },

  increase(event) {
    const key = event.currentTarget.dataset.key;
    const cart = store.getCart();
    const item = cart.find(entry => entry.key === key);
    if (!item) return;
    if (item.quantity >= 99) {
      wx.showToast({ title: '单件商品最多99件', icon: 'none' });
      return;
    }
    item.quantity += 1;
    this.refresh(cart);
  },

  // 顶部删除按钮：仅移除已勾选的商品。
  removeChecked() {
    const cart = store.getCart();
    const checked = cart.filter(item => item.checked);
    if (!checked.length) {
      wx.showToast({ title: '请先勾选要删除的商品', icon: 'none' });
      return;
    }
    wx.showModal({
      title: '移出购物车',
      content: `确定移出已勾选的 ${checked.length} 种好物吗？`,
      confirmText: '移出',
      confirmColor: '#f2849e',
      success: result => {
        if (!result.confirm) return;
        const keys = checked.map(item => item.key);
        this.refresh(cart.filter(item => keys.indexOf(item.key) === -1), { allowEmpty: true });
      }
    });
  },

  checkout() {
    if (!this.data.selectedCount) {
      wx.showToast({ title: '请先勾选商品', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/order-confirm/order-confirm?type=cart' });
  },

  goDetail(event) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${event.currentTarget.dataset.id}` });
  },

  goShopping() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
