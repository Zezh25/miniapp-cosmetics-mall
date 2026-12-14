// 通用商品卡片：首页完整模式与分类/收藏简洁模式复用。
Component({
  properties: {
    product: { type: Object, value: {} },
    simple: { type: Boolean, value: false }
  },

  methods: {
    handleTap() {
      this.triggerEvent('tapproduct', { product: this.data.product });
    }
  }
});
