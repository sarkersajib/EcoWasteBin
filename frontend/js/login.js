
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("loginMessage");

        message.textContent = "Logging in...";

        try {
            // Step 1: Login API
            const response = await fetch(
                `${API_BASE_URL}/accounts/login/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Login failed. Check your credentials."
                );
            }

            // Step 2: Save Tokens
            saveTokens(data.access, data.refresh);

            // Step 3: Get Profile using apiRequest
            const profileResponse = await apiRequest(
                `${API_BASE_URL}/accounts/profile/`,
                {
                    method: "GET"
                }
            );

            const profile = await profileResponse.json();

            if (!profileResponse.ok) {
                throw new Error("Could not load user profile.");
            }

            // Step 4: Redirect Based on Role
            message.textContent = "Login successful!";

            if (profile.role === "ADMIN") {
                window.location.href = "admin-dashboard.html";

            } else if (profile.role === "COLLECTOR") {
                window.location.href = "collector-dashboard.html";

            } else if (profile.role === "USER") {
                window.location.href = "dashboard.html";

            } else {
                throw new Error("Unknown user role.");
            }

        } catch (error) {
            message.textContent = "Login error: " + error.message;
        }
    });
}

