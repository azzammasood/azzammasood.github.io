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

### The data behind it

Roshni uses only public data. Nothing comes from an API. Every source is a file or page that a utility, regulator or newspaper publishes for people to read, and each one arrives in its own shape.

#### Where it comes from

<div class="pd-sources" role="list" aria-label="Data sources">
  <div class="pd-source" role="listitem"><span class="pd-source__org">IESCO</span><strong class="pd-source__name">Load-shedding schedules</strong><span class="pd-source__format">Excel · 6 workbooks, one per circle</span><span class="pd-source__what">One schedule per interruption level, 2 to 12 hours a day</span><span class="pd-source__count">1,101 feeders</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">K-Electric</span><strong class="pd-source__name">Load-shed schedule and feeder list</strong><span class="pd-source__format">PDF</span><span class="pd-source__what">Daily switch-off windows for each Karachi feeder</span><span class="pd-source__count">651 feeders</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">IESCO</span><strong class="pd-source__name">Maintenance schedules</strong><span class="pd-source__format">Excel · monthly, one per circle</span><span class="pd-source__what">Announced maintenance windows, typed by hand</span><span class="pd-source__count">21,119 windows</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">IESCO</span><strong class="pd-source__name">Planned shutdown press releases</strong><span class="pd-source__format">Web pages</span><span class="pd-source__what">Dates, times and feeder names, as printed</span><span class="pd-source__count">106 releases</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">NEPRA</span><strong class="pd-source__name">Performance Evaluation Reports</strong><span class="pd-source__format">PDF · section 3.6 tables</span><span class="pd-source__what">Load-shedding hours each company reported, per fiscal year</span><span class="pd-source__count">130 company-years</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">NEPRA</span><strong class="pd-source__name">Order on K-Electric, section 27C</strong><span class="pd-source__format">PDF</span><span class="pd-source__what">The regulator's analysis of K-Electric's outage data</span><span class="pd-source__count">1 order</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">PBS</span><strong class="pd-source__name">Census 2023 tables</strong><span class="pd-source__format">Tables</span><span class="pd-source__what">Localities, to place each feeder by name</span><span class="pd-source__count">Pakistan-wide</span></div>
  <div class="pd-source" role="listitem"><span class="pd-source__org">News</span><strong class="pd-source__name">Dawn, Business Recorder, Tribune, APP</strong><span class="pd-source__format">RSS · every 3 hours</span><span class="pd-source__what">Load-shedding headlines only, linked to the original</span><span class="pd-source__count">Headline, date, link</span></div>
</div>

#### How it moves

<ol class="pd-flow" aria-label="Pipeline, in order">
  <li class="pd-flow__step"><span class="pd-flow__num">01</span><strong>Fetch</strong><span>Polite requests that respect robots.txt. Each file is stored as a dated snapshot with a SHA-256 hash, and unchanged files are skipped using ETags.</span></li>
  <li class="pd-flow__step"><span class="pd-flow__num">02</span><strong>Parse</strong><span>pdftotext for the PDFs and openpyxl for the workbooks. Every row becomes a typed pydantic record.</span></li>
  <li class="pd-flow__step"><span class="pd-flow__num">03</span><strong>Validate</strong><span>Great Expectations checks the parsed tables. Unreadable rows are quarantined with a reason.</span></li>
  <li class="pd-flow__step"><span class="pd-flow__num">04</span><strong>Model</strong><span>dbt builds and tests the warehouse on DuckDB, stored as Parquet.</span></li>
  <li class="pd-flow__step"><span class="pd-flow__num">05</span><strong>Match</strong><span>Feeder names are matched to census localities and press releases with RapidFuzz, written rules and a model. Every match shows its confidence.</span></li>
  <li class="pd-flow__step"><span class="pd-flow__num">06</span><strong>Publish</strong><span>Parquet and JSON go to a static Next.js site on GitHub Pages, where DuckDB-WASM queries them in the browser.</span></li>
</ol>

GitHub Actions runs the whole chain every morning, and a failed run opens an issue.

#### What made the data hard

| In the source | What Roshni does |
| --- | --- |
| IESCO's files never say which interruption level is in force | Never assumes one: the visitor chooses the level |
| Workbook column names drift from file to file | A model proposes the new mapping, and code proves it on every stored workbook before it is kept |
| Many files state no date | Uses the server's Last-Modified date and labels it as such |
| Windows such as 22:35–02:05 cross midnight | Stores times in UTC and shows them in Pakistan time |
| Each source spells feeder names its own way | Fuzzy matching, then rules, then a model choosing only from listed candidates |
| Some rows can't be read | Quarantines them with a reason instead of guessing |

#### One thing the data shows

<figure class="pd-chart">
  <figcaption class="pd-chart__title">Average load-shedding hours a day, FY 2024-25, as each company reported to NEPRA</figcaption>
  <div class="pd-chart__rows" role="table" aria-label="Hours a day by company">
    <div class="pd-chart__row" role="row" title="QESCO (Quetta): 10.25 hours a day"><span role="rowheader">QESCO <small>Quetta</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 10.25"></span><span class="pd-chart__val">10.25</span></span></div>
    <div class="pd-chart__row" role="row" title="HESCO (Hyderabad): 8 hours a day"><span role="rowheader">HESCO <small>Hyderabad</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 8"></span><span class="pd-chart__val">8</span></span></div>
    <div class="pd-chart__row" role="row" title="PESCO (Peshawar): 5.5 hours a day"><span role="rowheader">PESCO <small>Peshawar</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 5.5"></span><span class="pd-chart__val">5.5</span></span></div>
    <div class="pd-chart__row" role="row" title="K-Electric (Karachi): 5.2 hours a day"><span role="rowheader">K-Electric <small>Karachi</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 5.2"></span><span class="pd-chart__val">5.2</span></span></div>
    <div class="pd-chart__row" role="row" title="SEPCO (Sukkur): 1.4 hours a day"><span role="rowheader">SEPCO <small>Sukkur</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 1.4"></span><span class="pd-chart__val">1.4</span></span></div>
    <div class="pd-chart__row" role="row" title="MEPCO (Multan): 1.2 hours a day"><span role="rowheader">MEPCO <small>Multan</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 1.2"></span><span class="pd-chart__val">1.2</span></span></div>
    <div class="pd-chart__row" role="row" title="LESCO (Lahore): 0.1 hours a day"><span role="rowheader">LESCO <small>Lahore</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 0.1"></span><span class="pd-chart__val">0.1</span></span></div>
    <div class="pd-chart__row" role="row" title="FESCO (Faisalabad): 0.02 hours a day"><span role="rowheader">FESCO <small>Faisalabad</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 0.02"></span><span class="pd-chart__val">0.02</span></span></div>
    <div class="pd-chart__row pd-chart__row--nil" role="row" title="GEPCO (Gujranwala): nil reported"><span role="rowheader">GEPCO <small>Gujranwala</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__val">nil reported</span></span></div>
    <div class="pd-chart__row pd-chart__row--nil" role="row" title="IESCO (Islamabad): nil reported"><span role="rowheader">IESCO <small>Islamabad</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__val">nil reported</span></span></div>
  </div>
  <p class="pd-chart__note">Source: NEPRA Performance Evaluation Reports, section 3.6. FY 2024-25 is July 2024 to June 2025.</p>
</figure>

IESCO reported no load shedding to NEPRA for the year, yet it publishes schedules for 2 to 12 hours a day. Roshni shows the regulator's figures next to the companies' own schedules, so that gap is easy to see.

### Walkthrough

<div class="project-video">
  <iframe src="https://www.loom.com/embed/da4a6702b5be4f41892cdfb17e42f720" title="Roshni walkthrough" loading="lazy" allowfullscreen></iframe>
</div>

Try it at [azzammasood.github.io/roshni-site](https://azzammasood.github.io/roshni-site/en/), or watch the [2-minute walkthrough on Loom](https://www.loom.com/share/da4a6702b5be4f41892cdfb17e42f720).
