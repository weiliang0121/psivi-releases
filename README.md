# psivi-releases

Psivi 的 macOS 安装包、应用内更新与版本说明（Apple Silicon）。

[Psivi 官网](https://weiliang0121.github.io/psivi-releases/)

## 官网本地预览

在仓库根目录运行以下命令，然后打开[本地首页](http://127.0.0.1:4173/)。本地预览使用 Node.js 与 Vite，支持视频分段读取和按章节跳转。

```sh
npx vite@5.4.21 preview --outDir docs --host 127.0.0.1 --port 4173 --strictPort
```

官网是 `docs/` 中的静态页面，资源路径支持 GitHub Pages 项目子路径。Mac 下载读取此仓库的最新正式版，GitHub API 不可用时打开 Releases 的 Latest 页面。iPhone 版通过 TestFlight 邀请测试。

## 功能演示

[60 秒短片](docs/assets/psivi-60s.mp4)录自 Mac 版里的真实项目会话，依次展示输入需求、执行时间线、逐步查看、交付回复、耗时与用量、并行协作，以及 Mermaid 图、文档预览、图片查看和 Team 工作群。首页各段的截图取自同一批录屏。手机画面来自移动客户端的演示会话。

[Rendx 项目回放](docs/assets/psivi-rendx.mp4)展示真实会话的时间线、用量、交付产物，以及 Rendx Playground 中的运行结果。

页面图标的许可见 [Lucide 许可](docs/assets/lucide-LICENSE.txt)。
