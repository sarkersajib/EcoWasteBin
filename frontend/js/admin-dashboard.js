
const API_URL = "http://127.0.0.1:8000/api";

async function loadAdminUsers() {
    const token = localStorage.getItem("access_token");
    const message = document.getElementById("pageMessage");
    const table = document.getElementById("usersTable");

    try {
        const response = await fetch(
            `${API_URL}/accounts/admin/users/`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            throw new Error("Admin access required. Please login as Admin.");
        }

        if (!response.ok) {
            throw new Error("Could not load users.");
        }

        const users = Array.isArray(data) ? data : (data.results || []);

        const collectors = users.filter(
            user => user.role === "COLLECTOR"
        );

        const regularUsers = users.filter(
            user => user.role === "USER"
        );

        document.getElementById("totalUsers").textContent = users.length;
        document.getElementById("totalCollectors").textContent = collectors.length;
        document.getElementById("regularUsers").textContent = regularUsers.length;

        table.replaceChildren();

        if (users.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        No users found.
                    </td>
                </tr>
            `;
            return;
        }

        users.forEach(user => {
            const row = document.createElement("tr");

            const values = [
                user.id,
                user.full_name || "N/A",
                user.email || "N/A",
                user.phone || "N/A",
                user.role || "N/A",
                user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "N/A"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });

        message.textContent = "Users loaded successfully.";
        message.className = "text-success mb-3";

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
        message.className = "text-danger mb-3";
        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    Failed to load users.
                </td>
            </tr>
        `;
    }
}

loadAdminUsers();
