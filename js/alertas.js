// =========================================
// ALERTA GLOBAL PRO
// =========================================

function mostrarAlerta({

    tipo = "success",

    titulo = "Mensaje",

    mensaje = "",

    botones = []

}) {

    cerrarAlerta();

    const overlay =
        document.createElement("div");

    overlay.className =
        "alerta-overlay";

    // ICONO
    let icono = "✓";

    if (tipo === "error") {

        icono = "✕";

    }

    if (tipo === "warning") {

        icono = "!";

    }

    // BOTONES
    let botonesHTML = "";

    if (botones.length === 0) {

        botonesHTML = `

            <button class="
                alerta-btn
                btn-alerta-${tipo}
            " onclick="cerrarAlerta()">

                OK

            </button>

        `;

    }

    else {

        botones.forEach(btn => {

            botonesHTML += `

                <button
                    class="alerta-btn ${btn.clase}"
                    id="${btn.id}"
                >

                    ${btn.texto}

                </button>

            `;

        });

    }

    // HTML
    overlay.innerHTML = `

        <div class="alerta-box">

            <div class="alerta-body">

                <div class="
                    alerta-icono
                    alerta-${tipo}
                ">

                    ${icono}

                </div>

                <h3 class="alerta-titulo">

                    ${titulo}

                </h3>

                <p class="alerta-mensaje">

                    ${mensaje}

                </p>

                <div class="alerta-footer">

                    ${botonesHTML}

                </div>

            </div>

        </div>

    `;

    document.body.appendChild(
        overlay
    );

    setTimeout(() => {

        overlay.classList.add(
            "show"
        );

    }, 10);

    // EVENTOS
    botones.forEach(btn => {

        document
            .getElementById(btn.id)
            .addEventListener(

                "click",

                () => {

                    btn.accion();

                }

            );

    });

}

// =========================================
// CERRAR
// =========================================

function cerrarAlerta() {

    const alerta =
        document.querySelector(
            ".alerta-overlay"
        );

    if (!alerta) return;

    alerta.classList.remove(
        "show"
    );

    setTimeout(() => {

        alerta.remove();

    }, 250);

}