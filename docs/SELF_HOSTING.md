# 自托管 / Self-hosting

本项目不会自动部署，也没有任何生产账号或密钥。默认本机运行方式见 README。`scripts/serve.py` 是开发预览服务，不应直接用作公网入口。

The project does not deploy itself or include production credentials. The Python preview server is for local development, not a public edge server.

## 服务配置 / Service configuration

Node 使用以下环境变量，不会自动读取 `.env`：

| 变量 / Variable | 默认 / Default | 用途 / Purpose |
| --- | --- | --- |
| `PORT` | `4287` | API 本机端口 / loopback API port |
| `YEARBOOK_ORIGIN` | `http://127.0.0.1:4286` | 前端源地址，不含末尾斜杠 / frontend origin, no trailing slash |
| `YEARBOOK_DATA_DIR` | 项目内 `.data/reports/` | 私有报告目录 / private report directory |

`YEARBOOK_ORIGIN` 必须改为自己的前端域名。数据目录应位于静态目录与代码发布目录之外，并让运行服务的用户独占读写。修改或重新构建 `dist/` 不应删除报告。

Set the origin to your own frontend domain. Keep report storage outside the static root and release directory, readable only by the service user. Rebuilding `dist/` must not erase reports.

## 反向代理要求 / Reverse proxy requirements

- HTTPS 对外服务；Node 保持监听 loopback。
- 静态根只指向 `dist/`。不要公开项目根、`.data/`、测试或文档截图目录。
- `/api/reports` 的 POST 请求转发至 API；其他 `/api/` 路径只允许 GET。
- 24 字符的报告路径匹配 `[A-Za-z0-9_-]{24}`，返回 `index.html`，设置 `Cache-Control: no-store`、`X-Robots-Tag: noindex, nofollow`、`Referrer-Policy: no-referrer`。
- API 保留同样的 no-store/noindex；关闭报告和 API 的访问日志，错误日志不记录正文或完整链接。
- POST 请求体最大 1 MiB；在边缘配置生成限流。报告总容量默认 256 MiB，达到后返回 503，不覆盖旧数据。
- CSP 仅允许当前站点资源；图片额外允许 `blob:` 和 `data:`。不需要任何外部脚本或字体域名。

Expose HTTPS through your own reverse proxy. Serve only `dist/`, proxy the report API, route random report IDs to the app, disable report URL logging, preserve no-store/noindex headers and enforce POST size/rate limits. All application resources are local; no external domains are required in CSP.

## 生命周期 / Lifecycle

报告使用 144 位随机 ID；固定 72 小时过期，读取不续期。API 停机时清理计时器不运行；重启会清除过期文件，任何过期报告都不再返回。代码回退不覆盖数据目录。若自行备份数据，应另外明确备份保留期限，不能宣称备份也自动按 72 小时删除。

Report IDs contain 144 random bits. Expiry is fixed at 72 hours. Cleanup runs while the service is active and on restart; expired reports are never served. Code rollback must leave the data directory intact. Any operator-created backups need a separate retention policy.
