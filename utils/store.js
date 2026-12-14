// 本地状态管理：统一封装购物车、地址、订单等缓存读写。
const KEYS = {
  cart: 'mall_cart',
  addresses: 'mall_addresses',
  selectedAddress: 'mall_selected_address',
  buyNow: 'mall_buy_now',
  latestOrder: 'mall_latest_order',
  orders: 'mall_orders',
  reviews: 'mall_reviews',
  user: 'mall_user'
};

const read = (key, fallback) => {
  const value = wx.getStorageSync(key);
  return value === '' || value === undefined || value === null ? fallback : value;
};

const write = (key, value) => wx.setStorageSync(key, value);
const clone = value => JSON.parse(JSON.stringify(value));

function initStorage() {
  if (!read(KEYS.addresses, null)) write(KEYS.addresses, []);
  if (!read(KEYS.cart, null)) write(KEYS.cart, []);
  if (!read(KEYS.orders, null)) write(KEYS.orders, []);
}

function getCart() {
  return read(KEYS.cart, []);
}

function saveCart(cart) {
  write(KEYS.cart, cart);
}

// 同一商品同一规格合并数量，不同规格保留独立购物车项。
function addToCart(product, spec, quantity = 1, price = product.price) {
  const cart = getCart();
  const key = `${product.id}_${spec}`;
  const index = cart.findIndex(item => item.key === key);
  if (index > -1) {
    cart[index].quantity += quantity;
    cart[index].checked = true;
  } else {
    cart.unshift({
      key,
      id: product.id,
      name: product.name,
      image: product.image,
      spec,
      price,
      priceText: price.toFixed(2),
      quantity,
      checked: true
    });
  }
  saveCart(cart);
}

function getAddresses() {
  return read(KEYS.addresses, []);
}

function saveAddresses(addresses) {
  write(KEYS.addresses, addresses);
}

// 本机存在用户评论时展示用户评论，为空时回落到内置默认评论。
function getReviews(productId, defaults) {
  const allReviews = read(KEYS.reviews, {});
  const list = allReviews[productId];
  return list && list.length ? list : clone(defaults);
}

function addReview(productId, review) {
  const allReviews = read(KEYS.reviews, {});
  const list = allReviews[productId] || [];
  list.unshift(review);
  allReviews[productId] = list;
  write(KEYS.reviews, allReviews);
}

module.exports = {
  KEYS,
  read,
  write,
  clone,
  initStorage,
  getCart,
  saveCart,
  addToCart,
  getAddresses,
  saveAddresses,
  getReviews,
  addReview
};
