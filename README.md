# InsightFlow AI

Browser-based spreadsheet exploration with automatic field detection, interactive business views, and exportable reports.

![InsightFlow AI social preview](assets/social-preview/insightflow-ai-social-preview.png)

[![Version](https://img.shields.io/badge/version-0.1.0-0f766e?style=flat-square)](package.json)
[![Status](https://img.shields.io/badge/status-active%20development-b45309?style=flat-square)](#known-limitations)
[![Framework](https://img.shields.io/badge/framework-Next.js%2016-111827?style=flat-square)](#technology-stack)
[![Language](https://img.shields.io/badge/language-TypeScript-2563eb?style=flat-square)](#technology-stack)

[Screenshot](#screenshot) | [Architecture](#architecture) | [Local Setup](#local-development) | [Privacy](SECURITY.md) | [Portfolio](https://itsmebillah.github.io/)

## Overview

InsightFlow AI turns CSV and Excel files into an interactive sales-analysis workspace without requiring a backend upload. It detects likely sales, profit, category, region, date, product, and customer columns; calculates summary indicators; and builds category, trend, regional, product, and customer views.

Despite the project name, the audited version uses deterministic browser-side analytics and does **not** call an AI service. AI-assisted interpretation is a possible future direction, not a current feature.

## Implemented Features

- Drag-and-drop CSV and Excel upload
- Browser-local workbook parsing with SheetJS
- Flexible column-name detection for common sales datasets
- Region, category, date, search, and metric filters
- Sales, orders, average sales, profit margin, and growth indicators
- Category, trend, region, top-product, and top-customer visualizations
- Sortable, paginated dataset preview
- Category drill-down into matching source rows
- CSV, Excel, and PDF export
- Responsive dashboard shell with theme controls

## Screenshot

![InsightFlow upload and dashboard workspace](assets/screenshots/insightflow-upload.png)

The screenshot shows the empty upload state. Repository assets intentionally contain no customer or production sales data.

## Architecture

```mermaid
flowchart LR
    File[CSV or Excel file] --> Browser[Browser File API]
    Browser --> Parser[SheetJS parser]
    Parser --> Rows[Typed row records]
    Rows --> Filters[Search and filters]
    Filters --> Metrics[Deterministic KPI aggregation]
    Metrics --> Charts[Recharts visualizations]
    Filters --> Table[Sortable data preview]
    Charts --> Export[CSV, Excel, and PDF export]
    Table --> Export
```

Uploaded files remain in browser memory. The application has no database, server upload route, authentication layer, or AI API integration in the current revision.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4, Radix/shadcn primitives |
| Spreadsheet parsing | SheetJS (`xlsx`) |
| Visualization | Recharts |
| Export | jsPDF, html2canvas, FileSaver |
| Quality | ESLint, strict TypeScript, Next.js production build |

## Repository Structure

```text
app/                  Next.js layout, page, styles, and metadata
components/           Upload workspace, navigation, theme, and UI primitives
lib/parser.ts         Typed workbook-to-row parsing boundary
lib/utils.ts          Shared class-name utilities
assets/screenshots/   Curated application captures
assets/social-preview/Repository preview artwork
public/               Framework-provided static assets
```

## Local Development

```powershell
git clone https://github.com/itsmebillah/InsightFlowAi.git
Set-Location InsightFlowAi
npm ci
npm run dev
```

Open `http://localhost:3000`, then upload a CSV or XLSX file containing headers and data rows.

## Verification

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

The audited revision passes all three checks. Automated unit and browser tests are not yet included.

## Data Expectations

InsightFlow detects columns by partial header matches. Common recognized concepts include:

- sales, revenue, or amount
- profit or income
- category or segment
- region, country, or state
- product and customer names
- order date or date

Unrecognized fields remain visible in the table but may not participate in metrics. Validate calculated results before using an export for business decisions.

## Privacy

The current implementation processes files in the browser and does not transmit them to an application backend. Browser extensions, hosting infrastructure, and future integrations can change the practical privacy boundary, so review [SECURITY.md](SECURITY.md) before using sensitive data.

## Known Limitations

- No automated test suite or schema-level validation is present.
- Column detection is heuristic and can choose the wrong field in ambiguous datasets.
- Profit and growth calculations assume compatible numeric/date inputs.
- Currency, locale, time zone, and unit semantics are not governed.
- Large workbooks can consume significant browser memory.
- Navigation items outside the overview are currently presentation elements rather than separate routes.
- The package audit reports unresolved dependency advisories that require controlled review.
- No AI interpretation is implemented in the current version.

## Roadmap

- Add sample datasets and calculation-focused unit tests
- Add import validation, mapping confirmation, and data-quality feedback
- Split the upload workspace into focused analysis modules
- Add accessibility and responsive browser coverage
- Add governed currency, locale, and date handling
- Evaluate opt-in AI explanations only after privacy and data-transfer controls exist

## Contributing and License

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before changing parsing, calculations, exports, or future external integrations. No open-source license is currently declared; the source is publicly visible, but reuse rights are not granted until a license is added by the repository owner.

---

**Md. Masum Billah** | Data Analyst, Automation Developer, and Business Intelligence Specialist

[Portfolio](https://itsmebillah.github.io/) | [GitHub](https://github.com/itsmebillah) | [Email](mailto:itsmbillah@gmail.com) | [Documentation](README.md) | [Related: Sales Intelligence Platform](https://github.com/itsmebillah/Sales-Dashboard)
