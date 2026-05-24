

const token = localStorage.getItem("token");

let temas = [];

// ==============================
// CARGAR TEMAS DISPONIBLES
// ==============================
async function cargarTemas() {

  try {

    const res =
      await fetch(`${window.API_URL}/temas`);

    temas =
      await res.json();

    const temaSelect =
      document.getElementById("temaSelect");

    temaSelect.innerHTML = "";

    temas.forEach(tema => {

      const option =
        document.createElement("option");

      option.value =
        tema.id;

      option.textContent =
        tema.nombre;

      temaSelect.appendChild(option);

    });

    temaSelect.addEventListener(
      "change",
      () => {

        previewTema();

        const temaId =
          parseInt(temaSelect.value);

        const tema =
          temas.find(
            t => t.id === temaId
          );

        if (tema) {

          const preview =
  document.getElementById(
    "preview"
  );

if (preview) {

  preview.style.borderColor =
    tema.color_primario;

}

        }

      }
    );

  } catch (error) {

    console.error(
      "Error cargando temas:",
      error
    );

  }

}

// ==============================
// CARGAR CONFIGURACIÓN ACTUAL
// ==============================
async function cargarConfiguracion() {

  try {

    const res =
      await fetch(
        `${window.API_URL}/configuracion`
      );

    const config =
      await res.json();

    document.getElementById(
      "nombreGym"
    ).value =
      config.nombre_gym || "";

    document.getElementById(
      "temaSelect"
    ).value =
      config.tema_id;

    aplicarTema(config);
    // ==========================
// MOSTRAR LOGO ACTUAL
// ==========================
const logoPreview =
  document.getElementById(
    "logoPreview"
  );

if (
  logoPreview &&
  config.logo_url
) {

  logoPreview.src =
    `${window.API_URL}${config.logo_url}`;

}

    previewTema();

    

  } catch (error) {

    console.error(
      "Error cargando configuración:",
      error
    );

  }

  previewTema();

  document.getElementById(
    "temaSelect"
  ).dispatchEvent(
    new Event("change")
  );

}

// ==============================
// PREVIEW DEL TEMA
// ==============================
function previewTema() {

  const temaId =
    parseInt(
      document.getElementById(
        "temaSelect"
      ).value
    );

  const tema =
    temas.find(
      t => t.id === temaId
    );

  if (tema) {

    aplicarTema(tema);

    document.getElementById(
      "temaActual"
    ).textContent =
      `Tema actual: ${tema.nombre}`;

    document.querySelectorAll(
      ".tema-card"
    ).forEach(card => {

      card.classList.remove(
        "active"
      );

    });

    const activeCard =
      document.querySelector(
        `.tema-card[data-id="${temaId}"]`
      );

    if (activeCard) {

      activeCard.classList.add(
        "active"
      );

    }

    

  }

}

// ==============================
// APLICAR ESTILOS
// ==============================
function aplicarTema(config) {

  document.documentElement.style.setProperty(
    "--color-primario",
    config.color_primario
  );

  document.documentElement.style.setProperty(
    "--color-secundario",
    config.color_secundario
  );

  document.documentElement.style.setProperty(
    "--color-acento",
    config.color_acento || config.color_primario
  );

  document.documentElement.style.setProperty(
    "--color-fondo",
    config.color_fondo
  );

  document.documentElement.style.setProperty(
    "--color-superficie",
    config.color_superficie
  );

  document.documentElement.style.setProperty(
    "--color-texto",
    config.color_texto
  );

  document.documentElement.style.setProperty(
    "--color-texto-secundario",
    config.color_texto_secundario || config.color_secundario
  );

  document.documentElement.style.setProperty(
    "--color-sidebar",
    config.color_sidebar || config.color_primario
  );

  document.documentElement.style.setProperty(
    "--color-header",
    config.color_header || config.color_superficie
  );

  document.documentElement.style.setProperty(
    "--color-boton",
    config.color_boton_primario
  );

  document.documentElement.style.setProperty(
    "--color-exito",
    config.color_exito || "#198754"
  );

  document.documentElement.style.setProperty(
    "--color-error",
    config.color_error || "#dc3545"
  );

  document.documentElement.style.setProperty(
    "--color-alerta",
    config.color_alerta || "#ffc107"
  );

  document.documentElement.style.setProperty(
    "--color-info",
    config.color_info || "#0dcaf0"
  );

}

// ==============================
// GUARDAR CONFIGURACIÓN
// ==============================
async function guardarConfiguracion() {

  try {

    let logoUrl = null;

    const logoFile =
      document.getElementById(
        "logoFile"
      ).files[0];

    // ==========================
    // SUBIR LOGO
    // ==========================
    if (logoFile) {

      const formData =
        new FormData();

      formData.append(
        "logo",
        logoFile
      );

      const uploadRes =
        await fetch(
          `${window.API_URL}/upload-config`,
          {

            method: "POST",

            headers: {

              Authorization:
                `Bearer ${token}`

            },

            body: formData

          }
        );

      const uploadResult =
        await uploadRes.json();

      if (!uploadResult.ok) {

        throw new Error(
          uploadResult.error ||
          "Error subiendo logo"
        );

      }

      if (uploadResult.logo_url) {

  logoUrl =
    uploadResult.logo_url;

}

    }

    // ==========================
    // GUARDAR CONFIG GENERAL
    // ==========================
    const data = {

      nombre_gym:
        document.getElementById(
          "nombreGym"
        ).value,

      logo_url:
    logoUrl || undefined,

      tema_id:
        parseInt(
          document.getElementById(
            "temaSelect"
          ).value
        )

    };

    const res =
      await fetch(
        `${window.API_URL}/configuracion`,
        {

          method: "PUT",

          headers: {

            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`

          },

          body:
            JSON.stringify(data)

        }
      );

    const result =
      await res.json();

    if (
      result.ok ||
      result.mensaje
    ) {

      mostrarToast(
        "Configuración guardada correctamente"
      );

      // Tema inmediato
      const temaSeleccionado =
        temas.find(
          t => t.id === data.tema_id
        );

      if (temaSeleccionado) {

        aplicarTema(
          temaSeleccionado
        );

      }

      

    } else {

      mostrarToast(
        "No se pudo guardar configuración",
        "error"
      );

    }

  } catch (error) {

    console.error(
      "Error guardando configuración:",
      error
    );

    mostrarToast(
      error.message ||
      "Error al guardar configuración",
      "error"
    );

  }

}

// ==============================
// RESTAURAR CONFIGURACIÓN
// ==============================
async function restaurarConfiguracion() {

  const confirmar =
    confirm(
      "¿Seguro que deseas restaurar la configuración predeterminada?"
    );

  if (!confirmar) return;

  try {

    const configDefault = {

      nombre_gym:
        "GYMASIO",

      logo_url:
        "",

      tema_id:
        1

    };

    const res =
      await fetch(
        `${window.API_URL}/configuracion`,
        {

          method: "PUT",

          headers: {

            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`

          },

          body:
            JSON.stringify(
              configDefault
            )

        }
      );

    const result =
      await res.json();

    if (
      result.ok ||
      result.mensaje
    ) {

      mostrarToast(
        "Configuración restaurada correctamente"
      );

      document.getElementById(
        "nombreGym"
      ).value =
        configDefault.nombre_gym;

      document.getElementById(
        "temaSelect"
      ).value =
        "1";

      document.getElementById(
        "logoFile"
      ).value =
        "";

      const temaDefault =
        temas.find(
          t => t.id === 1
        );

      if (temaDefault) {

        aplicarTema(
          temaDefault
        );

      }

      

      document.getElementById(
        "temaActual"
      ).textContent =
        "Tema actual: Ocean Blue";

      

    } else {

      mostrarToast(
        "No se pudo restaurar configuración",
        "error"
      );

    }

  } catch (error) {

    console.error(
      "Error restaurando configuración:",
      error
    );

    mostrarToast(
      "Error restaurando configuración",
      "error"
    );

  }

  if (
    typeof cargarSidebar ===
    "function"
  ) {

    cargarSidebar();

  }

}

// ==============================
// EVENTOS
// ==============================
document.getElementById(
  "guardarBtn"
).addEventListener(
  "click",
  guardarConfiguracion
);

document.getElementById(
  "resetBtn"
).addEventListener(
  "click",
  restaurarConfiguracion
);




// ==============================
// INICIO
// ==============================
(async function init() {

  await cargarTemas();

  await cargarConfiguracion();

})();

// ==============================
// TOAST VISUAL
// ==============================
function mostrarToast(
  mensaje,
  tipo = "success"
) {

  const toast =
    document.getElementById(
      "toast"
    );

  toast.textContent =
    mensaje;

  if (tipo === "error") {

    toast.style.background =
      "var(--color-error)";

  } else {

    toast.style.background =
      "var(--color-exito)";

  }

  toast.classList.add(
    "show"
  );

  setTimeout(() => {

    toast.classList.remove(
      "show"
    );

  }, 3000);

}
// ==========================
// PREVIEW LOGO LOCAL
// ==========================
document.getElementById(
  "logoFile"
).addEventListener(
  "change",
  (e) => {

    const file =
      e.target.files[0];

    if (!file) return;

    const preview =
      document.getElementById(
        "logoPreview"
      );

    preview.src =
      URL.createObjectURL(file);

  }
);