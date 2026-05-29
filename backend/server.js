// =============================
// 🚀 IMPORTACIONES
// =============================
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { Pool } = require("pg");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

// =============================
// ⚠️ MANEJO GLOBAL DE ERRORES
// =============================
process.on("uncaughtException", (err) => {
  console.error("ERROR NO CAPTURADO:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("PROMESA RECHAZADA:", err);
});

// =============================
// ⚙️ CONFIGURACIÓN APP
// =============================
const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

app.use(cors());

app.use(express.json());
// ==========================
// 🌐 SERVIR FRONTEND
// ==========================
app.use(
  express.static(
    path.join(
      __dirname,
      "../"
    )
  )
);

// =============================
// 📁 CARPETA UPLOADS
// =============================
const uploadsPath = path.join(
  __dirname,
  "uploads",
  "avatars"
);

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath);
}

// Servir archivos estáticos
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// =============================
// 📤 CONFIGURAR MULTER
// =============================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsPath);
  },

  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);

    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  }
});

// Validar imágenes
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const ext = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Solo se permiten imágenes (jpg, jpeg, png, webp)"));
  }
};
// =============================
// 📁 STORAGE CONFIG
// =============================
const configStorage =
  multer.diskStorage({

    destination:
      function (req, file, cb) {

        cb(
          null,
          path.join(
            __dirname,
            "uploads"
          )
        );

      },

    filename:
      function (req, file, cb) {

        const uniqueSuffix =
          Date.now() +
          "-" +
          Math.round(
            Math.random() * 1E9
          );

        cb(

          null,

          file.fieldname +
          "-" +
          uniqueSuffix +
          path.extname(
            file.originalname
          )

        );

      }

  });

// =============================
// 📤 UPLOAD CONFIG
// =============================
const uploadConfig =
  multer({

    storage:
      configStorage,

    limits: {

      fileSize:
        5 * 1024 * 1024

    },

    fileFilter

  });
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter
});

// =============================
// 🔌 CONEXIÓN A POSTGRES
// =============================
const pool = new Pool({

  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,

  ssl: {
    rejectUnauthorized: false
  },

  keepAlive: true,

  max: 20,

  idleTimeoutMillis: 30000,

  connectionTimeoutMillis: 10000

});
pool.connect()
  .then(() => {
    console.log("🔥 PostgreSQL conectado");
  })
  .catch(err => {
    console.error("❌ Error PostgreSQL:", err);
  });

pool.on("error", (err) => {
  console.error("Error en PostgreSQL:", err);
});

pool.query(`
  SET TIME ZONE 'America/Mexico_City'
`);

// =============================
// 🏠 RUTA BASE
// =============================
app.get("/", (req, res) => {
  res.send("API del gimnasio funcionando 🚀");
});

// =============================
// 🔐 LOGIN
// =============================

app.post("/login", async (req, res) => {

  try {

    const {
      usuario,
      password
    } = req.body;

    // VALIDAR
    if (!usuario || !password) {

      return res.status(400).json({
        error: "Completa todos los campos"
      });

    }

    // BUSCAR USUARIO
    const result = await pool.query(
      `
      SELECT *
      FROM usuarios_sistema
      WHERE usuario = $1
      AND activo = true
      `,
      [usuario]
    );

    // NO EXISTE
    if (result.rows.length === 0) {

      return res.status(401).json({
        error: "Usuario o contraseña incorrectos"
      });

    }

    const usuarioDB = result.rows[0];

    // COMPARAR PASSWORD
    const coincide = await bcrypt.compare(
      password,
      usuarioDB.password_hash
    );

    if (!coincide) {

      return res.status(401).json({
        error: "Usuario o contraseña incorrectos"
      });

    }

    // TOKEN
    const token = jwt.sign(

      {
        id: usuarioDB.id,
        nombre: usuarioDB.nombre,
        usuario: usuarioDB.usuario,
        rol: usuarioDB.rol
      },

      process.env.JWT_SECRET || "GYM_SECRET",

      {
        expiresIn: "8h"
      }

    );

    // RESPUESTA
    res.json({

      mensaje: "Login correcto",

      token,

      usuario: {
        id: usuarioDB.id,
        nombre: usuarioDB.nombre,
        usuario: usuarioDB.usuario,
        rol: usuarioDB.rol
      }

    });

  } catch (error) {

    console.error("ERROR LOGIN:", error);

    res.status(500).json({
      error: "Error servidor"
    });

  }

});


// =============================
// 🔐 LOGIN usuarios
// =============================
app.post(
  "/login-miembro",
  async (req, res) => {

    try {

      const {

        usuario,
        password

      } = req.body;

      // =============================
      // VALIDAR CAMPOS
      // =============================

      if (
        !usuario ||
        !password
      ) {

        return res.status(400).json({

          error:
            "Usuario y contraseña obligatorios"

        });

      }

      // =============================
      // BUSCAR MIEMBRO
      // =============================

      const result =
        await pool.query(

          `
          SELECT *
          FROM miembros
          WHERE usuario = $1
          LIMIT 1
          `,

          [usuario]

        );

      if (
        result.rows.length === 0
      ) {

        return res.status(401).json({

          error:
            "Usuario incorrecto"

        });

      }

      const miembro =
        result.rows[0];

      // =============================
      // COMPARAR PASSWORD
      // =============================

      const passwordCorrecta =
        await bcrypt.compare(

          password,

          miembro.password_hash

        );

      if (
        !passwordCorrecta
      ) {

        return res.status(401).json({

          error:
            "Contraseña incorrecta"

        });

      }

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        ok: true,

        miembro: {

          id:
            miembro.id,

          nombres:
            miembro.nombres

        }

      });

    } catch (error) {

      console.error(
        "ERROR LOGIN MIEMBRO:",
        error
      );

      res.status(500).json({

        error:
          "Error interno servidor"

      });

    }

  }
);



// =============================
// 🔐 VERIFICAR TOKEN
// =============================

function verificarToken(req, res, next) {

  try {

    const authHeader =
      req.headers.authorization;

    if (!authHeader) {

      return res.status(401).json({
        error: "Token requerido"
      });

    }

    const token =
      authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "GYM_SECRET"
    );

    req.usuario = decoded;

    next();

  } catch (error) {

    return res.status(401).json({
      error: "Token inválido"
    });

  }

}
app.get(
  "/auth/validar",
  verificarToken,
  (req, res) => {

    res.json({

      ok: true,

      usuario: req.usuario

    });

  }
);

// =============================
// 👤 PERFIL MIEMBRO
// =============================

app.get(
  "/miembro/perfil",
  async (req, res) => {

    try {

      // =============================
      // OBTENER ID TOKEN
      // =============================

      const miembroId =
        req.query.id;

      // =============================
      // CONSULTAR MIEMBRO
      // =============================

      const result =
        await pool.query(

          `
          SELECT

            id,
            nombres,
            apellidos,
            email,
            telefono,
            usuario,
            avatar,
            fecha_registro,
            fecha_vencimiento

          FROM miembros

          WHERE id = $1

          LIMIT 1
          `,

          [miembroId]

        );

      // =============================
      // NO EXISTE
      // =============================

      if (
        result.rows.length === 0
      ) {

        return res.status(404).json({

          error:
            "Miembro no encontrado"

        });

      }

      const miembro =
        result.rows[0];

      // =============================
      // HISTORIAL PAGOS
      // =============================

      const pagos =
        await pool.query(

          `
          SELECT

            id,
            monto,
            fecha

          FROM pagos

          WHERE miembro_id = $1

          ORDER BY fecha DESC

          LIMIT 10
          `,

          [miembroId]

        );

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        ok: true,

        miembro,

        pagos:
          pagos.rows

      });

    } catch (error) {

      console.error(
        "ERROR PERFIL MIEMBRO:",
        error
      );

      res.status(500).json({

        error:
          "Error obteniendo perfil"

      });

    }

  }
);

// =============================
// 👮 VERIFICAR ROL
// =============================

function verificarRol(...rolesPermitidos) {

  return (req, res, next) => {

    if (
      !rolesPermitidos.includes(
        req.usuario.rol
      )
    ) {

      return res.status(403).json({
        error: "Sin permisos"
      });

    }

    next();

  };

}

// =============================
// 👥 OBTENER MIEMBROS
// =============================
app.get("/miembros", verificarToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM miembros ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error en /miembros:", error);
    res.status(500).json({ error: "Error al obtener miembros" });
  }
});

// =============================
// 👥 OBTENER UN MIEMBRO
// =============================
app.get(
  "/miembros/:id",
  verificarToken,
  verificarRol("admin", "recepcion"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const result = await pool.query(
        "SELECT * FROM miembros WHERE id = $1",
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Miembro no encontrado" });
      }

      res.json(result.rows[0]);

    } catch (error) {
      console.error("Error en GET /miembros/:id:", error);
      res.status(500).json({ error: "Error obteniendo miembro" });
    }
  });
// =============================
// ➕ REGISTRAR MIEMBRO
// =============================

app.post(
  "/miembros",
  verificarToken,
  verificarRol("admin"),
  async (req, res) => {

    try {

      let {

        nombres,
        apellidos,
        email,
        telefono,
        huella_id,
        nfc_uid

      } = req.body;

      // =============================
      // NORMALIZAR
      // =============================

      email =
        email?.trim() || null;

      telefono =
        telefono?.trim() || null;

      huella_id =
        huella_id || null;

      nfc_uid =
        nfc_uid || null;

      // =============================
      // VALIDACIONES
      // =============================

      if (!nombres || !apellidos) {

        return res.status(400).json({

          error:
            "Nombre y apellidos obligatorios"

        });

      }

      // =============================
      // VALIDAR NFC DUPLICADO
      // =============================

      if (nfc_uid) {

        const nfcExistente =
          await pool.query(
            `
          SELECT id
          FROM miembros
          WHERE nfc_uid = $1
          LIMIT 1
          `,
            [nfc_uid]
          );

        if (
          nfcExistente.rows.length > 0
        ) {

          return res.status(409).json({

            error:
              "La tarjeta NFC ya está asignada"

          });

        }

      }

      // =============================
      // INSERTAR MIEMBRO
      // =============================

      const insertResult =
        await pool.query(

          `
        INSERT INTO miembros (

          nombres,
          apellidos,
          email,
          telefono,
          huella_id,
          nfc_uid

        )

        VALUES (

          $1,
          $2,
          $3,
          $4,
          $5,
          $6

        )

        RETURNING *
        `,

          [

            nombres,
            apellidos,
            email,
            telefono,
            huella_id,
            nfc_uid

          ]

        );

      // =============================
      // DATOS INSERTADOS
      // =============================

      const miembro =
        insertResult.rows[0];

      // =============================
      // GENERAR USUARIO
      // =============================

      const primeraLetra =
        nombres
          .trim()
          .charAt(0)
          .toLowerCase();

      const apellidoBase =
        apellidos
          .split(" ")[0]
          .toLowerCase();

      const usuario =
        `${primeraLetra}${apellidoBase}${miembro.id}`;

      // =============================
      // PASSWORD TEMPORAL
      // =============================

      const passwordTemporal =
        usuario;

      // =============================
      // HASH PASSWORD
      // =============================

      const password_hash =
        await bcrypt.hash(
          passwordTemporal,
          10
        );

      // =============================
      // ACTUALIZAR USUARIO
      // =============================

      await pool.query(

        `
      UPDATE miembros
      SET
        usuario = $1,
        password_hash = $2
      WHERE id = $3
      `,

        [
          usuario,
          password_hash,
          miembro.id
        ]

      );

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        ok: true,

        miembro: {

          ...miembro,

          usuario

        }

      });

    } catch (error) {

      console.error(
        "🔥 ERROR POST /miembros:",
        error
      );

      res.status(500).json({

        error:
          error.message

      });

    }

  });


// =============================
// ➕ ELIMINAR MIEMBRO
// =============================
app.delete(
  "/miembros/:id",
  verificarToken,
  verificarRol("admin"),
  async (req, res) => {

    try {

      const { id } = req.params;

      // =============================
      // ELIMINAR ACCESOS
      // =============================
      await pool.query(
        `
        DELETE FROM accesos
        WHERE miembro_id = $1
        `,
        [id]
      );

      // =============================
      // ELIMINAR PAGOS
      // =============================
      await pool.query(
        `
        DELETE FROM pagos
        WHERE miembro_id = $1
        `,
        [id]
      );

      // =============================
      // ELIMINAR MIEMBRO
      // =============================
      const result = await pool.query(
        `
        DELETE FROM miembros
        WHERE id = $1
        RETURNING *
        `,
        [id]
      );

      // NO EXISTE
      if (result.rows.length === 0) {

        return res.status(404).json({
          error: "Miembro no encontrado"
        });

      }

      // RESPUESTA
      res.json({

        ok: true,

        mensaje:
          "Miembro eliminado correctamente"

      });

    } catch (error) {

      console.error(
        "ERROR DELETE /miembros:",
        error
      );

      res.status(500).json({

        error:
          error.message

      });

    }

  }
);
// =============================
// ✏️ ACTUALIZAR MIEMBRO
// =============================
app.put(
  "/miembros/:id",
  verificarToken,
  verificarRol("admin", "recepcion"),
  async (req, res) => {

    try {

      const { id } =
        req.params;

      const {

        nombres,
        apellidos,
        email,
        telefono,
        fecha_vencimiento,
        nfc_uid

      } = req.body;
      const actual = await pool.query(
        `
SELECT *
FROM miembros
WHERE id = $1
`,
        [id]
      );

      const miembroActual = actual.rows[0];

      const nombresFinal =
        nombres || miembroActual.nombres;

      const apellidosFinal =
        apellidos || miembroActual.apellidos;

      const emailFinal =
        email || miembroActual.email;

      const telefonoFinal =
        telefono || miembroActual.telefono;

      const fechaVencimientoFinal =
        fecha_vencimiento || miembroActual.fecha_vencimiento;

      const nfcFinal =
        nfc_uid || miembroActual.nfc_uid;

      // =============================
      // VALIDAR NFC DUPLICADO
      // =============================

      if (nfc_uid) {

        const existe =
          await pool.query(

            `
          SELECT id
          FROM miembros
          WHERE nfc_uid = $1
          AND id != $2
          LIMIT 1
          `,

            [
              nfc_uid,
              id
            ]

          );

        if (
          existe.rows.length > 0
        ) {

          return res.status(409).json({

            error:
              "La tarjeta NFC ya está ocupada"

          });

        }

      }

      // =============================
      // ACTUALIZAR
      // =============================

      const result =
        await pool.query(

          `
        UPDATE miembros
        SET

          nombres = $1,
          apellidos = $2,
          email = $3,
          telefono = $4,
          fecha_vencimiento = $5,
          nfc_uid = $6

        WHERE id = $7

        RETURNING *
        `,

          [
            nombresFinal,
            apellidosFinal,
            emailFinal,
            telefonoFinal,
            fechaVencimientoFinal,
            nfcFinal,
            id
          ]

        );

      // NO EXISTE
      if (
        result.rows.length === 0
      ) {

        return res.status(404).json({

          error:
            "Miembro no encontrado"

        });

      }

      res.json(
        result.rows[0]
      );

    } catch (error) {

      console.error(
        "ERROR PUT /miembros:",
        error
      );

      res.status(500).json({

        error:
          error.message

      });

    }

  });


// =============================
// 📶 VALIDAR NFC
// =============================

app.post(
  "/miembros/:id/validar-nfc",
  verificarToken,
  verificarRol("admin", "recepcion"),
  async (req, res) => {

    try {

      const { id } =
        req.params;

      const { nfc_uid } =
        req.body;

      // VALIDAR VACÍO
      if (!nfc_uid) {

        return res.status(400).json({

          error:
            "NFC requerido"

        });

      }

      // BUSCAR NFC DUPLICADO
      const existe =
        await pool.query(

          `
          SELECT id
          FROM miembros
          WHERE nfc_uid = $1
          AND id != $2
          LIMIT 1
          `,

          [
            nfc_uid,
            id
          ]

        );

      // YA EXISTE
      if (
        existe.rows.length > 0
      ) {

        return res.status(409).json({

          error:
            "La tarjeta NFC ya está ocupada"

        });

      }

      // TODO OK
      res.json({

        ok: true

      });

    } catch (err) {

      console.error(
        "ERROR VALIDAR NFC:",
        err
      );

      res.status(500).json({

        error:
          err.message

      });

    }

  }
);
app.put(
  "/miembros/:id/nfc",
  verificarToken,
  verificarRol("admin", "recepcion"),
  async (req, res) => {

    try {

      const { id } =
        req.params;

      const { nfc_uid } =
        req.body;

      // VALIDAR NFC
      if (!nfc_uid) {

        return res.status(400).json({
          error: "NFC requerido"
        });

      }

      // =============================
      // VALIDAR NFC DUPLICADO
      // =============================

      const existe =
        await pool.query(

          `
          SELECT id
          FROM miembros
          WHERE nfc_uid = $1
          AND id != $2
          LIMIT 1
          `,

          [
            nfc_uid,
            id
          ]

        );

      // YA EXISTE
      if (
        existe.rows.length > 0
      ) {

        return res.status(409).json({

          error:
            "La tarjeta NFC ya está ocupada"

        });

      }

      // =============================
      // ACTUALIZAR NFC
      // =============================

      await pool.query(

        `
        UPDATE miembros
        SET nfc_uid = $1
        WHERE id = $2
        `,

        [
          nfc_uid,
          id
        ]

      );

      // RESPUESTA
      res.json({

        ok: true,

        mensaje:
          "NFC asignado correctamente"

      });

    } catch (err) {

      console.error(
        "ERROR NFC:",
        err
      );

      res.status(500).json({

        error:
          err.message

      });

    }

  }
);

// =============================
// 💰 REGISTRAR PAGO
// =============================
app.post(
  "/pagos",
  verificarToken,
  verificarRol("admin"),
  async (req, res) => {

    try {

      const {
        miembro_id,
        tipo
      } = req.body;

      // =============================
      // VALIDAR MEMBRESÍA ACTIVA
      // =============================

      const miembroResult =
        await pool.query(

          `
          SELECT fecha_vencimiento
          FROM miembros
          WHERE id = $1
          `,

          [miembro_id]

        );

      // NO EXISTE
      if (
        miembroResult.rows.length === 0
      ) {

        return res.status(404).json({

          error:
            "Miembro no existe"

        });

      }

      const miembro =
        miembroResult.rows[0];

      // FECHA ACTUAL
      const hoy =
        new Date();

      hoy.setHours(
        0, 0, 0, 0
      );

      // VALIDAR FECHA
      if (
        miembro.fecha_vencimiento
      ) {

        const vencimiento =
          new Date(
            miembro.fecha_vencimiento
          );

        vencimiento.setHours(
          0, 0, 0, 0
        );

        // TODAVÍA ACTIVA
        if (
          vencimiento >= hoy
        ) {

          return res.status(400).json({

            error:
              "El miembro ya tiene una membresía activa"

          });

        }

      }

      // =============================
      // OBTENER TIPO PAGO
      // =============================

      const tipoPago =
        await pool.query(

          `
          SELECT id, dias, precio
          FROM tipos_pago
          WHERE LOWER(nombre) = LOWER($1)
          `,

          [tipo]

        );

      if (
        tipoPago.rows.length === 0
      ) {

        return res.status(400).json({

          error:
            "Tipo de pago no existe"

        });

      }

      const tipoData =
        tipoPago.rows[0];

      const dias =
        tipoData.dias;

      const monto =
        tipoData.precio;

      // =============================
      // INSERTAR PAGO
      // =============================

      await pool.query(

        `
        INSERT INTO pagos (
          miembro_id,
          monto
        )
        VALUES (
          $1,
          $2
        )
        `,

        [
          miembro_id,
          monto
        ]

      );

      // =============================
      // ACTUALIZAR VENCIMIENTO
      // =============================

      await pool.query(

        `
        UPDATE miembros
        SET fecha_vencimiento =
          NOW() + INTERVAL '${dias} days'
        WHERE id = $1
        `,

        [miembro_id]

      );

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        ok: true,

        mensaje:
          "Pago registrado correctamente",

        monto,

        dias

      });

    } catch (error) {

      console.error(
        "ERROR EN /pagos:",
        error
      );

      res.status(500).json({

        error:
          error.message

      });

    }

  }
);

// =============================
// ❌ CANCELAR ÚLTIMO PAGO
// =============================
app.delete(
  "/miembros/:id/ultimo-pago",
  verificarToken,
  verificarRol("admin"),
  async (req, res) => {

    try {

      const { id } = req.params;

      const pago = await pool.query(
        `
        SELECT id
        FROM pagos
        WHERE miembro_id = $1
        ORDER BY fecha DESC
        LIMIT 1
        `,
        [id]
      );

      if (pago.rows.length === 0) {

        return res.status(404).json({
          error: "No existe ningún pago"
        });

      }

      await pool.query(
        `
        DELETE FROM pagos
        WHERE id = $1
        `,
        [pago.rows[0].id]
      );

      await pool.query(
        `
        UPDATE miembros
        SET fecha_vencimiento = NULL
        WHERE id = $1
        `,
        [id]
      );

      res.json({

        ok: true,

        mensaje:
          "Último pago cancelado correctamente"

      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        error: error.message
      });

    }

  }
);

// =============================
// 📊 DASHBOARD
// =============================
app.get(
  "/dashboard",
  verificarToken,
  async (req, res) => {
    try {

      const activos = await pool.query(`
      SELECT COUNT(*) FROM miembros 
      WHERE DATE(fecha_vencimiento) >= CURRENT_DATE
    `);

      const vencidos = await pool.query(`
      SELECT COUNT(*) FROM miembros 
      WHERE fecha_vencimiento IS NULL
         OR DATE(fecha_vencimiento) < CURRENT_DATE
    `);

      const total = await pool.query(`
      SELECT COUNT(*) FROM miembros
    `);

      const ingresos = await pool.query(`
      SELECT COALESCE(SUM(monto),0) FROM pagos 
      WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)
    `);

      // 🔥 NUEVOS DEL MES
      const nuevos = await pool.query(`
      SELECT COUNT(*) FROM miembros
      WHERE DATE_TRUNC('month', fecha_registro) = DATE_TRUNC('month', CURRENT_DATE)
    `);

      // ⚠️ POR VENCER (3 días)
      const porVencer = await pool.query(`
      SELECT COUNT(*) FROM miembros
      WHERE DATE(fecha_vencimiento) BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '3 days'
    `);

      res.json({
        activos: activos.rows[0].count,
        vencidos: vencidos.rows[0].count,
        total: total.rows[0].count,
        ingresos: ingresos.rows[0].coalesce,
        nuevos: nuevos.rows[0].count,
        porVencer: porVencer.rows[0].count
      });

    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

// =============================
// 📈 INGRESOS ANUALES
// =============================
app.get(
  "/ingresos-anuales",
  verificarToken,
  async (req, res) => {
    try {
      const result = await pool.query(`
      SELECT 
        m.mes,
        COALESCE(SUM(p.monto), 0) as total
      FROM (
        VALUES 
        (1,'Ene'), (2,'Feb'), (3,'Mar'), (4,'Abr'),
        (5,'May'), (6,'Jun'), (7,'Jul'), (8,'Ago'),
        (9,'Sep'), (10,'Oct'), (11,'Nov'), (12,'Dic')
      ) AS m(num, mes)
      LEFT JOIN pagos p 
        ON EXTRACT(MONTH FROM p.fecha) = m.num
      GROUP BY m.num, m.mes
      ORDER BY m.num
    `);

      res.json(result.rows);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

// =============================
// 🚪 ÚLTIMOS ACCESOS
// =============================

app.get(
  "/accesos",
  verificarToken,
  async (req, res) => {

    try {

      const result = await pool.query(`

      SELECT

        a.id,
        a.fecha,
        a.metodo_acceso,
        a.acceso_permitido,
        a.observaciones,
        a.dispositivo,
         m.fecha_registro,
    m.fecha_vencimiento,

        CASE
          WHEN m.id IS NOT NULL
          THEN m.nombres || ' ' || m.apellidos
          ELSE 'DESCONOCIDO'
        END AS nombre

      FROM accesos a

      LEFT JOIN miembros m
        ON a.miembro_id = m.id

      ORDER BY a.fecha DESC

      LIMIT 50

    `);

      res.json(result.rows);

    } catch (error) {

      console.error(
        "ERROR /accesos:",
        error
      );

      res.status(500).json({
        error: error.message
      });
    }

  });

// =============================
// 🎨 OBTENER TODOS LOS TEMAS
// =============================
app.get("/temas", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM temas
      ORDER BY id ASC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error("Error en /temas:", error);
    res.status(500).json({ error: "Error obteniendo temas" });
  }
});

// =============================
// ⚙️ OBTENER CONFIGURACIÓN ACTUAL
// =============================
app.get(
  "/configuracion",
  async (req, res) => {
    try {
      const result = await pool.query(`
      SELECT 
        c.id,
        c.nombre_gym,
        c.logo_url,
        c.fondo_url,
        c.tema_id,
        c.modo_oscuro,

        t.nombre AS tema_nombre,
        t.color_primario,
        t.color_secundario,
        t.color_acento,
        t.color_fondo,
        t.color_superficie,
        t.color_sidebar,
        t.color_header,
        t.color_texto,
        t.color_texto_secundario,
        t.color_texto_sidebar,
        t.color_exito,
        t.color_error,
        t.color_alerta,
        t.color_info,
        t.color_boton_primario,
        t.color_boton_secundario,
        t.color_boton_peligro,
        t.borde_radio,
        t.sombra

      FROM configuracion c
      LEFT JOIN temas t ON c.tema_id = t.id
      WHERE c.id = 1
    `);

      res.json(result.rows[0]);

    } catch (error) {
      console.error("Error en /configuracion:", error);
      res.status(500).json({ error: "Error obteniendo configuración" });
    }
  });

// =============================
// 🔄 ACTUALIZAR CONFIGURACIÓN
// =============================
// =============================
// 🔄 ACTUALIZAR CONFIGURACIÓN
// =============================
app.put(
  "/configuracion",
  verificarToken,
  verificarRol("admin"),
  async (req, res) => {

    try {

      const {
        nombre_gym,
        logo_url,
        fondo_url,
        tema_id
      } = req.body;

      // =============================
      // OBTENER CONFIG ACTUAL
      // =============================

      const actual =
        await pool.query(`
          SELECT
            logo_url,
            fondo_url
          FROM configuracion
          WHERE id = 1
        `);

      // =============================
      // CONSERVAR IMÁGENES ACTUALES
      // =============================

      const logoFinal =
        logo_url ||
        actual.rows[0].logo_url;

      const fondoFinal =
        fondo_url ||
        actual.rows[0].fondo_url;

      // =============================
      // ACTUALIZAR
      // =============================

      await pool.query(
        `
        UPDATE configuracion
        SET
          nombre_gym = $1,
          logo_url = $2,
          fondo_url = $3,
          tema_id = $4
        WHERE id = 1
        `,
        [
          nombre_gym,
          logoFinal,
          fondoFinal,
          tema_id
        ]
      );

      res.json({

        ok: true,

        mensaje:
          "Configuración actualizada correctamente"

      });

    } catch (error) {

      console.error(
        "ERROR PUT /configuracion:",
        error
      );

      res.status(500).json({

        ok: false,

        error:
          error.message

      });

    }

  }
);

// =============================
// 🖼️ SUBIR IMÁGENES DE CONFIGURACIÓN
// =============================
app.post(
  "/upload-config",
  uploadConfig.fields([
    { name: "logo", maxCount: 1 },
    { name: "fondo", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      let logoUrl = null;
      let fondoUrl = null;

      // Logo
      if (req.files["logo"]) {
        logoUrl = `/uploads/${req.files["logo"][0].filename}`;
      }

      // Fondo
      if (req.files["fondo"]) {
        fondoUrl = `/uploads/${req.files["fondo"][0].filename}`;
      }

      // Obtener configuración actual
      const actual = await pool.query(
        "SELECT logo_url, fondo_url FROM configuracion WHERE id = 1"
      );

      const logoFinal = logoUrl || actual.rows[0].logo_url;
      const fondoFinal = fondoUrl || actual.rows[0].fondo_url;

      // Actualizar DB
      await pool.query(`
        UPDATE configuracion
        SET logo_url = $1,
            fondo_url = $2
        WHERE id = 1
      `, [logoFinal, fondoFinal]);

      res.json({
        ok: true,
        logo_url: logoFinal,
        fondo_url: fondoFinal,
        mensaje: "Imágenes actualizadas correctamente"
      });

    } catch (error) {
      console.error("Error subiendo imágenes:", error);

      res.status(500).json({
        ok: false,
        error: error.message
      });
    }
  }
);
// =============================
// 📶 IDENTIFICAR NFC
// =============================

app.post(
  "/acceso-nfc",
  async (req, res) => {

    try {

      const { nfc_uid } =
        req.body;

      if (!nfc_uid) {

        return res.status(400).json({
          success: false
        });
      }

      // =============================
      // BUSCAR MIEMBRO
      // =============================

      const resultado =
        await pool.query(`
          SELECT *
          FROM miembros
          WHERE nfc_uid = $1
          LIMIT 1
        `, [nfc_uid]);

      // NO EXISTE
      if (
        resultado.rows.length === 0
      ) {

        return res.json({
          success: false
        });
      }

      const miembro =
        resultado.rows[0];

      // =============================
      // CALCULAR DÍAS RESTANTES
      // =============================

      let diasRestantes = 0;

      if (miembro.fecha_vencimiento) {

        const hoy =
          new Date();

        const vencimiento =
          new Date(
            miembro.fecha_vencimiento
          );

        const diferencia =
          vencimiento - hoy;

        diasRestantes =
          Math.ceil(
            diferencia /
            (1000 * 60 * 60 * 24)
          );
      }

      // =============================
      // VALIDAR MEMBRESÍA
      // =============================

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

      const accesoPermitido =
        diasRestantes >= 0;

      // =============================
      // REGISTRAR ACCESO
      // =============================

      await pool.query(`
        INSERT INTO accesos (

          miembro_id,
          metodo_acceso,
          acceso_permitido,
          observaciones,
          dispositivo

        )
        VALUES (
          $1,
          'NFC',
          $2,
          $3,
          'PC RECEPCION'
        )
      `, [

        miembro.id,

        accesoPermitido,

        accesoPermitido
          ? 'Acceso NFC correcto'
          : 'Membresía vencida'

      ]);

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        success: true,

        miembro: {

          id:
            miembro.id,

          nombre:
            miembro.nombres +
            " " +
            miembro.apellidos,
          avatar:
            miembro.avatar,

          vencimiento:
            miembro.fecha_vencimiento,

          dias_restantes:
            diasRestantes,

          estado:
            accesoPermitido
              ? "Activo"
              : "Vencido",

          ultimo_acceso:
            new Date().toLocaleString()

        }

      });

    } catch (err) {

      console.error(
        "ERROR NFC:",
        err
      );

      res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }
);

// =============================
// 🖐 ACCESO BIOMÉTRICO
// =============================

app.post(
  "/acceso-biometrico",
  async (req, res) => {

    try {

      const { credentialId } =
        req.body;

      console.log(
        "HUELLA:",
        credentialId
      );

      if (!credentialId) {

        return res.status(400).json({

          success: false,

          error:
            "Credential requerida"

        });
      }

      // =============================
      // BUSCAR MIEMBRO
      // =============================

      const resultado =
        await pool.query(`
          SELECT *
          FROM miembros
          WHERE huella_id = $1
          LIMIT 1
        `, [credentialId]);

      // NO EXISTE
      if (
        resultado.rows.length === 0
      ) {

        await pool.query(`
          INSERT INTO accesos (

            miembro_id,
            metodo_acceso,
            acceso_permitido,
            observaciones,
            dispositivo

          )
          VALUES (

            NULL,
            'BIOMETRIA',
            false,
            'Huella no reconocida',
            'PC RECEPCION'

          )
        `);

        return res.json({
          success: false
        });
      }

      const miembro =
        resultado.rows[0];

      // =============================
      // CALCULAR DÍAS
      // =============================

      let diasRestantes = 0;

      if (miembro.fecha_vencimiento) {

        const hoy =
          new Date();

        const vencimiento =
          new Date(
            miembro.fecha_vencimiento
          );

        const diferencia =
          vencimiento - hoy;

        diasRestantes =
          Math.ceil(
            diferencia /
            (1000 * 60 * 60 * 24)
          );
      }

      // =============================
      // VALIDAR
      // =============================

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

      const accesoPermitido =
        diasRestantes >= 0;

      // =============================
      // REGISTRAR ACCESO
      // =============================

      await pool.query(`
        INSERT INTO accesos (

          miembro_id,
          metodo_acceso,
          acceso_permitido,
          observaciones,
          dispositivo

        )
        VALUES (

          $1,
          'BIOMETRIA',
          $2,
          $3,
          'PC RECEPCION'

        )
      `, [

        miembro.id,

        accesoPermitido,

        accesoPermitido
          ? 'Acceso biométrico correcto'
          : 'Membresía vencida'

      ]);

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        success: true,

        miembro: {

          nombre:
            miembro.nombres +
            " " +
            miembro.apellidos,
          avatar:
            miembro.avatar,


          vencimiento:
            miembro.fecha_vencimiento,

          dias_restantes:
            diasRestantes,

          estado:
            accesoPermitido
              ? "Activo"
              : "Vencido",

          ultimo_acceso:
            new Date().toLocaleString()

        }

      });

    } catch (err) {

      console.error(
        "ERROR BIOMÉTRICO:",
        err
      );

      res.status(500).json({

        success: false,

        error:
          err.message

      });
    }
  }
);
// =============================
// 👤 SUBIR AVATAR
// =============================

app.post(
  "/subir-avatar",
  upload.single("avatar"),
  async (req, res) => {

    try {

      const avatar =
        `/uploads/avatars/${req.file.filename}`;

      const miembroId =
        req.body.miembro_id;

      await pool.query(
        `
        UPDATE miembros
        SET avatar = $1
        WHERE id = $2
        `,
        [
          avatar,
          miembroId
        ]
      );

      res.json({

        ok: true,
        avatar

      });

    } catch (error) {

      console.error(
        "ERROR SUBIENDO AVATAR:",
        error
      );

      res.status(500).json({

        ok: false,
        error: error.message

      });

    }

  }
);
// =============================
// 🎨 GUARDAR AVATAR DEFAULT
// =============================
app.post(
  "/guardar-avatar-default",
  async (req, res) => {

    try {

      const {
        miembro_id,
        avatar
      } = req.body;

      await pool.query(
        `
        UPDATE miembros
        SET avatar = $1
        WHERE id = $2
        `,
        [
          avatar,
          miembro_id
        ]
      );

      res.json({
        ok: true
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        ok: false
      });

    }

  }
);
// =============================
// 🚀 CAMBIAR CONTRASEÑA
// =============================
app.post(
  "/cambiar-password",
  async (req, res) => {

    try {

      const {

        usuario,
        passwordActual,
        passwordNueva

      } = req.body;

      // =============================
      // VALIDAR
      // =============================

      if (
        !usuario ||
        !passwordActual ||
        !passwordNueva
      ) {

        return res.status(400).json({

          error:
            "Completa todos los campos"

        });

      }

      // =============================
      // BUSCAR USUARIO
      // =============================

      const resultado =
        await pool.query(
          `
                SELECT *
                FROM miembros
                WHERE usuario = $1
                LIMIT 1
                `,
          [usuario]
        );

      // NO EXISTE
      if (
        resultado.rows.length === 0
      ) {

        return res.status(404).json({

          error:
            "Usuario no encontrado"

        });

      }

      const miembro =
        resultado.rows[0];

      // =============================
      // COMPARAR PASSWORD ACTUAL
      // =============================

      const coincide =
        await bcrypt.compare(

          passwordActual,

          miembro.password_hash

        );

      if (!coincide) {

        return res.status(400).json({

          error:
            "Contraseña actual incorrecta"

        });

      }

      // =============================
      // GENERAR NUEVO HASH
      // =============================

      const nuevoHash =
        await bcrypt.hash(
          passwordNueva,
          10
        );

      // =============================
      // ACTUALIZAR PASSWORD
      // =============================

      await pool.query(
        `
            UPDATE miembros
            SET password_hash = $1
            WHERE usuario = $2
            `,
        [
          nuevoHash,
          usuario
        ]
      );

      // =============================
      // RESPUESTA
      // =============================

      res.json({

        ok: true,
        mensaje:
          "Contraseña actualizada"

      });

    } catch (error) {

      console.error(
        "ERROR CAMBIAR PASSWORD:",
        error
      );

      res.status(500).json({

        error:
          "Error interno servidor"

      });

    }

  });
// =============================
// 🚀 INICIAR SERVIDOR
// =============================
const PORT = 3000;

app.listen(
  PORT,
  "0.0.0.0",
  () => {

    console.log(`

=================================
🚀 SERVIDOR GYM ACTIVO
=================================

💻 LOCAL:
http://localhost:${PORT}

📱 RED:
http://10.207.45.242:${PORT}

=================================

    `);

  }
);