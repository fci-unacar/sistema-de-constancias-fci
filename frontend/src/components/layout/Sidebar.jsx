import { VISTA } from '../../constants/tipos';
import { esSuperusuario } from '../../constants/roles';
import Icon from '../atoms/Icon';

const NAV_ITEMS = [
  { view: VISTA.INICIO, label: 'Inicio', icon: 'space_dashboard' },
  { view: VISTA.SOLICITUDES, label: 'Solicitudes de Alumnos', icon: 'inbox' },
  { view: VISTA.HISTORIAL, label: 'Historial de Constancias', icon: 'dataset' },
  { view: VISTA.NUEVA_NORMAL, label: 'Nueva: Reinscripción', icon: 'assignment_turned_in' },
  { view: VISTA.NUEVA_PROMEDIO, label: 'Nueva: Promedio', icon: 'grade' },
  { view: VISTA.NUEVA_BUENA_CONDUCTA, label: 'Nueva: Buena Conducta', icon: 'workspace_premium' },
  { view: VISTA.NUEVA_TERMINACION, label: 'Nueva: Terminación', icon: 'history_edu' },
  { view: VISTA.CALENDARIO, label: 'Calendario Escolar', icon: 'calendar_month' },
  { view: VISTA.PLANTILLAS, label: 'Configuración de Plantillas', icon: 'draw' },
  { view: VISTA.USUARIOS, label: 'Usuarios autorizados', icon: 'admin_panel_settings', superusuario: true },
];

export default function Sidebar({ view, onChangeView, user, onLogout, solicitudesPendientes = 0 }) {
  const esSuper = esSuperusuario(user);
  const navItems = NAV_ITEMS.filter((item) => !item.superusuario || esSuper);
  return (
    <aside className="fixed left-0 top-0 z-50 flex h-full w-gutter-sidebar flex-col justify-between bg-primary-container shadow-[0_1px_8px_rgba(0,0,0,0.08)]">
      <div className="flex flex-col">
        <div className="flex h-16 items-center gap-space-sm bg-primary px-space-md">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container-lowest p-space-2xs">
            <Icon name="verified" className="text-[20px] text-primary" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-semibold uppercase tracking-wide text-on-primary text-label-md">
              UNACAR · FCI
            </span>
            <span className="text-on-primary-container text-label-sm">Constancias</span>
          </div>
        </div>

        <div className="px-space-md py-space-sm">
          <span className="uppercase tracking-wider text-on-primary-container text-label-sm">Navegación</span>
        </div>

        <nav className="flex flex-col gap-space-2xs px-space-xs">
          {navItems.map((item) => {
            const active = view === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onChangeView(item.view)}
                className={`flex items-center gap-space-sm rounded px-space-sm py-space-xs text-left text-body-md transition-colors ${
                  active
                    ? 'bg-secondary font-semibold text-on-secondary'
                    : 'text-on-primary-container hover:bg-white/10 hover:text-on-primary'
                }`}
              >
                <Icon name={item.icon} className="text-[18px]" />
                <span className="flex-1">{item.label}</span>
                {item.view === VISTA.SOLICITUDES && solicitudesPendientes > 0 && (
                  <span
                    className="min-w-[20px] rounded-full bg-error px-space-2xs text-center font-bold text-on-error text-label-sm"
                    title={`${solicitudesPendientes} pendiente(s)`}
                  >
                    {solicitudesPendientes}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-space-xs p-space-md">
        <div className="flex items-center gap-space-xs text-on-primary-container text-label-sm">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 font-bold text-on-primary text-label-sm">
            SA
          </div>
          <div className="min-w-0 leading-tight">
            <div>{esSuper ? 'Superusuario · Admin' : 'Secretaría Académica'}</div>
            <div className="truncate opacity-70" title={user?.email}>
              {user?.email ?? 'FCI · UNACAR'}
            </div>
          </div>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-space-sm rounded px-space-sm py-space-xs text-left text-on-primary-container text-body-md transition-colors hover:bg-white/10 hover:text-on-primary"
          >
            <Icon name="logout" className="text-[18px]" />
            <span>Cerrar sesión</span>
          </button>
        )}
      </div>
    </aside>
  );
}
