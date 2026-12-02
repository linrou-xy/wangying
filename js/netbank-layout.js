const logonButton = document.querySelector(".logon-pill");
const clientNumber = document.getElementById("client-number");
const password = document.getElementById("password");

logonButton.addEventListener("click", (event) => {
    if (clientNumber.value.trim() === "") {
        event.preventDefault();
        clientNumber.focus();
        return;
    }

    if (password.value.trim() === "") {
        event.preventDefault();
        password.focus();
    }
});
