from pathlib import Path
from datetime import datetime
import sqlite3
from flask import Flask, jsonify, request, render_template, g
app = Flask(__name__)
from src.machine_learning.api import register_ml_routes
register_ml_routes(app)
DB_PATH = Path(__file__).resolve().parent / "database" / "global_sales.db"
MAX_SCATTER_POINTS = 1200
INDEXES_READY = False
def get_db():
    if not DB_PATH.exists():
        raise FileNotFoundError("Database not found")
    if "db_conn" not in g:
        conn = sqlite3.connect(DB_PATH, timeout=15)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA temp_store=MEMORY")
        conn.execute("PRAGMA cache_size=-20000")
        conn.execute("PRAGMA busy_timeout=10000")
        ensure_indexes(conn)
        g.db_conn = conn
    return g.db_conn
def ensure_indexes(conn):
    global INDEXES_READY
    if INDEXES_READY:
        return
    indexes = [
        "CREATE INDEX IF NOT EXISTS idx_ol_date ON order_lines(order_date)",
        "CREATE INDEX IF NOT EXISTS idx_ol_market ON order_lines(market)",
        "CREATE INDEX IF NOT EXISTS idx_ol_region ON order_lines(region)",
        "CREATE INDEX IF NOT EXISTS idx_ol_category ON order_lines(category)",
        "CREATE INDEX IF NOT EXISTS idx_ol_segment ON order_lines(segment)",
        "CREATE INDEX IF NOT EXISTS idx_ol_order ON order_lines(order_id)",
        "CREATE INDEX IF NOT EXISTS idx_ol_row ON order_lines(row_id)",
        "CREATE INDEX IF NOT EXISTS idx_returns_order ON returns(order_id)"
    ]
    for sql in indexes:
        conn.execute(sql)
    conn.commit()
    INDEXES_READY = True
@app.teardown_appcontext
def close_db(error=None):
    conn = g.pop("db_conn", None)
    if conn is not None:
        conn.close()
def db(sql, params=(), one=False):
    cur = get_db().execute(sql, params)
    if one:
        row = cur.fetchone()
        cur.close()
        return dict(row) if row else {}
    rows = [dict(r) for r in cur.fetchall()]
    cur.close()
    return rows
def filters(extra=None):
    conditions = []
    params = []
    start = request.args.get("start_date")
    end = request.args.get("end_date")
    for value in [start, end]:
        if value:
            datetime.strptime(value, "%Y-%m-%d")
    if start and end and start > end:
        raise ValueError("Invalid date range")
    if start:
        conditions.append("ol.order_date >= ?")
        params.append(start)
    if end:
        conditions.append("ol.order_date <= ?")
        params.append(end)
    all_options = {
        "market": {"all", "all markets", "الكل"},
        "region": {"all", "all regions", "الكل"},
        "category": {"all", "all categories", "الكل"},
        "segment": {"all", "all segments", "الكل"}
    }
    for col, ignored in all_options.items():
        values = [
            v.strip()
            for item in request.args.getlist(col)
            for v in item.split(",")
            if v.strip()
        ]
        values = [
            v for v in values
            if v.lower() not in ignored
        ]
        if values:
            placeholders = ",".join("?" for _ in values)
            conditions.append(
                f"ol.{col} IN ({placeholders})"
            )
            params.extend(values)
    if extra:
        conditions.extend(extra)
    where = (
        "WHERE " + " AND ".join(conditions)
        if conditions else ""
    )
    return where, params
@app.route("/")
def home():
    return render_template("index.html")
@app.route("/api/health")
def health():
    counts = db("""
        SELECT
            (SELECT COUNT(*) FROM orders) AS orders,
            (SELECT COUNT(*) FROM order_lines) AS order_lines,
            (SELECT COUNT(*) FROM returns) AS returns,
            (SELECT COUNT(*) FROM people) AS people
    """, one=True)
    return jsonify(
        status="healthy",
        database="connected",
        tables=counts
    )
@app.route("/api/filters")
def get_filters():
    dates = db("""
        SELECT
            MIN(order_date) AS min_date,
            MAX(order_date) AS max_date
        FROM order_lines
    """, one=True)
    options = {
        "markets": "market",
        "regions": "region",
        "categories": "category",
        "segments": "segment"
    }
    result = {}
    for key, col in options.items():
        result[key] = [
            row["value"]
            for row in db(f"""
                SELECT DISTINCT {col} AS value
                FROM order_lines
                WHERE {col} IS NOT NULL
                ORDER BY {col}
            """)
        ]
    return jsonify(
        date_range=dates,
        **result
    )
@app.route("/api/dashboard")
def dashboard():
    where, params = filters()
    kpis = db(f"""
        SELECT
            ROUND(COALESCE(SUM(ol.sales), 0), 2)
                AS total_sales,
            ROUND(COALESCE(SUM(ol.profit), 0), 2)
                AS total_profit,
            COUNT(DISTINCT ol.order_id)
                AS total_orders
        FROM order_lines ol
        {where}
    """, params, True)
    returned = db(f"""
        SELECT COUNT(DISTINCT r.order_id) AS total
        FROM returns r
        JOIN (
            SELECT DISTINCT ol.order_id
            FROM order_lines ol
            {where}
        ) f ON r.order_id = f.order_id
    """, params, True)["total"]
    total = kpis["total_orders"]
    kpis["returned_orders"] = returned
    kpis["return_rate"] = round(
        returned / total * 100, 2
    ) if total else 0
    monthly = db(f"""
        SELECT
            strftime('%Y-%m', ol.order_date) AS month,
            ROUND(SUM(ol.sales), 2) AS sales
        FROM order_lines ol
        {where}
        GROUP BY month
        ORDER BY month
    """, params)
    countries = db(f"""
        SELECT
            ol.country,
            ROUND(SUM(ol.sales), 2) AS sales
        FROM order_lines ol
        {where}
        GROUP BY ol.country
        ORDER BY sales DESC
        LIMIT 10
    """, params)
    categories = db(f"""
        SELECT
            ol.category,
            ROUND(SUM(ol.sales), 2) AS sales
        FROM order_lines ol
        {where}
        GROUP BY ol.category
        ORDER BY sales DESC
    """, params)
    category_total = sum(
        item["sales"] for item in categories
    )
    for item in categories:
        item["share_percent"] = round(
            item["sales"] / category_total * 100, 2
        ) if category_total else 0
    product_where, product_params = filters([
        "ol.product_name IS NOT NULL",
        "TRIM(ol.product_name) <> ''",
        "ol.sales IS NOT NULL"
    ])
    products = db(f"""
        SELECT
            MIN(TRIM(ol.product_name)) AS product_name,
            ROUND(SUM(ol.sales), 2) AS sales
        FROM order_lines ol
        {product_where}
        GROUP BY LOWER(TRIM(ol.product_name))
        HAVING SUM(ol.sales) > 0
        ORDER BY sales DESC
        LIMIT 10
    """, product_params)
    markets = db(f"""
        SELECT
            ol.market,
            ROUND(SUM(ol.sales), 2) AS sales,
            ROUND(SUM(ol.profit), 2) AS profit
        FROM order_lines ol
        {where}
        GROUP BY ol.market
        ORDER BY sales DESC
    """, params)
    return jsonify({
        "kpis": kpis,
        "charts": {
            "monthly_sales": monthly,
            "top_countries": countries,
            "category_sales": categories,
            "top_products": products,
            "market_performance": markets
        }
    })
@app.route("/api/discount-profit")
def discount_profit():
    where, params = filters([
        "ol.discount IS NOT NULL",
        "ol.profit IS NOT NULL"
    ])
    data = db(f"""
        WITH numbered AS (
            SELECT
                ol.row_id,
                ol.discount,
                ol.profit,
                ol.category,
                ol.product_name,
                ol.sales,
                ROW_NUMBER() OVER (
                    ORDER BY ol.row_id
                ) AS rn,
                COUNT(*) OVER () AS total
            FROM order_lines ol
            {where}
        )
        SELECT
            row_id,
            discount,
            profit,
            category,
            product_name,
            sales,
            total
        FROM numbered
        WHERE (rn - 1) % CASE
            WHEN total > ? THEN
                CAST((total + ? - 1) / ? AS INTEGER)
            ELSE 1
        END = 0
        ORDER BY row_id
    """, params + [
        MAX_SCATTER_POINTS,
        MAX_SCATTER_POINTS,
        MAX_SCATTER_POINTS
    ])
    total = data[0]["total"] if data else 0
    for row in data:
        row.pop("total", None)
    return jsonify(
        count=total,
        sampled_count=len(data),
        data=data
    )
@app.errorhandler(ValueError)
def bad_request(error):
    return jsonify(error=str(error)), 400
@app.errorhandler(FileNotFoundError)
def database_error(error):
    return jsonify(error=str(error)), 500
@app.errorhandler(sqlite3.Error)
def sql_error(error):
    app.logger.exception("Database error")
    return jsonify(
        error="Database query failed"
    ), 500
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5055, debug=False)