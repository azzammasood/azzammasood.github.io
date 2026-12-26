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

### The Problem

In Pakistan, load shedding is part of the day, but the information about it is scattered.

The schedules do exist. They are just published in forms that are hard to use:

* Each distribution company publishes in its own format: PDFs, press releases, Excel workbooks.
* NEPRA's yearly figures sit in long reports, apart from the daily schedules.
* So nobody can simply answer: "is my feeder scheduled to be dark right now?"

The problem was never a lack of data. It was that the published data had no single place where people could read it.

### The Solution

**Roshni** (روشنی, "light") is that place: a small data platform that rebuilds a bilingual site every morning.

* **Scheduled now:** every feeder with a published schedule (1,752 across IESCO and K-Electric), and which are scheduled to be dark at any minute.
* **My feeder:** pin your own feeder and see its hours, with no AI involved.
* **Ask Roshni:** ask a question in plain words. Every number in the answer comes from a query, never from a model.
* **Country picture:** load shedding by company and fiscal year, from NEPRA's reports since FY 2012-13.
* **English and Urdu**, in light and dark, checked for accessibility.

### Architecture

<figure class="pd-arch">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap">
<div class="pd-arch__scroll"><svg viewBox="0 0 760 396" role="img" aria-labelledby="roshni-arch-title roshni-arch-desc" xmlns="http://www.w3.org/2000/svg"><title id="roshni-arch-title">Roshni architecture</title><desc id="roshni-arch-desc">Public sources go into a daily GitHub Actions build, which publishes a site and data files to GitHub Pages. The visitor's browser reads them. Ask Roshni goes through a Cloudflare Worker to free language models.</desc><path class="sk" d="M16.2 28.5C79.0 27.4 141.2 29.2 200.1 30.0"/><path class="sk" d="M198.0 26.7C197.4 75.7 199.5 132.8 198.3 180.8"/><path class="sk" d="M203.6 182.0C142.4 179.4 81.9 177.3 19.6 179.1"/><path class="sk" d="M18.4 181.3C18.9 133.7 18.1 79.6 20.6 27.4"/><path class="sk" d="M17.2 28.1C75.4 28.2 142.0 29.6 201.2 30.4"/><path class="sk" d="M199.8 26.1C201.8 79.3 198.5 131.3 200.1 183.7"/><path class="sk" d="M204.0 179.1C144.8 177.7 78.6 181.5 16.5 180.0"/><path class="sk" d="M18.0 183.7C21.6 132.3 22.3 78.0 20.9 28.4"/><text class="sk-title" x="110.0" y="57">public sources</text><text class="sk-text" x="110.0" y="80">IESCO, K-Electric</text><text class="sk-text" x="110.0" y="99">NEPRA reports</text><text class="sk-text" x="110.0" y="118">PBS census</text><text class="sk-text" x="110.0" y="137">news feeds</text><path class="sk" d="M208.4 104.8C229.8 107.0 248.0 104.6 266.1 103.9"/><path class="sk" d="M268.6 105.2C266.7 100.1 260.7 100.7 256.1 97.9"/><path class="sk" d="M266.5 101.3C262.2 106.5 259.4 105.2 258.0 110.2"/><path class="sk sk--hi" d="M273.2 21.8C344.9 24.3 418.3 24.2 485.0 21.6"/><path class="sk sk--hi" d="M483.4 20.7C486.7 73.3 482.1 132.0 482.8 189.9"/><path class="sk sk--hi" d="M487.4 187.0C414.4 187.5 344.8 188.4 278.0 188.8"/><path class="sk sk--hi" d="M278.1 191.5C279.1 131.9 280.4 78.1 279.6 21.3"/><path class="sk sk--hi" d="M274.5 21.6C342.3 22.8 413.7 19.4 484.7 20.5"/><path class="sk sk--hi" d="M483.3 17.0C481.0 73.3 481.6 132.8 481.9 191.6"/><path class="sk sk--hi" d="M487.5 186.5C415.9 187.1 344.8 185.7 277.5 190.2"/><path class="sk sk--hi" d="M277.9 190.9C275.5 132.2 277.1 75.0 279.4 18.5"/><text class="sk-title" x="381.0" y="49">every morning</text><text class="sk-text" x="381.0" y="72">GitHub Actions</text><text class="sk-text" x="381.0" y="91">fetch → parse → check</text><text class="sk-text" x="381.0" y="110">dbt on DuckDB</text><text class="sk-text" x="381.0" y="129">match feeder names</text><path class="sk" d="M489.9 106.0C512.0 102.5 532.5 102.5 552.1 108.1"/><path class="sk" d="M553.6 106.9C547.4 103.4 543.7 103.9 542.7 101.6"/><path class="sk" d="M551.3 104.8C550.6 110.5 547.5 111.2 543.6 112.0"/><path class="sk" d="M557.8 30.1C618.5 27.2 678.8 28.7 740.9 30.8"/><path class="sk" d="M742.0 26.8C742.6 81.1 742.7 130.0 738.8 180.8"/><path class="sk" d="M741.7 178.7C683.4 182.4 622.4 179.9 560.7 181.3"/><path class="sk" d="M560.2 183.7C564.5 133.5 563.5 79.0 560.6 29.3"/><path class="sk" d="M558.3 31.3C622.2 29.4 681.0 32.7 743.0 28.5"/><path class="sk" d="M738.4 25.5C742.4 80.0 737.9 132.8 742.1 182.7"/><path class="sk" d="M742.3 180.2C680.4 177.1 623.2 180.9 560.1 181.9"/><path class="sk" d="M561.7 184.6C564.0 130.1 560.5 77.9 560.9 28.4"/><text class="sk-title" x="651.0" y="57">GitHub Pages</text><text class="sk-text" x="651.0" y="80">Next.js site</text><text class="sk-text" x="651.0" y="99">+ Parquet / JSON</text><text class="sk-text" x="651.0" y="118">no server, no DB</text><path class="sk" d="M648.9 187.6C648.4 209.6 650.5 226.6 652.4 247.8"/><path class="sk" d="M651.7 247.8C653.6 242.9 655.4 236.5 656.7 234.8"/><path class="sk" d="M649.8 247.3C648.2 242.7 649.6 240.0 645.6 236.6"/><path class="sk" d="M559.2 257.3C617.0 256.4 680.1 254.7 743.2 256.0"/><path class="sk" d="M740.3 254.1C742.5 286.0 740.7 320.7 740.1 354.8"/><path class="sk" d="M742.8 352.1C682.5 354.6 621.6 354.3 561.9 350.9"/><path class="sk" d="M562.3 357.0C564.0 319.5 559.7 287.0 560.1 252.9"/><path class="sk" d="M557.1 256.7C621.1 258.4 679.5 257.3 742.7 254.4"/><path class="sk" d="M741.7 255.1C738.3 289.0 739.4 320.6 742.2 355.5"/><path class="sk" d="M741.5 351.7C682.7 351.0 618.6 350.9 561.0 349.9"/><path class="sk" d="M562.2 354.7C559.1 320.7 562.7 287.4 560.1 256.1"/><text class="sk-title" x="651.0" y="283">your browser</text><text class="sk-text" x="651.0" y="306">reads the files</text><path class="sk" d="M555.3 306.1C529.8 301.9 507.0 304.3 487.0 300.4"/><path class="sk" d="M487.7 303.8C493.0 302.4 492.3 308.2 497.8 308.4"/><path class="sk" d="M486.2 300.1C492.4 299.9 492.0 301.3 498.4 298.3"/><path class="sk" d="M552.2 305.6C548.3 304.3 547.4 299.3 544.7 300.3"/><path class="sk" d="M553.0 302.4C550.9 304.1 545.1 305.3 542.2 307.7"/><path class="sk" d="M294.2 255.1C358.3 254.7 420.3 254.1 481.3 253.9"/><path class="sk" d="M478.9 250.9C481.4 286.6 478.1 320.5 481.9 352.3"/><path class="sk" d="M484.4 351.7C421.3 354.0 357.1 352.0 296.8 354.1"/><path class="sk" d="M297.3 356.5C299.2 322.5 297.4 286.4 296.0 252.4"/><path class="sk" d="M293.1 257.1C355.2 254.0 417.8 258.0 483.6 256.8"/><path class="sk" d="M479.0 251.9C478.8 286.1 477.9 320.3 479.0 356.0"/><path class="sk" d="M485.1 352.2C419.8 354.8 356.6 351.1 293.8 351.5"/><path class="sk" d="M297.9 355.0C296.2 321.7 295.0 285.9 296.2 253.6"/><text class="sk-title" x="389.0" y="283">Cloudflare Worker</text><text class="sk-text" x="389.0" y="306">holds keys + limits</text><path class="sk" d="M288.0 299.9C267.0 301.1 246.3 303.5 225.1 304.7"/><path class="sk" d="M225.0 305.7C226.6 304.6 233.5 305.2 234.8 309.6"/><path class="sk" d="M222.0 305.5C229.5 302.9 231.8 302.1 231.9 298.5"/><path class="sk" d="M290.0 303.5C288.6 302.3 283.9 301.0 281.0 297.9"/><path class="sk" d="M288.8 299.9C284.7 303.0 281.3 307.7 280.8 308.1"/><path class="sk" d="M27.6 256.8C90.0 253.0 156.8 257.5 218.0 256.2"/><path class="sk" d="M216.7 251.1C217.4 284.8 213.4 319.3 217.0 352.7"/><path class="sk" d="M220.1 354.1C155.9 351.3 90.9 353.1 29.2 352.5"/><path class="sk" d="M30.6 353.1C27.9 320.2 31.5 286.2 30.3 251.9"/><path class="sk" d="M25.1 255.0C91.1 257.2 156.0 254.7 218.1 255.8"/><path class="sk" d="M215.9 251.3C218.4 284.5 218.9 323.3 213.9 353.8"/><path class="sk" d="M220.4 354.1C155.7 350.6 89.3 354.7 26.7 352.4"/><path class="sk" d="M28.4 355.1C32.7 319.5 31.9 287.4 31.7 254.9"/><text class="sk-title" x="123.0" y="283">free LLMs</text><text class="sk-text" x="123.0" y="306">Groq, OpenRouter</text><text class="sk-note" x="385" y="378">Ask Roshni: the model only writes the query</text></svg></div>
</figure>

* **Static by design:** the site and its data files are published to GitHub Pages, so there is no server or database to run.
* **Language models only propose:** in Ask Roshni the model writes a query, and code checks it before DuckDB-WASM runs it in the browser.

### The Data

Roshni uses only public files and pages, and each one arrives in its own shape.

#### Data Sources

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

#### Difficulties in the Data

| In the source | What Roshni does |
| --- | --- |
| IESCO's files never say which interruption level is in force | Never assumes one: the visitor chooses the level |
| Workbook column names drift from file to file | A model proposes the new mapping, and code proves it on every stored workbook before it is kept |
| Many files state no date | Uses the server's Last-Modified date and labels it as such |
| Windows such as 22:35–02:05 cross midnight | Stores times in UTC and shows them in Pakistan time |
| Each source spells feeder names its own way | Fuzzy matching, then rules, then a model choosing only from listed candidates |
| Some rows can't be read | Quarantines them with a reason instead of guessing |

#### Insight from the Data

<figure class="pd-chart">
  <figcaption class="pd-chart__title">Average load-shedding hours a day, FY 2023-24, as each company reported to NEPRA</figcaption>
  <div class="pd-chart__rows" role="table" aria-label="Hours a day by company">
    <div class="pd-chart__row" role="row" title="PESCO (Peshawar): 11 hours a day"><span role="rowheader">PESCO <small>Peshawar</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 11"></span><span class="pd-chart__val">11</span></span></div>
    <div class="pd-chart__row" role="row" title="HESCO (Hyderabad): 10.6 hours a day"><span role="rowheader">HESCO <small>Hyderabad</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 10.6"></span><span class="pd-chart__val">10.6</span></span></div>
    <div class="pd-chart__row" role="row" title="QESCO (Quetta): 10 hours a day"><span role="rowheader">QESCO <small>Quetta</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 10"></span><span class="pd-chart__val">10</span></span></div>
    <div class="pd-chart__row" role="row" title="K-Electric (Karachi): 8.52 hours a day"><span role="rowheader">K-Electric <small>Karachi</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 8.52"></span><span class="pd-chart__val">8.52</span></span></div>
    <div class="pd-chart__row" role="row" title="IESCO (Islamabad): 2.5 hours a day"><span role="rowheader">IESCO <small>Islamabad</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 2.5"></span><span class="pd-chart__val">2.5</span></span></div>
    <div class="pd-chart__row" role="row" title="SEPCO (Sukkur): 2.3 hours a day"><span role="rowheader">SEPCO <small>Sukkur</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 2.3"></span><span class="pd-chart__val">2.3</span></span></div>
    <div class="pd-chart__row" role="row" title="MEPCO (Multan): 0.7 hours a day"><span role="rowheader">MEPCO <small>Multan</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 0.7"></span><span class="pd-chart__val">0.7</span></span></div>
    <div class="pd-chart__row" role="row" title="LESCO (Lahore): 0.5 hours a day"><span role="rowheader">LESCO <small>Lahore</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 0.5"></span><span class="pd-chart__val">0.5</span></span></div>
    <div class="pd-chart__row" role="row" title="GEPCO (Gujranwala): 0.22 hours a day"><span role="rowheader">GEPCO <small>Gujranwala</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__bar" style="--v: 0.22"></span><span class="pd-chart__val">0.22</span></span></div>
    <div class="pd-chart__row pd-chart__row--nil" role="row" title="FESCO (Faisalabad): nil reported"><span role="rowheader">FESCO <small>Faisalabad</small></span><span class="pd-chart__track" role="cell"><span class="pd-chart__val">nil reported</span></span></div>
  </div>
  <p class="pd-chart__note">Source: NEPRA Performance Evaluation Reports, section 3.6. FY 2023-24 is July 2023 to June 2024.</p>
</figure>

IESCO reported 2.5 hours a day to NEPRA for the year, while its own published schedules run from 2 to 12 hours a day. Roshni puts the two side by side.

### Walkthrough

<div class="project-video">
  <iframe src="https://www.loom.com/embed/da4a6702b5be4f41892cdfb17e42f720" title="Roshni walkthrough" loading="lazy" allowfullscreen></iframe>
</div>
