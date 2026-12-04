/**
 * Administración de correos autorizados para entrar al panel administrativo.
 *
 * Solo los dos superusuarios designados (ver autorizados.js) pueden listar,
 * dar de alta y activar/desactivar cuentas desde aquí. Los usuarios dados de
 * alta reciben rol 'operador' y crean su propia contraseña en el login con
 * un código por correo (/auth/codigo).
 *
 * Se monta en /usuarios (ver server.js).
 */
import { Router } from 'express';
import { normalizarEmail, requireAuth, requireSuperusuario } from './auth.js';
import { ROLES, SUPERUSUARIOS } from './autorizados.js';
import { getSupabase } from './supabase.js';

export const usuariosRouter = Router();
usuariosRouter.use(requireAuth, requireSuperusuario);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function falloDeBase(res, error, contexto) {
  console.error(`${contexto}:`, error.code ?? '', error.message);
  return res.status(503).json({ error: 'La base de datos no respondió. Intenta de nuevo.' });
}

function aFrontend(fila) {
  return {
    email: fila.email,
    nombre: fila.nombre ?? '',
    rol: fila.rol === ROLES.SUPERUSUARIO && SUPERUSUARIOS.has(fila.email) ? ROLES.SUPERUSUARIO : ROLES.OPERADOR,
    activo: Boolean(fila.activo),
    creadoEn: fila.creado_en,
  };
}

usuariosRouter.get('/', async (_req, res) => {
  const { data, error } = await getSupabase()
    .from('usuarios_autorizados')
    .select('email, nombre, rol, activo, creado_en')
    .order('rol', { ascending: false })
    .order('creado_en', { ascending: false });

  if (error) return falloDeBase(res, error, 'No se pudieron leer los usuarios autorizados');
  return res.json({ usuarios: data.map(aFrontend) });
});

usuariosRouter.post('/', async (req, res) => {
  const email = normalizarEmail(req.body?.email);
  const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';

  if (!email || email.length > 150 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Escribe un correo electrónico válido.' });
  }
  if (!nombre || nombre.length > 150) {
    return res.status(400).json({ error: 'Escribe el nombre completo de la persona.' });
  }
  if (SUPERUSUARIOS.has(email)) {
    return res.status(409).json({ error: 'Ese correo corresponde a un superusuario ya registrado.' });
  }

  const { data, error } = await getSupabase()
    .from('usuarios_autorizados')
    .insert({ email, nombre, rol: ROLES.OPERADOR, activo: true })
    .select('email, nombre, rol, activo, creado_en')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ese correo ya está en la lista de autorizados.' });
    }
    return falloDeBase(res, error, 'No se pudo dar de alta al usuario');
  }

  return res.status(201).json({ usuario: aFrontend(data) });
});

usuariosRouter.patch('/:email', async (req, res) => {
  const email = normalizarEmail(decodeURIComponent(req.params.email ?? ''));
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(404).json({ error: 'Ese usuario no existe.' });
  }

  const { activo, nombre } = req.body ?? {};
  const cambios = {};

  if (activo !== undefined) {
    if (typeof activo !== 'boolean') {
      return res.status(400).json({ error: 'El estado debe ser activo o desactivado.' });
    }
    if (!activo && (SUPERUSUARIOS.has(email) || email === req.user.email)) {
      return res.status(400).json({ error: 'No se puede desactivar a un superusuario.' });
    }
    cambios.activo = activo;
  }

  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 150) {
      return res.status(400).json({ error: 'El nombre no es válido.' });
    }
    cambios.nombre = nombre.trim();
  }

  if (Object.keys(cambios).length === 0) {
    return res.status(400).json({ error: 'No se enviaron cambios válidos.' });
  }

  const { data, error } = await getSupabase()
    .from('usuarios_autorizados')
    .update(cambios)
    .eq('email', email)
    .select('email, nombre, rol, activo, creado_en')
    .maybeSingle();

  if (error) return falloDeBase(res, error, 'No se pudo actualizar el usuario');
  if (!data) return res.status(404).json({ error: 'Ese usuario no existe.' });

  return res.json({ usuario: aFrontend(data) });
});
