
document.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("access_token");

    const loginNav = document.getElementById("loginNav");
    const registerNav = document.getElementById("registerNav");
    const logoutNav = document.getElementById("logoutNav");

    if (token) {
        loginNav?.classList.add("d-none");
        registerNav?.classList.add("d-none");
        logoutNav?.classList.remove("d-none");
    } else {
        loginNav?.classList.remove("d-none");
        registerNav?.classList.remove("d-none");
        logoutNav?.classList.add("d-none");
    }
});

function logoutUser() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    window.location.href = "login.html";
}
