# 墨间 · GitHub Pages 版
已构建的公开站点位于 docs。将本目录的内容放在仓库根目录，进入 Settings → Pages，选择 Deploy from a branch，指定 main 分支的 /docs 目录并保存。发布前确认仓库和 Pages 的可见范围。无需安装依赖。
## 更新
用 Node.js 24 在仓库根目录执行 node build.mjs 和 node verify.mjs。检查通过后提交源码和 docs。content 中按原 ID 编辑文稿，目录为 catalog.json。page.html 包含页面模板、人物阅读顺序与更新记录。新文章在目录末尾添加。旧版带哈希文件可按需清理，请勿在仓库中放入私人稿件。
## 迁移差异
这是静态部署，依靠相对路径读取文章，不含原托管的 Worker 限流、响应头或日志。书签及阅读进度由浏览器按站点保存，旧域名的数据不会自动带到新域名。原站的定时任务不会自动更新此副本。

## Git 协作约定
以 MokRiver/MoJian 的 main 分支为发布来源。每次从最新 main 创建 feat/、fix/ 或 docs/ 分支，按功能提交，使用 feat:、fix:、docs: 等前缀。运行 node build.mjs 和 node verify.mjs，核对 git diff，将源码和对应的 docs 构建结果一起提交。通过 Pull Request 合并并给发布提交打 v主版本.次版本.修订号 标签。禁止强推和提交密钥、私人档案。网站公告只写本次变更。首次导入以 v1.3.2 为基线。
