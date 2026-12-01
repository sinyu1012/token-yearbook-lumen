# 导入格式 / Import format

推荐 JSON 的 `records` 数组或 UTF-8 CSV。每行是同一日期、来源和模型的汇总；不要导入原始聊天或重复叠加同一份数据。

Use a JSON `records` array or UTF-8 CSV. Each row is an aggregate for one date, source and model. Do not import raw conversations or overlapping totals.

| 字段 / Field | 含义 / Meaning |
| --- | --- |
| `date` | `YYYY-MM-DD`，2000 年至今天 / from 2000 through today |
| `source` | 工具标签 / tool label |
| `model` | 可选模型名，最多 80 字符 / optional model name, 80 characters maximum |
| `input_tokens` | 输入 Token / input tokens |
| `output_tokens` | 输出 Token / output tokens |
| `cache_read_tokens` | 缓存读取 / cached input read |
| `cache_creation_tokens` | 缓存写入 / cache creation |
| `provider_total_tokens` | 来源实际总量 / total reported by the source |
| `period` | 可选 `year`，此时 `date` 使用四位年份 / optional annual aggregate, with a four-digit year in `date` |

数值须为非负安全整数。只有总量也能生成故事，但没有完整四类分项时不进行费用折算。年度缓存补差等无具体日期数据只进入全年总量，不进入每日热力图、月度趋势和峰值日。

Counts must be non-negative safe integers. Total-only records can generate a story, but pricing requires all four usage components. Annual aggregates contribute to yearly totals without inventing daily or monthly distributions.

来源标签：`codex`、`claude`、`cowork`、`hermes`、`gemini`、`kimi`、`opencode`、`openclaw`、`dsh`、`antigravity`、`workbuddy`、`other`。它们是数据标签，不是平台连接器。

The source values above are labels, not service integrations.

## 缓存与费用 / Cache and costs

- Codex / Gemini 的输入包含缓存；计价时先扣除缓存部分，避免重复收费。
- 其他明确来源的输入、输出、缓存读写分别相加；`other` 有缓存但口径未知时不估价。
- 价格单位是美元 / 百万 Token。费用 = 四类 Token 分别乘自定义单价后相加 / 1,000,000。
- 不提供自动模型定价、时段折扣或历史账单推算。输入的单价视为最终单价。
- 留空为未知；0 为免费；只有会影响该条用量的单价缺失时才排除该条费用。

Codex and Gemini cached input is subtracted from input before pricing. Other known sources count cache separately. Ambiguous cache semantics are not priced. Rates are USD per million tokens, with no bundled model prices or time-based discounts. Blank means unknown; zero means free.

## 示例身份 / Demo identity

JSON 使用顶层 `demo: true`；CSV 每行使用 `is_demo=true`。示例不能与真实数据混合。请用现有真实记录制作自己的报告，不把示例改成真实数据使用。

Use top-level `demo: true` in JSON or `is_demo=true` on every CSV row. Demo and real records cannot be mixed.

## 范围限制 / Limits

浏览器导入最多 20 个文件、合计 20 MiB；单文档最多 200,000 行。保存链接只接收所选年份，最多 10,000 行，HTTP 请求不超过 1 MiB。相同日期、来源和模型的汇总重复时会拒绝，避免重复计数。

Imports accept up to 20 files / 20 MiB combined and 200,000 rows per document. Saved reports accept one selected year, up to 10,000 rows and a 1 MiB HTTP body. Duplicate aggregate rows are rejected.
