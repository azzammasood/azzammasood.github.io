---
title: "Roshni"
meta_title: "Roshni: Pakistan's load-shedding schedules in one place"
description: "A daily data platform that collects IESCO and K-Electric load-shedding schedules, IESCO shutdown notices and NEPRA reports, tests and models them in dbt, and publishes them in English and Urdu with an AI assistant whose every number comes from a query."
date: 2026-12-21T10:00:00Z
weight: 1
image: "https://cdn.loom.com/sessions/thumbnails/da4a6702b5be4f41892cdfb17e42f720-with-play.gif"
website: "https://azzammasood.github.io/roshni-site/en/"
loom: "https://www.loom.com/share/da4a6702b5be4f41892cdfb17e42f720"
categories: ["Data Engineering", "AI", "Product"]
author: "Ahmad Uzzam Masood"
tags: ["Python", "GitHub Actions", "dbt", "DuckDB", "Great Expectations", "Next.js", "TypeScript", "Cloudflare Workers"]
draft: false
---

### What the problem was

Roshni began the way many evenings do in Pakistan: in the dark. Load shedding is part of life in my area of Islamabad. When the fan slows and the Wi-Fi drops, everyone asks the same two questions: was this planned, and when is the power coming back?

The answers were scattered:

* **IESCO** publishes its schedule as spreadsheets of alternative plans, one per "interruption level" (2 to 12 hours a day), and never says which level is in force.
* **K-Electric** publishes its feeder list and schedule as PDFs.
* **Planned shutdowns** appear as press releases on separate pages.
* **NEPRA's** yearly reports say how many hours each company reported, in tables buried in long PDFs.
* Nothing put these side by side, and nothing kept the history.

### How I solved it

I'm a data engineer, so I treated it like any production data problem. **Roshni** is a small data platform that GitHub Actions runs every morning:

* **Polite collection:** only approved sources, robots.txt checked for every host, at most one request a second, and only files that changed. Every file is stored once with its SHA-256 hash and fetch time.
* **Parse and test:** one parser per source turns PDFs and spreadsheets into typed rows in Parquet. Rows that can't be read go to quarantine with a reason, and Great Expectations suites check every table.
* **Warehouse:** dbt models build staging views and marts in DuckDB, with tests on every model. The same models run unchanged on Databricks.
* **Name matching:** feeder names are matched across sources with RapidFuzz. Exact matches are accepted. The rest go to written rules, then to a language model that can only choose among listed candidates, then to Claude. Each match stores its confidence and the reason it was accepted.
* **Publish:** tables are exported as versioned JSON, validated against a schema, and built into a static Next.js site in **English and Urdu**. It covers 1,752 feeders and NEPRA figures back to FY 2012-13.
* **Ask Roshni:** visitors ask questions in plain words. A model writes one SQL query, a guard checks DuckDB's parse tree against an allow-list, and DuckDB-WASM runs the query in the browser. The model only writes the words around the result, and code checks every number in them. Prompt-injection screening, quotas and model fallbacks run on Cloudflare Workers, and evals score the main model every week.
* **Honest about what it knows:** Roshni shows published plans and reported figures, not measured outages, and says so on every page.

### Walkthrough

<div class="project-video">
  <iframe src="https://www.loom.com/embed/da4a6702b5be4f41892cdfb17e42f720" title="Roshni walkthrough" loading="lazy" allowfullscreen></iframe>
</div>

Try it at [azzammasood.github.io/roshni-site](https://azzammasood.github.io/roshni-site/en/), watch the [walkthrough on Loom](https://www.loom.com/share/da4a6702b5be4f41892cdfb17e42f720), or read the code in [roshni-pipeline](https://github.com/azzammasood/roshni-pipeline).

### Stack

Built with **Python**, **GitHub Actions**, **dbt**, **DuckDB**, **Great Expectations**, **RapidFuzz**, **Next.js**, **TypeScript**, **Tailwind CSS**, and **Cloudflare Workers**, published on **GitHub Pages**.
