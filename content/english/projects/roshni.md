---
title: "Roshni"
meta_title: "Roshni: a live load-shedding tracker for Pakistan"
description: "A daily data platform that turns Pakistan's published load-shedding schedules, spreadsheets and NEPRA reports into one bilingual site: who is scheduled to be dark now, your own feeder, and plain-language answers backed by SQL."
date: 2026-12-20T10:00:00Z
weight: 1
image: "/images/projects/roshni/roshni.gif"
website: "https://azzammasood.github.io/roshni-site/en/"
loom: "https://www.loom.com/share/da4a6702b5be4f41892cdfb17e42f720"
categories: ["Data Engineering", "Public Data", "Product"]
author: "Ahmad Uzzam Masood"
tags: ["Python", "DuckDB", "dbt", "GitHub Actions", "Next.js", "TypeScript", "Cloudflare Workers"]
draft: false
---

### What the problem was

In Pakistan, load shedding is part of the day, but the information about it is scattered.

The schedules do exist. They are just published in forms that are hard to use:

* Each distribution company publishes in its own format: PDFs, press releases, Excel workbooks.
* Workbooks are typed by people, so their column names drift from one file to the next.
* IESCO publishes one schedule per interruption level and never says which level is in force.
* NEPRA's yearly figures sit in long reports, apart from the daily schedules.
* So nobody can simply answer: "is my feeder scheduled to be dark right now?"

The problem was never a lack of data. It was that the published data had no single place where people could read it.

### How I solved it

**Roshni** (روشنی, "light") is that place: a small data platform that rebuilds a bilingual site every morning.

* **Scheduled now:** every feeder with a published schedule (1,752 across IESCO and K-Electric), and which are scheduled to be dark at any minute.
* **My feeder:** pin your own feeder and see its hours, with no AI involved.
* **Ask Roshni:** ask a question in plain words. A model writes the query, a SQL guard checks it, and it runs in your browser on the published files. Every number comes from a query, never from a model.
* **Country picture:** load shedding by company and fiscal year, from NEPRA's reports since FY 2012-13.
* **Self-healing parsers:** when a spreadsheet renames its columns, a model proposes the mapping and code proves it on every stored workbook before it is learned.
* **Honest by design:** schedules are never called actual outages, unreadable rows are quarantined with a reason, and approximate matches show their confidence.
* **English and Urdu**, in light and dark, checked for accessibility.

### Walkthrough

<div class="project-video">
  <iframe src="https://www.loom.com/embed/da4a6702b5be4f41892cdfb17e42f720" title="Roshni walkthrough" loading="lazy" allowfullscreen></iframe>
</div>

Try it at [azzammasood.github.io/roshni-site](https://azzammasood.github.io/roshni-site/en/), or watch the [2-minute walkthrough on Loom](https://www.loom.com/share/da4a6702b5be4f41892cdfb17e42f720).

### Stack

A **Python** command-line pipeline (httpx, pdftotext, openpyxl, pydantic, Great Expectations) feeds a **dbt** warehouse on **DuckDB**, run every day by **GitHub Actions**. The site is **Next.js** and **TypeScript** on GitHub Pages, with DuckDB-WASM in the browser and a **Cloudflare Worker** in front of the language models (Groq, with OpenRouter as fallback).
