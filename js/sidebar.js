const sidebarContainer = document.getElementById("sidebar-container");

async function cargarSidebar() {
    try {

        // Configuración global
        const configRes = await fetch(`${window.API_URL}/configuracion`)
        const config = await configRes.json();

        // Detectar página actual
        const currentPage = window.location.pathname.split("/").pop();

        sidebarContainer.innerHTML = `
        
            <div class="sidebar">

                <div class="logo-container">

                    <img 
                        id="gymLogo"
                        src="${config.logo_url
    ? `${window.API_URL}${config.logo_url}`
    : 'img/default-logo.png'
}"
                        alt="Logo Gym"
                    >

                    <h3 id="gymNombre">
                        ${config.nombre_gym || "GYMASIO"}
                    </h3>

                </div>

                <nav class="menu">

                    <a href="dashboard.html" class="menu-item ${currentPage === "dashboard.html" ? "active" : ""}">
                        📊 Dashboard
                    </a>

                    <a href="registrar.html" class="menu-item ${currentPage === "registrar.html" ? "active" : ""}">
                        👤 Registrar Miembro
                    </a>

                    <a href="miembros.html" class="menu-item ${currentPage === "miembros.html" ? "active" : ""}">
                        🧾 Miembros
                    </a>

                    <a href="usuarios.html" class="menu-item ${currentPage === "usuarios.html" ? "active" : ""}">
    🚪 Accesos
</a>

                    <a href="pagos.html" class="menu-item ${currentPage === "pagos.html" ? "active" : ""}">
                        💳 Pagos
                    </a>

                    <a href="configuracion.html" class="menu-item ${currentPage === "configuracion.html" ? "active" : ""}">
                        🎨 Configuración
                    </a>

                </nav>

                <!-- BOTÓN LOGOUT -->
                <div class="logout-container">

                    <button
                        id="btnLogout"
                        class="logout-btn"
                    >
                        🚪 Cerrar sesión
                    </button>

                </div>

            </div>
        `;

        // EVENTO LOGOUT
        const btnLogout =
            document.getElementById("btnLogout");

        btnLogout.addEventListener("click", () => {

            localStorage.removeItem("token");

            window.location.href =
                "index.html";

        });

    } catch (error) {

        console.error(
            "Error cargando sidebar:",
            error
        );

    }
}

cargarSidebar();

