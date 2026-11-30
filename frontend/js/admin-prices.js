const API_URL = "http://127.0.0.1:8000/api";

let allPrices = [];
let allCategories = [];

const priceForm = document.getElementById("priceForm");
const priceTable = document.getElementById("priceTable");
const formMessage = document.getElementById("formMessage");
const pageMessage = document.getElementById("pageMessage");


// Get Token
function getToken() {
    return localStorage.getItem("access_token");
}


// Escape HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// Show Message
function showMessage(element, message, type = "success") {

    element.innerHTML = `
        <div class="alert alert-${type}">
            ${escapeHTML(message)}
        </div>
    `;
}


// Set Today's Date
function setTodayDate() {

    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    document.getElementById("effectiveDate").value = localDate;
}


// Load Categories
async function loadCategories() {

    try {

        const response = await fetch(
            `${API_URL}/service/categories/`
        );

        if (!response.ok) {
            throw new Error("Unable to load categories.");
        }

        const data = await response.json();

        allCategories = Array.isArray(data)
            ? data
            : data.results || [];

        const categorySelect = document.getElementById("category");

        categorySelect.innerHTML = `
            <option value="">Select Category</option>
        `;

        allCategories.forEach(category => {

            categorySelect.innerHTML += `
                <option value="${category.id}">
                    ${escapeHTML(category.name)}
                </option>
            `;

        });

        document.getElementById("totalCategories").textContent =
            allCategories.length;

        document.getElementById("activeCategories").textContent =
            allCategories.length;

    } catch (error) {

        showMessage(formMessage, error.message, "danger");

    }
}


// Load Price History
async function loadPrices() {

    const token = getToken();

    try {

        priceTable.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    Loading prices...
                </td>
            </tr>
        `;

        const response = await fetch(
            `${API_URL}/service/admin/prices/`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        // if (!response.ok) {
        //     throw new Error("Unable to load price history.");
        // }
        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                `API Error: ${response.status} - ${errorText}`
            );
        }

        const data = await response.json();

        allPrices = Array.isArray(data)
            ? data
            : data.results || [];

        document.getElementById("totalPrices").textContent =
            allPrices.length;

        displayPrices();

    } catch (error) {

        priceTable.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

    }
}


// Display Prices
function displayPrices() {

    if (allPrices.length === 0) {

        priceTable.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No price records found.
                </td>
            </tr>
        `;

        return;
    }

    priceTable.innerHTML = allPrices.map(price => {

        return `
            <tr>

                <td>${price.id}</td>

                <td>${escapeHTML(price.category_name)}</td>

                <td>৳${escapeHTML(price.price_per_kg)}</td>

                <td>${escapeHTML(price.effective_date)}</td>

                <td>${escapeHTML(price.available_quantity_kg)} KG</td>

                <td>
                    ${price.created_at
                        ? new Date(price.created_at).toLocaleDateString()
                        : "N/A"}
                </td>

            </tr>
        `;

    }).join("");

}


// Add New Price
priceForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const token = getToken();

    const category = document.getElementById("category").value;
    const price = document.getElementById("pricePerKg").value;
    const date = document.getElementById("effectiveDate").value;
    const quantity = document.getElementById("availableQuantity").value;

    if (!category || !price || !date || quantity === "") {

        showMessage(
            formMessage,
            "Please fill in all fields.",
            "warning"
        );

        return;
    }

    const saveButton = document.getElementById("saveButton");

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        const response = await fetch(
            `${API_URL}/service/admin/prices/`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({

                    category: Number(category),
                    price_per_kg: price,
                    effective_date: date,
                    available_quantity_kg: quantity

                })
            }
        );

        const data = await response.json();

        if (!response.ok) {

            const errorMessage = Object.entries(data)
                .map(([field, messages]) => {
                    return `${field}: ${
                        Array.isArray(messages)
                            ? messages.join(", ")
                            : messages
                    }`;
                })
                .join(" | ");

            throw new Error(
                errorMessage || "Failed to add waste price."
            );
        }

        showMessage(
            formMessage,
            "New waste price added successfully!"
        );

        priceForm.reset();
        setTodayDate();

        await loadPrices();

    } catch (error) {

        showMessage(
            formMessage,
            error.message,
            "danger"
        );

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Add Waste Price";

    }

});


// Initialize Page
document.addEventListener("DOMContentLoaded", async function() {

    setTodayDate();

    await loadCategories();

    await loadPrices();

});