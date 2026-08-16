const API_URL = "http://127.0.0.1:8000";


// ========================================
// REGISTER
// ========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const username =
            document.getElementById("username").value;

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        const message =
            document.getElementById("message");


        try {

            const response = await fetch(
                `${API_URL}/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: username,
                        email: email,
                        password: password
                    })
                }
            );


            const data = await response.json();


            if (!response.ok) {

                if (Array.isArray(data.detail)) {

                    message.textContent =
                        data.detail
                            .map(error => error.msg)
                            .join(", ");

                } else {

                    message.textContent =
                        data.detail || "Registration failed";
                }

                return;
            }


            message.textContent =
                "Registration successful! Redirecting...";


            setTimeout(() => {

                window.location.href = "login.html";

            }, 1000);


        } catch (error) {

            console.error(error);

            message.textContent =
                "Could not connect to the server.";
        }

    });

}


// ========================================
// LOGIN
// ========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();


        const username =
            document.getElementById("username").value;

        const password =
            document.getElementById("password").value;

        const message =
            document.getElementById("message");


        try {

            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );


            const data = await response.json();


            if (!response.ok) {

                message.textContent =
                    data.detail || "Login failed";

                return;
            }


            // Save JWT

            localStorage.setItem(
                "access_token",
                data.access_token
            );


            message.textContent =
                "Login successful!";


            setTimeout(() => {

                window.location.href = "index.html";

            }, 500);


        } catch (error) {

            console.error(error);

            message.textContent =
                "Could not connect to the server.";
        }

    });

}