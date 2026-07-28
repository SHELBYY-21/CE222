---
name: implement-operations-overview
description: Implement the CE Empire Control Center Operations Overview page — sidebar, command bar, KPI row, MCP activity, security posture, requests table, change requests, and guidance. Use when building or revising the Overview dashboard.
---

# Implement Operations Overview

## Source of truth

Match structure and hierarchy in `references/operations-overview-mockup.html`. Follow design-system, governance, and accessibility rules.

## Shell

1. **Sidebar 256px:** brand (CE + “CE EMPIRE” / “CONTROL CENTER”), workspace switcher “Production Workspace”, primary nav (Overview → Audit Log), bottom nav (Security Center, Settings), user card (Admin Operator / Platform Owner / online).
2. Active nav: dark emerald background, slim green left border, bright white text.
3. **Top bar 72px:** breadcrumb `Control Center / Overview`, center search, Production env + live dot, notifications + badge, “Create Request”, profile.
4. Header: title “Operations Overview”, supporting sentence, “Export Audit Report” + “Run Health Check”.

## Content rows

1. **4 KPI cards:** MCP Server Status, Secure Data Access, Latest Deployment, Pending Change Requests — include status icons/text, secondary actions.
2. **8 + 4 grid:** MCP Tool Activity (chart, 1H/24H/7D/30D, legend, summary) + Security Posture (92/100, checklist, amber cert warning, Open Security Center).
3. **7 + 5 grid:** Recent MCP Requests table + Controlled Change Requests cards (review / draft / disabled-by-policy).
4. **Full width:** Operational Guidance — three concise cards with CTAs.

## Behavior

- Card hover: +2px elevate, brighter border
- Health check: button spinner → success toast with timestamp
- Security warning → right drawer
- Skeletons while loading charts/tables
- Responsive: icon rail (tablet), drawer + stacked KPIs + card-row tables (mobile)

## Sample table rows

Use the mockup’s realistic enterprise rows (tool names like `ce_query_financial_stats`) with green success chips and neutral policy chips. Never show secrets or raw financial records.
