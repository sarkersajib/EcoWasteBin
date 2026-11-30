
const API_URL = "http://127.0.0.1:8000/api";

const productContainer = document.getElementById("productContainer");
const message = document.getElementById("marketplaceMessage");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");

let allListings = [];
let selectedCategory = "All";

const categoryIcons = {
    Plastic: "🧴",
    Paper: "📚",
    Metal: "🔩",
    "E-Waste": "🔌",
    Glass: "🍾",
    Other: "♻",
    Others: "♻"
};

async function loadCategories() {
    try {
        const response = await fetch(`${API_URL}/service/categories/`);

        if (!response.ok) {
            throw new Error("Could not load categories.");
        }

        const categories = await response.json();
        const container = document.getElementById("categories");

        container.innerHTML = "";

        const allButton = createCategoryButton("All");
        allButton.classList.add("btn-success");
        container.appendChild(allButton);

        categories
            .filter(category => category.is_active)
            .forEach(category => {
                container.appendChild(
                    createCategoryButton(category.name)
                );
            });

    } catch (error) {
        console.error("Category error:", error);
    }
}

function createCategoryButton(name) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "btn btn-outline-success category-filter";
    button.dataset.category = name;
    button.textContent = name;

    button.addEventListener("click", () => {
        selectedCategory = name;

        document.querySelectorAll(".category-filter").forEach(item => {
            item.classList.toggle(
                "btn-success",
                item.dataset.category === name
            );

            item.classList.toggle(
                "btn-outline-success",
                item.dataset.category !== name
            );
        });

        renderListings();
    });

    return button;
}


    
async function loadListings() {
    const token = localStorage.getItem("access_token");
    const refreshToken = localStorage.getItem("refresh_token");

    if (!token && !refreshToken) {
        message.textContent = "Please login to view marketplace listings.";
        return;
    }

    message.textContent = "Loading marketplace listings...";

    try {
        const response = await apiRequest(
            `${API_URL}/marketplace/listings/`,
            {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(data));
        }

        // Support both paginated and non-paginated responses
        allListings = Array.isArray(data)
            ? data
            : (data.results || []);

        console.log("Loaded Listings:", allListings);
        console.log("Total Listings:", allListings.length);

        message.textContent = "";
        renderListings();

    } catch (error) {
        console.error("Listings error:", error);
        message.textContent =
            "Could not load listings: " + error.message;
    }
}


console.log("Marketplace JS Loaded");

// Load Current Waste Prices
async function loadWastePrices() {
    const container = document.getElementById("wastePriceContainer");

    if (!container) return;

    try {
        container.innerHTML = `
            <div class="col-12 text-center">
                Loading prices...
            </div>
        `;

        const response = await fetch(`${API_URL}/service/prices/`);

        if (!response.ok) {
            throw new Error("Unable to load waste prices.");
        }

        const data = await response.json();

        const prices = Array.isArray(data)
            ? data
            : (data.results || []);

        if (prices.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    No prices available.
                </div>
            `;
            return;
        }

        container.innerHTML = prices.map(item => `
            <div class="col-6 col-lg-3">
                <div class="product-card">
                    <div class="product-icon">
                        ${categoryIcons[item.category_name] || "♻"}
                    </div>

                    <h6>${escapePriceHTML(item.category_name || "Waste")}</h6>

                    <div class="product-price">
                        ৳ ${Number(item.price_per_kg).toFixed(2)} / KG
                    </div>

                    <p class="product-stock mb-0">
                        Current Price
                    </p>
                </div>
            </div>
        `).join("");

    } catch (error) {
        console.error("Waste Price Error:", error);

        container.innerHTML = `
            <div class="col-12 text-center text-danger">
                Could not load waste prices.
            </div>
        `;
    }
}

// Prevent HTML injection in category names
function escapePriceHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function renderListings() {
    productContainer.innerHTML = "";

    const query = searchInput.value.toLowerCase().trim();

    const filteredListings = allListings.filter(item => {
        const title = (item.title || "").toLowerCase();
        const category = item.category_name || "";

        const matchesSearch =
            title.includes(query) || category.toLowerCase().includes(query);

        const matchesCategory =
            selectedCategory === "All" ||
            category.toLowerCase() === selectedCategory.toLowerCase() ||
            (selectedCategory === "Others" && category === "Other");

        return matchesSearch && matchesCategory;
    });

    filteredListings.forEach(item => {
        const column = document.createElement("div");
        column.className = "col-6 col-lg-3 product-item";

        const card = document.createElement("div");
        card.className = "product-card";

        const icon = document.createElement("div");
        icon.className = "product-icon";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.title || "Waste listing";
            image.style.maxWidth = "100%";
            image.style.maxHeight = "100%";
            image.style.objectFit = "contain";
            icon.appendChild(image);
        } else {
            icon.textContent = categoryIcons[item.category_name] || "♻";
        }

        const title = document.createElement("h6");
        title.textContent = item.title || "Waste listing";

        const price = document.createElement("div");
        price.className = "product-price";
        price.textContent = `৳ ${item.price_per_kg} / KG`;

        const stock = document.createElement("p");
        stock.className = "product-stock";
        stock.textContent =
            `Quantity: ${item.quantity_kg} KG · ${item.status}`;

        const total = document.createElement("p");
        total.className = "small text-secondary";
        total.textContent = `Estimated total: ৳ ${item.estimated_total}`;

        const button = document.createElement("button");
        button.className = "sell-button";
        button.textContent = "View / Pickup";

        // button.addEventListener("click", () => {
        //     window.location.href =
        //         "pickup.html?product=" +
        //         encodeURIComponent(item.title || "");
        // });

        button.addEventListener("click", () => {
            const params = new URLSearchParams({
                listing: item.id,
                product: item.title || "Waste Listing"
            });

            window.location.href = `pickup.html?${params.toString()}`;
        });

        card.append(icon, title, price, stock, total, button);
        column.appendChild(card);
        productContainer.appendChild(column);
    });

    emptyMessage.style.display =
        filteredListings.length === 0 ? "block" : "none";

    if (filteredListings.length === 0) {
        emptyMessage.textContent = query || selectedCategory !== "All"
            ? "No matching listings found."
            : "No listings available yet.";
    }
}

searchInput.addEventListener("input", renderListings);

async function initMarketplace() {
    await loadCategories();
    await loadWastePrices();
    await loadListings();
}

initMarketplace();
