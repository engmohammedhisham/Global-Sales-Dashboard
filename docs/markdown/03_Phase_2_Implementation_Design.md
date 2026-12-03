![Global Sales Dashboard — Neon Red Theme](../../assets/neon_header.svg)

# Phase 2 — Implementation Design

**Project:** Global Sales and Performance Dashboard  
**Course:** DSAI 203 — Data Integration and Visualization  
**Dataset:** Global Superstore workbook (`Orders`, `Returns`, `People`)  
**Application stack:** Python, SQLite, Flask, HTML, CSS, JavaScript, amCharts 5  
**Additional component:** Supervised Machine Learning model

[Open the matching PDF](../pdf/Global_Sales_Phase_2_Implementation_Design_Neon.pdf)

> This document is an implementation plan. It does not claim that the database, dashboard, model, or remote deployment have already been completed.

## 1. Implementation Objective and Requirements

The objective is to transform the approved design into a working, data-driven web dashboard. The application will import and prepare the selected workbook, store prepared data in SQLite, expose chart-ready data through a Flask backend hosted on a remote server, and render the charts using amCharts 5.

### Requirements from the official project brief

- Dashboard visualizations must use amCharts.
- Enterprise data must be provided through a remote server.
- Static Excel tables are an allowed data source; using a database is an additional advantage.
- Flask may be used for the web application and SQLite may be used as the database.
- The visualization layer must use amCharts only.
- Final submission includes a PDF report and a running application. Application source code, `how_to_run.doc`, and discussion with the TAs are also required.

### Project implementation decisions

- Python handles data inspection, cleaning, transformation, database operations, metric calculations, and Flask.
- SQLite stores the prepared data and supports repeatable analytical queries.
- Flask exposes chart-ready data through JSON API endpoints from the remote server.
- JavaScript initializes amCharts 5 and loads the API response.
- HTML and CSS provide the dashboard structure and visual layout.
- The six charts in the approved Chart Selection document will be implemented.
- Machine Learning is an additional project objective; it does not replace any required dashboard component.

The official brief does not prescribe a fixed number of charts. Six charts are the selected project scope.

## 2. System Architecture and Data Flow

```text
Global Superstore Excel Workbook
              |
              v
Python: Inspection, Cleaning, Integration
              |
              v
         SQLite Database
              |
              v
        Flask JSON API
              |
              v
       JavaScript Frontend
              |
              v
          amCharts 5
              |
              v
     Interactive Dashboard

Prepared Data ---> Machine Learning Pipeline ---> Evaluated Model
```

| Layer | Technology | Responsibility |
|---|---|---|
| Source | Excel workbook | Preserve the original workbook and read Orders, Returns, and People. |
| Data processing | Python / pandas | Inspect fields, validate records, clean, transform, and prepare analytical data. |
| Storage | SQLite | Store structured data and support analytical queries. |
| Backend | Flask | Query the database and return chart datasets as JSON. |
| Frontend | HTML / CSS / JavaScript / amCharts 5 | Render the dashboard and update charts from API data. |
| Deployment | Remote server | Host the application and API for the final demonstration. |

## 3. Data Integration and Processing

The workbook contains:

- Orders: 51,290 transaction-line records and 24 columns.
- Returns: 1,173 rows and 1,172 distinct returned Order IDs.
- People: 13 region-to-person records.
- Order Date coverage: 1 January 2011 to 31 December 2014.

### Planned processing steps

1. Load the workbook using pandas and inspect sheet names, columns, data types, row counts, and sample records.
2. Check missing values, duplicate records, invalid dates, inconsistent labels, and unexpected numeric values.
3. Convert Order Date and Ship Date to valid date types.
4. Preserve original source fields and document renamed fields in the Data Dictionary.
5. Validate Sales, Quantity, Discount, Profit, and Shipping Cost.
6. Match Orders and Returns using Order ID. Use distinct returned Order IDs for return-rate calculations.
7. Resolve the `United States` / `US` market-label difference by matching Order ID and taking Market from Orders.
8. Keep the cleaning process reproducible.

### Data interpretation rules

- There is no explicit currency field. Values must be labelled **source units** unless currency is independently verified.
- There is no Branch field. Country, Market, and Region must retain their original meanings.
- The supplied Profit field must not be relabelled Gross Profit or Net Profit.
- Discount is a rate, not a total discount amount.
- No unit cost or exchange-rate values will be invented.

## 4. SQLite Database Design

The database design will reflect the fields actually available in the workbook.

| Table | Suggested fields | Purpose |
|---|---|---|
| `orders` | `row_id`, `order_id`, `order_date`, `ship_date`, `ship_mode`, `customer_id`, `customer_name`, `segment`, `city`, `state`, `postal_code`, `country`, `market`, `region`, `order_priority` | Order-level and geographic/customer information. Source Row ID identifies a transaction line; repeated Order IDs are allowed at line level. |
| `order_items` | `row_id`, `order_id`, `product_id`, `category`, `sub_category`, `product_name`, `sales`, `quantity`, `discount`, `profit`, `shipping_cost` | Product and numeric measures associated with each order line. |
| `returns` | `return_id`, `order_id`, `returned`, `source_market` | Return records. Distinct Order IDs are used for return-rate calculations. |
| `people` | `region`, `person` | Region-to-person mapping. |

### Database integrity and validation

- Define primary keys for stored records.
- Use suitable foreign keys for relationships between order headers, order lines, and returns.
- Enable foreign-key enforcement with `PRAGMA foreign_keys = ON`.
- Check duplicate identifiers, missing relationships, invalid dates, non-positive quantities, and invalid numeric values.
- Add indexes for common joins and filters such as Order ID, Order Date, Country, Market, Region, Category, and Product ID.
- Compare row counts and key aggregates between the source workbook and SQLite after import.

The exact physical schema may be adjusted if source validation reveals duplicate or inconsistent records. Any adjustment must preserve the source meaning and be documented.

## 5. Analytical Queries and Chart Data

The chart datasets will be generated from SQL aggregation queries. The browser receives aggregated values from Flask as JSON; final business totals are not hard-coded in JavaScript.

| ID | Chart | Fields / aggregation | Purpose |
|---|---|---|---|
| 1 | Monthly Sales Trend — Line | Order Date grouped by month; `SUM(Sales)` | Show the monthly sales trend. |
| 2 | Top 10 Countries by Sales — Horizontal Bar | Country; `SUM(Sales)`; descending top 10 | Rank countries by Sales. |
| 3 | Sales Contribution by Category — Donut | Category; `SUM(Sales)`; percentage of total | Show each category's share of Sales. |
| 4 | Top 10 Products by Sales — Horizontal Bar | Product Name / Product ID; `SUM(Sales)`; top 10 | Rank the highest-selling products. |
| 5 | Sales and Profit by Market — Clustered Column | Market; `SUM(Sales)`; `SUM(Profit)` | Compare Sales and Profit by Market. |
| 6 | Discount vs. Profit — Scatter | Discount and Profit at transaction-line level | Explore association between discount rate and Profit. |

### Supporting dashboard metrics

- **Total Sales:** `SUM(Sales)`.
- **Total Profit:** `SUM(Profit)`, preserving the source field's meaning.
- **Distinct Orders:** `COUNT DISTINCT Order ID`.
- **Return Rate:** distinct returned Order IDs divided by distinct Order IDs, matching Returns and Orders using Order ID.

No currency conversion will be applied because the workbook has no currency or historical exchange-rate field. Monetary labels will use source units.

## 6. Flask API and Frontend Integration

The Flask application will expose:

```http
GET /api/dashboard-data
```

The endpoint will query SQLite and return one JSON object containing the six chart datasets and supporting KPIs.

### Planned JSON contract

```json
{
  "monthly_sales": [
    {"month": "2011-01", "sales": 0}
  ],
  "top_countries": [
    {"country": "Country", "sales": 0}
  ],
  "category_share": [
    {"category": "Category", "sales": 0, "share_pct": 0}
  ],
  "top_products": [
    {"product_id": "ID", "product_name": "Product", "sales": 0}
  ],
  "market_performance": [
    {"market": "Market", "sales": 0, "profit": 0}
  ],
  "discount_profit": [
    {"discount": 0, "profit": 0, "category": "Category"}
  ],
  "kpis": {
    "total_sales": 0,
    "total_profit": 0,
    "distinct_orders": 0,
    "return_rate": 0
  }
}
```

The values above illustrate the response shape only. Actual numeric values must come from database queries. Keep field names consistent between Flask and JavaScript.

### Frontend implementation rules

- Use amCharts 5 for all six visualizations.
- Keep chart initialization code organized in JavaScript files.
- Use API data as the chart source.
- Display loading, empty-data, and API-error states.
- Use tooltips, readable axis labels, and legends where useful.
- If global filters are implemented, pass selected values to Flask and refresh the relevant datasets.

## 7. Machine Learning Component

The Machine Learning component will be developed after data inspection and exploratory analysis.

### Proposed workflow

1. Define a business prediction question. Candidate regression targets include Sales or Profit at transaction-line level.
2. Select available features, potentially including Quantity, Discount, Category, Sub-Category, Segment, Country, Market, Region, Ship Mode, and date-derived features.
3. Exclude identifiers and features that cause target leakage.
4. Prepare categorical and numerical features with an appropriate preprocessing pipeline.
5. Use a time-aware train/test split based on Order Date where suitable.
6. Train a simple baseline model first.
7. Compare suitable regression models.
8. Evaluate using MAE, RMSE, and R²; inspect residuals and prediction errors.
9. Save the selected model and preprocessing pipeline.
10. Document how predictions can be reproduced.

The target, final feature set, and algorithm are not finalized here. The model must not be presented as reliable unless test results support that claim.

### Possible integration

If the model provides useful predictions, it may be exposed through a separate Flask endpoint and shown in a dedicated dashboard section. This is an enhancement and must not delay the required six charts, database, or remote application.

## 8. Testing, Validation, and Remote Deployment

| Test area | Acceptance criteria |
|---|---|
| Source import | Imported sheet and row counts reconcile with the source workbook. |
| Data quality | Missing values, duplicates, invalid dates, and invalid numeric values are reported and handled using documented rules. |
| SQLite | Database can be recreated; key relationships and indexes work; queries return expected results. |
| Metric validation | Python and SQL aggregates agree on selected test cases and totals. |
| API | `GET /api/dashboard-data` returns valid JSON with expected keys and numeric values. |
| Charts | All six charts render from API data and match the corresponding SQL query results. |
| ML model | Training/test split is reproducible; metrics are recorded; target leakage is checked. |
| Remote server | Application can be opened and demonstrated from the remote server, not localhost only. |

### Deployment plan

1. Prepare Flask for production execution on a remote host.
2. Store the SQLite database persistently on the server and create a backup procedure.
3. Configure the remote server so the dashboard and API are accessible.
4. Document environment setup, dependencies, database initialization, server startup, and amCharts loading method in `how_to_run.doc`.
5. Test the deployed application from a separate browser session.

## 9. Implementation Files and Final Deliverables

Planned project organization:

```text
Global_Sales_Dashboard/
├── data/
│   ├── raw/
│   └── processed/
├── database/
├── notebooks/
├── src/
│   ├── data/
│   ├── features/
│   └── models/
├── templates/
├── static/
│   ├── css/
│   └── js/
│       └── charts/
├── models/
├── tests/
├── reports/
├── docs/
├── app.py
├── requirements.txt
└── how_to_run.doc
```

### Expected deliverables

- **SQLite database:** prepared tables, keys, constraints, and validated records.
- **Python source:** import, validation, metric calculation, database setup, data access, and Flask files.
- **Dashboard source:** HTML, CSS, and JavaScript files implementing the six amCharts 5 charts.
- **API:** remote `GET /api/dashboard-data` endpoint returning the agreed JSON contract.
- **Screenshots:** individual chart screenshots and a full dashboard screenshot.
- **how_to_run.doc:** setup, database, server, and amCharts loading instructions.
- **PDF report:** project, charts, layout, data snapshots, commented source code, and suggested future work.

### Suggested future work

- Role-based access for regional, country, branch, and product managers.
- Scheduled data refresh and automated database backups.
- Advanced date comparisons and anomaly detection.
- Forecasting improvements after a sufficiently reliable time series is prepared.

Screenshots, measured performance, final model results, and deployment evidence will be added only after implementation and verification.

## 10. Reference Documents

1. Official DSAI 203 Final Project (Fall 2026) brief.
2. `Global_Sales_Project_Design.pdf`.
3. `Global_Sales_Chart_Selection_and_Design_Rationale.pdf`.
4. Global Superstore workbook supplied for the project.

