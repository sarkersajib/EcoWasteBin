
const API_URL = "http://127.0.0.1:8000/api";

const pickupForm = document.getElementById("pickupForm");
const pickupDate = document.getElementById("pickupDate");
const formMessage = document.getElementById("formMessage");
const selectedListing = document.getElementById("selectedListing");

const params = new URLSearchParams(window.location.search);

const listingId = params.get("listing");
const productTitle = params.get("product");

// Set minimum date and time to the current local time.
function getLocalDateTime() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    return now.toISOString().slice(0, 16);
}

pickupDate.min = getLocalDateTime();

// Show selected product.
if (listingId) {
    selectedListing.textContent =
        `Selected Product: ${productTitle || "Waste Listing"} (ID: ${listingId})`;
} else {
    selectedListing.textContent =
        "No product selected. Please select a product from Marketplace.";

    selectedListing.className = "alert alert-warning";
}

// Submit pickup request.
pickupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!pickupForm.checkValidity()) {
        pickupForm.reportValidity();
        return;
    }

    
    const token = localStorage.getItem("access_token");
    const refreshToken = localStorage.getItem("refresh_token");

    if (!token && !refreshToken) {
        formMessage.className = "text-danger mb-3";
        formMessage.textContent = "Please login first.";
        return;
    }

    if (!listingId) {
        formMessage.className = "text-danger mb-3";
        formMessage.textContent =
            "Please select a product from Marketplace first.";
        return;
    }

    const selectedDate = pickupDate.value;

    if (new Date(selectedDate) <= new Date()) {
        formMessage.className = "text-danger mb-3";
        formMessage.textContent =
            "Please select a future pickup date and time.";
        return;
    }

    const requestData = {
        listing: Number(listingId),
        scheduled_at: selectedDate,
        notes: document.getElementById("notes").value.trim()
    };

    const submitButton = pickupForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    formMessage.className = "text-secondary mb-3";
    formMessage.textContent = "Sending pickup request...";

    try {
        const response = await apiRequest(
            `${API_URL}/pickup/requests/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(requestData)
            }
        );
        // const response = await fetch(
        //     `${API_URL}/pickup/requests/`,
        //     {
        //         method: "POST",
        //         headers: {
        //             "Content-Type": "application/json",
        //             "Authorization": `Bearer ${token}`,
        //             "Accept": "application/json"
        //         },
        //         body: JSON.stringify(requestData)
        //     }
        // );

        const data = await response.json();

        if (response.status === 401) {
            throw new Error("Login session expired. Please login again.");
        }

        if (!response.ok) {
            const errorMessage = Object.entries(data)
                .map(([key, value]) =>
                    `${key}: ${Array.isArray(value) ? value.join(", ") : value}`
                )
                .join(" | ");

            throw new Error(errorMessage || "Pickup request failed.");
        }

        formMessage.className = "text-success mb-3";
        formMessage.textContent =
            `Pickup request submitted successfully! Request ID: ${data.id}`;

        pickupForm.reset();
        pickupDate.min = getLocalDateTime();

    } catch (error) {
        console.error("Pickup Error:", error);

        formMessage.className = "text-danger mb-3";
        formMessage.textContent = error.message;

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Pickup Request";
    }
});

