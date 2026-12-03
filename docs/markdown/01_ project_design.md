---
subtitle: DSAI 203 \| Data Integration and Visualization
title: Global Sales Dashboard --- Chart Selection & Design Rationale
---

# GLOBAL SALES DASHBOARD

## Chart Selection & Design Rationale

**DSAI 203 \| Data Integration and Visualization**

**Project:** Global Sales and Performance Dashboard\
**Client:** Global Superstore\
**Visualization library:** amCharts 5 only\
**Application stack:** Python, Flask, SQLite, HTML, CSS, and JavaScript\
**Core chart scope:** Six charts, selected to answer distinct business
questions

------------------------------------------------------------------------

# 1. Project Definition

## 1.1 Client and dashboard users

  -----------------------------------------------------------------------
  Item                                Details
  ----------------------------------- -----------------------------------
  Client                              Global Superstore

  Business type                       Multinational retail company

  Dashboard users                     Company Management, Sales Managers,
                                      Regional Managers, and Product
                                      Managers

  Source workbook                     `Global Superstore.xls`

  Data format                         Excel

  Visualization library               amCharts 5

  Application stack                   Python, Flask, SQLite, HTML, CSS,
                                      and JavaScript
  -----------------------------------------------------------------------

## 1.2 Project scope

-   Data Integration
-   Data Cleaning
-   SQLite Database
-   Data Analysis
-   Interactive Dashboard using amCharts 5
-   Flask Web Application
-   Machine Learning Model
-   Project Documentation

## 1.3 Report purpose

This document records the chart decisions for the selected Global
Superstore dataset. The choices are based on the workbook's actual
sheets and fields. Final chart values will be loaded from the
application data source, not hard-coded in the chart scripts.

------------------------------------------------------------------------

# 2. Dataset Inspection: Evidence Used for Design

The uploaded workbook was inspected before selecting the charts. It
contains three worksheets: **Orders**, **Returns**, and **People**.

  -----------------------------------------------------------------------
  Item                                Observed content
  ----------------------------------- -----------------------------------
  Orders                              51,290 transaction-line records and
                                      24 columns

  Returns                             1,173 rows; 1,172 distinct returned
                                      Order IDs

  People                              13 region-to-person records

  Date coverage                       1 January 2011 to 31 December 2014

  Geography                           147 countries, 7 markets, and 13
                                      regions

  Products                            3 categories, 17 sub-categories,
                                      10,292 Product IDs, and 3,788
                                      product names

  Measures                            Sales, Quantity, Discount, Profit,
                                      and Shipping Cost
  -----------------------------------------------------------------------

## 2.1 Relevant data fields

-   **Orders:** Order Date, Country, Market, Region, Product ID,
    Category, Sub-Category, Product Name, Sales, Quantity, Discount,
    Profit, Segment, and Order ID.
-   **Returns:** Returned, Order ID, and Market.
-   **People:** Person and Region.

## 2.2 Important data constraints

-   **No explicit currency column was found.** Chart axes will therefore
    use "Sales (source units)" and "Profit (source units)". Values will
    not be labelled as USD unless the currency is independently
    verified.
-   **No Branch field was found.** Geographic comparisons will use
    Country, Market, and Region. These fields will not be relabelled as
    branches.
-   **The Returns sheet uses the market label "United States", while
    Orders uses "US".** Returns must be matched to Orders using Order
    ID, then assigned the market from Orders.
-   **The Returns sheet has 1,173 rows but 1,172 distinct Order IDs.**
    Returned-order calculations must use distinct Order IDs to avoid
    double counting.
-   **Profit is used as the supplied dataset measure.** It will not be
    renamed Net Profit or Gross Profit without a documented definition.

------------------------------------------------------------------------

# 3. Questions Used to Make the Chart Decisions

The dashboard is designed to answer the following business questions:

1.  Do managers need to see how Sales change over time? This requires a
    time-series view.
2.  Do users need to compare many countries or products and identify the
    leaders? Ranking is more useful than showing every label at once.
3.  Do users need to understand how the three product categories
    contribute to total Sales? This is a part-to-whole question.
4.  Do users need to compare two measures, Sales and Profit, across the
    same set of markets?
5.  Do users need to inspect the relationship between two numeric
    variables, Discount and Profit?
6.  Can each question be answered with fields that actually exist in the
    workbook?

The six charts below were selected because each answers a different
business question and can be built from available fields. All six are
intended to remain visible on the main dashboard and respond to the
global filters.

------------------------------------------------------------------------

# 4. Chart Specifications and Decision Rationale

## CHART 1 \| Monthly Sales Trend

  -----------------------------------------------------------------------
  Item                                Specification
  ----------------------------------- -----------------------------------
  Chart type                          XY Line Chart (amCharts 5 XYChart +
                                      DateAxis + ValueAxis + LineSeries)

  Business question                   How does total Sales change month
                                      by month, and are there visible
                                      seasonal or long-term patterns?

  Data fields                         Order Date (grouped by month);
                                      Sales (SUM)

  Axes / encoding                     X-axis: Month / DateAxis. Y-axis:
                                      Sales (source units) / ValueAxis

  Colors                              Primary Sales blue (`#2563EB`)

  Legend / tooltip                    No legend is needed for one series.
                                      Tooltip shows month and total Sales

  Display behavior                    Always visible on the main
                                      dashboard; responds to date,
                                      market, region, category, and
                                      segment filters

  Why this chart                      A line connects monthly values in
                                      chronological order and makes
                                      increases, decreases, and recurring
                                      patterns easier to detect than a
                                      collection of separate bars
  -----------------------------------------------------------------------

**Decision questions**

-   Is the main dimension time? Yes.
-   Is the date continuous and ordered? Yes.
-   Is the goal to show direction and change rather than rank? Yes.

## CHART 2 \| Top 10 Countries by Sales

  -----------------------------------------------------------------------
  Item                                Specification
  ----------------------------------- -----------------------------------
  Chart type                          Horizontal Bar Chart (XYChart with
                                      CategoryAxis + ValueAxis +
                                      horizontally oriented ColumnSeries)

  Business question                   Which countries generate the
                                      highest total Sales?

  Data fields                         Country; Sales (SUM). Select the
                                      top 10 countries after aggregation

  Axes / encoding                     Category axis: Country. Value axis:
                                      Sales (source units). Sort bars
                                      descending

  Colors                              Primary Sales blue (`#2563EB`); use
                                      a darker shade to emphasize the
                                      highest-ranked country if needed

  Legend / tooltip                    No legend is needed for one
                                      measure. Tooltip shows country and
                                      Sales

  Display behavior                    Always visible; ranking updates
                                      when global filters change

  Why this chart                      A horizontal bar chart makes
                                      country names readable and supports
                                      direct comparison. Showing the top
                                      10 keeps the chart focused while
                                      preserving the ability to identify
                                      the leading markets
  -----------------------------------------------------------------------

**Decision questions**

-   Are there many countries? Yes, 147.
-   Would displaying all country labels make the chart crowded? Yes.
-   Is the task a ranking? Yes.

**Design consideration:** The top-10 view hides the remaining countries.
The report should state that the chart is a ranked subset, not the full
country distribution.

## CHART 3 \| Sales Contribution by Category

  -----------------------------------------------------------------------
  Item                                Specification
  ----------------------------------- -----------------------------------
  Chart type                          Donut Chart (amCharts 5
                                      PercentChart + PieSeries with inner
                                      radius)

  Business question                   What proportion of total Sales
                                      comes from each product Category?

  Data fields                         Category; Sales (SUM). The workbook
                                      contains three categories:
                                      Furniture, Office Supplies, and
                                      Technology

  Axes / encoding                     Category is represented by each
                                      slice; Sales determines slice size.
                                      Display share percentage and Sales
                                      in the tooltip

  Colors                              Three distinct, consistent category
                                      colors: navy (`#1E3A8A`), blue
                                      (`#2563EB`), and teal (`#0F9D8A`)

  Legend / tooltip                    Legend visible with category names.
                                      Tooltip shows category, Sales, and
                                      percentage of total

  Display behavior                    Always visible; recalculates
                                      category shares after global
                                      filters change

  Why this chart                      A donut chart communicates
                                      part-to-whole contribution clearly
                                      when there are only a few
                                      categories. It is more suitable
                                      here than a pie chart with many
                                      slices
  -----------------------------------------------------------------------

**Decision questions**

-   Is the question about parts of one total? Yes.
-   Is the number of categories small enough for a donut? Yes, three
    categories.

**Design consideration:** If category values become very close, a bar
chart would support more precise comparison. The donut is selected
because there are only three categories.

## CHART 4 \| Top 10 Products by Sales

  -----------------------------------------------------------------------
  Item                                Specification
  ----------------------------------- -----------------------------------
  Chart type                          Horizontal Bar Chart (XYChart with
                                      CategoryAxis + ValueAxis +
                                      horizontally oriented ColumnSeries)

  Business question                   Which individual products
                                      contribute the highest total Sales?

  Data fields                         Product Name (or Product ID for
                                      stable identification); Sales
                                      (SUM). Select the top 10 products

  Axes / encoding                     Category axis: Product Name. Value
                                      axis: Sales (source units). Sort
                                      descending

  Colors                              Primary Sales blue (`#2563EB`),
                                      consistent with the other Sales
                                      charts

  Legend / tooltip                    No legend is needed for one
                                      measure. Tooltip shows product
                                      name, product ID, and Sales

  Display behavior                    Always visible; responds to date,
                                      market, region, category, and
                                      segment filters

  Why this chart                      Horizontal bars allow longer
                                      product names to remain readable
                                      and make the top-selling products
                                      easy to compare
  -----------------------------------------------------------------------

**Decision questions**

-   Are product labels long? Yes.
-   Are there many products? Yes, 3,788 distinct product names.
-   Is the task to rank them? Yes.

**Design consideration:** Long names may still need wrapping or
truncation. The tooltip should preserve the full product name and
Product ID.

## CHART 5 \| Sales and Profit by Market

  -----------------------------------------------------------------------
  Item                                Specification
  ----------------------------------- -----------------------------------
  Chart type                          Clustered Column Chart (XYChart
                                      with CategoryAxis, ValueAxis, and
                                      two ColumnSeries)

  Business question                   How do total Sales and total Profit
                                      compare across the seven Markets?

  Data fields                         Market; Sales (SUM); Profit (SUM)

  Axes / encoding                     X-axis: Market / CategoryAxis.
                                      Y-axis: Sales and Profit (source
                                      units) / ValueAxis. Two
                                      side-by-side series per market

  Colors                              Sales: blue (`#2563EB`). Profit:
                                      green (`#16A34A`)

  Legend / tooltip                    Legend required to distinguish
                                      Sales from Profit. Tooltip shows
                                      both values for the selected market

  Display behavior                    Always visible; updates with global
                                      filters

  Why this chart                      A clustered column chart allows
                                      users to compare Sales and Profit
                                      within each market and compare the
                                      same measure across markets
  -----------------------------------------------------------------------

**Decision questions**

-   Are two measures compared across the same categories? Yes.
-   Should the values be side-by-side rather than stacked? Yes, because
    Sales and Profit are separate measures, not components of one total.

**Design consideration:** Sales totals are substantially larger than
Profit totals in this dataset. With a shared axis, Profit columns may
appear smaller. Keep the shared scale truthful and use tooltips; if
readability is inadequate, consider separate aligned panels rather than
an unexplained dual axis.

## CHART 6 \| Discount vs. Profit

  -----------------------------------------------------------------------
  Item                                Specification
  ----------------------------------- -----------------------------------
  Chart type                          Scatter Chart (amCharts 5 XYChart
                                      with numeric X and Y axes)

  Business question                   How are transaction-line Discount
                                      values associated with Profit, and
                                      are higher discounts often
                                      associated with lower or negative
                                      Profit?

  Data fields                         Discount; Profit. Each point
                                      represents one Orders transaction
                                      line

  Axes / encoding                     X-axis: Discount rate (formatted as
                                      percentage). Y-axis: Profit (source
                                      units), including negative values

  Colors                              Neutral slate points (`#64748B`)
                                      with transparency to reduce
                                      overplotting

  Legend / tooltip                    A legend is not required for one
                                      point series. Tooltip can show
                                      Discount, Profit, Category, Product
                                      Name, and Sales

  Display behavior                    Always visible; responds to date,
                                      market, region, category, and
                                      segment filters

  Why this chart                      A scatter chart reveals the
                                      distribution of Profit at different
                                      Discount levels and can expose
                                      clusters, outliers, and
                                      negative-profit observations. It
                                      does not claim that discount alone
                                      causes the profit outcome
  -----------------------------------------------------------------------

**Decision questions**

-   Are both variables numeric? Yes.
-   Is the question about their relationship rather than category
    ranking? Yes.
-   Is a scatter plot suitable for showing association and spread? Yes.

**Design consideration:** There are 51,290 transaction lines, so points
may overlap. Use small semi-transparent markers and informative
tooltips. Interpret the result as association, not causation.

------------------------------------------------------------------------

# 5. Dashboard Layout and Interaction Design

The dashboard will use a clear top-to-bottom reading order: global
context first, overall performance second, then trend, ranking,
composition, market comparison, and detailed relationship analysis.

  -----------------------------------------------------------------------
  Position                Element                 Reason for placement
  ----------------------- ----------------------- -----------------------
  Top-left                Dashboard title and     Identifies the
                          reporting period        dashboard and the time
                                                  context immediately

  Top-right / under title Global filters: Order   Filters are placed
                          Date, Market, Region,   before the charts so
                          Category, Segment;      users can define the
                          Reset control           analysis scope once

  Below filters           KPI cards: Total Sales, Provides a fast summary
                          Total Profit, Distinct  before users inspect
                          Orders, Return Rate     the detailed charts.
                                                  KPIs are supporting
                                                  indicators, not
                                                  additional charts

  First chart row         Monthly Sales Trend     The time trend is the
                          (full width)            main overview and
                                                  benefits from a wide
                                                  horizontal space

  Second chart row        Top 10 Countries        Places geographic
                          (left) + Sales by       ranking beside category
                          Category (right)        composition for two
                                                  complementary views

  Third chart row         Top 10 Products         Combines product-level
                          (left) + Sales and      ranking with
                          Profit by Market        market-level
                          (right)                 performance comparison

  Bottom row              Discount vs. Profit     The scatter chart is
                          (full width)            more detailed and
                                                  benefits from room for
                                                  dense points and
                                                  tooltips

  Footer                  Dataset source,         Makes data context and
                          selected filters, and   freshness visible
                          last refresh timestamp  
  -----------------------------------------------------------------------

## 5.1 Supporting KPI definitions (not chart count)

-   **Total Sales:** `SUM(Sales)` for the selected filter context.
-   **Total Profit:** `SUM(Profit)` for the selected filter context.
-   **Distinct Orders:** `COUNT DISTINCT Order ID`.
-   **Return Rate:** distinct returned Order IDs divided by distinct
    Order IDs. Match Returns to Orders using Order ID; take Market from
    Orders after the match.

------------------------------------------------------------------------

# 6. Possible Design Criticisms and Mitigations

  -----------------------------------------------------------------------
  Possible criticism                  Mitigation / design response
  ----------------------------------- -----------------------------------
  Top-10 charts do not show every     Label them clearly as Top 10;
  country or product                  retain global filters and provide a
                                      detailed data table if required

  A donut chart is less precise for   Use only three categories, display
  close values                        percentage and Sales in tooltips,
                                      and switch to bars if values are
                                      too close

  Profit may look small beside Sales  Use the same honest scale and clear
  in the clustered chart              tooltips; if necessary, use
                                      separate aligned panels rather than
                                      a misleading axis

  Scatter points may overlap          Use small semi-transparent markers,
                                      filters, and tooltips; consider
                                      aggregation only if browser
                                      performance requires it

  Too many filters can make the       Keep only the core filters visible
  interface crowded                   and group less-used controls under
                                      an advanced filter area

  Currency is not explicitly          Use source units in axis titles
  identified in the workbook          until currency is verified. Do not
                                      assume USD
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 7. Implementation Rules and Final Design Decisions

-   All six charts will be implemented using **amCharts 5**. Other
    charting libraries will not be used for dashboard visualizations.
-   The browser-side chart code will be written in JavaScript. Python
    and Flask will prepare and serve the chart datasets as JSON.
-   The dashboard will read data from SQLite through Flask API
    endpoints. Final chart values must not be hard-coded in JavaScript.
-   The charts will use the shared global filters so the dashboard
    remains consistent when users change the date range, market, region,
    category, or segment.
-   The chart metrics will be calculated from the workbook's actual
    fields. Sales and Profit will remain separate measures.
-   Returns will be used for a supporting Return Rate KPI. This keeps
    the core dashboard at six charts while still using the Returns
    worksheet.

------------------------------------------------------------------------

# 8. Summary of the Six Selected Charts

  ------------------------------------------------------------------------
                     \# Chart title      Type             Main question
  --------------------- ---------------- ---------------- ----------------
                      1 Monthly Sales    Line             How do Sales
                        Trend                             change over
                                                          time?

                      2 Top 10 Countries Horizontal Bar   Which countries
                        by Sales                          lead in Sales?

                      3 Sales            Donut            How is Sales
                        Contribution by                   distributed
                        Category                          across
                                                          categories?

                      4 Top 10 Products  Horizontal Bar   Which products
                        by Sales                          lead in Sales?

                      5 Sales and Profit Clustered Column How do Sales and
                        by Market                         Profit compare
                                                          by market?

                      6 Discount         Scatter          How are
                        vs. Profit                        discounts
                                                          associated with
                                                          Profit?
  ------------------------------------------------------------------------

**Scope note:** The professor's brief requires the design rationale for
each chart but does not prescribe a fixed chart count. This document
adopts six core charts to keep the dashboard focused. If the instructor
or team later requires a different count, the chart list can be revised
before implementation.

**Source basis:** Global Superstore.xls supplied for this project;
worksheets inspected: Orders, Returns, People. The chart choices and
field availability in this document are based on that workbook.
