![Global Sales Dashboard — Neon Red Theme](../../assets/neon_header.svg)

[Open the matching PDF](../pdf/Global_Sales_Project_Notes_Neon.pdf)

# Project Notes

## Current Project Scenario

Global Sales and Performance Dashboard using the Global Superstore workbook as a sample dataset. The scenario is a multinational retail business selling products across geographic markets. The workbook is not verified internal data from a real company.

## Selected Technology Stack

- Python: data inspection, cleaning, transformation, integration, analytics, and Machine Learning
- pandas / NumPy: data preparation
- SQLite: relational storage
- Flask: web application and JSON API
- HTML / CSS: dashboard layout
- JavaScript + amCharts 5: all dashboard charts
- scikit-learn: Machine Learning experiments
- Jupyter Notebook: exploratory analysis and model experiments

## Agreed Chart List

1. Monthly Sales Trend — Line
2. Top 10 Countries by Sales — Horizontal Bar
3. Sales Contribution by Category — Donut
4. Top 10 Products by Sales — Horizontal Bar
5. Sales and Profit by Market — Clustered Column
6. Discount vs. Profit — Scatter

## Dataset Facts to Preserve

- Orders: 51,290 transaction-line records and 24 columns.
- Returns: 1,173 rows and 1,172 distinct returned Order IDs.
- People: 13 region-to-person records.
- Date coverage: 2011-01-01 to 2014-12-31.
- 147 countries, 7 markets, 13 regions.
- 3 categories, 17 sub-categories, 10,292 Product IDs, 3,788 product names.

## Important Constraints

- No explicit currency, branch, unit cost, or exchange-rate field was found.
- Discount is a rate, not a total discount amount.
- Do not rename the supplied Profit measure as Gross Profit or Net Profit.
- Use source units until currency is verified.
- Match Returns and Orders using Order ID; use Market from Orders for matched records.
- Use distinct returned Order IDs for return-rate calculations.

## Decisions Still to Be Made During Implementation

- Final physical SQLite schema after source validation.
- Exact data-cleaning rules based on observed data quality.
- Exact Machine Learning target, features, prediction horizon, and model.
- Final filter behavior and UI details.
- Remote hosting configuration.
- Actual test results and final screenshots.

## Documentation Rule

Maintain matching PDF and Markdown versions. Record only verified implementation results; do not turn planned work into completed claims.

