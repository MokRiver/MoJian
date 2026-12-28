# 墨间

墨何与墨鱼的个人创作站。GitHub Pages 通过 Actions 从 main 构建发布，入口为 [墨间](https://mokriver.github.io/MoJian/)。本站只公开已定稿的内容。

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
| 页面结构和导航 | src/index.html、src/main.ts、src/routes.ts | 新页面同时登记路由与渲染函数 |
| 页面内容 | src/home.ts、directory.ts、characters.ts、timeline.ts、reader.ts | 通用组件与文本转义在 src/ui.ts |
| 交互 | src/map.ts、search.ts、settings.ts、library.ts | 偏好、书签和进度由 storage.ts 保存到当前浏览器 |
| 数据 | src/catalog.ts | 读取构建摘要，按需请求文章，合并并发请求 |
| 视觉资源 | src/assets、src/styles | CSS 层叠顺序在 build.mjs 中声明 |

## 添加角色与文章

1. 在 `content/catalog.json` 末尾追加记录。保留已有 ID。新增角色示例为 `{"id":7,"slug":"new-character","title":"角色名","category":"people","version":""}`。按实际下一个 ID 填写。slug 用小写字母开头，可用数字和短横线，发布后保持不变。
2. 新建对应的 `content/7.txt`，为每行在 `content/anchors.json` 登记固定编号。人物前 3 行依次为题记、身份、简介，对应 0、1、2。章节标题以 # 开头。默认按源文件顺序阅读，需要自定义章节排序时再配置 profiles.json。
3. 可选的 portrait 为 src/assets 下的 jpg、png 或 webp 文件名，alt 为图片描述，verse 为无图时展示的短句数组。可用 `#character/new-character` 访问。旧入口 `#people`、`#orca` 保留。
4. 世界设定用 world，故事用 stories，故事需填写 version。异稿的 alternateOf 指向首稿，caption 为题注固定编号。首页地图和专题链接在 content/navigation.json 中调整。
5. 执行 `npm run check`，包含严格 TypeScript 检查、发布包回归和隔离的内容扩展测试。临时构建自动清理，不进入 docs。

前端模块位于 src，类型和目录校验在 src/model.ts。通用人物页组件、庭院地图组件位于 src/components。构建及测试脚本使用 Node.js 24 运行。

## 数据和发布

build.mjs 校验稿件，将文章输出为带内容哈希的 JSON，并使用 esbuild 打包浏览器模块。首页只包含摘要和静态资源，全文检索才需要加载所有文章。站点无需运行后端服务。浏览器本地数据不会跨域或跨设备同步，公开仓库和静态资源中禁止保存密钥与私人草稿。

verify.mjs 在模拟 DOM 中执行实际发布包，检查站内链接、章节锚点、全文搜索、书签、返回入口、公告版本与逐篇正文。地图触控和移动端排版仍需真机检查。

从最新 main 建立 feat/、fix/、refactor/ 或 docs/ 分支。执行 npm run check，核对 git diff 后提交源码、依赖锁文件和 .release-assets.json，不提交 docs。使用 Conventional Commits，经 Pull Request 合并，发布提交标记 v主版本.次版本.修订号。勿直接编辑 docs 或强推 main。

### 段落编号

content/anchors.json 每篇对应一个固定编号列表，顺序与正文逐行一致。修改一行文字保留原编号。插入一行时在相同位置插入从未使用的新编号，移动段落时带上其编号。不要重排编号或复用已删除的编号。人物章节同时调整 profiles.json。文稿首行保留编号 0。

### 发布新故事

从最新 main 新建 feat/ 分支，运行 npm ci。准备 UTF-8 纯文本，首行为标题，正文每段一行。原稿放在仓库外。若第二行是题注，加 --caption。

```sh
npm run article -- ../story.txt --caption --slug my-story --summary "故事简介" --dry-run
npm run article -- ../story.txt --caption --slug my-story --summary "故事简介"
git diff --check
git status --short
```

可选加 `--locations pond,studio` 关联地点，文章将自动出现在地点卡片里。不填则沿用原流程。可用地点见 content/places.json，庭院 courtyard、自然保护区 reserve、记忆深处 memory、深海 sea、鱼池 pond、画室 studio。老宅和灵质空间分开标注。已有文稿可在目录中加 locations，若要直达特定段落则在地点的 links 里使用固定编号。

预检可选。省略 slug 时使用 story-编号，省略 summary 时自动生成公告摘要。同名异稿须加 --alternate-of 原稿编号 --edition 稿名。脚本隔离构建并验证后，一次准备正文、目录、段落编号、补丁版公告和资源清单，仍须检查并提交这五项、发 PR。每篇从最新已发布版本开始，遇并发发文请基于新 main 重新生成。已有文章修订仍按上文维护编号。

### 合并和发布

- 从最新远端 main 创建独立分支。流程变更使用 ci/，性能改进使用 perf/。每个版本单独提 PR。不要直接推送 main。
- 代码改动提交前执行 npm ci、npm run check 和 git diff --check。docs 仅供本地预览和 Actions 部署。提交 .release-assets.json，CI 自动从线上取回上一版独有资源并核对摘要。避免提交中间构建，重新生成时以主分支已发布的清单为基准。
- Verify 在 PR 的合并提交及 main 上校验实际提交号、干净构建、产物一致性。纯故事新增或保留原有目录和段落编号的正文修订，附单次补丁公告与清单时，PR 使用预装 Chrome 检查相关故事，合并后重新构建并校验路由，不重复安装浏览器。其余改动或无法确认范围时执行完整检查，包括桌面 Chromium 和移动视口 WebKit。两条路径均要求 regression 通过。浏览器测试可用 npx playwright install --with-deps chromium webkit 和 npm run e2e 复现。
- 仅在当前 PR 头提交检查通过、满足审批要求后合并。仓库使用 SHA-256，检出时须使用兼容客户端。
- GitHub Pages 使用 Verify 的 deploy 作业，在 main 检查通过后发布同一份构建产物。PR 不授予部署权限。Confirm Pages release 在 main 的 Verify 成功后比对线上入口、目录和当前资源。只有线上一致且 main 未变化才创建缺失的版本标签，永不移动已有标签。失败时检查 Actions 记录，修复后重新运行。
- 回滚通过新分支撤销问题提交并发起 PR，保留公告历史和版本标签。保持 Pages 发布源为 GitHub Actions。

### 词典与新读者指南

- 在 `content/glossary.json` 维护词语、简释与原文固定段落。正文只在首次出现时标注。用简释提供必要背景，情节细节留给原文。
- 在 `content/guide.json` 用已发布故事的 slug 排列推荐顺序，为每篇写一段不揭示结局的导语。同一故事只列一个版本。新稿不会自动插入推荐顺序。
- 首页记忆线索、共同年表与指南延伸阅读直接展示。章节索引仍可按需展开。

多章故事用单独一行的 `## 一　章名` 标明章节。两章及以上会自动提供折叠索引和独立目录，章标题同样使用固定段落编号。短篇无需添加标题行以外的标记。

### 共同年表

在 content/chronology.json 追加事件。id 使用不变的英文短名，对应 #world/id。year 为公元年份，endYear 可指定区间终点，approx 为 true 表示约数。相同年份或相同区间按 order 排列。date 填季节、朝代或时间说明，title 和 summary 分别为标题与摘要。links 填写 [阅读路由, 显示名称] 数组。未知年份保留区间，勿以推测年份替代。旧段落锚点保持不变。
