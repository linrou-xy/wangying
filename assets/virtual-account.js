const login = document.querySelector("#virtual-login");
const account = document.querySelector("#virtual-name");
const password = document.querySelector("#virtual-password");
const status = document.querySelector("#login-status");

login.addEventListener("submit", (event) => {
    event.preventDefault();

    if (account.value.trim() !== "DEMO-430" || password.value !== "demo-2026") {
        status.textContent = "请使用上方显示的虚拟账号和虚拟密码。";
        status.hidden = false;
        return;
    }

    login.reset();
    window.location.assign("account-overview.html");
});

login.addEventListener("input", () => {
    status.hidden = true;
});
