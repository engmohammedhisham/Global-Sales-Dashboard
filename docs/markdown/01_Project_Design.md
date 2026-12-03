![Global Sales Dashboard — Neon Red Theme](../../assets/neon_header.svg)

[Open the matching PDF](../pdf/Global_Sales_Project_Design_Neon.pdf)

# Project Design Document

**Project:** Global Sales and Performance Dashboard  
**Course:** DSAI 203 — Data Integration and Visualization  
**Dataset:** Global Superstore (Excel file supplied for the project)  
**Application:** Interactive business dashboard  
**Visualization:** amCharts 5  
**Backend:** Python / Flask / SQLite

> This document records the initial project design. Dataset fields and final chart metrics are confirmed after inspecting the supplied workbook.

## 1. Project Title

Global Sales and Performance Dashboard

## 2. Client Information

**Client:** Global Superstore (the business scenario represented by the selected sample dataset).

**Business type:** Multinational retail business selling products across different geographic markets.

The client name is used as the project scenario label. The dataset is treated as sample data, not as verified internal records from a real client.

## 3. Dashboard Users

- Company Management
- Sales Managers
- Regional Managers
- Product Managers

## 4. Available Data

The selected source is the Global Superstore Excel workbook supplied for this project. The workbook is inspected to identify its sheets, column names, data types, date coverage, missing values, and available business dimensions and measures.

No unverified field list is assumed in this initial design. The final Data Dictionary is prepared from the actual workbook contents.

## 5. Initial Business Questions

1. How does sales performance change over time?
2. Which countries and regions generate the highest sales?
3. Which product categories generate the highest sales and profit?
4. Which products have the highest sales?
5. How do discounts relate to sales and profit?

## 6. Project Scope

| Area | Planned work |
|---|---|
| Data Integration | Inspect and prepare the selected source data for analysis. |
| Data Cleaning | Handle data quality issues based on the actual dataset. |
| Database | Store the prepared relational data in SQLite. |
| Dashboard | Build an interactive dashboard using Flask and amCharts 5. |
| Machine Learning | Develop and evaluate a suitable predictive model as an additional project objective. |
| Documentation | Prepare the project report, chart explanations, screenshots, and run instructions. |

## 7. Technical Requirements

- Python is used for data preparation, calculations, database operations, and the Flask application.
- SQLite is used as the project database.
- Flask provides data to the dashboard through API endpoints.
- JavaScript and amCharts 5 render all dashboard charts.
- Final chart values are loaded from the application data source and are not hard-coded.

## 8. Dataset Validation Note

The availability of fields required for each metric must be confirmed before finalizing the charts. Sales, profit, cost, discount, country, region, and date must be distinguished accurately. Profit is not relabelled as net profit, and missing branch or unit-cost data is not invented.

This is the initial design document only. Chart-specific specifications and layout justification are documented after dataset inspection and metric validation.

