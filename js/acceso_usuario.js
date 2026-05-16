console.log(
    "acceso_usuario.js cargado"
);

const btnLogin =
    document.getElementById(
        "btnLogin"
    );

btnLogin.addEventListener(
    "click",
    async () => {

        try {

            const usuario =
                document
                    .getElementById(
                        "usuario"
                    )
                    .value
                    .trim();

            const password =
                document
                    .getElementById(
                        "password"
                    )
                    .value
                    .trim();

            // =============================
            // VALIDAR CAMPOS
            // =============================

            if (
                !usuario ||
                !password
            ) {

                alert(
                    "Completa todos los campos"
                );

                return;

            }

            // =============================
            // LOGIN
            // =============================

            const res =
                await fetch(

                    "http://localhost:3000/login-miembro",

                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body: JSON.stringify({

                            usuario,
                            password

                        })

                    }

                );

            const data =
                await res.json();

            // =============================
            // ERROR
            // =============================

            if (!res.ok) {

                alert(
                    data.error ||
                    "Error login"
                );

                return;

            }

            // =============================
            // GUARDAR TOKEN
            // =============================

            localStorage.setItem(
                "token_miembro",
                data.token
            );

            localStorage.setItem(
                "miembro",
                JSON.stringify(
                    data.miembro
                )
            );
            localStorage.setItem(
                "usuario",
                data.miembro.usuario
            );

            // =============================
            // REDIRECCIÓN
            // =============================

            window.location.href =
                "panel_usuario.html";

        } catch (error) {

            console.error(
                "ERROR LOGIN:",
                error
            );

            alert(
                "Error conexión servidor"
            );

        }

    }
);
// ======================================
// ALERTA PREMIUM
// ======================================

function showAlert(
    message,
    type = "success"
) {

    const alert =
        document.getElementById(
            "customAlert"
        );

    const alertMessage =
        document.getElementById(
            "alertMessage"
        );

    alertMessage.textContent =
        message;

    // RESET
    alert.classList.remove(
        "success",
        "error"
    );

    // TYPE
    alert.classList.add(type);

    // SHOW
    alert.classList.add("show");

    // AUTO HIDE
    setTimeout(() => {

        alert.classList.remove(
            "show"
        );

    }, 3000);

}
