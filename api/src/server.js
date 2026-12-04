/**
 * API del sistema de constancias FCI-UNACAR.
 *
 * Es el único componente que habla con Supabase, usando la llave
 * service_role. El frontend nunca toca la base de datos directamente.
 *
 * Expone el inicio de sesión (auth.js), el historial de constancias y el
 * catálogo de programas (constancias.js), y el health check que Render
 * consulta para decidir si el despliegue quedó sano.
 */
import express from 'express';
import cors from 'cors';
import { config, supabaseConfigurado } from './config.js';
import { getSupabase } from './supabase.js';
import { authRouter } from './auth.js';
import { datosRouter } from './constancias.js';
import { calendarioRouter } from './calendario.js';
import { plantillasRouter } from './plantillas.js';
import { alumnosRouter } from './alumnos.js';
import { solicitudesRouter } from './solicitudes.js';
import { usuariosRouter } from './usuarios.js';

const app = express();

// Render pone un proxy delante: sin esto, el límite de intentos de login
// vería a todos los usuarios con la misma IP (la del proxy).
app.set('trust proxy', 1);

// 5 MB: importar un respaldo del historial manda todas las constancias juntas.
app.use(express.json({ limit: '5mb' }));

// CORS restringido al origen del frontend (Vercel en producción,
// localhost:5173 en desarrollo). Nada de "*": la API llegará a manejar
// datos de alumnos.
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
  }),
);

/**
 * Health check que consulta Render (healthCheckPath en render.yaml).
 *
 * Con Supabase configurado hace una consulta mínima (un head count de una
 * fila) y responde 503 si la base no contesta. Mientras no exista el
 * proyecto de Supabase responde 200 con supabase: "no configurado", para
 * que el servicio pueda desplegarse antes que la base de datos; en cuanto
 * se definan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY, el check pasa a ser
 * real sin tocar el código.
 */
app.get('/health', async (_req, res) => {
  if (!supabaseConfigurado()) {
    return res.status(200).json({ ok: true, supabase: 'no configurado' });
  }

  try {
    const { error } = await getSupabase()
      .from(config.healthTable)
      .select('*', { count: 'exact', head: true })
      .limit(1);

    if (error) throw error;
    return res.status(200).json({ ok: true, supabase: 'conectado' });
  } catch (error) {
    console.error('Health check falló:', error.message);
    return res.status(503).json({ ok: false, supabase: 'error' });
  }
});

// Inicio de sesión.
app.use('/auth', authRouter);

// Portal de alumnos: su propio inicio de sesión (código al correo) y sus
// solicitudes. Va antes de datosRouter, que exige sesión de Secretaría en
// todas las rutas que caen hasta él.
app.use('/alumno', alumnosRouter);

// Calendario escolar (fechas y PDF), historial y programas. Los routers
// aplican requireAuth a todas sus rutas, por eso van al final: cualquier
// ruta que no exista responde 401 sin sesión.
app.use('/calendario', calendarioRouter);
app.use('/plantillas', plantillasRouter);
app.use('/solicitudes', solicitudesRouter);
app.use('/usuarios', usuariosRouter);
app.use(datosRouter);

// Errores de los parsers de Express (archivo o JSON demasiado grande, JSON
// mal formado): responder con un mensaje claro en JSON y no con la página
// HTML por defecto.
// eslint-disable-next-line no-unused-vars
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El archivo es demasiado grande.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'La petición no tiene el formato esperado.' });
  }
  console.error('Error no controlado:', error);
  return res.status(500).json({ error: 'Ocurrió un error en el servidor.' });
});

app.listen(config.port, () => {
  console.log(`API escuchando en el puerto ${config.port}`);
  console.log(`CORS permitido para: ${config.frontendUrl}`);
  console.log(`Supabase: ${supabaseConfigurado() ? 'configurado' : 'no configurado'}`);
});
