# FileSure | Company Intelligence Dashboard

A responsive corporate intelligence dashboard that transforms inconsistent corporate filing records into an understandable financial and organizational story.

## Live Demo

[View deployed application]
(https://filesure-company-story-ruby.vercel.app/)

## Project Overview

This application analyzes the fictional filing history of Tarangini Packaging Private Limited from 2016 to 2025. It presents financial performance, corporate milestones and data quality findings through an interactive interface.

## Features

- Company overview with key financial indicators.
- Interactive revenue and profit visualization.
- Year-by-year financial performance analysis.
- Chronological corporate event timeline.
- Filterable data integrity report.
- Traceable filing history.
- Responsive desktop and mobile layouts.
- Tab-based navigation without page reloads.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Type safety |
| Vite | Development and production builds |
| Tailwind CSS | Responsive styling |
| Recharts | Financial visualization |
| Lucide React | Interface icons |
| Vercel | Application deployment |

## Project Architecture

```text
filesure-company-story/
├── public/
│   └── filings.json
├── src/
│   ├── components/
│   │   └── Dashboard.tsx
│   ├── types/
│   │   └── company.ts
│   ├── utils/
│   │   └── dataProcessor.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── ai-chats/
├── package.json
└── README.md
```

The application separates data processing, type definitions and presentation logic to improve maintainability.

## Data Processing Strategy

The original JSON dataset remains unchanged. A dedicated processing module normalizes and analyzes records before passing them to the dashboard.

| Data issue | Handling strategy |
|---|---|
| Duplicate filing | Identical records are deduplicated |
| Mixed date formats | Standardized to YYYY-MM-DD |
| Mixed financial units | Converted to Indian rupees |
| Revised accounts | Revised statement prioritized; original retained |
| Missing FY 2020–21 | Represented as unavailable rather than zero |
| Loan chronology conflict | Flagged for manual verification |
| Unusual revenue movements | Flagged without modifying reported figures |

## Data Processing Results

- Original filing records: 19
- Unique filing records: 18
- Financial year entries: 9
- Missing financial years: 1
- Data integrity findings: 8
- Resolved findings: 4
- Findings requiring review: 3
- Missing data findings: 1

## Running Locally

Clone the repository:

```bash
git clone https://github.com/Reema-Sureya/filesure-company-story.git
cd filesure-company-story
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Generate a production build:

```bash
npm run build
```

## AI-Assisted Development

AI assistance was used for architecture planning, TypeScript implementation, data normalization, interface development, debugging and deployment guidance.

The development process involved iterative testing, identifying dependency and configuration issues, refining the interface and implementing tab-based navigation.

AI conversation records are maintained in the `ai-chats/` directory.

## Limitations

- The application uses a static fictional dataset.
- Anomaly detection uses configurable threshold-based rules rather than statistical models.
- Loan relationships are inferred using lender and amount because unique loan identifiers are unavailable.
- Missing financial information is not estimated.
- Navigation is state-based and does not provide individual URLs for each tab.

## Disclaimer

This project uses fictional company information supplied for assessment purposes. It does not represent an actual company or provide investment advice.