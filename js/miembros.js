console.log("JS cargado");


let miembroAEliminar = null;
let nuevoNFC = null;
let cancelarPago = false;

// =============================
// TOKEN Y HEADERS
// =============================
const token =
  localStorage.getItem("token");

if (!token) {

  window.location.href =
    "index.html";

}

function obtenerHeaders() {

  return {

    "Content-Type":
      "application/json",

    Authorization:
      `Bearer ${token}`

  };

}

document.addEventListener(
  "DOMContentLoaded",
  () => {

    cargarMiembros();
    iniciarLectorNFCEditar();

  }
);

/* ============================= */
/* CARGAR MIEMBROS */
/* ============================= */
async function cargarMiembros() {

  try {

    const res = await fetch(
      `${window.API_URL}/miembros`,
      {

        headers: obtenerHeaders()

      }
    );

    const data =
      await res.json();

    if (!res.ok) {

      throw new Error(
        data.error ||
        "Error en servidor"
      );

    }

    const tabla =
      document.getElementById(
        "tablaMiembros"
      );

    if (!tabla) {

      console.error(
        "No existe tablaMiembros"
      );

      return;

    }

    tabla.innerHTML = "";

    data.forEach((m) => {

      const estado =

        m.fecha_vencimiento &&

          new Date(
            m.fecha_vencimiento
          ) > new Date()

          ? "Activo"
          : "Vencido";

      const tr =
        document.createElement("tr");

      tr.innerHTML = `

        <td>${m.id}</td>

        <td>${m.nombres}</td>

        <td>${m.apellidos}</td>

        <td>${m.email || "-"}</td>

        <td>${m.telefono || "-"}</td>

        <td> ${m.usuario || "❌"} </td>

        <td>
          ${m.nfc_uid
          ? "📶 Asignado"
          : "❌"
        }
        </td>

        <td>
          ${formatearFecha(
          m.fecha_registro
        )}
        </td>

        <td>
          ${m.fecha_vencimiento
          ? formatearFecha(
            m.fecha_vencimiento
          )
          : "-"
        }
        </td>

        <td>
          <span class="badge ${estado === "Activo"
          ? "bg-success"
          : "bg-danger"
        }">
            ${estado}
          </span>
        </td>

        <td class="acciones">

          <button class="btn btn-warning btn-sm btn-editar">
            Editar
          </button>

          <button class="btn btn-danger btn-sm btn-eliminar">
            Eliminar
          </button>

        </td>
      `;

      // EVENTOS
      tr.querySelector(
        ".btn-editar"
      ).addEventListener(
        "click",

        () => abrirEditar(m.id)

      );

      tr.querySelector(
        ".btn-eliminar"
      ).addEventListener(
        "click",
        (e) => eliminarMiembro(m.id, e)
      );

      tabla.appendChild(tr);

    });

  } catch (err) {

    console.error(
      "Error cargando miembros:",
      err
    );

  }

}

/* ============================= */
/* ABRIR EDITAR */
/* ============================= */
async function abrirEditar(id) {
  nuevoNFC = null;
  try {

    const res = await fetch(
      `${window.API_URL}/miembros/${id}`,
      {

        headers: obtenerHeaders()

      }
    );

    const m =
      await res.json();

    if (!res.ok) {

      throw new Error(
        m.error ||
        "Error al obtener miembro"
      );

    }

    document.getElementById(
      "editId"
    ).value = m.id;

    document.getElementById(
      "editNombre"
    ).value = m.nombres;

    document.getElementById(
      "editApellido"
    ).value = m.apellidos;

    document.getElementById(
      "editEmail"
    ).value = m.email || "";

    document.getElementById(
      "editTelefono"
    ).value = m.telefono || "";


    document.getElementById(
      "editUsuario"
    ).value = m.usuario || "-";

    document.getElementById(
      "editNFC"
    ).value = m.nfc_uid || "Sin NFC";

    document.getElementById(
  "btnCancelarPago"
).onclick = () => {

  cancelarPago = true;

  document.getElementById(
    "btnCancelarPago"
  ).innerText =
    "✓ Pago será cancelado al guardar";

};

    new bootstrap.Modal(

      document.getElementById(
        "modalEditar"
      )

    ).show();

  } catch (err) {

    console.error(
      "Error abriendo edición:",
      err
    );

  }

}

/* ============================= */
/* ABRIR CONFIRMACION */
/* ============================= */
window.abrirConfirmacion =
  function () {

    const modalEditar =

      bootstrap.Modal.getInstance(
        document.getElementById(
          "modalEditar"
        )
      );

    if (modalEditar) {

      modalEditar.hide();

    }

    setTimeout(() => {

      new bootstrap.Modal(
        document.getElementById(
          "modalConfirmar"
        )
      ).show();

    }, 200);

  };

/* ============================= */
/* CONFIRMAR GUARDADO */
/* ============================= */
window.confirmarGuardar =
  async function () {

    try {

      const id =
        document.getElementById(
          "editId"
        ).value;
      if (cancelarPago) {

  await fetch(
    `${window.API_URL}/miembros/${id}/ultimo-pago`,
    {
      method: "DELETE",
      headers: obtenerHeaders()
    }
  );

  cancelarPago = false;
}

      // DATOS BASE
      const datos = {

        nombres:
          document.getElementById(
            "editNombre"
          ).value,

        apellidos:
          document.getElementById(
            "editApellido"
          ).value,

        email:
          document.getElementById(
            "editEmail"
          ).value,

        telefono:
          document.getElementById(
            "editTelefono"
          ).value,



      };

      // SOLO SI CAMBIÓ NFC
      if (nuevoNFC) {

        datos.nfc_uid = nuevoNFC;

      }

      // PETICIÓN
      const res = await fetch(
        `${window.API_URL}/miembros/${id}`,
        {

          method: "PUT",

          headers:
            obtenerHeaders(),

          body:
            JSON.stringify(datos)

        }
      );

      const data =
        await res.json();

      if (!res.ok) {

        throw new Error(
          data.error ||
          "Error al actualizar"
        );

      }

      cerrarModal(
        "modalConfirmar"
      );

      await cargarMiembros();

      mostrarExito(
        "Datos actualizados correctamente"
      );

    } catch (err) {

      console.error(
        "Error guardando:",
        err
      );

    }

  };

/* ============================= */
/* SEGUIR EDITANDO */
/* ============================= */
window.seguirEditando =
  function () {

    cerrarModal(
      "modalConfirmar"
    );

    new bootstrap.Modal(
      document.getElementById(
        "modalEditar"
      )
    ).show();

  };

/* ============================= */
/* CANCELAR TODO */
/* ============================= */
window.cancelarTodo =
  function () {

    cerrarModal(
      "modalConfirmar"
    );

    cerrarModal(
      "modalEditar"
    );

  };

/* ============================= */
/* ELIMINAR */
/* ============================= */
function eliminarMiembro(
  id,
  e
) {

  const tr =
    e.target.closest("tr");

  const textoFecha =
    tr.children[8].innerText;

  let fechaVencimiento =
    null;

  if (
    textoFecha &&
    textoFecha !== "-"
  ) {

    fechaVencimiento =
      new Date(

        textoFecha
          .split("/")
          .reverse()
          .join("-")

      );

  }

  const hoy =
    new Date();

  if (
    fechaVencimiento &&
    fechaVencimiento > hoy
  ) {

    new bootstrap.Modal(
      document.getElementById(
        "modalBloqueado"
      )
    ).show();

    return;

  }

  miembroAEliminar = id;

  new bootstrap.Modal(
    document.getElementById(
      "modalEliminar"
    )
  ).show();

}

/* ============================= */
/* CONFIRMAR ELIMINACION */
/* ============================= */
window.confirmarEliminar =
  async function () {

    try {

      const res = await fetch(
        `${window.API_URL}/miembros/${miembroAEliminar}`,
        {

          method: "DELETE",

          headers:
            obtenerHeaders()

        }
      );

      const data =
        await res.json();

      if (!res.ok) {

        throw new Error(
          data.error ||
          "Error al eliminar"
        );

      }

      cerrarModal(
        "modalEliminar"
      );

      await cargarMiembros();

      mostrarExito(
        "Miembro eliminado correctamente"
      );

    } catch (err) {

      console.error(
        "Error eliminando:",
        err
      );

    }

  };

/* ============================= */
/* MODAL EXITO */
/* ============================= */
function mostrarExito(
  mensaje
) {

  document.getElementById(
    "mensajeExito"
  ).innerText = mensaje;

  new bootstrap.Modal(
    document.getElementById(
      "modalExito"
    )
  ).show();

}

function mostrarError(
  mensaje
) {

  document.getElementById(
    "mensajeError"
  ).innerText = mensaje;

  new bootstrap.Modal(
    document.getElementById(
      "modalError"
    )
  ).show();

}
/* ============================= */
/* UTILIDAD */
/* ============================= */
function cerrarModal(id) {

  const modal =

    bootstrap.Modal.getInstance(
      document.getElementById(id)
    );

  if (modal) {

    modal.hide();

  }

}

/* ============================= */
/* FORMATO FECHA */
/* ============================= */
function formatearFecha(
  fecha
) {

  if (!fecha) {

    return "-";

  }

  return new Date(
    fecha
  ).toLocaleDateString();

}

// =============================
// 🔍 BUSCADOR DE MIEMBROS
// =============================

document.addEventListener(
  "DOMContentLoaded",
  () => {

    const buscador =
      document.getElementById(
        "buscadorMiembros"
      );

    buscador.addEventListener(
      "input",
      function () {

        const texto =
          this.value.toLowerCase();

        const filas =
          document.querySelectorAll(
            "#tablaMiembros tr"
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
);
// =============================
// 📶 MODAL NFC
// =============================

function mostrarModalNFC(
  titulo,
  texto,
  icono = "📶"
) {

  document.getElementById(
    "tituloNFC"
  ).innerText = titulo;

  document.getElementById(
    "textoNFC"
  ).innerText = texto;

  document.getElementById(
    "iconoNFC"
  ).innerText = icono;

  const modal =
    document.getElementById(
      "modalNFC"
    );

  modal.style.display =
    "block";

  modal.classList.add(
    "show"
  );

}

function cerrarModalNFC() {

  const modal =
    document.getElementById(
      "modalNFC"
    );

  modal.style.display =
    "none";

  modal.classList.remove(
    "show"
  );

}
// =============================
// 📶 NUEVO NFC POR LECTOR USB
// =============================

let esperandoNuevoNFC = false;

// BOTÓN
document.addEventListener(
  "click",
  (e) => {

    if (
      e.target.id ===
      "btnNuevoNFC"
    ) {

      esperandoNuevoNFC = true;

      const input =
        document.getElementById(
          "nfcInputEditar"
        );

      input.focus();

      mostrarModalNFC(

        "Esperando NFC",

        "DA CLICK PARA ESCANEAR LA NUEVA TARJETA NFC",

        "📶"

      );

    }

  }
);

// INICIAR LECTOR
function iniciarLectorNFCEditar() {

  const input =
    document.getElementById(
      "nfcInputEditar"
    );

  if (!input) {
    return;
  }

  // mantener foco
  document.addEventListener(
    "click",
    (e) => {

      const tag =
        e.target.tagName;

      const escribiendo =
        tag === "INPUT" ||
        tag === "TEXTAREA";

      if (
        !escribiendo &&
        esperandoNuevoNFC
      ) {

        input.focus();

      }

    }
  );

  // LEER NFC
  input.addEventListener(
    "input",
    async () => {

      clearTimeout(
        input._timer
      );

      input._timer =
        setTimeout(
          async () => {

            if (
              !esperandoNuevoNFC
            ) {
              return;
            }

            const uid =
              input.value.trim();

            if (!uid) {
              return;
            }

            try {

              nuevoNFC = uid;



              // ID MIEMBRO
              const id =
                document.getElementById(
                  "editId"
                ).value;

              // VALIDAR NFC
              const res =
                await fetch(

                  `${window.API_URL}/miembros/${id}/validar-nfc`,

                  {

                    method: "POST",

                    headers:
                      obtenerHeaders(),

                    body:
                      JSON.stringify({

                        nfc_uid:
                          nuevoNFC

                      })

                  }

                );

              const data =
                await res.json();

              if (!res.ok) {

                throw new Error(
                  data.error
                );

              }
              // MOSTRAR SOLO SI SÍ SE GUARDÓ
              document.getElementById(
                "editNFC"
              ).value =
                nuevoNFC;

              esperandoNuevoNFC =
                false;

              input.value = "";

              cerrarModalNFC();

              mostrarExito(
                "Nuevo NFC asignado correctamente"
              );

            } catch (err) {

              console.error(
                "ERROR NFC:",
                err
              );

              esperandoNuevoNFC = false;

              input.value = "";

              cerrarModalNFC();

              mostrarError(
                err.message
              );

            }

          },

          100

        );

    }

  );

}