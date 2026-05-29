console.log("Usuarios JS cargado");

// =============================
// TOKEN
// =============================

const token =
    localStorage.getItem("token");

if (!token) {

    window.location.href =
        "index.html";

}

// =============================
// HEADERS
// =============================

function obtenerHeaders() {

    return {

        "Content-Type":
            "application/json",

        Authorization:
            `Bearer ${token}`

    };

}

// =============================
// INICIO
// =============================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        cargarAccesos();
        iniciarBuscador();

    }
);

// =============================
// CARGAR ACCESOS
// =============================

async function cargarAccesos() {

    try {

        const res = await fetch(
            `${window.API_URL}/accesos`,
            {

                headers:
                    obtenerHeaders()

            }
        );

        const data =
            await res.json();

        const tabla =
            document.getElementById(
                "tablaAccesos"
            );

        tabla.innerHTML = "";

        data.forEach((a) => {

            const fecha =
    new Date(a.fecha);

const fechaEntrada =
    fecha.toLocaleDateString(
        "es-MX",
        {
            timeZone:
                "America/Mexico_City",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }
    );

const horaEntrada =
    fecha.toLocaleTimeString(
        "es-MX",
        {
            timeZone:
                "America/Mexico_City",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }
    );

            const estado =
                a.acceso_permitido
                    ? "Permitido"
                    : "Denegado";

            const tr =
                document.createElement("tr");

            tr.innerHTML = `

                <td>${a.id}</td>

                <td>${a.nombre}</td>

                <td>${formatearFecha(a.fecha_registro)}</td>

                <td>${formatearFecha(a.fecha_vencimiento)}</td>

                <td>${fechaEntrada}</td>

                <td>${horaEntrada}</td>

                <td>${a.metodo_acceso}</td>

                <td>
                    <span class="badge ${a.acceso_permitido
                        ? "bg-success"
                        : "bg-danger"
                    }">
                        ${estado}
                    </span>
                </td>

            `;

            tabla.appendChild(tr);

        });

    } catch (error) {

        console.error(
            "Error cargando accesos:",
            error
        );

    }

}

// =============================
// FORMATEAR FECHA
// =============================

function formatearFecha(fecha) {

    if (!fecha) {

        return "-";

    }

    return new Date(fecha)
        .toLocaleDateString(
            "es-MX",
            {
                timeZone:
                    "America/Mexico_City",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            }
        );

}

// =============================
// BUSCADOR
// =============================

function iniciarBuscador() {

    const buscador =
        document.getElementById(
            "buscadorAccesos"
        );

    buscador.addEventListener(
        "input",
        function () {

            const texto =
                this.value.toLowerCase();

            const filas =
                document.querySelectorAll(
                    "#tablaAccesos tr"
                );

            filas.forEach((fila) => {

                const contenido =
                    fila.innerText.toLowerCase();

                fila.style.display =
                    contenido.includes(texto)
                        ? ""
                        : "none";

            });

        }
    );

}