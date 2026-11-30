
const API_URL = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("access_token");

const form = document.getElementById("sellWasteForm");
const categorySelect = document.getElementById("category");
const message = document.getElementById("pageMessage");
const submitButton = document.getElementById("submitButton");

const quantityInput = document.getElementById("quantity_kg");
const priceInput = document.getElementById("price_per_kg");
const estimatedTotal = document.getElementById("estimatedTotal");

let allPrices = [];

// Show message
function showMessage(text, type = "danger") {
    message.textContent = "";

    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.textContent = text;

    message.appendChild(alert);
}

// Load waste categories
async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/service/categories/`);

        if (!response.ok) {
            throw new Error("Could not load categories.");
        }

        const data = await response.json();

        const categories = Array.isArray(data)
            ? data
            : data.results || [];

        categorySelect.innerHTML =
            '<option value="">Select Category</option>';

        categories
            .filter(category => category.is_active)
            .forEach(category => {
                const option = document.createElement("option");

                option.value = category.id;
                option.textContent = category.name;

                categorySelect.appendChild(option);
            });

    } catch (error) {
        categorySelect.innerHTML =
            '<option value="">Category loading failed</option>';

        showMessage(error.message);
    }
}

// Load current prices from Admin Price API
async function loadCurrentPrices() {
    try {
        const response = await fetch(`${API_URL}/service/prices/`);

        if (!response.ok) {
            throw new Error("Could not load current prices.");
        }

        const data = await response.json();

        allPrices = Array.isArray(data)
            ? data
            : data.results || [];

    } catch (error) {
        console.error("Price loading error:", error);
        showMessage(error.message);
    }
}

// Update price when category changes
function updatePrice() {
    const selectedId = categorySelect.value;

    const selectedName =
        categorySelect.options[categorySelect.selectedIndex]?.text;

    const selectedPrice = allPrices.find(item => {
        const itemCategoryId =
            item.category?.id ?? item.category_id ?? item.category;

        return (
            String(itemCategoryId) === String(selectedId) ||
            String(item.category_name).toLowerCase() ===
                String(selectedName).toLowerCase()
        );
    });

    if (!selectedId || !selectedPrice) {
        priceInput.value = "";
        updateEstimatedTotal();
        return;
    }

    priceInput.value = selectedPrice.price_per_kg;

    updateEstimatedTotal();
}

// Calculate estimated total
function updateEstimatedTotal() {
    const quantity = Number(quantityInput.value);
    const price = Number(priceInput.value);

    if (
        quantity > 0 &&
        price > 0 &&
        Number.isFinite(quantity) &&
        Number.isFinite(price)
    ) {
        estimatedTotal.textContent =
            (quantity * price).toFixed(2);
    } else {
        estimatedTotal.textContent = "0.00";
    }
}

// Category change
categorySelect.addEventListener("change", updatePrice);

// Quantity change
quantityInput.addEventListener("input", updateEstimatedTotal);

// Create waste listing
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!token) {
        showMessage("Please login before submitting a listing.");
        return;
    }

    if (!priceInput.value) {
        showMessage("No current price found for this category.");
        return;
    }

    const listingData = {
        title: document.getElementById("title").value.trim(),

        category: Number(categorySelect.value),

        description:
            document.getElementById("description").value.trim(),

        quantity_kg: quantityInput.value,

        price_per_kg: priceInput.value,

        pickup_address:
            document.getElementById("pickup_address").value.trim()
    };

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        const response = await fetch(
            `${API_URL}/marketplace/listings/`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify(listingData)
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(JSON.stringify(data));
        }

        showMessage(
            "Your waste listing has been created successfully!",
            "success"
        );

        form.reset();

        priceInput.value = "";
        estimatedTotal.textContent = "0.00";

        setTimeout(() => {
            window.location.href = "marketplace.html";
        }, 1500);

    } catch (error) {
        showMessage("Listing failed: " + error.message);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Listing";
    }
});

// Initial load
async function initializeSellWaste() {
    await loadCategories();
    await loadCurrentPrices();
}

initializeSellWaste();
