const $ = id => document.getElementById(id);
const charts = {};
const RED = am5.color(0xff3045);
const LIGHT_RED = am5.color(0xff8995);
const WHITE = am5.color(0xffffff);
const format = n => Number(n || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2
});
function styleAxis(renderer) {
    renderer.labels.template.setAll({
        fill: WHITE,
        fontSize: 12
    });
    renderer.grid.template.setAll({
        stroke: WHITE,
        strokeOpacity: 0.12
    });
}
function createXY(id) {
    const root = am5.Root.new(id);
    root.setThemes([am5themes_Animated.new(root)]);
    const chart = root.container.children.push(
        am5xy.XYChart.new(root, {
            layout: root.verticalLayout
        })
    );
    return { root, chart };
}
function createBar(id, field, tooltipField = field) {
    const { root, chart } = createXY(id);
    const yRenderer = am5xy.AxisRendererY.new(root, {
        minGridDistance: 25,
        inversed: true
    });
    styleAxis(yRenderer);
    yRenderer.labels.template.setAll({
        width: 155,
        maxWidth: 155,
        oversizedBehavior: "truncate",
        textAlign: "right",
        fontSize: 11,
        paddingRight: 10
    });
    const yAxis = chart.yAxes.push(
        am5xy.CategoryAxis.new(root, {
            categoryField: field,
            renderer: yRenderer
        })
    );
    const xRenderer = am5xy.AxisRendererX.new(root, {});
    styleAxis(xRenderer);
    const xAxis = chart.xAxes.push(
        am5xy.ValueAxis.new(root, {
            min: 0,
            renderer: xRenderer
        })
    );
    const series = chart.series.push(
        am5xy.ColumnSeries.new(root, {
            xAxis,
            yAxis,
            valueXField: "sales",
            categoryYField: field,
            tooltip: am5.Tooltip.new(root, {
                labelText: `${tooltipField}: {${tooltipField}}\nSales: {valueX}`
            })
        })
    );
    series.columns.template.setAll({
        fill: RED,
        stroke: RED,
        height: am5.percent(65),
        cornerRadiusTR: 5,
        cornerRadiusBR: 5
    });
    charts[id] = { yAxis, series };
}
function createLollipop() {
    const { root, chart } = createXY("topProductsChart");
    const yRenderer = am5xy.AxisRendererY.new(root, {
        minGridDistance: 30,
        inversed: true
    });
    styleAxis(yRenderer);
    yRenderer.labels.template.setAll({
        width: 165,
        maxWidth: 165,
        oversizedBehavior: "truncate",
        textAlign: "right",
        fontSize: 11,
        paddingRight: 10
    });
    const yAxis = chart.yAxes.push(
        am5xy.CategoryAxis.new(root, {
            categoryField: "product_name",
            renderer: yRenderer
        })
    );
    const xRenderer = am5xy.AxisRendererX.new(root, {});
    styleAxis(xRenderer);
    const xAxis = chart.xAxes.push(
        am5xy.ValueAxis.new(root, {
            min: 0,
            renderer: xRenderer
        })
    );
    const series = chart.series.push(
        am5xy.ColumnSeries.new(root, {
            xAxis,
            yAxis,
            valueXField: "sales",
            categoryYField: "product_name",
            tooltip: am5.Tooltip.new(root, {
                labelText: "{product_name}\nSales: {valueX}"
            })
        })
    );
    series.columns.template.setAll({
        height: 4,
        fill: LIGHT_RED,
        strokeOpacity: 0
    });
    series.bullets.push(() =>
        am5.Bullet.new(root, {
            sprite: am5.Circle.new(root, {
                radius: 6,
                fill: RED,
                stroke: WHITE,
                strokeWidth: 1
            })
        })
    );
    charts.topProductsChart = { yAxis, series };
}
function calculateTrend(data) {
    const points = data.filter(item =>
        Number.isFinite(item.discount) &&
        Number.isFinite(item.profit)
    );
    if (points.length < 2) return [];
    const n = points.length;
    const meanX = points.reduce(
        (sum, item) => sum + item.discount, 0
    ) / n;
    const meanY = points.reduce(
        (sum, item) => sum + item.profit, 0
    ) / n;
    const numerator = points.reduce(
        (sum, item) =>
            sum + (item.discount - meanX) * (item.profit - meanY),
        0
    );
    const denominator = points.reduce(
        (sum, item) =>
            sum + Math.pow(item.discount - meanX, 2),
        0
    );
    if (denominator === 0) return [];
    const slope = numerator / denominator;
    const intercept = meanY - slope * meanX;
    const minX = Math.min(...points.map(item => item.discount));
    const maxX = Math.max(...points.map(item => item.discount));
    return [
        {
            discount: minX,
            profit: intercept + slope * minX
        },
        {
            discount: maxX,
            profit: intercept + slope * maxX
        }
    ];
}
function createCharts() {
    let { root, chart } = createXY("monthlySalesChart");
    let xRenderer = am5xy.AxisRendererX.new(root, {});
    styleAxis(xRenderer);
    let xAxis = chart.xAxes.push(
        am5xy.CategoryAxis.new(root, {
            categoryField: "month",
            renderer: xRenderer
        })
    );
    let yRenderer = am5xy.AxisRendererY.new(root, {});
    styleAxis(yRenderer);
    let yAxis = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
            renderer: yRenderer
        })
    );
    let series = chart.series.push(
        am5xy.LineSeries.new(root, {
            name: "Sales",
            xAxis,
            yAxis,
            categoryXField: "month",
            valueYField: "sales",
            tooltip: am5.Tooltip.new(root, {
                labelText: "{categoryX}: {valueY}"
            })
        })
    );
    series.strokes.template.setAll({
        stroke: RED,
        strokeWidth: 3
    });
    charts.monthly = { xAxis, series };
    createBar("topCountriesChart", "country");
    root = am5.Root.new("categorySalesChart");
    root.setThemes([am5themes_Animated.new(root)]);
    chart = root.container.children.push(
        am5percent.PieChart.new(root, {
            innerRadius: am5.percent(50)
        })
    );
    series = chart.series.push(
        am5percent.PieSeries.new(root, {
            valueField: "sales",
            categoryField: "category"
        })
    );
    const pieColors = [
        0xff3045,
        0xff6875,
        0xb51f36,
        0xff9aa2
    ];
    series.slices.template.setAll({
        stroke: am5.color(0x11131b),
        strokeWidth: 2
    });
    series.slices.template.adapters.add("fill", (fill, target) => {
        const index = target.dataItem?.get("index") ?? 0;
        return am5.color(pieColors[index % pieColors.length]);
    });
    series.labels.template.setAll({
        fill: WHITE,
        fontSize: 12
    });
    charts.categories = series;
    createLollipop();
    ({ root, chart } = createXY("marketPerformanceChart"));
    const marketRenderer = am5xy.AxisRendererX.new(root, {
        minGridDistance: 10
    });
    styleAxis(marketRenderer);
    marketRenderer.labels.template.setAll({
        rotation: -25,
        centerY: am5.p50,
        centerX: am5.p100,
        paddingTop: 10,
        fontSize: 11
    });
    xAxis = chart.xAxes.push(
        am5xy.CategoryAxis.new(root, {
            categoryField: "market",
            renderer: marketRenderer
        })
    );
    const salesRenderer = am5xy.AxisRendererY.new(root, {});
    styleAxis(salesRenderer);
    yAxis = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
            renderer: salesRenderer
        })
    );
    const profitRenderer = am5xy.AxisRendererY.new(root, {
        opposite: true
    });
    styleAxis(profitRenderer);
    profitRenderer.grid.template.setAll({
        visible: false
    });
    const profitAxis = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
            renderer: profitRenderer
        })
    );
    const salesSeries = chart.series.push(
        am5xy.ColumnSeries.new(root, {
            name: "Sales",
            xAxis,
            yAxis,
            valueYField: "sales",
            categoryXField: "market",
            tooltip: am5.Tooltip.new(root, {
                labelText: "Sales: {valueY}"
            })
        })
    );
    salesSeries.columns.template.setAll({
        fill: RED,
        stroke: RED,
        width: am5.percent(55),
        cornerRadiusTL: 4,
        cornerRadiusTR: 4
    });
    const profitSeries = chart.series.push(
        am5xy.LineSeries.new(root, {
            name: "Profit",
            xAxis,
            yAxis: profitAxis,
            valueYField: "profit",
            categoryXField: "market",
            tooltip: am5.Tooltip.new(root, {
                labelText: "Profit: {valueY}"
            })
        })
    );
    profitSeries.strokes.template.setAll({
        stroke: LIGHT_RED,
        strokeWidth: 3
    });
    profitSeries.bullets.push(() =>
        am5.Bullet.new(root, {
            sprite: am5.Circle.new(root, {
                radius: 5,
                fill: LIGHT_RED,
                stroke: WHITE,
                strokeWidth: 1
            })
        })
    );
    const legend = chart.children.push(
        am5.Legend.new(root, {})
    );
    legend.labels.template.setAll({
        fill: WHITE
    });
    legend.data.setAll([
        salesSeries,
        profitSeries
    ]);
    charts.market = {
        xAxis,
        salesSeries,
        profitSeries
    };
    ({ root, chart } = createXY("discountProfitChart"));
    const discountRenderer = am5xy.AxisRendererX.new(root, {});
    styleAxis(discountRenderer);
    discountRenderer.labels.template.adapters.add(
        "text",
        (text, target) => {
            const value = target.dataItem?.get("value");
            return value === undefined ? text : `${value}%`;
        }
    );
    xAxis = chart.xAxes.push(
        am5xy.ValueAxis.new(root, {
            min: 0,
            renderer: discountRenderer
        })
    );
    const profitAxisRenderer = am5xy.AxisRendererY.new(root, {});
    styleAxis(profitAxisRenderer);
    yAxis = chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
            renderer: profitAxisRenderer
        })
    );
    const zeroRange = yAxis.createAxisRange(
        yAxis.makeDataItem({ value: 0 })
    );
    zeroRange.get("grid").setAll({
        stroke: WHITE,
        strokeWidth: 2,
        strokeOpacity: 0.65
    });
    const scatterSeries = chart.series.push(
        am5xy.LineSeries.new(root, {
            name: "Transactions",
            xAxis,
            yAxis,
            valueXField: "discount",
            valueYField: "profit",
            tooltip: am5.Tooltip.new(root, {
                labelText: "Discount: {valueX}%\nProfit: {valueY}"
            })
        })
    );
    scatterSeries.strokes.template.setAll({
        strokeOpacity: 0
    });
    scatterSeries.bullets.push(() =>
        am5.Bullet.new(root, {
            sprite: am5.Circle.new(root, {
                radius: 3,
                fill: RED,
                fillOpacity: 0.5,
                strokeOpacity: 0
            })
        })
    );
    const trendSeries = chart.series.push(
        am5xy.LineSeries.new(root, {
            name: "Trend Line",
            xAxis,
            yAxis,
            valueXField: "discount",
            valueYField: "profit"
        })
    );
    trendSeries.strokes.template.setAll({
        stroke: LIGHT_RED,
        strokeWidth: 3
    });
    charts.scatter = {
        series: scatterSeries,
        trend: trendSeries
    };
}
async function loadFilters() {
    const response = await fetch("/api/filters");
    if (!response.ok) {
        throw new Error("Filters API failed");
    }
    const data = await response.json();
    const options = {
        marketFilter: data.markets,
        regionFilter: data.regions,
        categoryFilter: data.categories,
        segmentFilter: data.segments
    };
    for (const [id, values] of Object.entries(options)) {
        values.forEach(value => {
            $(id).add(new Option(value, value));
        });
    }
    $("startDate").min = data.date_range.min_date;
    $("startDate").max = data.date_range.max_date;
    $("endDate").min = data.date_range.min_date;
    $("endDate").max = data.date_range.max_date;
}
function getQuery() {
    const params = new URLSearchParams();
    const filters = {
        start_date: $("startDate").value,
        end_date: $("endDate").value,
        market: $("marketFilter").value,
        region: $("regionFilter").value,
        category: $("categoryFilter").value,
        segment: $("segmentFilter").value
    };
    Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
    });
    return params.toString();
}
async function loadDashboard() {
    const query = getQuery();
    const suffix = query ? `?${query}` : "";
    try {
        const [dashboardResponse, scatterResponse] =
            await Promise.all([
                fetch("/api/dashboard" + suffix),
                fetch("/api/discount-profit" + suffix)
            ]);
        if (!dashboardResponse.ok || !scatterResponse.ok) {
            throw new Error("Dashboard API failed");
        }
        const dashboard = await dashboardResponse.json();
        const scatter = await scatterResponse.json();
        const k = dashboard.kpis;
        $("totalSales").textContent = format(k.total_sales);
        $("totalProfit").textContent = format(k.total_profit);
        $("totalOrders").textContent = format(k.total_orders);
        $("returnRate").textContent = format(k.return_rate) + "%";
        const c = dashboard.charts;
        charts.monthly.xAxis.data.setAll(c.monthly_sales);
        charts.monthly.series.data.setAll(c.monthly_sales);
        charts.topCountriesChart.yAxis.data.setAll(c.top_countries);
        charts.topCountriesChart.series.data.setAll(c.top_countries);
        charts.categories.data.setAll(c.category_sales);
        const products = (c.top_products || [])
            .map(item => ({
                ...item,
                product_name: String(item.product_name ?? "").trim(),
                sales: Number(
                    String(item.sales ?? 0).replace(/,/g, "")
                )
            }))
            .filter(item =>
                item.product_name &&
                Number.isFinite(item.sales) &&
                item.sales > 0
            )
            .sort((a, b) => b.sales - a.sales)
            .slice(0, 10);
        charts.topProductsChart.yAxis.data.setAll(products);
        charts.topProductsChart.series.data.setAll(products);
        const markets = c.market_performance.map(item => ({
            ...item,
            sales: Number(item.sales) || 0,
            profit: Number(item.profit) || 0
        }));
        charts.market.xAxis.data.setAll(markets);
        charts.market.salesSeries.data.setAll(markets);
        charts.market.profitSeries.data.setAll(markets);
        const rawScatter = (scatter.data || [])
            .map(item => ({
                discount: Number(item.discount),
                profit: Number(item.profit)
            }))
            .filter(item =>
                Number.isFinite(item.discount) &&
                Number.isFinite(item.profit)
            );
        const maxDiscount = Math.max(
            0,
            ...rawScatter.map(item => item.discount)
        );
        const multiplier = maxDiscount <= 1 ? 100 : 1;
        const scatterData = rawScatter.map(item => ({
            discount: item.discount * multiplier,
            profit: item.profit
        }));
        charts.scatter.series.data.setAll(scatterData);
        charts.scatter.trend.data.setAll(
            calculateTrend(scatterData)
        );
    } catch (error) {
        console.error("Dashboard Loading Error:", error);
    }
}
async function init() {
    try {
        createCharts();
        await loadFilters();
        await loadDashboard();
        document.querySelectorAll(
            "#filters input, #filters select"
        ).forEach(element => {
            element.addEventListener("change", loadDashboard);
        });
        $("resetFilters").addEventListener("click", () => {
            document.querySelectorAll(
                "#filters input, #filters select"
            ).forEach(element => {
                element.value = "";
            });
            loadDashboard();
        });
        console.log("Dashboard Loaded Successfully");
    } catch (error) {
        console.error("Dashboard Initialization Error:", error);
    }
}
am5.ready(init);