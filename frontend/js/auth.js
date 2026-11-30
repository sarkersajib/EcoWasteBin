
// API Base URL
window.API_BASE_URL = "http://127.0.0.1:8000/api";

// Save JWT Tokens
window.saveTokens = function (access, refresh = null) {
    localStorage.setItem("access_token", access);

    if (refresh) {
        localStorage.setItem("refresh_token", refresh);
    }
};

// Get Access Token
window.getAccessToken = function () {
    return localStorage.getItem("access_token");
};

// Automatically Refresh Access Token
window.refreshAccessToken = async function () {
    const refreshToken = localStorage.getItem("refresh_token");

    if (!refreshToken) {
        localStorage.removeItem("access_token");
        window.location.href = "login.html";
        return null;
    }

    try {
        const response = await fetch(
            `${window.API_BASE_URL}/accounts/refresh/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    refresh: refreshToken
                })
            }
        );

        if (!response.ok) {
            throw new Error("Refresh token expired.");
        }

        const data = await response.json();

        window.saveTokens(data.access);

        return data.access;

    } catch (error) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        window.location.href = "login.html";
        return null;
    }
};

// Common API Request Function
window.apiRequest = async function (url, options = {}) {

    let token = window.getAccessToken();

    const makeRequest = (accessToken) => {
        const headers = new Headers(options.headers || {});

        headers.set("Authorization", `Bearer ${accessToken}`);

        return fetch(url, {
            ...options,
            headers: headers
        });
    };

    let response = await makeRequest(token);

    // If access token expires, refresh and retry once
    if (response.status === 401) {

        const newToken = await window.refreshAccessToken();

        if (!newToken) {
            return response;
        }

        response = await makeRequest(newToken);
    }

    return response;
};
