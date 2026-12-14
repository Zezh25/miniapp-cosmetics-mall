const { products, defaultReviews, image } = require('../../utils/data');
const store = require('../../utils/store');

Page({
  data: {
    product: {},
    activeTab: 'detail',
    swiperCurrent: 0,
    skuVisible: false,
    skuAction: 'cart',
    skuGroups: [],
    selectedSpec: '',
    skuImage: '',
    shadeTitle: '',
    quantity: 1,
    currentPrice: 0,
    unitPriceText: '0.00',
    totalPriceText: '0.00',
    params: [],
    reviews: [],
    detailNodes: ''
  },

  onLoad(options) {
    const product = products.find(item => item.id === options.id) || products[0];
    // 规格项可直接带 price（如 50ml 与 30ml 不同价），未配置时沿用商品基础价。
    const skuGroups = product.sku.map(group => ({
      name: group.name,
      values: group.values.map((value, index) => {
        const option = typeof value === 'string' ? { text: value } : value;
        return { text: option.text, price: option.price, selected: index === 0 };
      })
    }));
    const currentPrice = this.getSpecPrice(skuGroups, product.price);
    // 色号名与色号图的映射，用于切换色号时同步左上角图片。
    this.shadeMap = {};
    (product.shadeImages || []).forEach(shade => { this.shadeMap[shade.name] = shade.src; });
    const shadeCount = (product.shadeImages || []).length;
    const shadeTitle = { 2: '两色任选', 3: '三色任选' }[shadeCount] || `${shadeCount}色任选`;
    this.setData({
      product,
      skuGroups,
      skuImage: product.image,
      shadeTitle,
      currentPrice,
      unitPriceText: currentPrice.toFixed(2),
      totalPriceText: currentPrice.toFixed(2),
      selectedSpec: this.getSpecFromGroups(skuGroups),
      params: [
        { name: '品牌', value: 'MELLOW 美妆' },
        { name: '商品名称', value: product.name },
        { name: '默认规格', value: product.spec },
        { name: '所属分类', value: `${product.primary} / ${product.sub}` },
        { name: '保质期', value: '36个月' },
        { name: '产地', value: '中国' },
        { name: '储存方式', value: '请置于阴凉干燥处，避免阳光直射' }
      ],
      detailNodes: `
        <div style="text-align:center;">
          <h3 style="color:#4b3940;font-size:20px;margin:8px 0 12px;">${product.name}</h3>
          <p style="color:#a07f8a;font-size:13px;margin:0 0 20px;">${product.tags.join(' · ')}<br/>把细腻呵护，融入每一个日常时刻</p>
          <img src="${product.image}" style="width:100%;border-radius:12px;display:block;" />
          <p style="font-size:12px;color:#ae959e;margin:16px 0 4px;">温馨提示：个体体验存在差异，请按产品说明正确使用。</p>
        </div>`
    });
    this.loadReviews();
  },

  onShow() {
    if (this.data.product.id) {
      this.loadReviews();
    }
  },

  loadReviews() {
    const reviews = store.getReviews(this.data.product.id, defaultReviews).map(review => Object.assign({}, review, {
      starText: '★'.repeat(review.rating),
      emptyStarText: '★'.repeat(5 - review.rating)
    }));
    this.setData({ reviews });
  },

  getSpecFromGroups(groups) {
    return groups.map(group => {
      const selected = group.values.find(value => value.selected);
      return selected ? selected.text : '';
    }).filter(Boolean).join(' / ');
  },

  // 取已选规格中配置了价格的选项，没有配置则回退到商品基础价。
  getSpecPrice(groups, fallback) {
    const option = groups
      .map(group => group.values.find(value => value.selected))
      .find(value => value && typeof value.price === 'number');
    return option ? option.price : fallback;
  },

  getShadeImage(groups) {
    const shadeMap = this.shadeMap || {};
    const shadeGroup = groups.find(group => group.values.some(option => shadeMap[option.text]));
    const selected = shadeGroup && shadeGroup.values.find(option => option.selected);
    return (selected && shadeMap[selected.text]) || this.data.product.image;
  },

  openSku(event) {
    this.setData({
      skuVisible: true,
      skuAction: event.currentTarget.dataset.action || 'cart',
      skuImage: this.getShadeImage(this.data.skuGroups)
    });
  },

  closeSku() {
    this.setData({ skuVisible: false });
  },

  selectSku(event) {
    // 嵌套循环使用 wx:for-index，避免内外层 index 同名。
    const groupIndex = event.currentTarget.dataset.groupIndex;
    const optionIndex = event.currentTarget.dataset.optionIndex;
    const groups = store.clone(this.data.skuGroups);
    groups[groupIndex].values.forEach((option, index) => { option.selected = index === optionIndex; });
    const currentPrice = this.getSpecPrice(groups, this.data.product.price);
    this.setData({
      skuGroups: groups,
      selectedSpec: this.getSpecFromGroups(groups),
      skuImage: this.getShadeImage(groups),
      currentPrice,
      unitPriceText: currentPrice.toFixed(2),
      totalPriceText: (currentPrice * this.data.quantity).toFixed(2)
    });
  },

  // 数量变化时同步刷新弹窗内的合计价格。
  updateQuantity(quantity) {
    this.setData({
      quantity,
      totalPriceText: (this.data.currentPrice * quantity).toFixed(2)
    });
  },

  decreaseQuantity() {
    if (this.data.quantity > 1) this.updateQuantity(this.data.quantity - 1);
  },

  increaseQuantity() {
    if (this.data.quantity >= Math.min(this.data.product.stock, 99)) {
      wx.showToast({ title: '已达到可购买上限', icon: 'none' });
      return;
    }
    this.updateQuantity(this.data.quantity + 1);
  },

  confirmSku() {
    const selectedAll = this.data.skuGroups.every(group => group.values.some(option => option.selected));
    if (!selectedAll) {
      wx.showToast({ title: '请选择完整规格', icon: 'none' });
      return;
    }
    const product = this.data.product;
    const spec = this.data.selectedSpec;
    if (this.data.skuAction === 'buy') {
      const item = {
        key: `${product.id}_${spec}`,
        id: product.id,
        name: product.name,
        image: product.image,
        spec,
        price: this.data.currentPrice,
        priceText: this.data.unitPriceText,
        quantity: this.data.quantity,
        checked: true
      };
      store.write(store.KEYS.buyNow, [item]);
      this.closeSku();
      wx.navigateTo({ url: '/pages/order-confirm/order-confirm?type=buyNow' });
      return;
    }
    store.addToCart(product, spec, this.data.quantity, this.data.currentPrice);
    this.closeSku();
    wx.showToast({ title: '已加入购物车', icon: 'success' });
  },

  switchTab(event) {
    this.setData({ activeTab: event.currentTarget.dataset.tab });
  },

  onSwiperChange(event) {
    this.setData({ swiperCurrent: event.detail.current });
  },

  // 点击颜色实拍图时，顶部轮播切换到对应图片。
  selectShade(event) {
    const index = this.data.product.images.indexOf(event.currentTarget.dataset.src);
    if (index === -1) return;
    this.setData({ swiperCurrent: index });
    wx.pageScrollTo({ scrollTop: 0, duration: 200 });
  },

  prevSlide() {
    const total = this.data.product.images.length;
    if (!total) return;
    this.setData({ swiperCurrent: (this.data.swiperCurrent - 1 + total) % total });
  },

  nextSlide() {
    const total = this.data.product.images.length;
    if (!total) return;
    this.setData({ swiperCurrent: (this.data.swiperCurrent + 1) % total });
  },

  goReview() {
    wx.navigateTo({ url: `/pages/review/review?id=${this.data.product.id}` });
  },

  previewGallery(event) {
    wx.previewImage({ current: event.currentTarget.dataset.current, urls: this.data.product.images });
  },

  previewReviewImage(event) {
    wx.previewImage({ current: event.currentTarget.dataset.current, urls: event.currentTarget.dataset.images });
  }
});
