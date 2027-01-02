<h1 align="center">虾牢记 · 饮食记录与营养追踪</h1>

<p align="center">按餐次记录食物和份量，查看当天汇总与长期趋势。项目包含 React Native 客户端和 Express 服务端。</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/xia-laoji/releases/tag/v1.0.4">Android 版本</a> &nbsp;·&nbsp; <a href="docs/API.md">接口说明</a> &nbsp;·&nbsp; <a href="https://github.com/xuyuanbao666/xia-laoji/actions/workflows/server-checks.yml">服务端检查</a> &nbsp;·&nbsp; <a href="README.en.md">English</a>
</p>

<p align="center">
  <img src="docs/readme/record-flow.svg" width="100%" alt="数据流示意。移动端填写餐次，Express 接收记录，服务端从 MongoDB 查询并汇总。">
</p>

## 先选使用方式

- **体验 Android 版**　从 [v1.0.4](https://github.com/xuyuanbao666/xia-laoji/releases/tag/v1.0.4) 下载 `app-release.apk`。这是已发布的客户端，登录、注册和查询食物仍依赖可用的后端服务。发布包的服务状态可能与当前源码不同。
- **本机开发**　先运行 [服务端](server/)，再把 [客户端地址](mobile/src/services/api.ts) 指向自己的开发环境。改动源码只影响新构建的客户端。
- **阅读实现**　从 [记录页面](mobile/src/screens/RecordScreen.tsx) 进入 [客户端服务](mobile/src/services/record.ts)，接着看 [记录路由](server/src/routes/record.ts) 和 [每日汇总](server/src/services/recordService.ts)。

## 数据怎样流动

选择餐次，搜索食物，填写份量，保存后回到首页查看当天汇总。分析页展示历史趋势。此项目用于记录与可视化，数值受食物条目及录入份量影响。

| 场景 | 服务端实际路由 | 源码 |
| --- | --- | --- |
| 注册与登录 | `POST /api/auth/send-code`、`/api/auth/register`、`/api/auth/login` | [认证](server/src/routes/auth.ts) |
| 查看个人资料 | `GET /api/users/me` | [用户](server/src/routes/user.ts) |
| 食物查询与收藏 | `GET /api/foods`、`GET /api/foods/favorites` | [食物](server/src/routes/food.ts) |
| 增删改查饮食记录 | `/api/records` 与 `/api/records/:id` | [饮食](server/src/routes/record.ts) |
| 每日汇总 | `GET /api/records/daily/:date` | [数据模型](server/src/models/DietRecord.ts) |

移动端部分旧封装仍引用 `/auth/profile`、`/auth/refresh` 等接口。上表以 [Express 入口](server/src/app.ts) 实际挂载的路由为准。更多背景见 [API 文档](docs/API.md) 和 [记录接口说明](server/docs/RECORD_API.md)。

## 启动服务端

建议使用与 CI 一致的 Node.js 22，准备独立的 MongoDB 开发库。从仓库根目录进入 `server`。

```sh
cd server
npm ci
```

复制 [环境变量示例](server/.env.example) 到同目录的 `.env`。已有配置时保留原文件，只补齐缺失项。

| 配置 | 用途 |
| --- | --- |
| `MONGODB_URI` | 开发库地址。[连接代码](server/src/config/database.ts) 会优先使用已设置的 `MONGO_URL` |
| `JWT_SECRET` | 必填。仅在服务端保存独立的高强度密钥 |
| `PORT` | 默认 `3000` |
| `SMTP_USER`、`SMTP_PASS`、`SMTP_HOST` | 注册邮件验证码需要可用的 SMTP 服务，端口 587，使用 STARTTLS |

```sh
npm run dev
```

访问 <http://127.0.0.1:3000/health> 检查进程是否应答。此检查不能证明邮件投递、客户端或数据库中的食物数据均已就绪。

> [!WARNING]
> [食物初始化脚本](server/src/scripts/seedFoods.ts) 会先清空目标库的食物集合，再插入样例。它使用 `MONGODB_URI`，请核对实际指向，只在可重建的隔离测试库中使用。常规启动不需要运行该脚本。

## 连接 Android 客户端

在 [API 配置](mobile/src/services/api.ts) 中检查 `API_BASE_URL`。Android Studio 默认模拟器连接宿主机开发服务时，调试版可使用 `http://10.0.2.2:3000/api`。真机需使用可访问的服务地址，正式部署使用 HTTPS。仓库包含 Android 工程，未附 iOS 原生工程。

准备好 Android SDK 34 与 React Native 环境后，另开终端，从仓库根目录运行以下命令。

```sh
cd mobile
npm ci
npm start
```

在另一个终端进入 `mobile`，运行 `npm run android`。

## 验证与维护

| 在哪里执行 | 检查命令 | 记录 |
| --- | --- | --- |
| `server/` | `npm run build` 和 `npm test -- --ci --runInBand` | [服务端检查](https://github.com/xuyuanbao666/xia-laoji/actions/workflows/server-checks.yml) |
| `mobile/` | `npx jest --preset react-native --ci --runInBand src/services/__tests__` 与 `npx tsc --noEmit` | [移动端检查](https://github.com/xuyuanbao666/xia-laoji/actions/workflows/mobile-checks.yml) |

提交问题时使用虚构样例，移除邮箱、验证码、令牌和真实饮食记录。生产配置与历史凭据处置见 [安全说明](docs/SECURITY.md)。如果授权码曾经公开，请先在服务商处撤销或轮换，再更新部署配置。

## 许可范围

虾牢记的原创移动端代码和项目文档采用 [MIT 许可证](LICENSE)。`server/` 目录的原创后端代码沿用 [ISC 许可证](server/LICENSE)，与 [服务端清单](server/package.json) 一致。

食物数据、个人饮食记录及外部服务内容不在此次软件授权内。第三方依赖和 Gradle Wrapper 保留各自的许可。

Android 安装包的依赖、许可原文和 Gradle Wrapper 来源汇总在 [第三方声明](mobile/android/app/src/main/assets/THIRD-PARTY-NOTICES.txt)。新构建会把此文件放在 APK 的 `assets/` 目录。旧版本请一并取得对应发布页的同名附件。
