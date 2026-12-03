![Global Sales Dashboard — Neon Red Theme](../../assets/neon_header.svg)

# Chart Selection & Design Rationale

**Project:** Global Sales and Performance Dashboard  
**Source workbook:** `Global Superstore.xls`  
**Visualization library:** amCharts 5 only  
**Core chart scope:** Six charts

[Open the matching PDF](../pdf/Global_Sales_Chart_Selection_and_Design_Rationale_Neon.pdf)

This document records the chart decisions for the selected workbook. Final chart values will be loaded from the application data source and will not be hard-coded in chart scripts.

## 1. Dataset Inspection: Evidence Used for Design

The workbook contains three worksheets: `Orders`, `Returns`, and `People`.

| Item | Observed content |
|---|---|
| Orders | 51,290 transaction-line records and 24 columns |
| Returns | 1,173 rows; 1,172 distinct returned Order IDs |
| People | 13 region-to-person records |
| Date coverage | 1 January 2011 to 31 December 2014 |
| Geography | 147 countries, 7 markets, and 13 regions |
| Products | 3 categories, 17 sub-categories, 10,292 Product IDs, and 3,788 product names |
| Measures | Sales, Quantity, Discount, Profit, and Shipping Cost |

### Relevant fields

**Orders:** Order Date, Country, Market, Region, Product ID, Category, Sub-Category, Product Name, Sales, Quantity, Discount, Profit, Segment, and Order ID.

**Returns:** Returned, Order ID, and Market.

**People:** Person and Region.

### Important data constraints

- No explicit currency column was found. Chart axes will use **Sales (source units)** and **Profit (source units)** unless the currency is independently verified.
- No `Branch` field was found. Geographic comparisons will use Country, Market, and Region; these fields must not be relabelled as branches.
- The Returns sheet uses the market label `United States`, while Orders uses `US`. Match the sheets using Order ID, then use the market value from Orders.
- Returns contains 1,173 rows but only 1,172 distinct Order IDs. Return calculations must use distinct Order IDs to avoid double counting.
- The supplied `Profit` field will not be renamed Net Profit or Gross Profit without a documented definition.

## 2. Questions Used to Make the Chart Decisions

- Do managers need to see how Sales change over time? This requires a time-series view.
- Do users need to compare many countries or products and identify leaders? A ranking is more useful than showing every label at once.
- Do users need to understand how the three product categories contribute to total Sales? This is a part-to-whole question.
- Do users need to compare Sales and Profit across the same markets?
- Do users need to inspect the relationship between two numeric variables, Discount and Profit?
- Can each question be answered using fields that actually exist in the workbook?

The six selected charts answer distinct questions using available fields.

## 3. Chart Specifications and Decision Rationale

### Chart 1 — Monthly Sales Trend

| Attribute | Specification |
|---|---|
| Chart type | XY Line Chart (`XYChart` + `DateAxis` + `ValueAxis` + `LineSeries`) |
| Business question | How does total Sales change month by month, and are there visible seasonal or long-term patterns? |
| Data fields | Order Date grouped by month; `SUM(Sales)` |
| X-axis | Month / DateAxis |
| Y-axis | Sales (source units) / ValueAxis |
| Color | Primary Sales blue `#2563EB` |
| Legend / tooltip | No legend for one series. Tooltip shows month and total Sales. |
| Display behavior | Always visible; responds to date, market, region, category, and segment filters. |

**Decision questions:** Is the main dimension time? Yes. Is the date continuous and ordered? Yes. Is the goal to show direction and change rather than rank? Yes.

**Why this chart:** A line connects monthly values in chronological order and makes increases, decreases, and recurring patterns easier to detect than separate bars.

### Chart 2 — Top 10 Countries by Sales

| Attribute | Specification |
|---|---|
| Chart type | Horizontal Bar Chart (`XYChart` with `CategoryAxis`, `ValueAxis`, and horizontal `ColumnSeries`) |
| Business question | Which countries generate the highest total Sales? |
| Data fields | Country; `SUM(Sales)`; select top 10 after aggregation |
| Category axis | Country |
| Value axis | Sales (source units), sorted descending |
| Color | Primary Sales blue `#2563EB`; a darker shade may emphasize the highest-ranked country |
| Legend / tooltip | No legend for one measure. Tooltip shows country and Sales. |
| Display behavior | Always visible; ranking updates when global filters change. |

**Decision questions:** Are there many countries? Yes, 147. Would displaying all labels make the chart crowded? Yes. Is the task a ranking? Yes.

**Why this chart:** Horizontal bars keep country names readable and support direct comparison. Top 10 keeps the chart focused.

**Design consideration:** The top-10 view hides the remaining countries. The chart must be labelled as a ranked subset, not the full country distribution.

### Chart 3 — Sales Contribution by Category

| Attribute | Specification |
|---|---|
| Chart type | Donut Chart (`PercentChart` + `PieSeries` with an inner radius) |
| Business question | What proportion of total Sales comes from each product Category? |
| Data fields | Category; `SUM(Sales)` |
| Categories | Furniture, Office Supplies, Technology |
| Encoding | Each slice represents a category; slice size represents Sales |
| Colors | Navy `#1E3A8A`, blue `#2563EB`, teal `#0F9D8A` |
| Legend / tooltip | Visible category legend. Tooltip shows category, Sales, and percentage of total. |
| Display behavior | Always visible; category shares recalculate after global filters change. |

**Decision questions:** Is this a part-to-whole question? Yes. Is the number of categories small enough for a donut? Yes, three categories.

**Why this chart:** A donut communicates contribution to a total clearly when there are only a few categories.

**Design consideration:** If category values become very close, a bar chart may support more precise comparison.

### Chart 4 — Top 10 Products by Sales

| Attribute | Specification |
|---|---|
| Chart type | Horizontal Bar Chart |
| Business question | Which individual products contribute the highest total Sales? |
| Data fields | Product Name (or Product ID for stable identification); `SUM(Sales)` |
| Category axis | Product Name |
| Value axis | Sales (source units), sorted descending |
| Color | Primary Sales blue `#2563EB` |
| Legend / tooltip | No legend for one measure. Tooltip shows product name, Product ID, and Sales. |
| Display behavior | Always visible; responds to date, market, region, category, and segment filters. |

**Decision questions:** Are product labels long? Yes. Are there many products? Yes, 3,788 distinct product names. Is the task to rank them? Yes.

**Why this chart:** Horizontal bars support longer labels and make the top-selling products easy to compare.

**Design consideration:** Long names may need wrapping or truncation. The tooltip should preserve the full product name and Product ID.

### Chart 5 — Sales and Profit by Market

| Attribute | Specification |
|---|---|
| Chart type | Clustered Column Chart (`XYChart` with `CategoryAxis`, `ValueAxis`, and two `ColumnSeries`) |
| Business question | How do total Sales and total Profit compare across the seven Markets? |
| Data fields | Market; `SUM(Sales)`; `SUM(Profit)` |
| X-axis | Market |
| Y-axis | Sales and Profit (source units) |
| Colors | Sales blue `#2563EB`; Profit green `#16A34A` |
| Legend / tooltip | Legend distinguishes Sales and Profit. Tooltip shows both values for the selected market. |
| Display behavior | Always visible; updates with global filters. |

**Decision questions:** Are two measures compared across the same categories? Yes. Should they be side by side rather than stacked? Yes, because Sales and Profit are separate measures, not components of one total.

**Why this chart:** Clustered columns allow users to compare Sales and Profit within each market and compare the same measure across markets.

**Design consideration:** Sales totals are substantially larger than Profit totals. Keep the shared scale truthful and use tooltips. If readability is inadequate, consider separate aligned panels rather than an unexplained dual axis.

### Chart 6 — Discount vs. Profit

| Attribute | Specification |
|---|---|
| Chart type | Scatter Chart (`XYChart` with numeric X and Y axes) |
| Business question | How are transaction-line Discount values associated with Profit, and are higher discounts often associated with lower or negative Profit? |
| Data fields | Discount; Profit; each point represents one Orders transaction line |
| X-axis | Discount rate, formatted as percentage |
| Y-axis | Profit (source units), including negative values |
| Color | Neutral slate `#64748B` with transparency |
| Legend / tooltip | No legend for one series. Tooltip may show Discount, Profit, Category, Product Name, and Sales. |
| Display behavior | Always visible; responds to date, market, region, category, and segment filters. |

**Decision questions:** Are both variables numeric? Yes. Is the question about their relationship rather than ranking? Yes. Is a scatter plot suitable for showing association and spread? Yes.

**Why this chart:** A scatter chart reveals the distribution of Profit at different Discount levels and can expose clusters, outliers, and negative-profit observations.

**Design consideration:** There are 51,290 transaction lines, so points may overlap. Use small semi-transparent markers and useful tooltips. Interpret the result as association, not causation.

## 4. Dashboard Layout and Interaction Design

The dashboard reading order is: global context, overall performance, trend, ranking, composition, market comparison, then relationship analysis.

| Position | Element | Reason |
|---|---|---|
| Top-left | Dashboard title and reporting period | Identifies the dashboard and time context immediately. |
| Top-right / under title | Global filters: Order Date, Market, Region, Category, Segment; Reset control | Users define the analysis scope before reading the charts. |
| Below filters | KPI cards: Total Sales, Total Profit, Distinct Orders, Return Rate | Gives a summary before detailed chart analysis. KPIs are not additional charts. |
| First chart row | Monthly Sales Trend (full width) | Main overview; benefits from horizontal space. |
| Second chart row | Top 10 Countries (left) + Sales by Category (right) | Two complementary geographic and category views. |
| Third chart row | Top 10 Products (left) + Sales and Profit by Market (right) | Product ranking beside market performance. |
| Bottom row | Discount vs. Profit (full width) | Detailed relationship chart benefits from more space. |
| Footer | Dataset source, selected filters, last refresh timestamp | Makes data context and freshness visible. |

### Supporting KPI definitions

- **Total Sales:** `SUM(Sales)` for the selected filter context.
- **Total Profit:** `SUM(Profit)` for the selected filter context.
- **Distinct Orders:** `COUNT DISTINCT Order ID`.
- **Return Rate:** distinct returned Order IDs divided by distinct Order IDs. Match Returns to Orders using Order ID; use Market from Orders after the match.

## 5. Possible Design Criticisms and Mitigations

| Possible criticism | Mitigation |
|---|---|
| Top-10 charts do not show every country or product. | Label them clearly as Top 10; retain global filters and provide a detailed table if required. |
| A donut chart is less precise for close values. | Use only three categories, show values and percentages in tooltips, and switch to bars if needed. |
| Profit may look small beside Sales in the clustered chart. | Keep the same honest scale and use tooltips; consider separate aligned panels if needed. |
| Scatter points may overlap. | Use small semi-transparent markers, filters, and tooltips; aggregate only if performance requires it. |
| Too many filters can crowd the interface. | Keep core filters visible and group less-used controls under advanced filters. |
| Currency is not explicitly identified. | Use source units until currency is verified; do not assume USD. |

## 6. Implementation Rules

- Implement all six charts using amCharts 5.
- Use JavaScript for chart initialization.
- Use Python and Flask to prepare and serve chart datasets as JSON.
- Load chart values from the application data source; do not hard-code final values.
- Use shared filters so chart results remain consistent.
- Use Returns for a supporting Return Rate KPI, not as an additional chart.

## 7. Summary

| # | Chart | Type |
|---:|---|---|
| 1 | Monthly Sales Trend | Line |
| 2 | Top 10 Countries by Sales | Horizontal Bar |
| 3 | Sales Contribution by Category | Donut |
| 4 | Top 10 Products by Sales | Horizontal Bar |
| 5 | Sales and Profit by Market | Clustered Column |
| 6 | Discount vs. Profit | Scatter |

**Scope note:** The official brief does not prescribe a fixed chart count. Six core charts are selected for this project to keep the dashboard focused. The list can be revised before implementation if the instructor requires a different scope.

