const store = require('../../utils/store');

const emptyForm = () => ({ name: '', mobile: '', region: '', detail: '', isDefault: false });

Page({
  data: {
    addresses: [],
    selectMode: false,
    showForm: false,
    editingId: '',
    form: emptyForm()
  },

  onLoad(options) {
    this.setData({ selectMode: options.select === '1' });
  },

  onShow() {
    this.setData({ addresses: store.getAddresses() });
  },

  selectAddress(event) {
    if (!this.data.selectMode) return;
    store.write(store.KEYS.selectedAddress, event.currentTarget.dataset.id);
    wx.navigateBack();
  },

  setDefault(event) {
    const id = event.currentTarget.dataset.id;
    const addresses = this.data.addresses.map(item => Object.assign({}, item, { isDefault: item.id === id }));
    store.saveAddresses(addresses);
    this.setData({ addresses });
  },

  addAddress() {
    this.setData({ showForm: true, editingId: '', form: emptyForm() });
  },

  editAddress(event) {
    const address = this.data.addresses.find(item => item.id === event.currentTarget.dataset.id);
    if (!address) return;
    this.setData({ showForm: true, editingId: address.id, form: store.clone(address) });
  },

  closeForm() {
    this.setData({ showForm: false });
  },

  onFieldInput(event) {
    this.setData({ [`form.${event.currentTarget.dataset.field}`]: event.detail.value });
  },

  onDefaultChange(event) {
    this.setData({ 'form.isDefault': event.detail.value });
  },

  saveAddress() {
    const form = this.data.form;
    if (!form.name.trim() || !form.region.trim() || !form.detail.trim()) {
      wx.showToast({ title: '请完整填写地址信息', icon: 'none' });
      return;
    }
    if (!/^1\d{10}$/.test(form.mobile)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    let addresses = store.clone(this.data.addresses);
    if (form.isDefault || !addresses.length) {
      addresses = addresses.map(item => Object.assign({}, item, { isDefault: false }));
      form.isDefault = true;
    }
    const editingIndex = addresses.findIndex(item => item.id === this.data.editingId);
    if (editingIndex > -1) addresses[editingIndex] = store.clone(form);
    else addresses.unshift(Object.assign({}, form, { id: `a${Date.now()}` }));
    store.saveAddresses(addresses);
    this.setData({ addresses, showForm: false });
    wx.showToast({ title: '地址已保存', icon: 'success' });
  },

  deleteAddress(event) {
    const id = event.currentTarget.dataset.id;
    wx.showModal({
      title: '删除地址',
      content: '确定删除这条收货地址吗？',
      confirmColor: '#f2849e',
      success: result => {
        if (!result.confirm) return;
        const addresses = this.data.addresses.filter(item => item.id !== id);
        if (addresses.length && !addresses.some(item => item.isDefault)) addresses[0].isDefault = true;
        store.saveAddresses(addresses);
        if (store.read(store.KEYS.selectedAddress, '') === id) wx.removeStorageSync(store.KEYS.selectedAddress);
        this.setData({ addresses });
      }
    });
  }
});
