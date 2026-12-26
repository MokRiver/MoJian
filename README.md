# 墨间

墨何与墨鱼的个人创作站。GitHub Pages 从 main 的 /docs 发布，入口为 [墨间](https://mokriver.github.io/MoJian/)。本站只公开已定稿的内容。

## 本地开发

使用 Node.js 24，在仓库根目录运行以下命令。

```sh
npm ci
npm run check
python3 -m http.server 8080 --directory docs --bind 127.0.0.1
```

打开 http://127.0.0.1:8080/ 。正文通过 fetch 按需加载，直接双击 HTML 无法完整预览。npm run format 用于格式化源码。

## 修改入口

| 任务 | 文件 | 约定 |
| --- | --- | --- |
| 修改正文 | content/编号.txt | 每行对应一个段落锚点。保留已有编号，改行序时核对深链接与书签 |
| 新增稿件 | content/catalog.json | 按数组下标追加 ID。故事第一行须等于标题，异稿用 alternateOf 指向原稿 |
| 人物档案阅读顺序 | content/profiles.json | 每组以章节段落编号开头，正文编号保持不变 |
| 年表与公告 | content/chronology.json、content/releases.json | 公告按新到旧排序，使用三段版本号，只写变更摘要 |
| 页面结构和导航 | src/index.html、src/main.js、src/routes.js | 新页面同时登记路由与渲染函数 |
| 页面内容 | src/home.js、directory.js、characters.js、timeline.js、reader.js | 通用组件与文本转义在 src/ui.js |
| 交互 | src/map.js、search.js、settings.js、library.js | 偏好、书签和进度由 storage.js 保存到当前浏览器 |
| 数据 | src/catalog.js | 读取构建摘要，按需请求文章，合并并发请求 |
| 视觉资源 | src/assets、src/styles | CSS 层叠顺序在 build.mjs 中声明 |

## 数据和发布

build.mjs 校验稿件，将文章输出为带内容哈希的 JSON，并使用 esbuild 打包浏览器模块。首页只包含摘要和静态资源，全文检索才需要加载所有文章。站点无需运行后端服务。浏览器本地数据不会跨域或跨设备同步，公开仓库和静态资源中禁止保存密钥与私人草稿。

verify.mjs 在模拟 DOM 中执行实际发布包，检查站内链接、章节锚点、全文搜索、书签、返回入口、公告版本与逐篇正文。地图触控和移动端排版仍需真机检查。

从最新 main 建立 feat/、fix/、refactor/ 或 docs/ 分支。执行 npm run check，核对 git diff 后将源码、锁文件和 docs 一并提交。使用 Conventional Commits，经 Pull Request 合并，发布提交标记 v主版本.次版本.修订号。勿直接编辑 docs 或强推 main。

### 段落编号

content/anchors.json 每篇对应一个固定编号列表，顺序与正文逐行一致。修改一行文字保留原编号。插入一行时在相同位置插入从未使用的新编号，移动段落时带上其编号。不要重排编号或复用已删除的编号。人物章节同时调整 profiles.json。文稿首行保留编号 0。
