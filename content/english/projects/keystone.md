---
title: "Keystone"
meta_title: "Keystone: an open-source supply-chain radar"
description: "A supply-chain radar over 4.5 billion GitHub events: finds the open-source projects many packages depend on and shows where they are under strain, with every figure traced back to its export."
date: 2026-12-25T10:00:00Z
weight: 2
image: "/images/projects/keystone/keystone-dark.jpg"
website: "https://azzammasood.github.io/keystone-site/"
categories: ["Data Engineering", "Open Source", "Supply Chain"]
author: "Ahmad Uzzam Masood"
tags: ["Python", "DuckDB", "dbt", "GitHub Actions", "Apache Iceberg", "Next.js", "TypeScript", "Cloudflare Workers"]
draft: false
---

### The Problem

Modern software rests on open-source projects that few people look at.

* Thousands of packages can depend on one repository.
* Its maintenance can thin out quietly: fewer active maintainers, slower reviews, open vulnerabilities.
* The signs are public, but spread across GitHub activity, package registries and advisory databases.

### The Solution

**Keystone** asks which open-source projects the world quietly depends on, and which are fragile. A keystone is a project many packages rest on.

* **Radar:** critical repositories ranked by signs of strain, with the coverage behind each score.
* **Why is this flagged:** exact signal shares and what would change the result.
* **Ask the radar:** a question in plain words. Every number in the answer comes from a query, never from a model.
* **Incident Atlas:** OSV advisories labelled by incident type, kept only when two models agree and the quoted evidence matches.
* **Dependency gate:** a read-only MCP server for coding agents and an Action that comments on new dependencies in a pull request.

The scores are signals to look closer, never predictions. Only repositories and packages are published, never people.

### Architecture

<figure class="pd-arch">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap">
<div class="pd-arch__scroll"><svg viewBox="0 0 760 500" role="img" aria-labelledby="keystone-arch-title keystone-arch-desc" xmlns="http://www.w3.org/2000/svg"><title id="keystone-arch-title">Keystone architecture</title><desc id="keystone-arch-desc">GH Archive, OSV and ecosyste.ms feed scheduled GitHub Actions jobs, which publish scored exports and a static site to GitHub Pages. The visitor's browser reads them, and questions go through a Cloudflare Worker to free language models. A showcase stack of Redpanda, Flink, Iceberg and Spark runs locally.</desc><path class="sk" d="M16.8 30.3C80.6 29.8 141.0 30.5 200.6 30.1"/><path class="sk" d="M200.6 28.3C197.6 77.0 197.5 132.7 200.9 180.0"/><path class="sk" d="M205.1 182.0C142.9 180.7 77.0 177.1 18.1 178.1"/><path class="sk" d="M18.6 181.9C17.2 131.6 19.6 81.2 20.1 28.6"/><path class="sk" d="M17.0 30.7C77.8 28.7 143.9 33.0 203.5 30.9"/><path class="sk" d="M199.2 25.8C198.7 75.6 201.6 130.3 201.5 181.5"/><path class="sk" d="M205.0 181.5C139.0 178.3 81.5 179.8 20.1 179.5"/><path class="sk" d="M18.1 183.6C21.7 130.5 17.5 78.1 22.0 29.1"/><text class="sk-title" x="110.0" y="57">public sources</text><text class="sk-text" x="110.0" y="80">GH Archive</text><text class="sk-text" x="110.0" y="99">(GitHub events)</text><text class="sk-text" x="110.0" y="118">OSV advisories</text><text class="sk-text" x="110.0" y="137">ecosyste.ms</text><path class="sk" d="M206.3 103.9C225.4 101.7 250.0 101.7 268.3 102.8"/><path class="sk" d="M266.6 104.0C262.5 102.2 259.1 99.2 256.9 97.0"/><path class="sk" d="M270.1 104.3C263.7 107.2 259.9 106.1 260.1 109.2"/><path class="sk sk--hi" d="M273.2 24.2C342.9 20.5 418.0 21.0 485.1 20.1"/><path class="sk sk--hi" d="M482.2 19.4C482.5 76.0 483.2 133.3 486.0 189.9"/><path class="sk sk--hi" d="M487.3 189.6C415.5 185.9 348.1 189.9 274.9 186.6"/><path class="sk sk--hi" d="M279.1 192.9C276.2 137.3 280.3 77.1 277.7 18.3"/><path class="sk sk--hi" d="M273.0 24.0C343.1 23.2 414.9 23.9 486.4 21.1"/><path class="sk sk--hi" d="M482.6 20.0C481.4 73.8 484.4 135.7 484.5 189.0"/><path class="sk sk--hi" d="M488.8 186.7C414.5 186.6 345.3 185.4 274.6 187.4"/><path class="sk sk--hi" d="M278.3 189.4C277.2 136.9 280.9 77.4 278.8 20.4"/><text class="sk-title" x="381.0" y="49">GitHub Actions</text><text class="sk-text" x="381.0" y="72">ingest every 6 hours</text><text class="sk-text" x="381.0" y="91">DuckDB + dbt</text><text class="sk-text" x="381.0" y="110">data contracts</text><text class="sk-text" x="381.0" y="129">score, then export</text><path class="sk" d="M490.4 102.0C508.9 107.1 533.4 108.1 549.9 106.6"/><path class="sk" d="M551.9 107.0C547.8 107.2 543.1 102.5 543.6 102.2"/><path class="sk" d="M553.0 106.9C550.5 110.1 544.5 110.4 543.9 112.6"/><path class="sk" d="M558.6 31.3C621.6 30.4 682.4 29.3 742.4 30.5"/><path class="sk" d="M738.2 27.6C743.0 80.4 741.4 130.2 741.0 182.4"/><path class="sk" d="M742.7 181.5C680.1 181.5 617.6 180.6 559.9 178.8"/><path class="sk" d="M562.9 183.0C562.7 134.4 560.5 76.2 561.1 28.8"/><path class="sk" d="M557.7 28.5C621.8 31.0 681.3 32.4 741.2 30.7"/><path class="sk" d="M738.7 26.7C741.8 80.6 742.3 130.2 740.4 181.2"/><path class="sk" d="M741.4 180.0C684.6 182.1 621.7 182.7 559.0 178.5"/><path class="sk" d="M561.8 182.0C560.3 131.3 562.8 79.1 561.2 29.5"/><text class="sk-title" x="651.0" y="57">GitHub Pages</text><text class="sk-text" x="651.0" y="80">Next.js site</text><text class="sk-text" x="651.0" y="99">+ JSON exports</text><text class="sk-text" x="651.0" y="118">schema checked</text><path class="sk" d="M652.1 187.8C648.1 204.3 653.6 224.1 652.9 246.3"/><path class="sk" d="M651.2 247.3C650.7 240.6 655.0 236.6 658.4 235.0"/><path class="sk" d="M650.4 244.0C650.9 242.6 649.0 240.6 647.7 238.6"/><path class="sk" d="M559.8 254.7C619.2 254.1 678.7 255.8 742.9 254.6"/><path class="sk" d="M739.0 252.3C741.2 286.5 740.7 322.2 739.5 355.3"/><path class="sk" d="M744.8 350.2C685.2 353.3 618.2 351.7 560.6 353.8"/><path class="sk" d="M561.5 355.3C564.3 323.5 564.7 287.1 562.7 252.7"/><path class="sk" d="M560.0 257.4C620.2 257.3 679.9 258.4 744.1 258.1"/><path class="sk" d="M740.2 254.3C738.9 288.8 742.1 319.8 738.2 353.7"/><path class="sk" d="M743.2 353.2C682.5 349.2 622.2 349.4 561.3 350.6"/><path class="sk" d="M561.3 356.3C559.8 319.6 562.1 288.7 563.5 254.8"/><text class="sk-title" x="651.0" y="283">your browser</text><text class="sk-text" x="651.0" y="306">reads the files</text><path class="sk" d="M556.0 304.0C534.9 300.9 508.1 302.8 487.1 303.0"/><path class="sk" d="M488.6 302.1C493.2 304.2 493.2 305.0 499.0 309.3"/><path class="sk" d="M486.7 303.5C494.0 300.5 495.0 296.9 498.0 297.0"/><path class="sk" d="M554.5 301.9C553.7 302.3 547.0 302.1 544.8 298.4"/><path class="sk" d="M554.8 302.1C551.0 305.1 550.2 309.9 543.2 308.9"/><path class="sk" d="M293.4 255.7C358.6 258.4 420.1 254.9 480.6 256.5"/><path class="sk" d="M481.9 251.4C481.7 283.5 478.2 319.0 480.8 353.2"/><path class="sk" d="M482.4 352.5C418.9 353.4 355.4 352.1 294.9 350.7"/><path class="sk" d="M298.1 354.7C297.3 321.2 298.2 285.3 296.7 254.6"/><path class="sk" d="M295.6 256.1C358.8 256.7 422.4 254.4 483.1 257.4"/><path class="sk" d="M481.8 252.2C478.9 288.9 478.3 323.7 481.7 352.4"/><path class="sk" d="M481.9 353.0C419.8 349.6 359.7 351.5 297.3 350.4"/><path class="sk" d="M297.6 355.8C295.1 319.9 299.1 289.8 300.1 252.3"/><text class="sk-title" x="389.0" y="283">Cloudflare Worker</text><text class="sk-text" x="389.0" y="306">holds keys + limits</text><path class="sk" d="M290.0 303.1C268.2 303.8 243.9 300.8 222.3 302.0"/><path class="sk" d="M224.2 304.1C227.6 303.5 228.7 305.6 235.3 311.1"/><path class="sk" d="M225.9 302.2C224.5 304.9 230.1 301.9 232.7 298.3"/><path class="sk" d="M290.1 301.7C287.4 297.4 284.6 300.7 278.8 296.8"/><path class="sk" d="M291.1 301.6C285.0 301.8 283.7 302.8 282.2 308.9"/><path class="sk" d="M27.9 257.6C90.8 255.4 155.6 256.0 220.1 257.3"/><path class="sk" d="M214.9 254.8C217.5 288.0 217.9 320.1 217.7 355.7"/><path class="sk" d="M219.9 353.2C157.6 351.4 92.4 349.4 27.3 351.9"/><path class="sk" d="M27.8 354.4C30.8 322.4 28.4 290.0 30.7 253.3"/><path class="sk" d="M27.7 256.3C90.2 255.3 158.0 256.9 218.9 257.2"/><path class="sk" d="M218.1 250.9C216.7 287.8 214.5 320.1 214.0 352.7"/><path class="sk" d="M218.5 350.2C154.5 354.4 91.3 352.0 30.1 352.3"/><path class="sk" d="M32.2 355.6C31.9 319.1 30.6 288.9 28.0 255.9"/><text class="sk-title" x="123.0" y="283">free LLMs</text><text class="sk-text" x="123.0" y="306">Groq, OpenRouter</text><text class="sk-note" x="385" y="378">Ask the radar: the model only writes the query</text><path class="sk sk--dash" d="M155.5 401.9C301.9 402.0 455.8 399.4 604.0 401.7"/><path class="sk sk--dash" d="M600.1 399.4C599.2 423.8 600.9 452.3 599.0 479.0"/><path class="sk sk--dash" d="M602.1 473.9C454.6 473.3 302.8 477.5 157.5 477.7"/><path class="sk sk--dash" d="M161.1 477.0C162.9 455.6 157.4 428.5 159.7 399.9"/><text class="sk-title" x="380.0" y="429">on my laptop, to show it works</text><text class="sk-text" x="380.0" y="452">Redpanda → Flink → Iceberg → Spark</text></svg></div>
</figure>

* **Static by design:** the site and its exports are published to GitHub Pages, and every export is checked against its JSON Schema.
* **Also run once:** Airflow, OpenLineage, Marquez and DataHub locally, and BigQuery and Databricks on their free tiers.

### The Data

| What | Measured |
| --- | --- |
| History backfill | 4,574,059,729 events, 1,873.2 GB downloaded, 37.88 job hours |
| Parser, sample hours from 2011 to 2026 | 2,363,426 events, 0 quarantined |
| Package-to-repository match rate | 94.1% of critical PyPI and npm packages |
| One-day rollup | DuckDB 4.7 s, Spark 64.9 s, Flink 92.5 s |
| Cost | $0 |

### Limits

The score uses fixed rules that are not validated. In backtests on the event-stream, colors and faker, and xz incidents, none was flagged. The site says so, and shows partial or pending data instead of filling gaps.
