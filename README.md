# blink增强 · Quantumult X / Stash v2.1.3

进入支持的 X/Twitter 帖子、个人主页或文章时，自动尝试打开 Blink 一次。底部真实链接仍可手动打开。同一份脚本同时支持 Quantumult X 和 Stash。

## 修复两条打开请求

X 的未登录网页有独立的外部 WebView 检查，会在某些环境下主动打开 `x-safari-https://redirect.x.com/...`，默认携带 `ct=rw-null`；同时插件在请求打开 Blink，因此可能出现 Safari 和 Blink 两条请求。已在公开的 X 入口脚本中定位并用其原函数复现这条 Safari 请求；此前把原因主要归于浏览器对自动点击的处理，判断不完整。

v2.1.2 在 X 的启动脚本前，用 `history.replaceState` 为支持页面补上 `ct=blink-qx`。已检查的 X 入口在 `ct` 非空时会跳过这段强制外部浏览器跳转。已有非空 `ct`、登录跳转参数和其他查询值会保留；不增加网络请求或历史条目。Blink 按钮的点击也停止冒泡到页面监听器，同时保留链接的默认打开动作。

这针对已定位的 X 分支；X 后续更新或其他浏览器自身行为仍需设备验证。脚本点击没有真实触摸权限，不保证每个浏览器都显示 App 确认框。

## 附：geosite 精简规则（Stash）

`geosite.stoverride` 把 15 个 GitHub 规则集换成内置 geosite 分类，规则从 31 个规则集 48981 条降到 16 个规则集 + 29 条 GEOSITE。**实测它不省内存**（见下），收益是不再走网络更新。

安装：Stash → 配置 → 覆盖 → 添加，粘贴

```text
https://raw.githubusercontent.com/nori5555/blink-qx/main/geosite.stoverride
```

**替换清单**（41409 条 → GEOSITE）：

| 原规则集 | 替换为 |
|---|---|
| proxy-domain (25901) | `geolocation-!cn` |
| china-domain (8568) | `cn` |
| apple-domain (1701) | `apple` |
| google-domain (1124) | `google` |
| gaming-domain (886) | `steam` + `category-games` |
| microsoft-domain (765) | `microsoft` |
| social-domain (730) | `facebook` + `instagram` + `twitter` + `discord` + `reddit` + `whatsapp` |
| developer-domain (704) | `github` + `category-dev` |
| streaming-domain (430) | `netflix` + `disney` + `hbo` + `primevideo` + `spotify` + `twitch` |
| ai-domain (219) | `openai` + `anthropic` + `category-ai-chat-!cn` |
| youtube-domain (178) | `youtube` |
| lan-domain (132) | `private` |
| tiktok-domain (40) | `tiktok` |
| telegram-domain (21) | `telegram` |
| schwab-domain (10) | `schwab` |

**保留原规则集**：所有 IP-CIDR 类（`cn-ip-ipcidr`、`lan-ipcidr`、`brokerage-ip-ipcidr`、`telegram-ip-ipcidr`）、`apple-cn-domain`、`emby-domain`、`crypto-domain`、`brokerage-domain`，以及各类 `*-classical`——geosite 没有对应分类，强行替换会漏域名。

**内存实测**（Stash 5.1.0，iOS）：

| 项目 | 内存变化 |
|---|---|
| 加 5000 / 20000 条域名规则 | +0.02MB / +0.00MB |
| 加载 30 个 geosite 分类 | **+0.64MB**（常驻，清理后不释放） |
| 31 个规则集全量刷新峰值 | +0.39MB |

所以**换成 geosite 反而略增内存**：规则集本身只有 889KB 文本，Stash 用压缩结构 + 惰性索引，几乎不占堆；geosite 是内嵌数据库，用一次就常驻。它的真实收益是**把 31 个 GitHub 源的网络更新降为 0**，启动和刷新更快，且离线可用。

**等价性验证**：47 个样本域名（含社交、流媒体、AI、加密货币、内网 IP、未匹配域名）新旧规则路由结果 **0 差异**，且确认命中来源为 GEOSITE。

**顺手修的问题**：原配置里 7 条 `DOMAIN-SUFFIX,*.app,Telegarm` 的组名拼写错误（实际组名为 `Telegram`），这些规则之前一直是失效的，新规则已修正。

**注意**：覆盖使用 `#!replace` 整体替换 `rules` 与 `rule-providers`，原配置里新增的规则不会再自动合并进来。确认没问题再长期启用；出问题删掉这个覆盖即可恢复。

## 安装

### Quantumult X

QX → 设置 → **重写 → 引用 → 添加**，粘贴：

```text
https://raw.githubusercontent.com/nori5555/blink-qx/main/blink-x.snippet.conf
```

[一键添加「blink增强」到 QX](quantumult-x:///add-resource?remote-resource=%7B%22rewrite_remote%22%3A%5B%22https%3A%2F%2Fraw.githubusercontent.com%2Fnori5555%2Fblink-qx%2Fmain%2Fblink-x.snippet.conf%2C%20tag%3Dblink%E5%A2%9E%E5%BC%BA%2C%20enabled%3Dtrue%22%5D%7D)

一键添加会预填资源名「blink增强」。已安装的旧资源若保留原名称，在资源编辑页把名称改成「blink增强」即可，不用重复启用。

### Stash

Stash 使用 YAML 覆盖文件，一键导入：

[stash://install-override?url=…](stash://install-override?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnori5555%2Fblink-qx%2Fmain%2Fblink.stoverride)

或在 Stash 中打开：

```text
https://link.stash.ws/install-override/raw.githubusercontent.com/nori5555/blink-qx/main/blink.stoverride
```

覆盖文件会做三件事：`http.mitm` 放行六个 X 主机、`http.script` 注册一个 `type: response` 响应脚本（`require-body: true`、`max-size: 4194304`、`timeout: 10`）、`script-providers` 指向固定版本 `v2.1.3/blink-x.js` 并每 86400 秒检查更新。装好后在 Stash 里启用该覆盖并开启 MitM 与证书信任。

> Stash 与 QX 用的是同一份 `blink-x.js`，只做了运行环境兼容：QX 读 `$response.statusCode`，Stash 读 `$response.status`，脚本两者都认。

### 安装后的共同步骤

1. 停用旧版 Blink 重写资源，避免相同规则重叠；只启用这一份。
2. 开启重写和 MitM；客户端 CA 证书须安装并信任。
3. 更新资源后，关闭旧 X 标签页，在 Safari 或 X 应用内重新打开一个帖子或个人主页。页面会自动请求打开 Blink 一次。
4. 如果没有弹系统确认框，点击底部按钮；Safari 可能拦截缺少用户手势的自动 scheme 导航。首页、搜索、登录等非内容页面不自动打开。

资源自带 hostname 和脚本 HTTPS 地址；固定版本脚本地址可避开旧版缓存。添加资源保留现有配置，不要用覆盖文件替换主配置。

## 支持的路由

| 页面 | Blink 路由 |
|---|---|
| 帖子 | `blink://open/post/{ID}` |
| 帖子图片 | `blink://open/post/{ID}/photo/{1-4}` |
| 帖子视频 | `blink://open/post/{ID}/video/{1-4}` |
| 个人主页 | `blink://open/profile/{用户名}` |
| 文章 | `blink://open/article/{ID}` |

支持 `https://x.com`、`www.x.com`、`mobile.x.com` 及对应 `twitter.com` 主机。用户名 1–15 字符；ID 保持字符串不转 Number，避免丢失精度。页面内 SPA 切换后同步更新链接。

这次已移除旧版的所有猜测路由。`blink-x-test.snippet.conf` 仅保留为旧订阅地址兼容入口，内容与正式版相同，请二选一。

## 行为与隐私

- 默认 `AUTO_OPEN = true`：每个页面生命周期中，对同一 Blink 目标仅自动尝试一次；取消、失败、从 App 返回或重复渲染都不重试。同一页面切换至新的支持目标时可再次尝试，刷新页面可重新测试。
- 默认 `GUARD_X_SAFARI_REDIRECT = true`：仅对支持的内容页面，在 X 入口执行前补齐 `ct=blink-qx`；设为 `false` 可关闭此兼容处理。它与 `AUTO_OPEN` 独立，地址栏会保留这个非秘密标记。
- 后台标签页和正在编辑输入框时暂不自动打开，恢复前台或结束编辑后再处理。
- 不请求额外网络，不读取 Cookie/账户凭据，不上传 URL 或浏览记录。
- 自动尝试记录仅在页面内存中；`sessionStorage` 仅存关闭按钮的布尔标记，不持久保存帖子链接。
- 保留响应头和 CSP，复用允许的 script/style nonce；冲突或不支持的策略下原样放行。
- 只改成功的 HTML GET 响应；不改 API JSON、POST、跳转和媒体二进制。
- 这里仅发布插件、配置、说明和虚构输入的测试代码，不分发应用安装包、签名材料、抓包或账户数据。

## 本地脚本备用方式

如果设备加载远程脚本失败，把 [blink-x.js](https://raw.githubusercontent.com/nori5555/blink-qx/v2.1.3/blink-x.js) 存到“我的 iPhone/Quantumult X/Scripts”或“iCloud Drive/Quantumult X/Scripts”，停用远程资源，再按 `main-config-example.conf` 合并规则与 hostname。不要整份覆盖自己的配置。Stash 侧可用 `script-providers` 的 `path` 字段指向本地缓存文件，或用 `payload` 临时内联调试。

需要恢复纯手动模式，可将本地脚本顶部 `AUTO_OPEN` 改成 `false`，或使用固定的 [v2.0.0 手动版订阅](https://raw.githubusercontent.com/nori5555/blink-qx/v2.0.0/blink-x.snippet.conf)；两种资源只启用一个。

## 验证范围

路由来自已分析版本使用的外部链接格式。回归覆盖 URL 校验、精度、HTML 注入、CSP、幂等性、订阅规则与旧地址兼容性；网页控件已做浏览器检查。自动测试不代替 QX/iOS Safari/Blink 的设备验收。

如果没有按钮，检查 QX 资源更新、MitM 命中、本地脚本/远程脚本加载与 CSP 日志。按钮被关闭后该 Safari 标签页会话内隐藏，新标签页可以重新显示。若按钮存在但 App 未直达，核对 App 是否支持表中的路由。

开发命令：

```sh
node build.js
node --check blink-x.js
node test_qx.js
```

官方配置格式：[remote rewrite snippet](https://github.com/crossutility/Quantumult-X/blob/master/sample-import-rewrite.snippet) · [QX URL scheme](https://github.com/crossutility/Quantumult-X/blob/master/url-scheme.md)
