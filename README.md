# Global Sales & Performance Dashboard


\


## Dashboard Preview

\<p align="center">   \<img src="docs/screenshots/dashboard.png" alt="Global Sales Dashboard Preview" width="100%"> \</p>

\<p align="center">   \<em>Interactive Global Sales & Performance Dashboard\</em> \</p>

An interactive retail analytics dashboard built with **Python, Flask, SQLite, JavaScript, and amCharts 5**. The dashboard explores sales performance across time, countries, markets, categories, and products. A transaction-line Sales prediction model is included as an additional component.

> **Project status:** The source code, SQLite database, six chart modules, screenshots, notebooks, and ML artifact are included. Static source checks and SQLite integrity checks have been completed. Full Flask runtime testing and remote-server verification remain pending until the application is run in its target environment.

## 1. Project Snapshot

| Item      | Verified project content                                      |
| --------- | ------------------------------------------------------------- |
| Course    | DSAI 203 — Data Integration and Visualization                 |
| Project   | Global Sales and Performance Dashboard                        |
| Dataset   | Global Superstore workbook (`data/raw/Global Superstore.xls`) |
| Database  | SQLite (`database/global_sales.db`)                           |
| Backend   | Flask JSON API                                                |
| Frontend  | HTML, CSS, JavaScript                                         |
| Charts    | amCharts 5                                                    |
| ML add-on | scikit-learn regression model predicting Sales per order line |

## 2. Dataset Summary

The SQLite database contains:

| Table         |   Rows | Purpose                                          |
| ------------- | -----: | ------------------------------------------------ |
| `orders`      | 25,035 | Unique Order IDs                                 |
| `order_lines` | 51,290 | Transaction-line records and analytical measures |
| `returns`     |  1,173 | Return records; 1,172 distinct Order IDs         |
| `people`      |     13 | Region-to-person mapping                         |

Date coverage: **2011-01-01 to 2014-12-31**. The data contains 147 countries, 7 markets, 13 regions, 3 categories, 17 sub-categories, 10,292 Product IDs, and 3,788 product names.

### Data interpretation rules

- The workbook does not identify a transaction currency. Monetary values are displayed in **source units**; do not label them USD or EGP.
- There is no Branch field. Country, Market, and Region retain their original meanings.
- `Profit` is the supplied measure; it is not relabelled Gross Profit or Net Profit.
- `Discount` is a rate, not a currency amount.
- Return rate uses distinct returned Order IDs divided by distinct Orders, preventing duplicate return rows from inflating the KPI.
- A source-data consistency check identified 659 Order IDs with variation in one or more order-header attributes across their transaction lines. These source records are retained; no arbitrary line deletion is performed.

## 3. Dashboard Features

### Global filters

- Start Date and End Date (inclusive)
- Market
- Region
- Category
- Segment
- Reset Filters

### KPIs

- Total Sales
- Total Profit
- Total Orders (distinct Order IDs)
- Return Rate (distinct returned Order IDs / distinct Order IDs)

### Six charts

|  # | Chart                          | Type              | Question                                                        |
| -: | ------------------------------ | ----------------- | --------------------------------------------------------------- |
|  1 | Monthly Sales Trend            | Line              | How does Sales change month by month?                           |
|  2 | Top 10 Countries by Sales      | Horizontal bar    | Which countries generate the highest Sales?                     |
|  3 | Sales Contribution by Category | Donut             | What share of Sales comes from each category?                   |
|  4 | Top 10 Products by Sales       | Horizontal bar    | Which product IDs generate the highest Sales?                   |
|  5 | Sales and Profit by Market     | Clustered columns | How do Sales and Profit compare across markets?                 |
|  6 | Discount vs. Profit            | Scatter           | How are discount rates associated with transaction-line Profit? |

The scatter API samples at most 1,200 points for browser rendering while returning the full population count separately.

## 4. Technology and Data Flow

```text
Global Superstore XLS
       |
       v
Jupyter / Python data inspection and preparation
       |
       v
SQLite database (orders, order_lines, returns, people)
       |
       v
Flask JSON API
       |
       v
JavaScript + amCharts 5
       |
       v
Interactive dashboard
```

The ML add-on loads a saved scikit-learn pipeline and uses the source workbook to populate input options. It predicts Sales for one transaction line, not monthly or annual revenue.

## 5. API Endpoints

| Method | Endpoint                | Purpose                                       |
| ------ | ----------------------- | --------------------------------------------- |
| GET    | `/`                     | Dashboard page                                |
| GET    | `/api/health`           | Database connectivity and table counts        |
| GET    | `/api/filters`          | Available dates and filter options            |
| GET    | `/api/dashboard`        | KPIs and five aggregated chart datasets       |
| GET    | `/api/discount-profit`  | Discount/Profit scatter sample and full count |
| GET    | `/api/ml/model-info`    | ML model status and metadata                  |
| GET    | `/api/ml/options`       | Dropdown options for prediction form          |
| POST   | `/api/ml/predict-sales` | Predict Sales for one order line              |

## 6. Local Setup — Windows PowerShell

Requirements: Python 3.11 recommended, VS Code, a modern browser, and internet access for amCharts 5 CDN assets.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000/`.

Check:

- `http://127.0.0.1:5000/api/health`
- `http://127.0.0.1:5000/api/filters`
- `http://127.0.0.1:5000/api/dashboard`

See [`how_to_run.md`](how_to_run.md) for the full Windows and Linux instructions.

## 7. Remote Deployment

A WSGI entry point (`wsgi.py`), `Procfile`, and `requirements-server.txt` are included. On a Linux host with persistent storage mounted at the project directory:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-server.txt
gunicorn --workers 2 --threads 4 --timeout 120 --bind 0.0.0.0:$PORT wsgi:app
```

The SQLite file must remain on persistent storage at `database/global_sales.db`. Configure HTTPS and the host's firewall/reverse proxy. Do not use Flask's development server or `debug=True` in production.

**Remote deployment has not been verified** because no target host URL or server access details were supplied.

## 8. Machine Learning Add-on

Target: `Sales` for one transaction line. The selected model is `HistGradientBoostingRegressor` inside a scikit-learn preprocessing pipeline.

| Metric | HistGradientBoosting | Random Forest |
| ------ | -------------------: | ------------: |
| MAE    |              146.732 |       151.969 |
| RMSE   |              342.823 |       359.556 |
| R²     |                0.485 |         0.433 |

Evaluation used a chronological split: 33,759 training records (2011–2013) and 17,531 test records (2014). Predictions are estimates in the dataset's source units.

## 9. Testing

A pytest API test suite is included at `tests/test_dashboard_api.py`. Install the development dependency and run:

```powershell
pip install -r requirements-dev.txt
python -m pytest -q
```

Static checks and SQLite checks are documented in the final report. Full Flask end-to-end tests and remote deployment must be run on the target machine/server before submission.

## 10. Project Structure

```text
Global_Sales_Dashboard/
├── app.py
├── wsgi.py
├── Procfile
├── requirements.txt
├── requirements-server.txt
├── requirements-dev.txt
├── database/
│   └── global_sales.db
├── data/raw/
│   └── Global Superstore.xls
├── models/
│   └── best_sales_model.joblib
├── src/machine_learning/
│   └── api.py
├── static/
│   ├── css/style.css
│   └── js/
│       ├── charts/dashboard.js
│       ├── machine_learning.js
│       └── visual_effects.js
├── templates/index.html
├── notebooks/
├── reports/
├── tests/test_dashboard_api.py
├── docs/markdown/
├── docs/pdf/
└── docs/screenshots/
```

## 11. Deliverables

- [Final Project Report (PDF)](docs/pdf/Global_Sales_Final_Report_Neon.pdf)
- [How to Run (Word 97 .doc)](how_to_run.doc)
- [How to Run (Word .docx)](how_to_run.docx)
- [How to Run (Markdown)](how_to_run.md)
- [TA Discussion Guide (PDF)](docs/pdf/TA_Discussion_Guide.pdf)
- [TA Discussion Guide (Word)](TA_Discussion_Guide.docx)
- [Project Audit](PROJECT_AUDIT.md)
- [Verified Database Schema PDF](docs/pdf/Database_Schema_Reference.pdf)
- [Remote Deployment Checklist](REMOTE_DEPLOYMENT_CHECKLIST.md)

## 12. Limitations and Future Work

1. Complete a real deployment and test the dashboard from an external browser.
2. Capture fresh screenshots from the exact final running version.
3. Add automated tests to CI and record the passing test output.
4. Add scheduled database backups and a documented restore procedure.
5. Consider a detail table/export function for records beyond the Top 10 views.
6. Reassess scatter sampling and model performance as new data becomes available.
