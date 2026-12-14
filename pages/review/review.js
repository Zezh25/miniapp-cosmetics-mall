const { products, image } = require('../../utils/data');
const store = require('../../utils/store');

Page({
  data: {
    product: {},
    stars: [1, 2, 3, 4, 5],
    rating: 5,
    ratingLabels: ['', '非常差', '不太满意', '一般', '满意', '非常满意'],
    content: '',
    images: [],
    submitting: false,
    defaultAvatar: image('minimal gender neutral beauty customer avatar, soft blush pink background, clean modern portrait illustration')
  },

  onLoad(options) {
    this.setData({ product: products.find(item => item.id === options.id) || products[0] });
  },

  setRating(event) {
    this.setData({ rating: Number(event.currentTarget.dataset.rating) });
  },

  onContentInput(event) {
    this.setData({ content: event.detail.value });
  },

  chooseImages() {
    const remaining = 3 - this.data.images.length;
    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: result => {
        const paths = result.tempFiles.map(file => file.tempFilePath);
        this.setData({ images: this.data.images.concat(paths).slice(0, 3) });
      },
      fail: error => {
        if (error.errMsg.indexOf('cancel') === -1) console.error('[Review] 选择图片失败', error);
      }
    });
  },

  removePhoto(event) {
    const images = this.data.images.slice();
    images.splice(event.currentTarget.dataset.index, 1);
    this.setData({ images });
  },

  submitReview() {
    if (this.data.content.trim().length < 2) {
      wx.showToast({ title: '请填写至少2个字的评价', icon: 'none' });
      return;
    }
    if (this.data.submitting) return;
    this.setData({ submitting: true });
    const user = store.read(store.KEYS.user, null);
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    store.addReview(this.data.product.id, {
      id: `r${now.getTime()}`,
      nickname: user ? user.nickName : '匿名美妆爱好者',
      avatar: user ? user.avatarUrl : this.data.defaultAvatar,
      rating: this.data.rating,
      date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
      content: this.data.content.trim(),
      images: this.data.images
    });
    wx.showToast({ title: '评价发布成功', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 700);
  }
});
