console.log(
    "panel_usuario.js cargado"
);
// =============================
// CUSTOM ALERT
// =============================

function mostrarAlerta(
    mensaje,
    tipo = "success"
) {

    const alerta =
        document.getElementById(
            "customAlert"
        );

    const mensajeAlerta =
        document.getElementById(
            "alertMessage"
        );

    mensajeAlerta.textContent =
        mensaje;

    alerta.className =
        `custom-alert ${tipo} show`;

    setTimeout(() => {

        alerta.classList.remove(
            "show");

    }, 5000);

}
console.log(
    "panel_usuario.js cargado"
);

// =============================
// OBTENER ID USUARIO
// =============================

const miembro_id =
    localStorage.getItem(
        "miembro_id"
    );

// =============================
// VALIDAR SESIÓN
// =============================

if (!miembro_id) {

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

                `${window.API_URL}/miembro/perfil?id=${miembro_id}`

            );

        const data =
            await res.json();

        // ERROR
        if (!res.ok) {

            mostrarAlerta(
                data.error ||
                "Error obteniendo perfil",
                "error"
            );

            return;

        }

        const miembro =
            data.miembro;

        // =============================
        // AVATAR
        // =============================

        if (miembro.avatar) {

            if (
                miembro.avatar.startsWith("/uploads")
            ) {

                avatarUsuario.src =
                   `${window.API_URL}${miembro.avatar}`;

            } else {

                avatarUsuario.src =
                    miembro.avatar;

            }

        }

        // =============================
        // FECHAS
        // =============================

        let diasRestantes = 0;

        let estado = "Vencido";

        if (miembro.fecha_vencimiento) {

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

            if (diasRestantes >= 0) {

                estado = "Activo";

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

        const estadoMini =
            document.getElementById(
                "estadoMini"
            );

        if (estadoMini) {

            estadoMini.textContent =
                estado;

        }

        // =============================
        // PAGOS
        // =============================

        const tablaPagos =
            document.getElementById(
                "tablaPagos"
            );

        tablaPagos.innerHTML = "";

        data.pagos.forEach(
            (pago) => {

                tablaPagos.innerHTML += `

                <tr>

                    <td>
                        ${formatearFecha(
                            pago.fecha
                        )}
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

        mostrarAlerta(
            "Error obteniendo perfil",
            "error"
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
    document.getElementById(
        "btnLogout"
    );

if (btnLogout) {

    btnLogout.addEventListener(
        "click",
        () => {

            localStorage.removeItem(
                "miembro_id"
            );

            window.location.href =
                "acceso_usuario.html";

        }
    );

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
    .getElementById(
        "btnCambiarPassword"
    )
    .addEventListener(
        "click",
        async () => {

            const passwordActual =
                document.getElementById(
                    "passwordActual"
                ).value;

            const passwordNueva =
                document.getElementById(
                    "passwordNueva"
                ).value;

            const passwordConfirmar =
                document.getElementById(
                    "passwordConfirmar"
                ).value;

            if (
                passwordNueva !==
                passwordConfirmar
            ) {

                mostrarAlerta(
                    "Las contraseñas no coinciden",
                    "warning"
                );

                return;

            }

            const usuario =
                document.getElementById(
                    "usuario"
                ).textContent;

            const res =
                await fetch(
                    `${window.API_URL}/cambiar-password`,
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

                mostrarAlerta(
                    "Contraseña actualizada",
                    "success"
                );

                passwordModal.classList.remove(
                    "show"
                );

            } else {

                mostrarAlerta(
                    data.error,
                    "error"
                );

            }

        }
    );

// =============================
// AVATAR SISTEMA
// =============================

const inputAvatar =
    document.getElementById(
        "inputAvatar"
    );

const avatarUsuario =
    document.getElementById(
        "avatarUsuario"
    );

const editarAvatar =
    document.querySelector(
        ".editar-avatar"
    );

const avatarModal =
    document.getElementById(
        "avatarModal"
    );

// =============================
// ABRIR MODAL
// =============================

editarAvatar.addEventListener(
    "click",
    () => {

        avatarModal.classList.add(
            "show"
        );

    }
);

// =============================
// CERRAR CLICK FUERA
// =============================

avatarModal.addEventListener(
    "click",
    e => {

        if (
            e.target === avatarModal
        ) {

            avatarModal.classList.remove(
                "show"
            );

        }

    }
);

// =============================
// ELEGIR AVATAR
// =============================

const avatarOptions =
    document.querySelectorAll(
        ".avatar-option"
    );

avatarOptions.forEach(
    avatar => {

        avatar.addEventListener(
            "click",
            async () => {

                try {

                    const rutaAvatar =
                        avatar.getAttribute(
                            "src"
                        );

                    const res =
                        await fetch(

                            `${window.API_URL}/guardar-avatar-default`,

                            {

                                method: "POST",

                                headers: {

                                    "Content-Type":
                                        "application/json"

                                },

                                body: JSON.stringify({

                                    miembro_id,
                                    avatar:
                                        rutaAvatar

                                })

                            }

                        );

                    const data =
                        await res.json();

                    if (data.ok) {

                        avatarUsuario.src =
                            rutaAvatar;

                        mostrarAlerta(
                            "Avatar actualizado",
                            "success"
                        );

                        avatarModal.classList.remove(
                            "show"
                        );

                    }

                } catch (error) {

                    console.error(error);

                    mostrarAlerta(
                        "Error actualizando avatar",
                        "error"
                    );

                }

            }
        );

    }
);

// =============================
// SUBIR FOTO REAL
// =============================

inputAvatar.addEventListener(
    "change",
    async e => {

        const archivo =
            e.target.files[0];

        if (!archivo) return;

        try {

            const formData =
                new FormData();

            formData.append(
                "avatar",
                archivo
            );

            formData.append(
                "miembro_id",
                miembro_id
            );

            const res =
                await fetch(

                    `${window.API_URL}/subir-avatar`,

                    {

                        method: "POST",

                        body: formData

                    }

                );

            const data =
                await res.json();

            if (data.ok) {

                avatarUsuario.src =
                    `${window.API_URL}${data.avatar}`;

                mostrarAlerta(
                    "Avatar actualizado",
                    "success"
                );

                avatarModal.classList.remove(
                    "show"
                );

            } else {

                mostrarAlerta(
                    "Error subiendo avatar",
                    "error"
                );

            }

        } catch (error) {

            console.error(error);

            mostrarAlerta(
                "Error subiendo avatar",
                "error"
            );

        }

    }
);