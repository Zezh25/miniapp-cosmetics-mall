<img width="250" height="190" alt="image" src="https://github.com/user-attachments/assets/5b3d55e9-c853-4301-962d-4d6e8274f847" /># 化妆品商城小程序

基于微信小程序原生框架（MINA）开发的化妆品商城 Demo，采用柔粉色美妆风格，覆盖浏览商品、规格选择、购物车、下单、模拟支付、订单与评价的完整购物流程。项目不依赖后端服务，所有商品数据与业务状态均在本地维护。

## 功能特性

- **首页**：轮播 Banner、分类快捷入口、爆款商品瀑布流，支持下拉刷新与触底分页加载。
- **分类**：一级 / 二级分类联动，支持关键词搜索（按商品名称、分类、标签匹配），并记忆上次选择的分类。
- **商品详情**：图片轮播、多规格 SKU 选择（不同规格可配置不同价格）、色号图联动切换、商品参数、图文详情与用户评价展示。
- **购物车**：商品勾选、全选、数量增减（上限 99）、批量移出、实时合计金额，按「商品 + 规格」合并同款。
- **确认订单**：购物车结算与「立即购买」双入口，选择收货地址、计算小计与运费。
- **支付**：本地模拟支付，支付后订单状态由「待付款」变更为「待发货」。
- **订单列表**：按「全部 / 待付款 / 待发货 / 待收货 / 待评价」状态筛选。
- **收货地址**：新增、编辑、删除、设为默认，支持从订单页选择地址。
- **评价**：星级评分、文字评价、最多 3 张图片上传，评价结果写入本地缓存并在详情页展示。
- **我的**：微信头像昵称授权登录 / 退出、订单状态入口、地址管理等菜单。

## 项目结构

```text
化妆品商城/
├── app.js                        # 小程序入口：初始化本地数据、清理历史缓存
├── app.json                      # 全局配置：页面路由、窗口样式、tabBar
├── app.wxss                      # 全局样式与设计变量（主色 #f2849e）
├── project.config.json           # 项目配置（AppID、基础库版本、编译设置）
├── sitemap.json                  # 页面索引配置
├── assets/
│   ├── images/                   # 分类图、商品图、Banner、头像等本地图片
│   └── tabbar/                   # tabBar 图标（普通态 / 选中态）
├── components/
│   └── product-card/             # 通用商品卡片组件（完整模式 / 简洁模式）
├── pages/
│   ├── index/                    # 首页
│   ├── category/                 # 分类 + 搜索
│   ├── cart/                     # 购物车
│   ├── mine/                     # 我的
│   ├── detail/                   # 商品详情
│   ├── order-confirm/            # 确认订单
│   ├── payment/                  # 支付结果
│   ├── orders/                   # 订单列表
│   ├── review/                   # 发表评价
│   └── address/                  # 收货地址管理
└── utils/
    ├── data.js                   # 模拟数据：Banner、分类、24 件商品、默认评价
    └── store.js                  # 本地状态：购物车、地址、订单、评价、用户信息
```

| 路径 | 说明 | 进入方式 |
| --- | --- | --- |
| `pages/index/index` | 首页 | tabBar |
| `pages/category/category` | 分类与搜索 | tabBar |
| `pages/cart/cart` | 购物车 | tabBar |
| `pages/mine/mine` | 我的 | tabBar |
| `pages/detail/detail` | 商品详情（参数 `id`） | 首页 / 分类 / 购物车 |
| `pages/order-confirm/order-confirm` | 确认订单（参数 `type=cart|buyNow`） | 购物车 / 详情页 |
| `pages/payment/payment` | 支付结果（参数 `id`） | 确认订单 |
| `pages/orders/orders` | 订单列表（参数 `status` 可选） | 我的 |
| `pages/review/review` | 发表评价（参数 `id`） | 商品详情 |
| `pages/address/address` | 收货地址（参数 `select=1` 为选择模式） | 我的 / 确认订单 |

## 数据与本地状态

- 商品数据集中在 [data.js](utils/data.js)，通过 `makeProduct` 工厂统一生成价格文本、轮播图与默认 SKU；商品按「护肤 / 彩妆 / 香水 / 洗护 / 美妆工具 / 礼盒」六大类及若干二级分类组织。
- 业务状态统一由 [store.js](utils/store.js) 封装读写 `wx.setStorageSync`，主要缓存键如下：

| 键名 | 内容 |
| --- | --- |
| `mall_cart` | 购物车列表 |
| `mall_addresses` | 收货地址列表 |
| `mall_selected_address` | 确认订单页选中的地址 ID |
| `mall_buy_now` | 「立即购买」临时商品 |
| `mall_orders` | 订单列表 |
| `mall_latest_order` | 最近一笔订单 |
| `mall_reviews` | 按商品 ID 存储的用户评价 |
| `mall_user` | 登录用户信息 |

- 商品与 Banner 图片以 `assets/images/` 下的本地图片为主；少数附加图通过远程文生图接口按需生成，断网时不影响主流程展示。

## 快速开始

1. 使用微信开发者工具「导入项目」，选择本项目根目录。
2. 项目默认使用游客模式 AppID（`project.config.json` 中的 `touristappid`），可用于本地编译预览；预览到真机或上传代码前，请在开发者工具中替换为自己的 AppID。
3. 基础库版本建议 3.5.6 及以上（`project.config.json` 中 `libVersion`）。
4. 编译后即可在模拟器中体验完整流程；购物车、订单等数据保存在本地缓存，重新编译不会丢失。

调试入口已在 `project.config.json` 的 `condition` 中预置「首页」与「商品详情（id=p1）」两个编译模式。

## 设计规范

- 主色调：`#f2849e`（粉），深色 `#df6d89`，浅色背景 `#fff0f4`。
- 页面背景：`#fff9fb`，导航栏与页面渐变顶部为 `#fff1f5`。
- 设计稿宽度按 `750rpx` 编写，通用样式（`.page`、`.card`、`.section-title` 等）定义在 [app.wxss](app.wxss)。

## 说明

- 本项目为前端演示 Demo，未接入真实后端与微信支付；支付环节通过定时器模拟成功回调，不产生任何真实交易。

## 主要功能展示
<img width="241" height="488" alt="image" src="https://github.com/user-attachments/assets/cdf62bdc-b14b-4c8e-b6a1-ab201e7ec32b" />
<img width="240" height="486" alt="image" src="https://github.com/user-attachments/assets/35678bc8-f92a-4977-8b95-b8685f6d57a3" />
<img width="241" height="482" alt="image" src="https://github.com/user-attachments/assets/a103482b-cd39-4ef7-a265-26577129f1c6" />
<img width="242" height="488" alt="image" src="https://github.com/user-attachments/assets/be40ccaf-7849-498a-88ba-c13a4c947081" />
<img width="241" height="488" alt="image" src="https://github.com/user-attachments/assets/2b365531-614a-4cd8-8b5b-ec047be99032" />
<img width="241" height="488" alt="image" src="https://github.com/user-attachments/assets/383a5575-5f1a-4bbe-a6c9-246758fdfc77" />
<img width="242" height="489" alt="image" src="https://github.com/user-attachments/assets/c579c4d1-2efe-48c7-856c-705e5eed4dfd" />

