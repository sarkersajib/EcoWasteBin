
const API_URL = "http://127.0.0.1:8000/api";

let allListings = [];

const listingTable = document.getElementById("listingTable");
const pageMessage = document.getElementById("pageMessage");


// Get token
function getToken() {
    return localStorage.getItem("access_token");
}


// Show message
function showMessage(message, type = "success") {

    pageMessage.innerHTML = `
        <div class="alert alert-${type}">
            ${escapeHTML(message)}
        </div>
    `;
}


// Load all listings
async function loadListings() {

    const token = getToken();

    try {

        listingTable.innerHTML = `
            <tr>
                <td colspan="10" class="text-center">
                    Loading...
                </td>
            </tr>
        `;

        const response = await fetch(
            `${API_URL}/marketplace/admin/listings/`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load listings. Check Admin permission.");
        }

        const data = await response.json();

        allListings = Array.isArray(data)
            ? data
            : data.results || [];

        displaySummary();
        displayListings();

    } catch (error) {

        listingTable.innerHTML = `
            <tr>
                <td colspan="10" class="text-center text-danger">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}


// Display summary
function displaySummary() {

    document.getElementById("totalListings").textContent =
        allListings.length;

    document.getElementById("pendingListings").textContent =
        allListings.filter(item => item.status === "PENDING").length;

    document.getElementById("acceptedListings").textContent =
        allListings.filter(item => item.status === "ACCEPTED").length;

    document.getElementById("completedListings").textContent =
        allListings.filter(item => item.status === "COMPLETED").length;
}


// Display listings
function displayListings() {

    const searchValue = document
        .getElementById("searchInput")
        .value.toLowerCase()
        .trim();

    const selectedStatus = document
        .getElementById("statusFilter")
        .value;


    const filteredListings = allListings.filter(item => {

        const matchesSearch =
            (item.title || "").toLowerCase().includes(searchValue) ||
            (item.seller_name || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            !selectedStatus || item.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });


    if (filteredListings.length === 0) {

        listingTable.innerHTML = `
            <tr>
                <td colspan="10" class="text-center">
                    No listings found.
                </td>
            </tr>
        `;

        return;
    }


    listingTable.innerHTML = filteredListings.map(item => {

        return `
            <tr>

                <td>${item.id}</td>

                <td>${escapeHTML(item.title)}</td>

                <td>${escapeHTML(item.seller_name || "N/A")}</td>

                <td>${escapeHTML(item.category_name || "N/A")}</td>

                <td>${escapeHTML(item.quantity_kg)}</td>

                <td>৳${escapeHTML(item.price_per_kg)}</td>

                <td>৳${escapeHTML(item.estimated_total)}</td>

                <td>${escapeHTML(item.pickup_address || "N/A")}</td>

                <td>
                    <span class="badge ${getStatusClass(item.status)}">
                        ${escapeHTML(item.status)}
                    </span>
                </td>

                <td>
                    ${item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "N/A"}
                </td>

            </tr>
        `;

    }).join("");

}


// Status badge
function getStatusClass(status) {

    const classes = {
        PENDING: "bg-warning text-dark",
        ACCEPTED: "bg-info text-dark",
        COLLECTED: "bg-primary",
        COMPLETED: "bg-success",
        CANCELLED: "bg-danger"
    };

    return classes[status] || "bg-secondary";
}


// Escape HTML
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[char]);
}


// Search event
document
    .getElementById("searchInput")
    .addEventListener("input", displayListings);


// Filter event
document
    .getElementById("statusFilter")
    .addEventListener("change", displayListings);


// Load data when page opens
document.addEventListener(
    "DOMContentLoaded",
    loadListings
);
