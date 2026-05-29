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

                showAlert(
                    "Completa todos los campos",
                    "warning"
                );

                return;

            }

            // =============================
            // LOGIN
            // =============================

            const res =
                await fetch(

                   "http://10.207.45.242:3000/login-miembro",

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

                showAlert(
                    data.error ||
                    "Error login",
                    "error"
                );

                return;

            }
            // =============================
            // GUARDAR SESIÓN
            // =============================

            localStorage.setItem(
                "miembro_logueado",
                "true"
            );
            localStorage.setItem(
                "miembro_id",
                data.miembro.id
            );
            localStorage.setItem(
                "miembro",
                JSON.stringify(
                    data.miembro
                )
            );



            // =============================
            // REDIRECCIÓN
            // =============================



            setTimeout(() => {

                window.location.href =
                    "panel_usuario.html";

            }, 1800);

        } catch (error) {

            console.error(
                "ERROR LOGIN:",
                error
            );

            showAlert(
                "Error conexión servidor",
                "error"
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
