---
title: "Keystone"
meta_title: "Keystone: an open-source supply-chain radar"
description: "A supply-chain radar over 4.5 billion GitHub events: finds the open-source projects many packages depend on and shows where they are under strain, with every figure traced back to its export."
date: 2026-12-25T10:00:00Z
weight: 2
image: "/images/projects/keystone/keystone.jpg"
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

* **Sources:** GH Archive (hourly GitHub events), ecosyste.ms (packages to repositories) and OSV (known vulnerabilities).
* **Production:** GitHub Actions calls one Python CLI. Ingest runs every 6 hours, then a daily publish runs the DuckDB rollup, the dbt warehouse, data contracts, scoring and site exports.
* **Showcase:** the same data replayed through Redpanda and Flink into Iceberg, read back by Spark and DuckDB, with Airflow, OpenLineage, Marquez and DataHub.
* **Cloud at no cost:** BigQuery sandbox and Databricks Free Edition.
* **Site:** a static Next.js export on GitHub Pages that validates every export against its JSON Schema.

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
