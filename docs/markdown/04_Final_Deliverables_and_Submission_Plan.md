![Global Sales Dashboard — Neon Red Theme](../../assets/neon_header.svg)

# Final Deliverables & Submission Plan

**Project:** Global Sales and Performance Dashboard  
**Course:** DSAI 203 — Data Integration and Visualization  
**Project workflow:** Design Phase → Implementation Phase → Final Submission

[Open the matching PDF](../pdf/Global_Sales_Final_Deliverables_and_Submission_Plan_Neon.pdf)

> This document does not introduce a third official project phase. It organizes the final evidence and files required after the Design and Implementation work is complete.

## 1. Official Project Deliverables

According to the official project brief, the two main deliverables are a **PDF Report** and a **Running Application**. The application source code, `how_to_run.doc`, and readiness for discussion with the TAs are also required.

| Deliverable | What must be submitted | Evidence status |
|---|---|---|
| PDF Report | Project, chart, and layout details; individual chart snapshots; full dashboard snapshot; commented dashboard source code; data snapshots as tables; suggested future work. | Assemble after implementation. |
| Running Application | Working dashboard using amCharts and data provided through a remote server. | Test on the remote server. |
| Application Source Code | Complete application files submitted through the course dashboard. | Final source folder / ZIP. |
| `how_to_run.doc` | Text document explaining how to set up and run the application. | Prepare after runtime setup is finalized. |
| TA Discussion | Ability to explain design, database, data flow, charts, and implementation. | Prepare using the final working version. |

### Grading breakdown stated in the official brief

| Grading item | Marks | What must be demonstrated |
|---|---:|---|
| Design Quality | 4 | Clear project definition, appropriate chart choices, and justified dashboard layout. |
| Implementation + Discussion | 8 | Working application and ability to explain how it operates. |
| Database (SQLite) | 4 | A functioning SQLite database integrated with the application. |
| Documentation quality (PDF contents) | 4 | Complete and clear report with required evidence and explanations. |

These marks are transcribed from the official project brief; this document does not add new grading criteria.

## 2. Final PDF Report — Recommended Structure

| Order | Report section | Content |
|---:|---|---|
| 1 | Cover Page | Project title, course, institution, author details as required by the course format, and submission date. |
| 2 | Project Description | Client scenario, dashboard users, available data, sources, and business questions. |
| 3 | Dataset and Data Preparation | Workbook sheets, source snapshots, Data Dictionary, data types, cleaning decisions, validation checks, and limitations. |
| 4 | Chart Design | For each chart: title, type, colors, axes, legend, business question, display behavior, and selection rationale. |
| 5 | Dashboard Layout | Full layout screenshot, placement rationale for charts and controls, and possible design criticisms with responses. |
| 6 | Database and Data Flow | SQLite schema, table snapshots, relationships, data import, Flask API, and remote data flow. |
| 7 | Implementation | Application screenshots, implemented features, and commented dashboard source code. |
| 8 | Testing and Validation | Test cases, expected and actual results, chart-to-database checks, and remote-server verification. |
| 9 | Machine Learning (Additional Component) | If implemented: prediction target, features, preprocessing, model, evaluation results, and limitations. Clearly distinguish it from core dashboard requirements. |
| 10 | Suggested Future Work | Realistic improvements not included in the delivered version. |

The final report must be assembled after implementation. Do not insert planned screenshots, invented test results, or source code that has not actually been used.

## 3. Required Screenshots and Data Evidence

The professor explicitly requests snapshots of individual charts, the complete dashboard layout, and the provided data as tables.

| Evidence ID | Required evidence | Capture condition |
|---|---|---|
| DATA-01 | Orders sheet snapshot | Show column headers and a readable sample of source rows. |
| DATA-02 | Returns sheet snapshot | Show source columns and sample return records. |
| DATA-03 | People sheet snapshot | Show the Region-to-Person mapping. |
| DB-01 | SQLite table/schema evidence | Show created tables, key relationships, and representative records. |
| CHART-01 | Monthly Sales Trend | Completed chart with title, axes, and readable date labels. |
| CHART-02 | Top 10 Countries by Sales | Completed ranked horizontal bar chart. |
| CHART-03 | Sales Contribution by Category | Category names and values/percentages. |
| CHART-04 | Top 10 Products by Sales | Ranked products and readable labels. |
| CHART-05 | Sales and Profit by Market | Both series and their legend. |
| CHART-06 | Discount vs. Profit | Axes and a useful distribution of points. |
| DASH-01 | Complete dashboard layout | Full dashboard at readable resolution. |
| APP-01 | Remote application running | Application opened from the remote server URL. |

### Data snapshot rules

- Keep source snapshots readable.
- Show column names and representative rows.
- Use actual workbook data or actual database tables.
- If a table is too large, show a representative sample and state the total row count.
- Do not present generated or illustrative values as if they came from the original workbook.

## 4. `how_to_run.doc` — Required Contents

The professor asks for a text file named `how_to_run.doc`. It should contain concise, reproducible instructions.

| Section | Information to provide |
|---|---|
| 1. Prerequisites | Required Python version, browser, and other required software. |
| 2. Project Setup | How to extract the project and open the project directory. |
| 3. Environment | How to create/activate the virtual environment and install requirements. |
| 4. Database | How to create or initialize SQLite and load the data. |
| 5. amCharts | Whether amCharts is loaded through CDN or standalone files, and any required setup. |
| 6. Run Application | Exact command to start Flask and the local test URL. |
| 7. Remote Application | Remote URL and any required server startup/service information. |
| 8. Troubleshooting | Common startup, database, API, or chart-loading issues. |

Do not finalize `how_to_run.doc` until the actual commands, database setup, and remote server configuration have been tested.

## 5. Final Submission Checklist

### Design documentation

- [ ] Project title, client scenario, users, data sources, and business questions are documented.
- [ ] Each chart has a type, title, colors, axes, legend, question, display behavior, and rationale.
- [ ] Dashboard layout and possible design criticisms are explained.

### Implementation

- [ ] Dashboard charts use amCharts 5 only.
- [ ] Data is served through a remote server.
- [ ] Flask and SQLite are integrated.
- [ ] Chart values come from actual data/API queries rather than hard-coded final values.
- [ ] The running application is tested outside localhost.

### PDF report

- [ ] Individual chart screenshots are included.
- [ ] Complete dashboard screenshot is included.
- [ ] Source-data snapshots are shown as tables.
- [ ] Commented dashboard source code is included.
- [ ] Suggested future work is included.

### Application handover

- [ ] Complete source code is ready for course-dashboard submission.
- [ ] `how_to_run.doc` is complete and tested.
- [ ] The application can be demonstrated and explained to the TAs.

Machine Learning is an additional component in this project workflow. Its training, evaluation, and results should be documented if completed, but it does not replace any stated dashboard deliverable.

## 6. Documentation Folder Organization

```text
Global_Sales_Dashboard/
└── docs/
    ├── markdown/
    │   ├── 01_Project_Design.md
    │   ├── 02_Chart_Selection_and_Design_Rationale.md
    │   ├── 03_Phase_2_Implementation_Design.md
    │   ├── 04_Final_Deliverables_and_Submission_Plan.md
    │   └── README.md
    └── pdf/
        ├── Global_Sales_Project_Design.pdf
        ├── Global_Sales_Chart_Selection_and_Design_Rationale.pdf
        ├── Global_Sales_Phase_2_Implementation_Design_Individual.pdf
        └── Global_Sales_Final_Deliverables_and_Submission_Plan.pdf
```

## 7. Source Basis

Official source: *Final Project (Fall 2026) — Data Integration and Visualization (DSAI 203)*. This document follows the stated Design Phase, Implementation Phase, Deliverables, and Grading sections.

The Machine Learning documentation item is marked as an additional project objective, not an official requirement in that brief.

