![Global Sales Dashboard — Neon Red Theme](../../assets/neon_header.svg)

[Open the matching PDF](../pdf/Global_Sales_Dataset_Selection_Neon.pdf)

# Selected Dataset — Global Superstore

**Selected source:** `Global Superstore.xls`  
**Worksheets:** `Orders`, `Returns`, `People`

This file records the selected dataset and its known constraints. It replaces the earlier generic dataset-selection checklist.

## 1. Dataset Snapshot

| Item | Observed content |
|---|---|
| Orders | 51,290 transaction-line records; 24 columns |
| Returns | 1,173 rows; 1,172 distinct returned Order IDs |
| People | 13 region-to-person records |
| Date coverage | 1 January 2011 – 31 December 2014 |
| Countries | 147 |
| Markets | 7 |
| Regions | 13 |
| Categories | 3 |
| Sub-categories | 17 |
| Product IDs | 10,292 |
| Product names | 3,788 |

## 2. Main Fields

### Orders

Relevant fields include Order Date, Country, Market, Region, Product ID, Category, Sub-Category, Product Name, Sales, Quantity, Discount, Profit, Segment, and Order ID.

### Returns

Relevant fields include Returned, Order ID, and Market.

### People

Relevant fields include Person and Region.

## 3. Known Constraints

- No explicit currency column was found.
- No Branch field was found.
- No unit-cost field was found.
- No exchange-rate field was found.
- Discount is a rate, not a total discount amount.
- Profit is a supplied measure and must not be renamed Gross Profit or Net Profit without a documented definition.
- Returns contains 1,173 rows and 1,172 distinct Order IDs.
- Returns uses `United States` while Orders uses `US`; match by Order ID and use Market from Orders.

## 4. Analysis Supported by Available Fields

| Analysis | Available fields |
|---|---|
| Monthly Sales | Order Date, Sales |
| Sales by Country | Country, Sales |
| Category Contribution | Category, Sales |
| Top Products | Product Name / Product ID, Sales |
| Sales and Profit by Market | Market, Sales, Profit |
| Discount vs. Profit | Discount, Profit |

## 5. Rules

- Do not call Sales Net Revenue unless the exact definition is supported.
- Do not calculate Gross Profit or Gross Margin without reliable cost information.
- Do not assume a country or region is a branch.
- Do not invent exchange rates or transaction currencies.
- Use source units for monetary axes until currency is independently verified.
- If additional or synthetic fields are ever introduced, label and document them clearly; do not present them as original workbook data.

