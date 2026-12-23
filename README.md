# 晨笙阅读

[晨笙阅读](https://read.cearl.cc/) · [主题阅读](https://read.cearl.cc/topics/) · [分类书库](https://read.cearl.cc/library/)

这里维护书籍解读、跨书主题书单和静态站点源码。站点使用 Next.js 静态导出，支持 Pagefind 全文搜索、全文 RSS 和 PWA 离线阅读。

## 仓库结构

```text
.
├── books/                   # 书籍解读文稿（12 个一级分类 × 二级书架）
│   ├── 人文艺术/
│   ├── 关系家庭/
│   ├── 商业产品/
│   ├── 健康身体/
│   ├── 历史世界/
│   ├── 思维科学/
│   ├── 心理修复/
│   ├── 社会公共/
│   ├── 科技媒介/
│   ├── 职业组织/
│   ├── 自我管理/
│   └── 金钱投资/
├── topics/                  # 跨书主题阅读策展文稿（与书库独立选书）
├── docs/                    # 分类计划、策展规范与待补书单（topic-book-backlog.md）
├── .nextjs-site/            # Next.js 静态站点工程与全文索引脚本
└── AGENTS.md                # 仓库协作、书目命名与策展规范
```

## 本地开发与构建

所有站点脚本均在 `.nextjs-site/` 目录下执行（需要 Node.js 20+）：

```bash
cd .nextjs-site
npm install

# 本地开发服务器（自动生成清单与 RSS；/search 全文正文检索需完整 build）
npm run dev

# 运行站点单元测试
npm test

# 静态导出（out/）与 Pagefind 中文全文索引（out/pagefind/）
npm run build

# 在根路径挂载 out/ 预览完整静态站点与全文搜索
npm run preview

# 对实际构建产物检验中文人名、短语排序与章节定位
npm run test:search-index

# 验证首页、分类书架和单书之间的静态链接及搜索元数据
npm run test:static
```

## 书架与首页

一级分类使用与分类 RSS 一致的固定路径，例如 [职业组织](https://read.cearl.cc/library/zhi-ye-zu-zhi/)。二级书架用名称作为页内锚点。新增一级分类时，在 [library-shelves.ts](.nextjs-site/lib/library-shelves.ts) 登记路径，并核对分类 RSS。

首页展示三个精选主题和全部一级分类。最近更新按北京时间取最近 30 天内最新的 12 本，期间无新增时展示最近 8 本。

## 内容维护规范

- **书籍文稿**：使用固定两级目录 `books/<一级分类>/<二级分类>/<作者>-<书名>.md`。格式要求、slug 规则、体裁组织方式与写作要求见 [书籍内容规范](.nextjs-site/docs/book-format.md)；分类清单与入库规范见 [AGENTS.md](AGENTS.md)。
- **微信读书链接**：统一维护在 `.nextjs-site/data/weread-links.json`，提交前运行 `node --test tests/weread-links.test.mjs` 验证映射完整。
- **主题阅读**：主题与书库相互独立，选书优先面向读者问题而非现有馆藏；策展与写作规范见 [topic-curation-policy.md](docs/topic-curation-policy.md) 与 [topic-production-guide.md](docs/topic-production-guide.md)。增删待补书目后运行 `node .nextjs-site/scripts/generate-topic-backlog.mjs` 同步 [topic-book-backlog.md](docs/topic-book-backlog.md)。

## 技术栈

- [Next.js 16](https://nextjs.org)（App Router + 静态导出）与 React 19
- TypeScript + Tailwind CSS 4
- Pagefind 1.6 中文全文索引
- GitHub Actions 自动构建并部署至 GitHub Pages（`read.cearl.cc`）

## 许可证

- **书籍解读与主题阅读**（`books/`、`topics/`）采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)，欢迎转载、改编和商用。分享时请署名「晨笙阅读」，附上原文和协议链接，如有改动请注明。
- **站点代码与构建脚本**采用 [MIT 许可证](LICENSE-CODE)。

具体范围、第三方材料说明和署名示例见[许可说明](LICENSE.md)。
