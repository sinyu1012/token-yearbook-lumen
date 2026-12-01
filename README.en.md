# Token Yearbook

**A year of ideas, brought to life.**

Turn AI usage summaries into an eight-chapter annual story and downloadable share cards. Explore your busiest day, creative rhythm, favorite tools and annual planet.

**Live website: [tokens.sinyu1012.cn](https://tokens.sinyu1012.cn/)** · [简体中文](README.md)

## Preview

![Annual Token Yearbook cover](docs/screenshots/yearbook-cover.png)

![Active days, streak, annual heatmap and monthly usage](docs/screenshots/creative-rhythm.jpg)

![Usage and estimated costs by AI tool](docs/screenshots/ai-partners.jpg)

## Copy the prompt, generate your yearbook

Paste this prompt into an AI agent on your computer to generate your Token Yearbook on the live website:

```text
Please generate my Token Yearbook for the current year.

Read https://tokens.sinyu1012.cn/agent-start.md, download and review the one-time scripts, and summarize existing local token usage from all supported AI tools.

Export only dates, tools, model names where available, and token counts. Do not extract, display or upload conversations, and do not install a background service.

Follow the guide to upload the sanitized usage summary, create a personal link that expires after 3 days, and open my yearbook in the system browser.

Keep the summary JSON without overwriting existing files. Report missing data or environment requirements honestly; do not invent data.
```

## Run locally

Requirements: **Node.js 22+**, **Python 3.9+**, and a modern browser supporting ES Modules, Canvas and Web Workers. A static planet image is shown when WebGL is unavailable. No `npm install` or build-time downloads are required.

Build from the project directory:

```sh
python3 scripts/build.py
```

Start the report API in one terminal:

```sh
node server/service.mjs
```

Start the frontend in another:

```sh
python3 scripts/serve.py
```

Open **[http://127.0.0.1:4286](http://127.0.0.1:4286)**.

The frontend binds to `127.0.0.1:4286`; the API binds to `127.0.0.1:4287`. Reports are stored in `.data/reports/`, outside the static build and excluded from Git. Press `Ctrl+C` in each terminal to stop.

You can view the demo and save demo cards without the API. Creating, reopening or sharing real reports requires it. Loopback links work only on the current computer. For cross-device access, deploy your own domain and HTTPS; see [self-hosting](docs/SELF_HOSTING.md).

## Import data

Download the example JSON from the homepage or use the [CSV template](public/sample.csv). A synthetic example:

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

For a real report, use real aggregates without `demo: true`. Dates follow the source data. Do not estimate token usage from chat length or add cached tokens twice.

Imports are limited to 20 files and 20 MiB combined. Saved reports accept at most 10,000 yearly rows and a 1 MiB request. Aggregate larger datasets by date, source and model first.

## Privacy and retention

- Files are parsed in the browser. Starting a real story saves a whitelisted summary to the **current deployment's same-origin API**.
- Stored fields include dates, tools, models, token counts and optional name, theme and custom rates. Raw files, conversations, paths, session IDs and credentials are not stored.
- Anyone holding a report URL can view it. There is no login or public report list. Share links deliberately.
- Reports expire 72 hours after creation, without renewal on read. Saving an edited name, theme or price configuration creates a new snapshot with its own expiry.
- Expired reports are not served. Files are deleted while the service is running and on restart; cleanup does not run while the service is stopped.
- No analytics, external scripts, remote fonts or external API requests are included. Author and live-site links open only when clicked.
- The three authorized documentation screenshots are permanent promotional material; the 72-hour report policy does not apply to them.

## Development

```sh
python3 scripts/build.py
node --test tests/*.test.js
```

Tests cover calculations, cache semantics, custom rates, report whitelists, request limits and expiry. Browser checks are still required for layout and image export.

```text
src/                  Story, charts, motion and Canvas export
public/               Templates, privacy page and local images
server/               Report API and fixed 72-hour storage
scripts/              Build and local preview
tests/                Data and service regression tests
docs/                 Documentation and authorized screenshots
```

## Author and license

Created by [Sinyu](https://www.sinyu1012.cn/).

Code and project-generated planet icons use the [MIT License](LICENSE). Files under `docs/screenshots/` are authorized for this project's presentation and are excluded from the code's MIT license.
