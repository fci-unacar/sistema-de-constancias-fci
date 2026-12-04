import { useState } from 'react';
import Field from '../components/form/Field';
import { TextInput } from '../components/form/inputs';
import Icon from '../components/atoms/Icon';
import { ROLES, SUPERUSUARIOS } from '../constants/roles';

function fechaCorta(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Panel exclusivo para los dos superusuarios: permite dar de alta nuevos
 * correos autorizados para acceder al panel administrativo, y activar o
 * desactivar cuentas existentes sin entrar a la base de datos.
 */
export default function UsuariosView({
  usuarios,
  cargando,
  errorCarga,
  onRecargar,
  onCrear,
  onCambiarEstado,
  usuarioActual,
  showToast,
}) {
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [cambiandoEmail, setCambiandoEmail] = useState(null);
  const [errorForm, setErrorForm] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorForm(null);
    setGuardando(true);
    try {
      const creado = await onCrear({ email, nombre });
      setEmail('');
      setNombre('');
      showToast(`Se autorizó a ${creado.email}. Ya puede crear su contraseña desde el inicio de sesión.`);
    } catch (error) {
      setErrorForm(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function handleToggle(usuario) {
    setCambiandoEmail(usuario.email);
    try {
      const actualizado = await onCambiarEstado(usuario.email, !usuario.activo);
      if (actualizado) {
        showToast(
          actualizado.activo
            ? `Se reactivó el acceso para ${actualizado.email}.`
            : `Se desactivó el acceso para ${actualizado.email}.`,
        );
      }
    } catch (error) {
      showToast(error.message);
    } finally {
      setCambiandoEmail(null);
    }
  }

  const th =
    'px-space-md py-space-sm text-left font-bold uppercase tracking-wider text-on-surface-variant text-label-sm';
  const td = 'px-space-md py-space-sm text-body-sm';

  return (
    <div className="grid grid-cols-1 items-start gap-space-lg lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-sm lg:col-span-4"
      >
        <div className="flex flex-col gap-space-2xs">
          <h2 className="font-semibold text-primary text-title-md">Autorizar nuevo acceso</h2>
          <p className="text-on-surface-variant text-label-sm">
            Registra el correo institucional de quien podrá entrar al panel administrativo. Luego esa persona
            entra a <strong>&ldquo;Crear o cambiar mi contraseña&rdquo;</strong> en el inicio de sesión para
            activar su clave.
          </p>
        </div>

        <Field label="Correo institucional" hint="Ej. nombre@delfin.unacar.mx o nombre@mail.unacar.mx">
          <TextInput
            type="email"
            required
            placeholder="nombre@delfin.unacar.mx"
            value={email}
            onChange={setEmail}
          />
        </Field>

        <Field label="Nombre completo">
          <TextInput required placeholder="Ej. Ana María López" value={nombre} onChange={setNombre} />
        </Field>

        {errorForm && (
          <p role="alert" className="flex items-start gap-space-2xs text-error text-label-sm">
            <Icon name="error" className="mt-0.5 text-[16px]" />
            {errorForm}
          </p>
        )}

        <button
          type="submit"
          disabled={guardando || !email.trim() || !nombre.trim()}
          className="flex h-11 items-center justify-center gap-space-xs rounded-lg bg-primary font-bold text-on-primary shadow-md transition-all hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="person_add" className="text-[18px]" />
          {guardando ? 'Autorizando…' : 'Autorizar correo'}
        </button>

        <p className="rounded-lg bg-surface-container-low p-space-sm text-on-surface-variant text-label-sm">
          Solo los dos superusuarios designados ven esta sección y pueden autorizar o desactivar cuentas.
        </p>
      </form>

      <section className="flex flex-col gap-space-md lg:col-span-8">
        <div className="flex items-center justify-between gap-space-sm rounded-xl bg-surface-container-lowest px-space-md py-space-sm shadow-sm">
          <div className="flex items-center gap-space-xs">
            <Icon name="admin_panel_settings" className="text-[20px] text-secondary" />
            <h2 className="font-semibold text-primary text-title-md">
              Correos autorizados ({usuarios.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onRecargar}
            disabled={cargando}
            className="flex items-center gap-space-2xs rounded border border-outline-variant px-space-sm py-space-2xs text-on-surface text-label-sm hover:bg-surface-container-low disabled:opacity-50"
          >
            <Icon name="refresh" className={`text-[16px] ${cargando ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        {errorCarga && (
          <p className="rounded border border-error px-space-sm py-space-xs text-error text-label-md">
            No se pudo cargar la lista: {errorCarga}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl bg-surface-container-lowest shadow-sm">
          {usuarios.length === 0 ? (
            <div className="py-space-2xl text-center text-outline text-body-sm">
              {cargando ? 'Cargando usuarios autorizados…' : 'Todavía no hay correos registrados.'}
            </div>
          ) : (
            <table className="w-full border-collapse text-body-sm">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className={th}>Usuario</th>
                  <th className={th}>Rol</th>
                  <th className={th}>Estado</th>
                  <th className={th}>Alta</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => {
                  const esSuper = u.rol === ROLES.SUPERUSUARIO || SUPERUSUARIOS.has(u.email);
                  const esMismo = u.email === usuarioActual;
                  const bloqueado = esSuper || esMismo || cambiandoEmail === u.email;
                  return (
                    <tr
                      key={u.email}
                      className="border-t border-outline-variant/40 hover:bg-surface-container-low"
                    >
                      <td className={td}>
                        <div className="font-semibold text-on-surface">{u.nombre || 'Sin nombre'}</div>
                        <div className="font-mono text-on-surface-variant text-label-sm">{u.email}</div>
                      </td>
                      <td className={td}>
                        <span
                          className={`rounded-full px-space-xs py-space-2xs font-bold uppercase tracking-wide text-label-sm ${
                            esSuper
                              ? 'bg-primary-fixed text-on-primary-fixed'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {esSuper ? 'Superusuario' : 'Personal'}
                        </span>
                      </td>
                      <td className={td}>
                        <span
                          className={`rounded-full px-space-xs py-space-2xs font-bold uppercase tracking-wide text-label-sm ${
                            u.activo
                              ? 'bg-secondary-fixed text-on-secondary-fixed'
                              : 'bg-error-container text-on-error-container'
                          }`}
                        >
                          {u.activo ? 'Activo' : 'Desactivado'}
                        </span>
                      </td>
                      <td className={`${td} whitespace-nowrap text-on-surface-variant`}>
                        {fechaCorta(u.creadoEn)}
                      </td>
                      <td className={`${td} text-right`}>
                        {esSuper ? (
                          <span className="text-outline text-label-sm">Protegido</span>
                        ) : (
                          <button
                            type="button"
                            disabled={bloqueado}
                            onClick={() => handleToggle(u)}
                            className="rounded border border-outline-variant px-space-sm py-space-2xs font-medium text-on-surface text-label-sm hover:bg-surface-container disabled:opacity-40"
                          >
                            {u.activo ? 'Desactivar' : 'Reactivar'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
