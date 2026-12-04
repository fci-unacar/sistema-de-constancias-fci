/**
 * Lista de correos que pueden entrar al sistema (tabla usuarios_autorizados,
 * ver supabase/migrations/20260924000000_usuarios_autorizados.sql y
 * 20261204000000_rol_superusuario.sql).
 *
 * Los superusuarios (únicamente los dos correos designados) dan de alta o
 * desactivan correos desde el panel; con eso cada persona crea su propia
 * contraseña (ver auth.js, POST /auth/codigo). Se revisa al pedir el
 * código, al entrar, al refrescar y en cada petición protegida.
 */
import { getSupabase } from './supabase.js';

export const ROLES = {
  OPERADOR: 'operador',
  SUPERUSUARIO: 'superusuario',
};

/** Únicos correos que pueden administrar la lista de usuarios autorizados. */
export const SUPERUSUARIOS = new Set([
  '220292@mail.unacar.mx',
  'sduran@delfin.unacar.mx',
]);

/** Devuelve el registro activo ({ email, nombre, rol }) si el correo está autorizado, o null. */
export async function obtenerAutorizado(email) {
  if (typeof email !== 'string' || !email) return null;

  const limpio = email.trim().toLowerCase();
  const { data, error } = await getSupabase()
    .from('usuarios_autorizados')
    .select('email, nombre, rol')
    .eq('email', limpio)
    .eq('activo', true)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    email: data.email,
    nombre: data.nombre ?? null,
    // Doble seguro: aunque alguien tocara la BD, solo los 2 correos designados son superusuarios.
    rol: data.rol === ROLES.SUPERUSUARIO && SUPERUSUARIOS.has(data.email) ? ROLES.SUPERUSUARIO : ROLES.OPERADOR,
  };
}

/** true si el correo está en la lista y activo. Lanza si la base no contesta. */
export async function estaAutorizado(email) {
  return (await obtenerAutorizado(email)) !== null;
}

export function esSuperusuario(user) {
  const email = typeof user?.email === 'string' ? user.email.trim().toLowerCase() : '';
  return user?.rol === ROLES.SUPERUSUARIO && SUPERUSUARIOS.has(email);
}

export const MENSAJE_NO_AUTORIZADO = 'Tu cuenta no tiene acceso al sistema. Pídeselo a quien lo administra.';
