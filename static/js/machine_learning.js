const ml$ = id => document.getElementById(id);
function fillDropdown(id, values, selectedValue = "") {
    const select = ml$(id);
    values.forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
    });
    if (values.includes(selectedValue)) {
        select.value = selectedValue;
    }
}
async function loadMLData() {
    const status = ml$("mlModelStatus");
    try {
        const [modelResponse, optionsResponse] = await Promise.all([
            fetch("/api/ml/model-info"),
            fetch("/api/ml/options")
        ]);
        if (!modelResponse.ok || !optionsResponse.ok) {
            throw new Error("Could not load ML data");
        }
        const model = await modelResponse.json();
        const options = await optionsResponse.json();
        if (model.status !== "ready") {
            throw new Error("Machine Learning model is not ready");
        }
        fillDropdown("mlCountry", options.countries, "United States");
        fillDropdown("mlMarket", options.markets, "US");
        fillDropdown("mlRegion", options.regions, "East");
        fillDropdown("mlCategory", options.categories, "Technology");
        fillDropdown("mlSubCategory", options.sub_categories, "Accessories");
        fillDropdown("mlSegment", options.segments, "Consumer");
        fillDropdown("mlShipMode", options.ship_modes, "Same Day");
        fillDropdown("mlPriority", options.order_priorities, "Critical");
        status.textContent = "Model Ready: " + model.model;
        status.style.color = "green";
    } catch (error) {
        status.textContent = error.message;
        status.classList.add("ml-error");
        console.error("ML Loading Error:", error);
    }
}
async function predictSales(event) {
    event.preventDefault();
    const button = ml$("predictButton");
    const result = ml$("mlResult");
    const errorBox = ml$("mlError");
    button.disabled = true;
    button.textContent = "Predicting...";
    result.hidden = true;
    errorBox.textContent = "";
    const data = {
        order_date: ml$("mlOrderDate").value,
        country: ml$("mlCountry").value,
        market: ml$("mlMarket").value,
        region: ml$("mlRegion").value,
        category: ml$("mlCategory").value,
        sub_category: ml$("mlSubCategory").value,
        segment: ml$("mlSegment").value,
        ship_mode: ml$("mlShipMode").value,
        order_priority: ml$("mlPriority").value,
        quantity: Number(ml$("mlQuantity").value),
        discount: Number(ml$("mlDiscount").value)
    };
    try {
        const response = await fetch("/api/ml/predict-sales", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });
        const prediction = await response.json();
        if (!response.ok) {
            throw new Error(prediction.error || "Prediction failed");
        }
        ml$("predictedSales").textContent = Number(prediction.predicted_sales).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        ml$("predictionModel").textContent = "Model: " + prediction.model;
        result.hidden = false;
    } catch (error) {
        errorBox.textContent = error.message;
        console.error("Prediction Error:", error);
    } finally {
        button.disabled = false;
        button.textContent = "Predict Sales";
    }
}
document.addEventListener("DOMContentLoaded", () => {
    loadMLData();
    ml$("predictionForm").addEventListener("submit", predictSales);
});