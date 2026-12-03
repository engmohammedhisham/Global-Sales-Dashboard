# Project Audit — Global Sales Dashboard

**Audit basis:** uploaded `Global_Sales_Dashboard.zip`, its SQLite database, Python/JavaScript source, model artifact, notebooks, screenshots, and project documentation.

## What is present
- Flask backend with health, filters, dashboard, scatter, and ML endpoints.
- SQLite database with 25,035 order IDs, 51,290 order lines, 1,173 return rows, and 13 people rows.
- Six amCharts 5 visualizations and responsive CSS rules.
- Machine Learning pipeline artifact and model comparison results.
- Data inspection and ML notebooks.
- Dashboard and individual chart screenshots.
- Project source workbook and database.

## Defects corrected in this submission package
1. End-date filter now uses an exclusive next-day upper bound, so the selected end date is inclusive for timestamp strings.
2. Index creation no longer adds duplicate date/market/region/category/order indexes or a redundant `row_id` index.
3. Top-products aggregation groups by Product ID and Product Name, preserving distinct product identifiers.
4. Product ranking is rendered as a horizontal bar chart and Sales/Profit by Market as clustered columns, matching the documented design.
5. Date inputs initialize to the database's minimum and maximum dates.
6. Machine Learning panel styling now follows the black/neon-red theme.
7. Flask development mode is disabled by default; WSGI/Gunicorn deployment files are included.
8. Duplicate database and model files and the bundled `.venv` were removed from the clean submission archive.

## Verification completed during this audit
- SQLite `PRAGMA quick_check`: `ok`.
- SQLite `PRAGMA foreign_key_check`: no violations returned.
- Database counts and KPI totals were queried directly.
- Saved ML pipeline loaded successfully and produced a numeric sample prediction.
- Python source syntax and JavaScript syntax are checked in the final packaging process.

## Remaining items
- Run the Flask app in the user's actual Python environment and run the included pytest suite.
- Capture new screenshots from the exact final running version. Some screenshots in the uploaded ZIP reflect a previous layout/aggregation version and should be refreshed.
- Deploy to the actual remote host and test from an external browser.
- Confirm the final Word instructions on the target machine.

## Score

**Current submission package: 8.2/10**

This score evaluates source completeness, database quality, dashboard implementation, visual design, ML integration, and documentation readiness. It does not award credit for remote deployment or runtime tests that have not been demonstrated.

**Potential after the remaining verification:** 9.0/10 or higher, depending on the live deployment, test results, and final screenshot evidence.


## Word instruction files
Both `how_to_run.doc` (Word 97 format) and `how_to_run.docx` are included, along with `how_to_run.md`.
