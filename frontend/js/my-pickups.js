
const API_URL = "http://127.0.0.1:8000/api";

const container = document.getElementById("pickupContainer");
const pageMessage = document.getElementById("pageMessage");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

let allPickups = [];

async function loadPickups() {
    const token = localStorage.getItem("access_token");

    if (!token) {
        pageMessage.textContent = "Please login to view your pickup requests.";
        pageMessage.className = "text-danger";
        return;
    }

    pageMessage.textContent = "Loading pickup requests...";

    try {
        const response = await fetch(`${API_URL}/pickup/requests/`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });

        const data = await response.json();

        if (response.status === 401) {
            throw new Error("Login session expired. Please login again.");
        }

        if (!response.ok) {
            throw new Error(data.detail || "Could not load pickup requests.");
        }

        allPickups = Array.isArray(data) ? data : (data.results || []);

        pageMessage.textContent = "";
        renderPickups();

    } catch (error) {
        console.error("Pickup loading error:", error);
        pageMessage.textContent = error.message;
        pageMessage.className = "text-danger";
    }
}

function renderPickups() {
    container.replaceChildren();

    document.getElementById("totalRequests").textContent =
        allPickups.length;

    document.getElementById("pendingRequests").textContent =
        allPickups.filter(item => item.status === "PENDING").length;

    document.getElementById("completedRequests").textContent =
        allPickups.filter(item => item.status === "COMPLETED").length;

    const query = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = allPickups.filter(item => {
        const title = (item.listing_title || "").toLowerCase();

        return title.includes(query) &&
            (selectedStatus === "all" || item.status === selectedStatus);
    });

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "col-12";

        const box = document.createElement("div");
        box.className = "empty-state";

        const heading = document.createElement("h5");
        heading.textContent = allPickups.length === 0
            ? "No Pickup Requests Yet"
            : "No Matching Requests";

        const description = document.createElement("p");
        description.className = "text-secondary";
        description.textContent = allPickups.length === 0
            ? "Your pickup requests will appear here."
            : "Try another search or status filter.";

        box.append(heading, description);
        empty.appendChild(box);
        container.appendChild(empty);
        return;
    }

    filtered.forEach(item => {
        const column = document.createElement("div");
        column.className = "col-md-6 col-xl-4";

        const card = document.createElement("div");
        card.className = "pickup-card";

        const title = document.createElement("h5");
        title.className = "text-success fw-bold";
        title.textContent = item.listing_title || "Waste Listing";

        const status = document.createElement("span");
        status.className = `status ${item.status}`;
        status.textContent = item.status;

        const address = document.createElement("p");
        address.className = "mt-3";
        address.textContent = `Address: ${item.pickup_address}`;

        const schedule = document.createElement("p");
        schedule.textContent = item.scheduled_at
            ? `Scheduled: ${new Date(item.scheduled_at).toLocaleString()}`
            : "Schedule: Not set";

        const requestId = document.createElement("p");
        requestId.className = "small text-secondary";
        requestId.textContent = `Request ID: ${item.id}`;

        const notes = document.createElement("p");
        notes.className = "small text-secondary";
        notes.textContent = item.notes
            ? `Notes: ${item.notes}`
            : "No additional notes.";

        // card.append(title, status, address, schedule, requestId, notes);
        const updateButton = document.createElement("button");
        updateButton.className = "btn btn-success btn-sm mt-2";

        if (item.status === "PENDING") {
            updateButton.textContent = "Accept Pickup";
            updateButton.onclick = () => updatePickupStatus(item.id, "ACCEPTED");
        } else if (item.status === "ACCEPTED") {
            updateButton.textContent = "Mark as Collected";
            updateButton.onclick = () => updatePickupStatus(item.id, "COLLECTED");
        } else if (item.status === "COLLECTED") {
            updateButton.textContent = "Complete Pickup";
            updateButton.onclick = () => updatePickupStatus(item.id, "COMPLETED");
        } else {
            updateButton.textContent = "No Further Action";
            updateButton.disabled = true;
        }

        card.append(
            title,
            status,
            address,
            schedule,
            requestId,
            notes,
            updateButton
        );
        column.appendChild(card);
        container.appendChild(column);
    });
}

searchInput.addEventListener("input", renderPickups);
statusFilter.addEventListener("change", renderPickups);
async function updatePickupStatus(id, newStatus) {
    const token = localStorage.getItem("access_token");

    try {
        const response = await fetch(
            `${API_URL}/pickup/requests/${id}/status/`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || data.status || "Status update failed."
            );
        }

        alert(
            `Pickup status updated to ${data.status}.\nPoints earned: ${data.points_earned}`
        );

        await loadPickups();

    } catch (error) {
        console.error("Status update error:", error);
        alert(error.message);
    }
}
loadPickups();
