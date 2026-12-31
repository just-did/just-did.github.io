# 手机端主题市场资源

`themes.html` 是静态门户主题页。下列资源只展示已正式发布主题以及合成日报的浏览器交互原型，不是 Android 主题包、文件安装器或同步客户端。

## 目录和来源

- `catalog.json`：来自 [JustDid Registry 正式目录](https://github.com/just-did/just-did-theme-registry/blob/release-state/catalog.json) 的原字节快照。commit `1b000b6fcaca4173d5382bb3a98ea43dec3f211b`；SHA-256 `f2f69b73cb3631e8531b633541ab97efc8ab7217e5303f8446a7a52e1d9f57ab`。当前十项正式记录均为已发布状态，其中极简清单和星轨科幻为 v1.0.1，其余八套为 v1.0.0。
- `preview-map.json`：主题 ID、门户预览路径、对应正式版本、排序、外层中英文名称/简介和点缀色。正式版本不匹配时不展示过期交互预览；未收录主题不可进入预览列表。
- `previews/`：原 JustDid 手机 UI 设计原型 03–10 的公开展示副本，以及官方线条和社区绿聊视觉原型的公开副本。保留原设计资源、视觉主体、合成日报和模拟交互，不包含原 01、内置 V1 下载项、绿聊未实现的左顶栏、测试报告、真实用户日报、APK 和 .jdtheme。
- `previews/shared/`：合成日报、公开演示样式及安全 iframe 通讯。统一替换历史隐私正文和主题管理为演示说明，避免模拟界面直接安装、读取文件或调用实际服务。
- `../css/themes.css`、`../js/themes-market.js`：门户专用样式、目录校验、交互预览及放大/对比逻辑。

## 许可与素材

官方九套主题仓（Apache-2.0）分别为：
[jdat-paper-style](https://github.com/just-did/jdat-paper-style)、
[jdat-minimal-list-style](https://github.com/just-did/jdat-minimal-list-style)、
[jdat-chat-style](https://github.com/just-did/jdat-chat-style)、
[jdat-week-style](https://github.com/just-did/jdat-week-style)、
[jdat-sci-fi-style](https://github.com/just-did/jdat-sci-fi-style)、
[jdat-ios-style](https://github.com/just-did/jdat-ios-style)、
[jdat-tech-style](https://github.com/just-did/jdat-tech-style)、
[jdat-cyberpunk-style](https://github.com/just-did/jdat-cyberpunk-style)、
[jdat-line-style](https://github.com/just-did/jdat-line-style)。
社区绿聊来自 [zhouyp001/jdat-green-chat-style](https://github.com/zhouyp001/jdat-green-chat-style)（Apache-2.0），使用原创绿芽头像。

门户中的 HTML 预览来自 JustDid 原 UI 预览工程及该作者确认公开的线条和绿聊视觉原型；按 Apache-2.0 许可体系维护，保留正式主题仓的 LICENSE/NOTICE 来源链接。iOS 风格不是 Apple 官方主题，且无关联；没有使用微信标志或个人头像。预览使用同一组合成数据，公开资源不包含第三方账户、真实记录或签名凭据。

## 更新方式

1. 从真实 `release-state/catalog.json` 获取正式目录，核验已收录主题 ID、分类、版本和公开仓库；保留原字节，计算 SHA-256。
2. 维护 `preview-map.json` 记录的来源 commit 与 SHA-256，补充已审查的本地原型映射。真实目录的字段由 Registry 决定，不在门户伪造发布。
3. 后续若社区主题已收录但没有审核过的交互原型，可展示仓库条目并提示暂无互动预览；不可自动嵌入外部仓库 HTML/JS，不加载远端脚本，不将官方包签名视为网页执行权限。
4. 复用 previews/shared 桥接和合成日报，验证 320/390px、明暗、独立预览、比较及安全。iframe sandbox 仅启用脚本；父端使用源 frame + opaque origin + 通道 token 验证消息，子端校验实际父来源、source 和 token。动态消息仅限预览样式/日期/页面/滚动，不传递记录内容。CSP 禁止实际网络请求。原型仍是中文交互，英文门户明确告知。
5. 门户仅链接目标仓发布页，不镜像主题包、不签名、不自动下载、不安装主题。

无需任何密钥或 GitHub App 凭据；正式签发和 Android 验签均由独立机制负责。
