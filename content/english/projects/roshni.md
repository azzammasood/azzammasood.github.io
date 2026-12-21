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

### The problem

In Pakistan, load shedding is part of the day, but the information about it is scattered.

The schedules do exist. They are just published in forms that are hard to use:

* Each distribution company publishes in its own format: PDFs, press releases, Excel workbooks.
* Workbooks are typed by people, so their column names drift from one file to the next.
* IESCO publishes one schedule per interruption level and never says which level is in force.
* NEPRA's yearly figures sit in long reports, apart from the daily schedules.
* So nobody can simply answer: "is my feeder scheduled to be dark right now?"

The problem was never a lack of data. It was that the published data had no single place where people could read it.

### The solution

**Roshni** (روشنی, "light") is that place: a small data platform that rebuilds a bilingual site every morning.

* **Scheduled now:** every feeder with a published schedule (1,752 across IESCO and K-Electric), and which are scheduled to be dark at any minute.
* **My feeder:** pin your own feeder and see its hours, with no AI involved.
* **Ask Roshni:** ask a question in plain words. A model writes the query, a SQL guard checks it, and it runs in your browser on the published files. Every number comes from a query, never from a model.
* **Country picture:** load shedding by company and fiscal year, from NEPRA's reports since FY 2012-13.
* **Self-healing parsers:** when a spreadsheet renames its columns, a model proposes the mapping and code proves it on every stored workbook before it is learned.
* **Honest by design:** schedules are never called actual outages, unreadable rows are quarantined with a reason, and approximate matches show their confidence.
* **English and Urdu**, in light and dark, checked for accessibility.

### Architecture

<figure class="pd-arch">
<div class="pd-arch__scroll"><svg viewBox="0 0 960 590" role="img" aria-labelledby="roshni-arch-title roshni-arch-desc" xmlns="http://www.w3.org/2000/svg"><title id="roshni-arch-title">Roshni architecture</title><desc id="roshni-arch-desc">Public sources from IESCO, K-Electric, NEPRA, PBS and news feeds go into a daily GitHub Actions build: fetch, parse, validate, a dbt warehouse on DuckDB, name matching and export. The exported files are published to GitHub Pages. In the browser, site pages read the files directly, and Ask Roshni sends questions through a Cloudflare Worker to Groq or OpenRouter models, then runs the guarded query in DuckDB-WASM.</desc><defs><marker id="a-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="a-head" d="M0 0L10 5L0 10z"/></marker><marker id="a-head-start" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="a-head" d="M0 0L10 5L0 10z"/></marker></defs><text class="a-label" x="20" y="18">Public sources</text><rect class="a-box" x="20" y="28" width="176" height="64" rx="6"/><text class="a-title" x="32" y="50">IESCO</text><text class="a-sub" x="32" y="67">Excel schedules,</text><text class="a-sub" x="32" y="82">press releases</text><path class="a-arrow" d="M108 92V122" marker-end="url(#a-head)"/><rect class="a-box" x="206" y="28" width="176" height="64" rx="6"/><text class="a-title" x="218" y="50">K-Electric</text><text class="a-sub" x="218" y="67">PDF schedule,</text><text class="a-sub" x="218" y="82">feeder list</text><path class="a-arrow" d="M294 92V122" marker-end="url(#a-head)"/><rect class="a-box" x="392" y="28" width="176" height="64" rx="6"/><text class="a-title" x="404" y="50">NEPRA</text><text class="a-sub" x="404" y="67">annual report PDFs,</text><text class="a-sub" x="404" y="82">regulator orders</text><path class="a-arrow" d="M480 92V122" marker-end="url(#a-head)"/><rect class="a-box" x="578" y="28" width="176" height="64" rx="6"/><text class="a-title" x="590" y="50">PBS</text><text class="a-sub" x="590" y="67">Census 2023</text><text class="a-sub" x="590" y="82">locality tables</text><path class="a-arrow" d="M666 92V122" marker-end="url(#a-head)"/><rect class="a-box" x="764" y="28" width="176" height="64" rx="6"/><text class="a-title" x="776" y="50">News</text><text class="a-sub" x="776" y="67">RSS feeds from</text><text class="a-sub" x="776" y="82">4 outlets</text><path class="a-arrow" d="M852 92V122" marker-end="url(#a-head)"/><rect class="a-zone" x="10" y="124" width="940" height="172" rx="10"/><text class="a-label" x="24" y="146">GitHub Actions · every morning · one Python CLI (Typer, uv)</text><rect class="a-box a-box--step" x="20" y="158" width="140" height="100" rx="6"/><text class="a-num" x="32" y="176">01</text><text class="a-title" x="32" y="195">Fetch</text><text class="a-sub" x="32" y="212">httpx, robots.txt</text><text class="a-sub" x="32" y="227">ETag skips repeats</text><text class="a-sub" x="32" y="242">SHA-256 snapshots</text><path class="a-arrow" d="M160 208H176" marker-end="url(#a-head)"/><rect class="a-box a-box--step" x="176" y="158" width="140" height="100" rx="6"/><text class="a-num" x="188" y="176">02</text><text class="a-title" x="188" y="195">Parse</text><text class="a-sub" x="188" y="212">pdftotext (PDF)</text><text class="a-sub" x="188" y="227">openpyxl (Excel)</text><text class="a-sub" x="188" y="242">pydantic rows</text><path class="a-arrow" d="M316 208H332" marker-end="url(#a-head)"/><rect class="a-box a-box--step" x="332" y="158" width="140" height="100" rx="6"/><text class="a-num" x="344" y="176">03</text><text class="a-title" x="344" y="195">Validate</text><text class="a-sub" x="344" y="212">Great Expectations</text><text class="a-sub" x="344" y="227">bad rows set</text><text class="a-sub" x="344" y="242">aside, with reason</text><path class="a-arrow" d="M472 208H488" marker-end="url(#a-head)"/><rect class="a-box a-box--step" x="488" y="158" width="140" height="100" rx="6"/><text class="a-num" x="500" y="176">04</text><text class="a-title" x="500" y="195">Warehouse</text><text class="a-sub" x="500" y="212">dbt models, tests</text><text class="a-sub" x="500" y="227">on DuckDB</text><text class="a-sub" x="500" y="242">stored as Parquet</text><path class="a-arrow" d="M628 208H644" marker-end="url(#a-head)"/><rect class="a-box a-box--step" x="644" y="158" width="140" height="100" rx="6"/><text class="a-num" x="656" y="176">05</text><text class="a-title" x="656" y="195">Match</text><text class="a-sub" x="656" y="212">RapidFuzz, rules,</text><text class="a-sub" x="656" y="227">then a model;</text><text class="a-sub" x="656" y="242">shows confidence</text><path class="a-arrow" d="M784 208H800" marker-end="url(#a-head)"/><rect class="a-box a-box--step" x="800" y="158" width="140" height="100" rx="6"/><text class="a-num" x="812" y="176">06</text><text class="a-title" x="812" y="195">Export</text><text class="a-sub" x="812" y="212">Parquet + JSON</text><text class="a-sub" x="812" y="227">validated by</text><text class="a-sub" x="812" y="242">JSON Schema</text><text class="a-sub" x="24" y="282">Mondays: the AI is scored on golden questions · a failed run opens an issue · an Airflow DAG runs it locally</text><path class="a-arrow" d="M870 258V296" marker-end="url(#a-head)"/><path class="a-arrow" d="M870 296V346H682" marker-end="url(#a-head)"/><rect class="a-box" x="300" y="320" width="380" height="56" rx="6"/><text class="a-title" x="312" y="342">GitHub Pages</text><text class="a-sub" x="312" y="359">static Next.js site + Parquet/JSON files</text><path class="a-arrow" d="M330 376V412" marker-end="url(#a-head)"/><text class="a-sub" x="342" y="400">served as static files</text><rect class="a-zone" x="10" y="414" width="410" height="168" rx="10"/><text class="a-label" x="24" y="436">Visitor's browser</text><rect class="a-box" x="24" y="448" width="180" height="120" rx="6"/><text class="a-title" x="36" y="470">Site pages</text><text class="a-sub" x="36" y="487">Scheduled now,</text><text class="a-sub" x="36" y="502">My feeder, Cities</text><text class="a-sub" x="36" y="517">read the files</text><text class="a-sub" x="36" y="532">directly, no AI</text><rect class="a-box" x="222" y="448" width="184" height="52" rx="6"/><text class="a-title" x="234" y="470">Ask Roshni</text><text class="a-sub" x="234" y="487">a plain question</text><path class="a-arrow" d="M314 500V516" marker-end="url(#a-head)"/><rect class="a-box" x="222" y="516" width="184" height="52" rx="6"/><text class="a-title" x="234" y="538">Guarded query</text><text class="a-sub" x="234" y="555">DuckDB-WASM runs it</text><rect class="a-zone" x="440" y="414" width="240" height="168" rx="10"/><text class="a-label" x="454" y="436">Cloudflare edge</text><rect class="a-box" x="454" y="448" width="212" height="52" rx="6"/><text class="a-title" x="466" y="470">Worker</text><text class="a-sub" x="466" y="487">prompts, plan, narrate</text><path class="a-arrow" d="M560 500V516" marker-end="url(#a-head)"/><rect class="a-box" x="454" y="516" width="212" height="52" rx="6"/><text class="a-title" x="466" y="538">Durable Object</text><text class="a-sub" x="466" y="555">quotas and usage</text><rect class="a-zone" x="700" y="414" width="250" height="168" rx="10"/><text class="a-label" x="714" y="436">Models · free plans</text><rect class="a-box" x="714" y="448" width="222" height="52" rx="6"/><text class="a-title" x="726" y="470">Groq</text><text class="a-sub" x="726" y="487">Prompt Guard, Qwen, gpt-oss</text><path class="a-arrow" d="M825 500V516" marker-end="url(#a-head)"/><rect class="a-box" x="714" y="516" width="222" height="52" rx="6"/><text class="a-title" x="726" y="538">OpenRouter</text><text class="a-sub" x="726" y="555">fallback when Groq is busy</text><path class="a-arrow" d="M406 474H454" marker-end="url(#a-head)" marker-start="url(#a-head-start)"/><path class="a-arrow" d="M666 474H714" marker-end="url(#a-head)" marker-start="url(#a-head-start)"/></svg></div>
<figcaption class="pd-arch__caption">The daily build, where the site is served, and the one path where a visitor's question reaches a model.</figcaption>
</figure>

* **Daily build:** GitHub Actions runs one Python command-line tool every morning: fetch, parse, validate, build the warehouse, match names, export. News feeds are checked every three hours.
* **Serving:** the site is static. Next.js pages and the exported Parquet and JSON files are published to GitHub Pages, so there is no server or database to run.
* **In the browser:** the main pages read the published files directly. Ask Roshni is the only feature where a visitor's request reaches a language model: a Cloudflare Worker asks the model to write a query, the browser checks it against an allow-list, and DuckDB-WASM runs it on the same files. Every number comes from a query.
* **Watching itself:** a failed run opens a GitHub issue, and every Monday the AI steps are scored against questions with known answers.

### The data

Roshni uses only public data. Nothing comes from an API. Every source is a file or page that a utility, regulator or newspaper publishes for people to read, and each one arrives in its own shape.

#### Data sources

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

#### Difficulties in the data

| In the source | What Roshni does |
| --- | --- |
| IESCO's files never say which interruption level is in force | Never assumes one: the visitor chooses the level |
| Workbook column names drift from file to file | A model proposes the new mapping, and code proves it on every stored workbook before it is kept |
| Many files state no date | Uses the server's Last-Modified date and labels it as such |
| Windows such as 22:35–02:05 cross midnight | Stores times in UTC and shows them in Pakistan time |
| Each source spells feeder names its own way | Fuzzy matching, then rules, then a model choosing only from listed candidates |
| Some rows can't be read | Quarantines them with a reason instead of guessing |

#### Insight from the data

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
