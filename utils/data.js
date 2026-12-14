// 集中维护商城模拟数据。首页轮播与爆款商品使用分类本地图片，其余图片后续可替换为接口数据。
const image = (prompt, size = 'square') => {
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;
};

const banners = [
  {
    id: 'b1',
    title: '春日焕新季',
    subtitle: '让日常多一点心动',
    image: '/assets/images/banners/spring-makeup.jpg'
  },
  {
    id: 'b2',
    title: '水光肌养成计划',
    subtitle: '让温柔浸润时光',
    image: '/assets/images/banners/hydrating-skincare.jpg'
  },
  {
    id: 'b3',
    title: '心动香氛礼遇',
    subtitle: '把浪漫藏进日常',
    image: '/assets/images/banners/romantic-fragrance.jpg'
  }
];

// 首页快捷入口按一级分类排列，点击后跳转到分类页对应一级分类。
const quickLinks = [
  { name: '护肤', primary: '护肤', sub: '精华', icon: '/assets/images/categories/skincare.jpg' },
  { name: '彩妆', primary: '彩妆', sub: '口红', icon: '/assets/images/categories/lipstick.jpg' },
  { name: '香水', primary: '香水', sub: '女士香水', icon: '/assets/images/categories/perfume.jpg' },
  { name: '洗护', primary: '洗护', sub: '洁面', icon: '/assets/images/categories/cleansing.jpg' },
  { name: '工具', primary: '美妆工具', sub: '化妆刷', icon: '/assets/images/categories/tools.jpg' }
];

// 商品主图按商品分类存放，避免首页和分类列表依赖远程图片服务。
const productImages = {
  p1: '/assets/images/products/makeup/p01-velvet-lipstick.jpg',
  p2: '/assets/images/products/makeup/p02-liquid-foundation.jpg',
  p3: '/assets/images/products/skincare/p03-brightening-serum.jpg',
  p4: '/assets/images/products/skincare/p04-hydrating-cream.jpg',
  p5: '/assets/images/products/fragrance/p05-floral-perfume.jpg',
  p6: '/assets/images/products/skincare/p06-cleansing-oil.jpg',
  p7: '/assets/images/products/tools/p07-makeup-brushes.jpg',
  p8: '/assets/images/products/skincare/p08-hydrating-mask.jpg',
  p9: '/assets/images/products/makeup/p09-eyeshadow-texture.jpg',
  p10: '/assets/images/products/makeup/p10-peach-blush.jpg',
  p11: '/assets/images/products/makeup/p11-eyebrow-pencil.jpg',
  p12: '/assets/images/products/fragrance/p12-woody-mens-perfume.jpg',
  p13: '/assets/images/products/fragrance/p13-mini-perfume-gift-set.jpg',
  p14: '/assets/images/products/cleansing/p14-amino-cleanser.jpg',
  p15: '/assets/images/products/cleansing/p15-camellia-hair-care.jpg',
  p16: '/assets/images/products/cleansing/p16-fragrance-body-lotion.jpg',
  p17: '/assets/images/products/tools/p17-makeup-sponges.jpg',
  p18: '/assets/images/products/tools/p18-eyelash-curler.jpg',
  p19: '/assets/images/products/gift/p19-lipstick-gift-box.jpg',
  p20: '/assets/images/products/gift/p20-skincare-gift-box.jpg',
  p21: '/assets/images/products/gift/p21-perfume-lotion-gift-box.jpg',
  p22: '/assets/images/products/skincare/p22-repair-skincare-set.jpg',
  p23: '/assets/images/products/skincare/p23-hydrating-toner.jpg',
  p24: '/assets/images/products/makeup/p24-cushion-texture.jpg'
};

// 商品工厂统一生成价格文本、轮播图和默认 SKU，避免页面重复处理。
const makeProduct = (config) => {
  const product = Object.assign({
    stock: 200,
    sales: 520,
    tags: ['温和配方', '人气单品'],
    hot: true,
    sku: [{ name: '规格', values: ['标准装'] }]
  }, config);
  product.priceText = product.price.toFixed(2);
  product.originalPriceText = product.originalPrice.toFixed(2);
  product.image = productImages[product.id] || image(config.imagePrompt + ', centered product photography, pale pink white background, high end beauty ecommerce, soft studio light, no text');
  // 根据分类决定实拍图数量：彩妆-眼影2张，彩妆-其他3张，其余分类1张。
  const imageCount = config.imagesCount
    || (product.primary === '彩妆' ? (product.sub === '眼影' ? 2 : 3) : 1);
  const extraImages = [];
  for (let i = 1; i < imageCount; i++) {
    const variant = i === 1
      ? image(config.imagePrompt + ', cosmetic texture and packaging close up, elegant blush pink scene, macro beauty photography, no text')
      : image(config.imagePrompt + ', product styled with delicate flower petals and silk, luxury clean beauty editorial, no text');
    extraImages.push(variant);
  }
  product.images = [product.image, ...extraImages];
  product.spec = config.spec || product.sku.map(group => {
    const first = group.values[0];
    return typeof first === 'string' ? first : first.text;
  }).join(' / ');
  return product;
};

const products = [
  makeProduct({ id: 'p1', name: '柔雾丝绒口红', primary: '彩妆', sub: '口红', price: 129, originalPrice: 169, stock: 326, sales: 2380, tags: ['丝绒哑光', '显白不挑皮'], spec: '01 豆沙粉 / 3.5g', imagePrompt: 'luxury matte lipstick in rose gold case with creamy dusty rose lipstick exposed', sku: [{ name: '色号', values: ['01 豆沙粉', '02 玫瑰茶', '03 枫叶红'] }, { name: '规格', values: ['3.5g'] }] }),
  makeProduct({ id: 'p2', name: '持妆轻透粉底液', primary: '彩妆', sub: '粉底', price: 189, originalPrice: 239, stock: 158, sales: 1862, tags: ['轻薄持妆', '自然奶油肌'], spec: 'N01 象牙白 / 30ml', imagePrompt: 'premium liquid foundation glass bottle with beige liquid and soft makeup smear', sku: [{ name: '色号', values: ['N01 象牙白', 'N02 自然色', 'N03 暖杏色'] }, { name: '规格', values: ['30ml'] }] }),
  makeProduct({ id: 'p3', name: '烟酰胺焕亮精华', primary: '护肤', sub: '精华', price: 159, originalPrice: 199, stock: 289, sales: 3160, tags: ['焕亮肤色', '清爽好吸收'], spec: '30ml', imagePrompt: 'clear glass serum dropper bottle with pink label and translucent essence droplets', sku: [{ name: '规格', values: ['30ml', { text: '50ml', price: 239 }] }] }),
  makeProduct({ id: 'p4', name: '玻尿酸保湿面霜', primary: '护肤', sub: '面霜', price: 139, originalPrice: 179, stock: 236, sales: 1580, tags: ['深层补水', '柔润不黏腻'], spec: '50g', imagePrompt: 'white frosted glass moisturizer cream jar with smooth cream swirl and water drops', sku: [{ name: '规格', values: ['50g', { text: '80g', price: 209 }] }] }),
  makeProduct({ id: 'p5', name: '花漾甜心淡香水', primary: '香水', sub: '女士香水', price: 269, originalPrice: 329, stock: 99, sales: 928, tags: ['花果香调', '清新持久'], spec: '30ml', imagePrompt: 'faceted blush pink perfume bottle with silver cap surrounded by peony petals', sku: [{ name: '规格', values: ['30ml', { text: '50ml', price: 399 }] }] }),
  makeProduct({ id: 'p6', name: '植萃净澈卸妆油', primary: '护肤', sub: '卸妆', price: 119, originalPrice: 149, stock: 316, sales: 2106, tags: ['快速乳化', '温和不紧绷'], spec: '200ml', imagePrompt: 'minimal pump bottle of golden cleansing oil with green leaves and clear water ripples', sku: [{ name: '规格', values: ['200ml'] }] }),
  makeProduct({ id: 'p7', name: '云感化妆刷套装', primary: '美妆工具', sub: '化妆刷', price: 99, originalPrice: 139, stock: 188, sales: 1120, tags: ['柔软亲肤', '新手友好'], spec: '8支装', imagePrompt: 'set of professional makeup brushes with blush pink handles in elegant white holder', sku: [{ name: '规格', values: ['8支装', { text: '12支装', price: 139 }] }] }),
  makeProduct({ id: 'p8', name: '舒缓补水面膜', primary: '护肤', sub: '面膜', price: 89, originalPrice: 119, stock: 406, sales: 2890, tags: ['密集补水', '舒缓干燥'], spec: '10片装', imagePrompt: 'facial sheet mask with hydrating serum on pale pink stone with white petals', sku: [{ name: '规格', values: ['5片装', { text: '10片装', price: 149 }] }] }),
  makeProduct({ id: 'p9', name: '九色微醺眼影盘', primary: '彩妆', sub: '眼影', price: 149, originalPrice: 189, stock: 126, sales: 968, tags: ['粉棕百搭', '细腻不飞粉'], spec: '玫瑰盘', imagePrompt: 'nine pan eyeshadow palette in rose brown neutral shades, open luxury compact', sku: [{ name: '色系', values: ['玫瑰盘', '大地盘'] }] }),
  makeProduct({ id: 'p10', name: '轻雾单色腮红', primary: '彩妆', sub: '腮红', price: 79, originalPrice: 99, stock: 219, sales: 806, tags: ['自然红晕', '轻雾粉质'], spec: '01 蜜桃粉', imagePrompt: 'round blush compact with peach pink pressed powder and delicate powder texture', sku: [{ name: '色号', values: ['01 蜜桃粉', '02 奶杏色', '03 玫瑰色'] }] }),
  makeProduct({ id: 'p11', name: '精细塑形眉笔', primary: '彩妆', sub: '眉妆', price: 49, originalPrice: 69, stock: 358, sales: 1328, tags: ['根根分明', '持久不晕'], spec: '灰棕色', imagePrompt: 'slim eyebrow pencil duo with precise tip and soft brown pigment strokes', sku: [{ name: '色号', values: ['灰棕色', '自然黑', '浅棕色'] }] }),
  makeProduct({ id: 'p12', name: '清冷木质男士香水', primary: '香水', sub: '男士香水', price: 299, originalPrice: 369, stock: 88, sales: 436, tags: ['木质馥奇调', '干净利落'], spec: '50ml', imagePrompt: 'minimal smoky gray rectangular mens perfume bottle with cedar wood and cool light', sku: [{ name: '规格', values: ['50ml', { text: '100ml', price: 459 }] }] }),
  makeProduct({ id: 'p13', name: '迷你香氛礼盒', primary: '香水', sub: '香氛礼盒', price: 239, originalPrice: 299, stock: 68, sales: 566, tags: ['四种香调', '随身便携'], spec: '10ml×4', imagePrompt: 'gift set of four miniature pastel perfume bottles in refined cream pink box', sku: [{ name: '规格', values: ['10ml×4'] }] }),
  makeProduct({ id: 'p14', name: '氨基酸温和洁面乳', primary: '洗护', sub: '洁面', price: 69, originalPrice: 89, stock: 426, sales: 2680, tags: ['氨基酸表活', '洗后不紧绷'], spec: '120g', imagePrompt: 'white facial cleanser tube with soft foam cloud and green botanical leaf', sku: [{ name: '规格', values: ['120g', { text: '200g', price: 109 }] }] }),
  makeProduct({ id: 'p15', name: '山茶花柔顺洗护组', primary: '洗护', sub: '洗发护发', price: 159, originalPrice: 199, stock: 146, sales: 720, tags: ['柔顺亮泽', '清雅花香'], spec: '洗400ml+护400ml', imagePrompt: 'elegant shampoo and conditioner bottle pair with camellia flowers and cream silk', sku: [{ name: '规格', values: ['洗400ml+护400ml'] }] }),
  makeProduct({ id: 'p16', name: '烟酰胺香氛身体乳', primary: '洗护', sub: '身体护理', price: 89, originalPrice: 109, stock: 288, sales: 1160, tags: ['滋润焕亮', '淡雅留香'], spec: '300ml', imagePrompt: 'smooth white body lotion pump bottle with soft cream texture and blush flowers', sku: [{ name: '规格', values: ['300ml'] }] }),
  makeProduct({ id: 'p17', name: 'Q弹干湿两用美妆蛋', primary: '美妆工具', sub: '美妆蛋', price: 39, originalPrice: 59, stock: 508, sales: 1930, tags: ['细腻服帖', '干湿两用'], spec: '3只装', imagePrompt: 'three teardrop makeup sponges in blush cream and dusty pink with water droplets', sku: [{ name: '规格', values: ['3只装', { text: '6只装', price: 65 }] }] }),
  makeProduct({ id: 'p18', name: '自然卷翘睫毛夹', primary: '美妆工具', sub: '睫毛工具', price: 45, originalPrice: 59, stock: 198, sales: 680, tags: ['贴合眼型', '自然卷翘'], spec: '玫瑰金', imagePrompt: 'rose gold eyelash curler with soft silicone pad on clean pastel background', sku: [{ name: '颜色', values: ['玫瑰金', '珍珠白'] }] }),
  makeProduct({ id: 'p19', name: '心动唇妆礼盒', primary: '礼盒', sub: '彩妆礼盒', price: 329, originalPrice: 399, stock: 68, sales: 798, tags: ['三色热卖', '礼赠优选'], spec: '口红3支礼盒', imagePrompt: 'luxury lipstick gift box with three elegant lipsticks and blush pink satin ribbon', sku: [{ name: '规格', values: ['口红3支礼盒'] }] }),
  makeProduct({ id: 'p20', name: '水光焕颜护肤礼盒', primary: '礼盒', sub: '护肤礼盒', price: 399, originalPrice: 499, stock: 58, sales: 618, tags: ['补水三步', '精致礼赠'], spec: '精华+面霜+面膜', imagePrompt: 'premium skincare gift set serum cream and masks in white blush pink rigid gift box', sku: [{ name: '规格', values: ['精华+面霜+面膜'] }] }),
  makeProduct({ id: 'p21', name: '花漾香水臻选礼盒', primary: '礼盒', sub: '香水礼盒', price: 459, originalPrice: 559, stock: 48, sales: 398, tags: ['香水身体乳', '仪式感十足'], spec: '香水50ml+身体乳100ml', imagePrompt: 'romantic perfume and body lotion gift box with pale roses and elegant pink ribbon', sku: [{ name: '规格', values: ['香水50ml+身体乳100ml'] }] }),
  makeProduct({ id: 'p22', name: '多效修护护肤套装', primary: '护肤', sub: '护肤套装', price: 299, originalPrice: 369, stock: 118, sales: 898, tags: ['日常维稳', '全套护理'], spec: '水乳霜三件套', imagePrompt: 'three matching skincare bottles toner lotion and cream in minimal blush packaging', sku: [{ name: '规格', values: ['水乳霜三件套'] }] }),
  makeProduct({ id: 'p23', name: '清润净透爽肤水', primary: '护肤', sub: '精华', price: 109, originalPrice: 139, stock: 238, sales: 740, hot: false, tags: ['轻拍补水', '清润透亮'], spec: '150ml', imagePrompt: 'clear hydrating facial toner bottle with transparent liquid and soft flower reflection', sku: [{ name: '规格', values: ['150ml'] }] }),
  makeProduct({ id: 'p24', name: '奶油肌气垫粉底', primary: '彩妆', sub: '粉底', price: 169, originalPrice: 209, stock: 178, sales: 1060, hot: false, tags: ['轻拍遮瑕', '便携补妆'], spec: 'N01 象牙白 / 15g', imagePrompt: 'open luxury cushion foundation compact with mirror and beige cushion puff', sku: [{ name: '色号', values: ['N01 象牙白', 'N02 自然色'] }, { name: '规格', values: ['15g'] }] })
];

// 口红实拍图单独指定色号对应的特写图，不影响其它商品。
{
  const lipstick = products.find(p => p.id === 'p1');
  if (lipstick) {
    const roseTea = '/assets/images/products/makeup/p01-rose-tea.jpg';
    const mapleRed = '/assets/images/products/makeup/p01-maple-red.jpg';
    lipstick.images = [lipstick.image, roseTea, mapleRed];
    // 为商品详情 Tab 提供“图片 + 色号名”的配对数据。
    lipstick.shadeImages = [
      { src: lipstick.image, name: '01 豆沙粉' },
      { src: roseTea, name: '02 玫瑰茶' },
      { src: mapleRed, name: '03 枫叶红' }
    ];
  }
}

// 粉底液色号对应实拍图，N02 自然色沿用主图，配色号切换时同步弹窗图片。
{
  const foundation = products.find(p => p.id === 'p2');
  if (foundation) {
    const ivoryWhite = '/assets/images/products/makeup/p02-ivory-white.jpg';
    const warmApricot = '/assets/images/products/makeup/p02-warm-apricot.jpg';
    // 顶部轮播全部使用本地实拍图，避免远程图片加载失败导致空白。
    foundation.images = [foundation.image, ivoryWhite, warmApricot];
    foundation.shadeImages = [
      { src: ivoryWhite, name: 'N01 象牙白' },
      { src: foundation.image, name: 'N02 自然色' },
      { src: warmApricot, name: 'N03 暖杏色' }
    ];
  }
}

// 腮红、眉笔色号对应实拍图，首个色号沿用主图。
{
  const shadeConfigs = {
    p10: [
      { src: '/assets/images/products/makeup/p10-peach-blush.jpg', name: '01 蜜桃粉' },
      { src: '/assets/images/products/makeup/p10-apricot.jpg', name: '02 奶杏色' },
      { src: '/assets/images/products/makeup/p10-rose.jpg', name: '03 玫瑰色' }
    ],
    p11: [
      { src: '/assets/images/products/makeup/p11-eyebrow-pencil.jpg', name: '灰棕色' },
      { src: '/assets/images/products/makeup/p11-natural-black.jpg', name: '自然黑' },
      { src: '/assets/images/products/makeup/p11-light-brown.jpg', name: '浅棕色' }
    ]
  };
  Object.keys(shadeConfigs).forEach(id => {
    const product = products.find(p => p.id === id);
    if (product) product.shadeImages = shadeConfigs[id];
  });
}

// 眼影盘轮播与两个色系的实拍图。
{
  const eyeshadow = products.find(p => p.id === 'p9');
  if (eyeshadow) {
    eyeshadow.images = [
      '/assets/images/products/makeup/p09-eyeshadow-texture.jpg',
      '/assets/images/products/makeup/p09-earth-tone.jpg'
    ];
    eyeshadow.shadeImages = [
      { src: '/assets/images/products/makeup/p09-eyeshadow-texture.jpg', name: '玫瑰盘' },
      { src: '/assets/images/products/makeup/p09-earth-tone.jpg', name: '大地盘' }
    ];
  }
}

// 气垫轮播与两个色号的实拍图。
{
  const cushion = products.find(p => p.id === 'p24');
  if (cushion) {
    cushion.images = [
      '/assets/images/products/makeup/p24-cushion-texture.jpg',
      '/assets/images/products/makeup/p24-ivory-white.jpg'
    ];
    cushion.shadeImages = [
      { src: '/assets/images/products/makeup/p24-ivory-white.jpg', name: 'N01 象牙白' },
      { src: '/assets/images/products/makeup/p24-cushion-texture.jpg', name: 'N02 自然色' }
    ];
  }
}

// 其余彩妆商品的轮播附加图同样改用本地图片，避免远程图片加载失败导致空白。
{
  const extraImages = {
    p10: [
      '/assets/images/products/makeup/p10-apricot.jpg',
      '/assets/images/products/makeup/p10-rose.jpg'
    ],
    p11: [
      '/assets/images/products/makeup/p11-natural-black.jpg',
      '/assets/images/products/makeup/p11-light-brown.jpg'
    ]
  };
  Object.keys(extraImages).forEach(id => {
    const product = products.find(p => p.id === id);
    if (product) product.images = [product.image, ...extraImages[id]];
  });
}

// 睫毛夹两个颜色对应实拍图，顶部轮播与颜色切换共用。
{
  const curler = products.find(p => p.id === 'p18');
  if (curler) {
    const pearlWhite = '/assets/images/products/tools/p18-pearl-white.jpg';
    curler.images = [curler.image, pearlWhite];
    curler.shadeImages = [
      { src: curler.image, name: '玫瑰金' },
      { src: pearlWhite, name: '珍珠白' }
    ];
  }
}

const categoryNames = ['护肤', '彩妆', '香水', '洗护', '美妆工具', '礼盒'];
const subNames = {
  '护肤': ['精华', '面霜', '面膜', '卸妆', '护肤套装'],
  '彩妆': ['口红', '粉底', '眼影', '腮红', '眉妆'],
  '香水': ['女士香水', '男士香水', '香氛礼盒'],
  '洗护': ['洁面', '洗发护发', '身体护理'],
  '美妆工具': ['化妆刷', '美妆蛋', '睫毛工具'],
  '礼盒': ['彩妆礼盒', '护肤礼盒', '香水礼盒']
};

// 二级分类直接复用同类商品视觉，确保分类切换时有明确图片反馈。
const categories = categoryNames.map(name => ({
  name,
  children: subNames[name].map(sub => {
    const product = products.find(item => item.primary === name && item.sub === sub);
    return { name: sub, image: product ? product.image : products[0].image };
  })
}));

const defaultReviews = [
  { id: 'r1', nickname: '蜜桃乌龙', avatar: '/assets/images/avatar/1.jpg', rating: 5, date: '2026-11-12', content: '包装很精致，质地也很舒服，颜色日常百搭，会回购。', images: ['/assets/images/products/makeup/p01-rose-tea.jpg'] },
  { id: 'r2', nickname: '茉莉花', avatar: '/assets/images/avatar/2.jpg', rating: 4, date: '2026-11-08', content: '物流很快，使用感不错，整体性价比很高。', images: ['/assets/images/products/gift/p21-perfume-lotion-gift-box.jpg'] }
];


module.exports = {
  image,
  banners,
  quickLinks,
  products,
  categories,
  defaultReviews
};
