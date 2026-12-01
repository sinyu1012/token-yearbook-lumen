# Token 年鉴

**这一年，你的灵感有了回响。**

将 AI 工具的用量汇总，变成八页年度故事和可以收藏的分享卡。回看用量高峰、创作节奏、年度搭档与灵感星球。

**正式网站：[tokens.sinyu1012.cn](https://tokens.sinyu1012.cn/)** · [English](README.en.md)

## 看看它的样子

![Token 年鉴年度封面](docs/screenshots/yearbook-cover.png)

![创作日、连续天数、全年热力图与月度用量](docs/screenshots/creative-rhythm.jpg)

![AI 工具用量与费用折算分布](docs/screenshots/ai-partners.jpg)

## 复制提示词，一键生成

将下面的提示词复制给电脑上的 AI Agent，在正式网站生成你的 Token 年鉴：

```text
请为我生成今年的 Token 年鉴。

请读取 https://tokens.sinyu1012.cn/agent-start.md，下载并审阅一次性脚本，在本机统计全部支持的 AI 工具的已有 Token 用量。

只导出日期、工具、模型（如有）和 Token 数值，不提取、展示或上传聊天内容，不安装后台。

完成后按指南上传脱敏的用量汇总，创建保留 3 天的专属链接，直接在系统浏览器打开我的年鉴。

保留汇总 JSON，不覆盖已有文件；缺数据或环境时如实说明，不编造。
```

## 本地运行

需要 **Node.js 22 或更高版本**、**Python 3.9 或更高版本**，以及支持 ES Modules、Canvas、Web Worker 的现代浏览器。WebGL 不可用时显示静态星球图。无需 `npm install`，也没有构建时下载。

进入项目目录，先构建：

```sh
python3 scripts/build.py
```

终端一启动报告 API：

```sh
node server/service.mjs
```

终端二启动前端：

```sh
python3 scripts/serve.py
```

打开 **[http://127.0.0.1:4286](http://127.0.0.1:4286)**。

前端监听 `127.0.0.1:4286`，API 监听 `127.0.0.1:4287`。默认只接受本机连接，报告保存在项目的 `.data/reports/`，该目录被 Git 忽略且不会进入 `dist/`。停止时在两个终端分别按 `Ctrl+C`。

只看示例和保存示例图片时可以不启动 API；生成、刷新或分享真实报告需要 API。`127.0.0.1` 链接只能在当前电脑访问，跨设备分享需要自行部署域名与 HTTPS，见 [自托管说明](docs/SELF_HOSTING.md)。

## 准备数据

可以先从首页下载示例 JSON，或使用 [CSV 模板](public/sample.csv)。以下为可直接导入的合成示例：

```json
{
  "schema": "token-yearbook/v1",
  "demo": true,
  "records": [
    {
      "date": "2026-01-01",
      "source": "codex",
      "model": "example-model",
      "input_tokens": 100000,
      "output_tokens": 20000,
      "cache_read_tokens": 80000,
      "cache_creation_tokens": 0,
      "provider_total_tokens": 120000
    }
  ]
}
```

制作真实报告时使用真实汇总，不要保留 `demo: true`。日期按来源文件解释，不从聊天字数估算 Token。不同工具的缓存计数口径不同，不能将所有缓存再次加到总量。

一次最多导入 20 个文件、合计 20 MiB。保存链接最多 10,000 条年度汇总，请求不超过 1 MiB；较大的数据请先按日期、来源和模型聚合。

## 隐私与保留

- 选中文件后在浏览器中解析；点击“揭晓我的年度故事”后，向**当前部署的同源 API**保存白名单汇总。
- 保存字段包括日期、来源、模型、Token 数值，以及可选署名、主题与自定义单价。不保存原始文件、聊天、路径、会话 ID 或凭据。
- 随机链接相当于查看凭证：持有链接的人可以查看报告，没有登录验证或公开列表。请自行决定分享范围。
- 每份报告创建后固定 72 小时到期；读取不延期。修改署名、主题或价格后复制链接，会建立新的快照与独立期限。
- 过期报告不再返回；服务运行时及重启时清理过期文件。服务停机期间不会运行清理任务。
- 不含统计追踪、外部脚本、远程字体或外部 API 请求。作者和正式网站链接仅在主动点击时打开。
- README 中展示的三张授权截图是长期文档素材，不属于三日临时报告，也不适用该删除期限。

## 开发与验证

```sh
python3 scripts/build.py
node --test tests/*.test.js
```

数据计算、缓存口径、自定义单价、报告白名单、请求限制和 TTL 均有回归测试。图片输出与响应式布局还需要浏览器验证，单元测试不能替代实际操作。

```text
src/                  年鉴、图表、动效与 Canvas 输出
public/               模板、隐私说明和本地图片
server/               报告 API 与固定 72 小时存储
scripts/              构建与本地预览
tests/                数据与服务回归
docs/                 使用文档和授权截图
```

## 作者与许可

作者：[Sinyu](https://www.sinyu1012.cn/)。

代码和项目生成的星球图标采用 [MIT License](LICENSE)。`docs/screenshots/` 是作者授权用于本项目介绍的正式站截图，不包含在代码的 MIT 授权中。
