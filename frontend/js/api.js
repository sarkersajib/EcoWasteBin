
// /* =========================
//    SmartBin - JavaScript
// ========================= */

// // Automatically show the current year in the footer
// const yearElement = document.getElementById("current-year");

// if (yearElement) {
//     yearElement.textContent = new Date().getFullYear();
// }

// /*
//   Backend API configuration.

//   Django development server usually runs at:
//   http://127.0.0.1:8000

//   We will use this base URL when connecting
//   the frontend to your Django REST Framework APIs.
// */

// const API_BASE_URL = "http://127.0.0.1:8000";

// /*
//   Reusable API request function.
//   Example usage will be added when we connect
//   your actual API endpoints.
// */

// async function apiRequest(endpoint, options = {}) {
//     const url = `${API_BASE_URL}${endpoint}`;

//     const response = await fetch(url, {
//         ...options,
//         headers: {
//             "Content-Type": "application/json",
//             ...options.headers,
//         },
//     });

//     if (!response.ok) {
//         throw new Error(`API request failed: ${response.status}`);
//     }

//     if (response.status === 204) {
//         return null;
//     }

//     return response.json();
// }

const API_BASE_URL = "http://127.0.0.1:8000/api";

// Save JWT tokens after successful login
function saveTokens(access, refresh) {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
}

// Get saved access token
function getAccessToken() {
    return localStorage.getItem("access_token");
}

// Remove tokens during logout
function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    window.location.href = "login.html";
}
