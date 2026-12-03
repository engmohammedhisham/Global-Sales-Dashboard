from pathlib import Path
import pandas as pd
import joblib
from flask import jsonify, request
ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = ROOT / "models" / "best_sales_model.joblib"
DATA_PATH = ROOT / "data" / "raw" / "Global Superstore.xls"
FEATURES = [
    "Order_Month",
    "Order_DayOfWeek",
    "Quantity",
    "Discount",
    "Country",
    "Market",
    "Region",
    "Category",
    "Sub-Category",
    "Segment",
    "Ship Mode",
    "Order Priority"
]
model = None
options = {}
def register_ml_routes(app):
    global model, options
    if MODEL_PATH.exists():
        model = joblib.load(MODEL_PATH)
    if DATA_PATH.exists():
        df = pd.read_excel(
            DATA_PATH,
            sheet_name="Orders",
            engine="xlrd"
        )
        columns = {
            "countries": "Country",
            "markets": "Market",
            "regions": "Region",
            "categories": "Category",
            "sub_categories": "Sub-Category",
            "segments": "Segment",
            "ship_modes": "Ship Mode",
            "order_priorities": "Order Priority"
        }
        for key, col in columns.items():
            options[key] = sorted(
                df[col].dropna().astype(str).unique().tolist()
            )
        products = (
            df.groupby(["Product ID", "Product Name"])["Sales"]
            .sum()
            .sort_values(ascending=False)
            .head(100)
        )
        options["top_products"] = [
            {
                "product_id": product_id,
                "product_name": product_name
            }
            for product_id, product_name in products.index
        ]
    @app.route("/api/ml/model-info")
    def ml_model_info():
        return jsonify({
            "status": "ready" if model is not None else "not_ready",
            "problem_type": "Supervised Learning / Regression",
            "target": "Sales",
            "features": FEATURES,
            "model": (
                type(model.named_steps["model"]).__name__
                if model is not None else None
            )
        })
    @app.route("/api/ml/options")
    def ml_options():
        if not options:
            return jsonify(error="Dataset options unavailable"), 503
        return jsonify(options)
    @app.route("/api/ml/predict-sales", methods=["POST"])
    def predict_sales():
        if model is None:
            return jsonify(error="Model not found"), 503
        data = request.get_json(silent=True) or {}
        required = [
            "order_date",
            "country",
            "market",
            "region",
            "category",
            "sub_category",
            "segment",
            "ship_mode",
            "order_priority",
            "quantity",
            "discount"
        ]
        missing = [
            key for key in required
            if key not in data or data[key] is None or data[key] == ""
        ]
        if missing:
            return jsonify({
                "error": "Missing required fields",
                "fields": missing
            }), 400
        try:
            order_date = pd.to_datetime(
                data["order_date"],
                errors="raise"
            )
            quantity = float(data["quantity"])
            discount = float(data["discount"])
            if quantity <= 0:
                raise ValueError("Quantity must be greater than zero")
            if not 0 <= discount <= 1:
                raise ValueError("Discount must be between 0 and 1")
            sample = pd.DataFrame([{
                "Order_Month": order_date.month,
                "Order_DayOfWeek": order_date.dayofweek,
                "Quantity": quantity,
                "Discount": discount,
                "Country": str(data["country"]),
                "Market": str(data["market"]),
                "Region": str(data["region"]),
                "Category": str(data["category"]),
                "Sub-Category": str(data["sub_category"]),
                "Segment": str(data["segment"]),
                "Ship Mode": str(data["ship_mode"]),
                "Order Priority": str(data["order_priority"])
            }], columns=FEATURES)
            prediction = float(model.predict(sample)[0])
            prediction = max(0, prediction)
            return jsonify({
                "predicted_sales": round(prediction, 2),
                "prediction_unit": "one order line",
                "model": type(
                    model.named_steps["model"]
                ).__name__
            })
        except (ValueError, TypeError) as error:
            return jsonify(error=str(error)), 400