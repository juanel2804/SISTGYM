
const token = localStorage.getItem("token");

if (!token) {

    window.location.href = "../index.html";

}


let grafica = null;
let modoGrafica = "ingresos";
let fechaGrafica = new Date();
function generarGraficaMensual(data) {

    const conteo = {};

    const año =
        fechaGrafica.getFullYear();

    const mes =
        fechaGrafica.getMonth();

    const diasEnMes =
        new Date(año, mes + 1, 0)
            .getDate();

    // CREAR TODOS LOS DÍAS
    for (let i = 1; i <= diasEnMes; i++) {

        const dia =
            String(i).padStart(2, "0");

        conteo[dia] = 0;

    }

    // CONTAR ACCESOS
    data.forEach(a => {

        if (!a.fecha) return;

        const fecha =
            new Date(a.fecha);

        const añoData =
            fecha.getFullYear();

        const mesData =
            fecha.getMonth();

        // SOLO DEL MES ACTUAL
        if (
            añoData === año &&
            mesData === mes
        ) {

            const dia =
                String(fecha.getDate())
                    .padStart(2, "0");

            conteo[dia]++;

        }

    });

    return {

        labels: Object.keys(conteo),
        valores: Object.values(conteo)

    };

}
// ==============================
// CARGAR DATOS DEL DASHBOARD
// ==============================
async function cargarDashboard() {
    try {
        const res = await fetch(
    `${window.API_URL}/dashboard`,
    {

        headers: {

            Authorization:
                `Bearer ${token}`

        }

    }
);
        const data = await res.json();

        document.getElementById("activos").textContent = data.activos;
        document.getElementById("vencidos").textContent = data.vencidos;
        document.getElementById("ingresosMes").textContent = "$" + data.ingresos;
        document.getElementById("miembrosTotal").textContent = data.total;

        // NUEVOS
        document.getElementById("nuevosMes").textContent = data.nuevos || 0;

        // POR VENCER
        document.getElementById("porVencer").textContent = data.porVencer || 0;

    } catch (error) {
        console.error("Error cargando dashboard:", error);
    }
}

// ==============================
// CARGAR GRÁFICA ANUAL
// ==============================
async function cargarGrafica() {

    try {

        let endpoint = "";
        let labelGrafica = "";
        let titulo = "";

        // =========================
        // MODO INGRESOS
        // =========================
        if (modoGrafica === "ingresos") {

            endpoint = "/ingresos-anuales";
            labelGrafica = "Ingresos por Mes";
            titulo = "Comparación Ingresos (Anual)";

        }

        // =========================
        // MODO ENTRADAS
        // =========================
        if (modoGrafica === "entradas") {

            endpoint = "/accesos";

            labelGrafica = "Entradas por Día";
            titulo = "Total de Entradas por Día";

        }

        const res = await fetch(
    `${window.API_URL}${endpoint}`,
    {

        headers: {

            Authorization:
                `Bearer ${token}`

        }

    }
);
        const data = await res.json();

        const rootStyles = getComputedStyle(document.documentElement);

        const colorPrimario =
            rootStyles.getPropertyValue("--color-primario").trim();

        const colorAcento =
            rootStyles.getPropertyValue("--color-acento").trim();

        const colorTexto =
            rootStyles.getPropertyValue("--color-texto").trim();

        // =========================
        // VARIABLES
        // =========================
        let labels = [];
        let valores = [];

        // =========================
        // INGRESOS
        // =========================
        if (modoGrafica === "ingresos") {

            labels = data.map(d => d.mes);
            valores = data.map(d => d.total);

        }

        // =========================
// ENTRADAS MENSUALES
// =========================
if (modoGrafica === "entradas") {

    const resultado =
        generarGraficaMensual(data);

    labels = resultado.labels;
    valores = resultado.valores;

}

        // =========================
        // TÍTULO
        // =========================
        document.getElementById("tituloGrafica").textContent = titulo;

        // =========================
        // DESTRUIR ANTERIOR
        // =========================
        if (grafica) {
            grafica.destroy();
        }

        // =========================
        // CREAR GRÁFICA
        // =========================
        grafica = new Chart(document.getElementById("grafica"), {

            type: "line",

            data: {

                labels,

                datasets: [{

                    label: labelGrafica,

                    data: valores,

                    borderColor: colorPrimario,
                    backgroundColor: colorAcento,
                    pointBackgroundColor: colorPrimario,

                    pointRadius: 5,
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {

                        labels: {
                            color: colorTexto
                        }

                    }

                },

                scales: {

                    x: {

                        ticks: {
                            color: colorTexto
                        },

                        grid: {
                            color: "rgba(255,255,255,0.05)"
                        }

                    },

                    y: {

                        beginAtZero: true,

                        ticks: {
                            color: colorTexto
                        },

                        grid: {
                            color: "rgba(255,255,255,0.05)"
                        }

                    }

                }

            }

        });

    } catch (error) {

        console.error("Error cargando gráfica:", error);

    }

}
// ==============================
// CARGAR ACCESOS DEL DÍA ACTUAL
// ==============================
async function cargarAccesos() {

    try {

        const res = await fetch(
    `${window.API_URL}/accesos`,
    {

        headers: {

            Authorization:
                `Bearer ${token}`

        }

    }
);
        const data = await res.json();

        const lista = document.getElementById("listaAccesos");
        lista.innerHTML = "";

        // FECHA LOCAL DE HOY
const hoy = new Date();

const diaHoy =
    hoy.getFullYear() + "-" +
    String(hoy.getMonth() + 1).padStart(2, "0") + "-" +
    String(hoy.getDate()).padStart(2, "0");

        // FILTRAR SOLO LOS DEL DÍA
        const accesosHoy = data.filter(a => {

            if (!a.fecha) return false;

const fechaAcceso = new Date(a.fecha);

            if (isNaN(fechaAcceso)) return false;

            const fechaFormateada =
    fechaAcceso.getFullYear() + "-" +
    String(fechaAcceso.getMonth() + 1).padStart(2, "0") + "-" +
    String(fechaAcceso.getDate()).padStart(2, "0");

return fechaFormateada === diaHoy;

        });

        // ORDENAR MÁS RECIENTES ARRIBA
        accesosHoy.sort((a, b) =>
            new Date(b.fecha) - new Date(a.fecha)
        );

        // SI NO HAY ACCESOS
        if (accesosHoy.length === 0) {

            lista.innerHTML = `

                <li class="acceso-item">
                    <div class="acceso-nombre">
                        No hay accesos hoy
                    </div>
                </li>

            `;

            return;
        }

        // MOSTRAR ACCESOS
        accesosHoy.forEach(a => {

            const fecha = new Date(a.fecha);

            const fechaTexto = fecha.toLocaleDateString("es-MX", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });

            const horaTexto = fecha.toLocaleTimeString("es-MX", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });

            lista.innerHTML += `

                <li class="acceso-item">

                    <div class="acceso-nombre">
                        ${a.nombre}
                    </div>

                    <div class="acceso-info">

                        

                        <span class="acceso-hora">
                            ${horaTexto}
                        </span>

                    </div>

                </li>

            `;

        });

    } catch (error) {

        console.error("Error cargando accesos:", error);

    }

}

// ==============================
// RECARGAR GRÁFICA SI CAMBIA TEMA
// ==============================
function observarCambiosTema() {
    const observer = new MutationObserver(() => {
        cargarGrafica();
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["style"]
    });
}

// ==============================
// INICIALIZAR TODO
// ==============================
document.addEventListener("DOMContentLoaded", () => {
    cargarDashboard();
    cargarGrafica();
    cargarAccesos();
    observarCambiosTema();
    // ==============================
// BOTÓN INGRESOS
// ==============================
document.getElementById("btnIngresos")
.addEventListener("click", () => {

    modoGrafica = "ingresos";

    document.getElementById("btnIngresos")
        .classList.add("btn-primary");

    document.getElementById("btnIngresos")
        .classList.remove("btn-outline-light");

    document.getElementById("btnEntradas")
        .classList.add("btn-outline-light");

    document.getElementById("btnEntradas")
        .classList.remove("btn-primary");

    cargarGrafica();

});

// ==============================
// BOTÓN ENTRADAS
// ==============================
document.getElementById("btnEntradas")
.addEventListener("click", () => {

    modoGrafica = "entradas";

    document.getElementById("btnEntradas")
        .classList.add("btn-primary");

    document.getElementById("btnEntradas")
        .classList.remove("btn-outline-light");

    document.getElementById("btnIngresos")
        .classList.add("btn-outline-light");

    document.getElementById("btnIngresos")
        .classList.remove("btn-primary");

    cargarGrafica();

});
document.getElementById("btnIngresos")
    .classList.remove("btn-primary");

    cargarGrafica();

});

// ==============================
// MES ANTERIOR
// ==============================
document
.getElementById("mesAnterior")
.addEventListener("click", () => {

    fechaGrafica.setMonth(
        fechaGrafica.getMonth() - 1
    );

    actualizarMes();

    cargarGrafica();

});

// ==============================
// MES SIGUIENTE
// ==============================
document
.getElementById("mesSiguiente")
.addEventListener("click", () => {

    fechaGrafica.setMonth(
        fechaGrafica.getMonth() + 1
    );

    actualizarMes();

    cargarGrafica();

});

// ==============================
// INICIALIZAR MES
// ==============================
actualizarMes();

