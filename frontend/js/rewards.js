
const API_URL = "http://127.0.0.1:8000/api";

function getToken() {
    return localStorage.getItem("access_token") ||
           localStorage.getItem("refresh_token");
}
// API response থেকে list বের করা
function getList(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.results)) return data.results;
    return [];
}

// Rewards API Request Helper
async function rewardsApiRequest(endpoint, options = {}) {
    const response = await window.apiRequest(
        `${window.API_BASE_URL}${endpoint}`,
        options
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail || data.message || "Something went wrong."
        );
    }

    return data;
}
// API request helper
// async function apiRequest(endpoint, options = {}) {
//     const token = getToken();

//     const headers = {
//         "Content-Type": "application/json",
//         ...(options.headers || {})
//     };

//     if (token) {
//         headers.Authorization = `Bearer ${token}`;
//     }

//     const response = await fetch(`${API_URL}${endpoint}`, {
//         ...options,
//         headers
//     });

//     const data = await response.json().catch(() => ({}));

//     if (!response.ok) {
//         if (response.status === 401) {
//             throw new Error("Session expired. Please login again.");
//         }

//         throw new Error(
//             data.detail || data.message || "Something went wrong."
//         );
//     }

//     return data;
// }

// Points balance
async function loadRewardAccount() {
    const balanceElement = document.getElementById("availablePoints");

    try {
        const data = await rewardsApiRequest("/rewards/account/");

        if (balanceElement) {
            balanceElement.textContent = data.points_balance ?? 0;
        }
    } catch (error) {
        if (balanceElement) {
            balanceElement.textContent = "0";
        }
        showMessage(error.message);
    }
}

// Available rewards
async function loadRewards() {
    const container = document.getElementById("rewardsContainer");

    if (!container) return;

    container.innerHTML = "<p>Loading rewards...</p>";

    try {
        const data = await rewardsApiRequest("/rewards/items/");
        const rewards = getList(data);

        if (rewards.length === 0) {
            container.innerHTML = "<p>No rewards available right now.</p>";
            return;
        }

        container.innerHTML = rewards.map(reward => `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm">
                    ${
                        reward.image
                            ? `<img src="${reward.image}" class="card-img-top"
                                alt="${reward.name}"
                                style="height:180px; object-fit:cover;">`
                            : ""
                    }

                    <div class="card-body">
                        <h5 class="card-title">${escapeHTML(reward.name)}</h5>

                        <p class="card-text">
                            ${escapeHTML(reward.description || "")}
                        </p>

                        <p><strong>Points:</strong> ${reward.points_required}</p>
                        <p><strong>Stock:</strong> ${reward.stock}</p>

                        <button
                            class="btn btn-success"
                            onclick="openRedeemModal(${reward.id}, '${escapeHTML(reward.name).replace(/'/g, "\\'")}', ${reward.points_required})">
                            Redeem
                        </button>
                    </div>
                </div>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = `<p class="text-danger">${escapeHTML(error.message)}</p>`;
    }
}

// Basic HTML escaping
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Redemption modal
function openRedeemModal(id, name, points) {
    const rewardId = document.getElementById("selectedRewardId");
    const rewardName = document.getElementById("selectedRewardName");
    const address = document.getElementById("deliveryAddress");
    const message = document.getElementById("redeemMessage");

    if (!rewardId || !rewardName || !address) {
        showMessage("Redeem modal is missing from rewards.html.");
        return;
    }

    rewardId.value = id;
    rewardName.textContent = `${name} (${points} points)`;
    address.value = "";

    if (message) message.textContent = "";

    const modalElement = document.getElementById("redeemModal");

    if (modalElement && window.bootstrap) {
        bootstrap.Modal.getOrCreateInstance(modalElement).show();
    }
}

// Redeem reward
async function redeemReward() {
    const rewardId = document.getElementById("selectedRewardId")?.value;
    const address = document.getElementById("deliveryAddress")?.value.trim();
    const message = document.getElementById("redeemMessage");
    const button = document.getElementById("confirmRedeem");

    if (!rewardId || !address) {
        if (message) message.textContent = "Please enter your delivery address.";
        return;
    }

    if (!getToken()) {
        if (message) message.textContent = "Please login first.";
        return;
    }

    try {
        if (button) button.disabled = true;
        if (message) message.textContent = "Processing...";

        const data = await rewardsApiRequest("/rewards/redeem/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                reward: Number(rewardId),
                delivery_address: address
            })
        });
        // const data = await rewardsapiRequest("/rewards/redeem/", {
        //     method: "POST",
        //     body: JSON.stringify({
        //         reward: Number(rewardId),
        //         delivery_address: address
        //     })
        // });

        if (message) {
            message.textContent = data.message || "Reward redeemed successfully!";
        }

        await Promise.all([
            loadRewardAccount(),
            loadRewards(),
            loadRewardHistory(),
            loadRewardTransactions()
        ]);

        setTimeout(() => {
            const modalElement = document.getElementById("redeemModal");
            if (modalElement && window.bootstrap) {
                bootstrap.Modal.getOrCreateInstance(modalElement).hide();
            }
        }, 1200);

    } catch (error) {
        if (message) message.textContent = error.message;
    } finally {
        if (button) button.disabled = false;
    }
}

// Redemption history
async function loadRewardHistory() {
    const container = document.getElementById("historyContainer");

    if (!container) return;

    try {
        const data = await rewardsApiRequest("/rewards/history/");
        const history = getList(data);

        if (history.length === 0) {
            container.innerHTML = "<p>No redemption history found.</p>";
            return;
        }

        container.innerHTML = history.map(item => `
            <div class="border rounded p-3 mb-2">
                <strong>${escapeHTML(item.reward_name || "Reward")}</strong>
                <p>Points spent: ${item.points_spent}</p>
                <p>Status: ${escapeHTML(item.status)}</p>
                <small>${escapeHTML(item.created_at || "")}</small>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = `<p class="text-danger">${escapeHTML(error.message)}</p>`;
    }
}

// Points transaction history
async function loadRewardTransactions() {
    const container = document.getElementById("transactionContainer");

    if (!container) return;

    try {
        const data = await rewardsApiRequest("/rewards/transactions/");
        const transactions = getList(data);

        if (transactions.length === 0) {
            container.innerHTML = "<p>No transactions found.</p>";
            return;
        }

        container.innerHTML = transactions.map(item => `
            <div class="border rounded p-3 mb-2">
                <strong>${escapeHTML(item.transaction_type)}</strong>
                <p>Points: ${item.points}</p>
                <p>${escapeHTML(item.description || "")}</p>
                <small>${escapeHTML(item.created_at || "")}</small>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = `<p class="text-danger">${escapeHTML(error.message)}</p>`;
    }
}

// Common message
function showMessage(message) {
    const element = document.getElementById("pageMessage");
    if (element) element.textContent = message;
    else console.log(message);
}

// Page initialization
document.addEventListener("DOMContentLoaded", function () {
    loadRewardAccount();
    loadRewards();
    loadRewardHistory();
    loadRewardTransactions();

    const redeemButton = document.getElementById("confirmRedeem");

    if (redeemButton) {
        redeemButton.addEventListener("click", redeemReward);
    }
});
