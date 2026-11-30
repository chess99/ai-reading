# 网站统计集成

## 快速配置

编辑 `lib/analytics-config.ts`：

```typescript
export const analyticsConfig = {
  baidu: {
    // 默认仅在生产环境启用，避免开发时污染数据
    enabled: process.env.NODE_ENV === 'production',
    siteId: '0714f29d4bd40888b45d7b59e9bf224f',
  },
  google: {
    enabled: process.env.NODE_ENV === 'production',
    measurementId: 'G-P5ZH4CH8MK',
  },
};
```

**注意**：
- 开发环境（`npm run dev`）不会加载统计，避免污染数据和控制台警告
- 生产构建（`npm run build`）会自动启用百度统计与 Google Analytics 4
- 两个统计脚本都在页面加载完成后的空闲时段异步加载，避免影响首屏性能
- 如需在开发环境测试，可临时改为 `enabled: true`

构建并部署后，可分别在 [百度统计后台](https://tongji.baidu.com/) 与 [Google Analytics](https://analytics.google.com/) 查看数据。

## 自动追踪的事件

项目已自动追踪以下用户行为：

| 事件 | 类别 | 动作 | 标签 | 触发时机 |
|------|------|------|------|----------|
| 章节切换 | 阅读 | 切换章节 | 书籍-章节 | 点击目录跳转 |
| 继续阅读 | 阅读 | 继续阅读 | 书籍 slug | 点击首页继续阅读卡片 |
| 离线模式 | 设置 | 离线模式 | 启用/禁用 | 切换离线模式开关 |
| 首页模块曝光 | 首页 | 模块曝光 | 模块至少 25% 进入有效视口并停留 600ms |
| 首页模块点击 | 首页 | 模块点击 | 模块与上下文 | 点击首页模块、卡片或入口 |

首页事件在 GA4 中使用独立事件名 `home_module_impression` 和 `home_module_click`，并携带以下参数：

- `module`：`continue`、`intro`、`search`、`latest`、`topics`、`library` 或 `random`
- `position`：卡片在当前模块中的位置（从 1 开始）
- `item_slug`：被点击的书籍、主题或聚合入口标识
- `has_reading_history`：当前浏览器是否存在阅读记录

若要在 GA4 标准报表中直接筛选这些参数，需要在 GA4 管理后台将它们注册为事件范围的自定义维度。

百度统计可在「事件跟踪 > 自定义事件」中查看。GA4 中原有通用行为继续记录为 `custom_interaction`；首页曝光和点击使用上述两个独立事件名。

## 自定义事件追踪

### 基础用法

```typescript
import { trackEvent } from '@/lib/analytics';

trackEvent('类别', '动作', '标签（可选）', 值（可选）);
```

需要独立事件名和结构化参数时：

```typescript
import { trackAnalyticsEvent } from '@/lib/analytics';

trackAnalyticsEvent('event_name', {
  module: 'latest',
  position: 1,
  item_slug: 'book-slug',
});
```

### 搜索与书架漏斗

| GA4 事件名 | 采集时机 |
|---|---|
| `search_results_shown` | 有关键词的局部筛选或书籍搜索稳定 350 毫秒，或正文检索返回。区分命中、零命中和索引错误，翻页不重复计数。 |
| `search_fulltext_open` | 从书库、索引抽屉或主题筛选进入正文搜索。 |
| `search_result_open` | 点击书籍、正文或书籍零命中时就地展示的正文结果。 |
| `book_shelf_impression` | 书末同书架入口至少一半进入视口，每次打开一本书计一次。 |
| `book_shelf_open` | 点击文末同书架入口。 |
| `shelf_book_open` | 从书库主页面点开书籍。 |

搜索事件携带 `search_scope`、`result_status` 和 `result_count`（错误时省略数量）。局部筛选的来源为 `library`、`sidebar`、`topics`，全站搜索范围为 `books`、`fulltext`、`inline_fulltext`。这些自定义参数不含查询原词。平台自动采集的网址仍可能包含 `q` 或 `highlight`，须在平台的数据流设置里单独核查。

在 GA4 注册事件维度 `search_scope`、`result_status` 和 `has_related_topics`。按同一会话看“局部筛选 → 转搜正文 → 打开正文结果”；书末漏斗看“入口曝光 → 点击 → 从书架打开书籍”，可用前后事件的 `book_slug` 区分重开原书和换书。百度统计将搜索范围和结果状态写入事件标签，命中数写入事件值。历史“执行搜索”只统计有命中的正文查询，与新口径分开分析。

### 预定义事件

```typescript
import { ReadingEvents } from '@/lib/analytics';

// 追踪章节切换
ReadingEvents.trackChapterChange(bookSlug, chapterTitle);

// 可选进度接口，阅读页目前没有调用
ReadingEvents.trackReadingProgress(bookSlug, progress);

// 追踪 PWA 安装
ReadingEvents.trackPWAInstall();

// 追踪离线模式切换
ReadingEvents.trackOfflineMode(enabled);
```

## 验证

1. 构建并部署：`npm run build`
2. 访问网站，打开浏览器开发者工具（F12）
3. 切换到 Network 标签
4. 刷新页面，搜索 `hm.baidu.com` 与 `googletagmanager.com`
5. 用 Tag Assistant 开启调试，在 GA4 DebugView 对照一次零命中和一次结果点击，核对事件名、来源和次数；在百度统计后台核对相应的自定义事件。

## PWA 兼容性

- Service Worker 不会缓存百度统计请求（`hm.baidu.com`）
- 离线时统计请求会静默失败，不影响应用功能
- 恢复网络后，新的事件会正常上报

## 扩展其他统计服务

如需添加 Umami 等其他统计服务，可参考 `components/BaiduAnalytics.tsx` 和 `components/GoogleAnalytics.tsx`，并在 `lib/analytics.ts` 中补充事件上报。

## 常见问题

**Q: 为什么看不到统计数据？**

A:
1. 检查 `lib/analytics-config.ts` 中 `enabled` 是否为 `true`
2. 检查 `siteId` 是否正确
3. 等待 20-30 分钟，百度统计有延迟
4. 打开浏览器开发者工具，查看是否有请求到 `hm.baidu.com`

**Q: 开发环境看到跨域警告怎么办？**

A: 默认配置下开发环境不会加载统计，不会有警告。如果临时启用了统计，跨域警告是正常的，百度统计使用 JSONP 和 Image 方式发送数据，不受 CORS 限制，数据已成功发送。

**Q: 如何在开发环境测试统计？**

A: 将 `enabled` 临时改为 `true`，或使用 `npm run build && npm run preview` 预览生产构建。

**Q: 如何完全禁用统计？**

A: 将 `lib/analytics-config.ts` 中百度和 Google 的 `enabled` 都设置为 `false`。
