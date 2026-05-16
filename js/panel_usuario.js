
console.log(
    "panel_usuario.js cargado"
);

// =============================
// TOKEN
// =============================

const token =
    localStorage.getItem(
        "token_miembro"
    );

if (!token) {

    
    window.location.href =
        "acceso_usuario.html";

}

// =============================
// CARGAR PERFIL
// =============================

async function cargarPerfil() {

    try {

        const res =
            await fetch(

                "http://localhost:3000/miembro/perfil",

                {

                    headers: {

                        Authorization:
                            `Bearer ${token}`

                    }

                }

            );

        const data =
            await res.json();

        // ERROR TOKEN
        if (!res.ok) {

            alert(
                data.error ||
                "Error sesión"
            );

            localStorage.removeItem(
                "token_miembro"
            );

            window.location.href =
                "acceso_usuario.html";

            return;

        }

        const miembro =
            data.miembro;

        // =============================
        // FECHAS
        // =============================

        let diasRestantes =
            0;

        let estado =
            "Vencido";

        if (
            miembro.fecha_vencimiento
        ) {

            const hoy =
                new Date();

            hoy.setHours(
                0, 0, 0, 0
            );

            const vencimiento =
                new Date(
                    miembro.fecha_vencimiento
                );

            vencimiento.setHours(
                0, 0, 0, 0
            );

            const diferencia =
                vencimiento - hoy;

            diasRestantes =
                Math.ceil(
                    diferencia /
                    (1000 * 60 * 60 * 24)
                );

            if (
                diasRestantes >= 0
            ) {

                estado =
                    "Activo";

            }

        }

        // =============================
        // RENDER
        // =============================

        document.getElementById(
            "nombreUsuario"
        ).textContent =

            miembro.nombres +
            " " +
            miembro.apellidos;

        document.getElementById(
            "usuario"
        ).textContent =
            miembro.usuario;

        document.getElementById(
            "correo"
        ).textContent =
            miembro.email || "-";

        document.getElementById(
            "telefono"
        ).textContent =
            miembro.telefono || "-";

        document.getElementById(
            "fechaRegistro"
        ).textContent =

            formatearFecha(
                miembro.fecha_registro
            );

        document.getElementById(
            "fechaVencimiento"
        ).textContent =

            miembro.fecha_vencimiento
                ? formatearFecha(
                    miembro.fecha_vencimiento
                )
                : "-";

        document.getElementById(
            "diasRestantes"
        ).textContent =
            diasRestantes;

        document.getElementById(
            "estadoMembresia"
        ).textContent =
            estado;

        // =============================
        // PAGOS
        // =============================

        const tablaPagos =
            document.getElementById(
                "tablaPagos"
            );

        tablaPagos.innerHTML =
            "";

        data.pagos.forEach(
            (pago) => {

                tablaPagos.innerHTML += `

          <tr>

            <td>
              ${formatearFecha(
                    pago.fecha
                )
                    }
            </td>

            <td>
              $${pago.monto}
            </td>

          </tr>

        `;

            }
        );

    } catch (error) {

        console.error(
            "ERROR PERFIL:",
            error
        );

        alert(
            "Error cargando perfil"
        );

    }

}

// =============================
// FORMATEAR FECHA
// =============================

function formatearFecha(
    fecha
) {

    return new Date(
        fecha
    ).toLocaleDateString(
        "es-MX"
    );

}

// =============================
// INICIAR
// =============================

cargarPerfil();

// =============================
// CERRAR SESIÓN
// =============================

const btnLogout =
    document.getElementById("btnLogout");

if (btnLogout) {

    btnLogout.addEventListener("click", () => {

        localStorage.removeItem("token_miembro");

        window.location.href =
            "acceso_usuario.html";

    });

}
// =============================
// MODAL PASSWORD
// =============================

const passwordModal =
    document.getElementById(
        "passwordModal"
    );

const btnOpenPassword =
    document.getElementById(
        "btnOpenPassword"
    );

const btnCloseModal =
    document.getElementById(
        "btnCloseModal"
    );

// ABRIR
btnOpenPassword.addEventListener(
    "click",
    () => {

        passwordModal.classList.add(
            "show"
        );

    }
);

// CERRAR
btnCloseModal.addEventListener(
    "click",
    () => {

        passwordModal.classList.remove(
            "show"
        );

    }
);

// CLICK FUERA
passwordModal.addEventListener(
    "click",
    (e) => {

        if (
            e.target === passwordModal
        ) {

            passwordModal.classList.remove(
                "show"
            );

        }

    }
);

// =============================
// CAMBIAR PASSWORD
// =============================

document
    .getElementById("btnCambiarPassword")
    .addEventListener("click", async () => {

        const passwordActual =
            document.getElementById("passwordActual").value;

        const passwordNueva =
            document.getElementById("passwordNueva").value;

        const passwordConfirmar =
            document.getElementById("passwordConfirmar").value;

        if (
            passwordNueva !== passwordConfirmar
        ) {

            alert(
                "Las contraseñas no coinciden"
            );

            return;

        }

        const usuario =
            document.getElementById(
                "usuario"
            ).textContent;

        const res = await fetch(
            "http://localhost:3000/cambiar-password",
            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    usuario,
                    passwordActual,
                    passwordNueva

                })

            }
        );

        const data =
            await res.json();

        if (data.ok) {

            alert(
                "Contraseña actualizada"
            );

            passwordModal.classList.remove(
                "show"
            );

        } else {

            alert(data.error);

        }

    });

    