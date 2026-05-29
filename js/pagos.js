let miembros = [];

let miembroSeleccionado = null;

let tipoPago = null;

// =============================
// 🔐 TOKEN
// =============================

const token =
    localStorage.getItem("token");

// NO LOGIN
if (!token) {

    window.location.href =
        "index.html";

}

// HEADERS
function obtenerHeaders() {

    return {

        "Content-Type":
            "application/json",

        Authorization:
            `Bearer ${token}`

    };

}

// =============================
// 🔹 CARGAR MIEMBROS
// =============================

async function cargarMiembros() {

    try {

        const res =
            await fetch(
               `${window.API_URL}/miembros`,
                {

                    headers:
                        obtenerHeaders()

                }
            );

        const data =
            await res.json();

        if (!res.ok) {

            throw new Error(

                data.error ||
                "Error al cargar miembros"

            );

        }

        miembros = data;

        console.log(
            "MIEMBROS:",
            miembros
        );

    } catch (error) {

        console.error(
            "Error:",
            error
        );

        mostrarModalPago(

            "Error",

            "No se pudieron cargar los miembros",

            true

        );

    }

}

cargarMiembros();

// =============================
// 🔍 BUSCADOR
// =============================

document.getElementById(
    "buscarMiembro"
).addEventListener(
    "input",
    async (e) => {

        const texto =
            e.target.value.trim();

        const lista =
            document.getElementById(
                "listaMiembros"
            );

        lista.innerHTML = "";
        lista.style.display = "none";

        // =============================
        // 📶 DETECTAR NFC
        // =============================

        // SI SOLO SON NÚMEROS
        // Y ES LARGO
        // ASUMIR NFC

        const esNFC =
            /^\d+$/.test(texto)
            && texto.length >= 8;

        if (esNFC) {

            console.log(
                "📶 NFC DETECTADO:",
                texto
            );

            await buscarMiembroNFC(
                texto
            );

            return;
        }

        // =============================
        // 🔍 BUSCADOR NORMAL
        // =============================

        if (texto.length < 2) {

            return;

        }

        const filtrados =
            miembros.filter((m) =>

                (
                    m.nombres +
                    " " +
                    m.apellidos
                )
                .toLowerCase()
                .includes(
                    texto.toLowerCase()
                )

            );
           if (filtrados.length > 0) {
    lista.style.display = "block";
} 
        filtrados.forEach((m) => {

            lista.innerHTML += `

                <div
                    class="
                        p-2
                        border
                        mb-1
                        item-miembro
                    "
                    data-id="${m.id}"
                    style="cursor:pointer;"
                >

                    ${m.nombres}
                    ${m.apellidos}

                </div>

            `;

        });

    }
);

// =============================
// 🎯 SELECCIONAR MIEMBRO
// =============================

document.getElementById(
    "listaMiembros"
).addEventListener(
    "click",
    (e) => {

        if (

            !e.target.classList.contains(
                "item-miembro"
            )

        ) {

            return;

        }

        const id =
            e.target.dataset.id;

        const m =
            miembros.find(
                (x) => x.id == id
            );

        if (!m) {

            return;

        }

        miembroSeleccionado = m;

        console.log(
            "MIEMBRO SELECCIONADO:",
            m
        );

        document.getElementById(
            "cardUsuario"
        ).classList.remove(
            "d-none"
        );

        document.getElementById(
            "nombreCompleto"
        ).textContent =

            m.nombres +
            " " +
            m.apellidos;

        document.getElementById(
            "idUsuario"
        ).textContent =
            m.id;

        // limpiar lista
        document.getElementById(
            "listaMiembros"
        ).innerHTML = "";

        document.getElementById(
            "buscarMiembro"
        ).value =
            m.nombres;

        validarFormulario();

    }
);

// =============================
// 📶 BUSCAR MIEMBRO POR NFC
// =============================

async function buscarMiembroNFC(nfc_uid) {

    try {

        const res =
            await fetch(
                `${window.API_URL}/acceso-nfc`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        nfc_uid
                    })

                }
            );

        const data =
            await res.json();

        // SI EL BACKEND NO ENCUENTRA
// NO MOSTRAR ERROR TODAVÍA

if (!data.miembro) {

    console.log(
        "⚠️ NFC sin miembro"
    );

    return;

}

        // BUSCAR EN ARRAY LOCAL
        const miembro =
            miembros.find(

                (m) =>
                    m.id ==
                    data.miembro.id

            );

        if (!miembro) {

            mostrarModalPago(

                "Error",

                "Miembro no encontrado",

                true

            );

            return;

        }

        // =============================
        // SELECCIONAR MIEMBRO
        // =============================

        miembroSeleccionado =
            miembro;

        // MOSTRAR CARD
        document.getElementById(
            "cardUsuario"
        ).classList.remove(
            "d-none"
        );

        document.getElementById(
            "nombreCompleto"
        ).textContent =

            miembro.nombres +
            " " +
            miembro.apellidos;

        document.getElementById(
            "idUsuario"
        ).textContent =
            miembro.id;

        // LIMPIAR
        document.getElementById(
            "listaMiembros"
        ).innerHTML = "";
        document.getElementById(
    "listaMiembros"
).style.display = "none";

        document.getElementById(
    "buscarMiembro"
).value = "";
        // VALIDAR
        validarFormulario();

        console.log(
            "✅ NFC DETECTADO:",
            miembro
        );

    } catch (error) {

        console.error(
            "ERROR NFC:",
            error
        );

        mostrarModalPago(

            "Error NFC",

            "No se pudo leer la tarjeta",

            true

        );

    }

}
// =============================
// 💰 SELECCIONAR TIPO DE PAGO
// =============================

document
    .querySelectorAll(".btn-pago")
    .forEach((btn) => {

        btn.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".btn-pago"
                    )
                    .forEach((b) =>

                        b.classList.remove(
                            "active"
                        )

                    );

                btn.classList.add(
                    "active"
                );

                tipoPago =
                    btn.dataset.tipo;

                console.log(
                    "TIPO SELECCIONADO:",
                    tipoPago
                );

                validarFormulario();

            }
        );

    });

// =============================
// ✅ VALIDAR FORMULARIO
// =============================

function validarFormulario() {

    const btn =
        document.getElementById(
            "btnConfirmar"
        );

    btn.disabled = !(

        miembroSeleccionado &&
        tipoPago

    );

}

// =============================
// 🚀 CONFIRMAR PAGO
// =============================

document.getElementById(
    "btnConfirmar"
).addEventListener(
    "click",
    async () => {

        if (

            !miembroSeleccionado ||
            !tipoPago

        ) {

            mostrarModalPago(

                "Error",

                "Selecciona miembro y tipo de pago",

                true

            );

            return;

        }
// =============================
// ✅ VALIDAR MEMBRESÍA ACTIVA
// =============================

if (
    miembroSeleccionado.estado ===
    "Activo"
) {

    mostrarModalPago(

        "Pago no permitido",

        "Este miembro ya tiene una membresía activa.",

        true

    );

    return;

}
        console.log(
            "ENVIANDO:",
            {

                miembro_id:
                    miembroSeleccionado.id,

                tipo:
                    tipoPago

            }
        );

        try {

            const res =
                await fetch(
                    `${window.API_URL}/pagos`,
                    {

                        method: "POST",

                        headers:
                            obtenerHeaders(),

                        body:
                            JSON.stringify({

                                miembro_id:
                                    miembroSeleccionado.id,

                                tipo:
                                    tipoPago

                            })

                    }
                );

            const data =
                await res.json()
                .catch(() => ({}));

            console.log(
                "RESPUESTA:",
                data
            );

            if (!res.ok) {

                throw new Error(

                    data.error ||
                    "Error en servidor"

                );

            }

            // =============================
            // MODAL ÉXITO
            // =============================

            mostrarModalPago(

                "Pago registrado",

                `

                <strong>
                    ${miembroSeleccionado.nombres}
                    ${miembroSeleccionado.apellidos}
                </strong>

                <br><br>

                Pago realizado correctamente

                <br><br>

                <strong>Monto:</strong>
                $${data.monto || 0}

                <br>

                <strong>Días agregados:</strong>
                ${data.dias || 0}

                `

            );

            // =============================
            // RESET UI
            // =============================

            miembroSeleccionado =
                null;

            tipoPago =
                null;

            document.getElementById(
                "cardUsuario"
            ).classList.add(
                "d-none"
            );

            document.getElementById(
                "buscarMiembro"
            ).value = "";

            document.getElementById(
                "listaMiembros"
            ).innerHTML = "";

            document
                .querySelectorAll(
                    ".btn-pago"
                )
                .forEach((b) =>

                    b.classList.remove(
                        "active"
                    )

                );

            validarFormulario();

        } catch (error) {

            console.error(
                "ERROR:",
                error
            );

            mostrarModalPago(

                "Error",

                error.message,

                true

            );

        }

    }
);

// =============================
// 🎨 MODAL GLOBAL
// =============================

function mostrarModalPago(

    titulo,
    mensaje,
    error = false

) {

    document.getElementById(
        "tituloPago"
    ).innerHTML =
        titulo;

    document.getElementById(
        "mensajePago"
    ).innerHTML =
        mensaje;

    const icono =
        document.getElementById(
            "iconoPago"
        );

    // =============================
    // ERROR
    // =============================

    if (error) {

        icono.innerHTML = `

            <div class="icono-cyber error">
                ✕
            </div>

        `;

    }

    // =============================
    // EXITO
    // =============================

    else {

        icono.innerHTML = `

            <div class="icono-cyber success">
                ✓
            </div>

        `;

    }

    // =============================
    // ABRIR MODAL
    // =============================

    const modal = new bootstrap.Modal(

        document.getElementById(
            "modalPago"
        )

    );

    modal.show();

}
// =============================
// 🎯 ESCUCHAR NFC
// =============================

// EJEMPLO DE RECEPCIÓN
// AQUÍ TU LECTOR NFC
// DEBE MANDAR EL UID

window.addEventListener(

    "message",

    (event) => {

        if (
            event.data.tipo === "NFC"
        ) {

            const uid =
                event.data.uid;

            console.log(
                "📶 UID RECIBIDO:",
                uid
            );

            buscarMiembroNFC(uid);

        }

    }

);