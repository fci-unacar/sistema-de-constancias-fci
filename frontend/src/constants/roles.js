export const ROLES = {
  OPERADOR: 'operador',
  SUPERUSUARIO: 'superusuario',
};

/** Únicos correos con permiso para administrar correos autorizados en el panel. */
export const SUPERUSUARIOS = new Set(['220292@mail.unacar.mx', 'sduran@delfin.unacar.mx']);

export function normalizarEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function rolDeUsuario(user) {
  const email = normalizarEmail(user?.email);
  return user?.rol === ROLES.SUPERUSUARIO && SUPERUSUARIOS.has(email) ? ROLES.SUPERUSUARIO : ROLES.OPERADOR;
}

export function esSuperusuario(user) {
  return rolDeUsuario(user) === ROLES.SUPERUSUARIO;
}
