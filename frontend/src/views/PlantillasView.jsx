import { useState } from 'react';
import Field from '../components/form/Field';
import Icon from '../components/atoms/Icon';
import PreviewDocument from '../components/document/PreviewDocument';
import { TextInput, SelectInput } from '../components/form/inputs';
import { TIPO_CONSTANCIA, TIPO_LABEL } from '../constants/tipos';
import { fileToLogoDataUrl } from '../utils/logoImage';
import logoUnacar from '../assets/logo-unacar.png';
import logoFci from '../assets/logo-fci.png';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mismo criterio que la API (api/src/plantillas.js): nombre y cargo obligatorios, correo opcional pero válido. */
function firmanteValido(f) {
  const email = (f.email ?? '').trim();
  return (f.nombre ?? '').trim() !== '' && (f.cargo ?? '').trim() !== '' && (!email || EMAIL_RE.test(email));
}

function FirmanteFields({ titulo, descripcion, firmante, onChange, conArticulo }) {
  const set = (campo) => (valor) => onChange({ ...firmante, [campo]: valor });
  const email = (firmante.email ?? '').trim();
  const emailInvalido = email !== '' && !EMAIL_RE.test(email);

  return (
    <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
      <div className="flex flex-col">
        <h3 className="font-semibold text-on-surface text-label-md">{titulo}</h3>
        <p className="text-on-surface-variant text-label-sm">{descripcion}</p>
      </div>
      <Field
        label="Nombre con grado"
        hint="Tal como debe aparecer en la firma. Ej. Mtra. Nombre Apellido Apellido"
      >
        <TextInput value={firmante.nombre} onChange={set('nombre')} />
      </Field>
      <Field label="Cargo">
        <TextInput value={firmante.cargo} onChange={set('cargo')} />
      </Field>
      {conArticulo && (
        <Field label="Texto de apertura" hint='Para "El que suscribe…" o "La que suscribe…".'>
          <SelectInput value={firmante.articulo} options={['El', 'La']} onChange={set('articulo')} />
        </Field>
      )}
      <Field
        label="Correo (opcional)"
        hint={emailInvalido ? 'Ese correo no parece válido.' : 'Aparece debajo de la firma si se llena.'}
      >
        <TextInput value={firmante.email} onChange={set('email')} />
      </Field>
    </div>
  );
}

function LogoField({ titulo, descripcion, value, fallback, onChange, onError }) {
  const [procesando, setProcesando] = useState(false);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProcesando(true);
    try {
      const dataUrl = await fileToLogoDataUrl(file);
      onChange(dataUrl);
    } catch (error) {
      onError(error.message);
    } finally {
      setProcesando(false);
    }
  }

  return (
    <div className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-sm">
      <div className="flex flex-col">
        <h3 className="font-semibold text-on-surface text-label-md">{titulo}</h3>
        <p className="text-on-surface-variant text-label-sm">{descripcion}</p>
      </div>
      <div className="flex flex-wrap items-center gap-space-sm">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-1.5">
          <img src={value || fallback} alt={titulo} className="max-h-full max-w-full object-contain" />
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-space-xs">
          <label className="relative flex cursor-pointer items-center gap-space-2xs rounded border border-outline-variant bg-surface-container-lowest px-space-sm py-space-xs font-medium text-on-surface text-label-sm hover:bg-surface-container">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={procesando}
              onChange={handleFileChange}
              className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
            <Icon name="upload" className="text-[16px]" />
            {procesando ? 'Procesando…' : 'Cambiar imagen'}
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="flex items-center gap-space-2xs rounded border border-outline-variant px-space-sm py-space-xs text-on-surface-variant text-label-sm hover:bg-surface-container-lowest"
            >
              <Icon name="restart_alt" className="text-[16px]" />
              Restaurar original
            </button>
          )}
        </div>
      </div>
      <p className="text-outline text-label-sm">
        {value ? 'Imagen personalizada lista para guardar.' : 'Usando imagen original del proyecto.'} PNG, JPG
        o WebP.
      </p>
    </div>
  );
}

/**
 * "Configuración de Plantillas": quiénes firman las constancias y los logos
 * del membrete (izquierdo y del ciclo rectoral). Se cambia aquí sin tocar el
 * código. Las constancias ya emitidas conservan la firma y los logos con que
 * se generaron (ver utils/constanciaText.js).
 */
export default function PlantillasView({ firmantes, onGuardar, showToast }) {
  const [draft, setDraft] = useState(firmantes);
  const [guardando, setGuardando] = useState(false);
  const [vista, setVista] = useState(TIPO_CONSTANCIA.NORMAL);

  const campos = (f) => ({
    ...f,
    logos: { izquierdo: f.logos?.izquierdo ?? null, derecho: f.logos?.derecho ?? null },
    actualizado: undefined,
  });
  const cambios = JSON.stringify(campos(draft)) !== JSON.stringify(campos(firmantes));
  const completo =
    firmanteValido(draft.secretaria) && firmanteValido(draft.director) && !!draft.director.articulo;

  function setLogo(lado, valor) {
    setDraft((prev) => ({
      ...prev,
      logos: {
        izquierdo: prev.logos?.izquierdo ?? null,
        derecho: prev.logos?.derecho ?? null,
        [lado]: valor,
      },
    }));
  }

  async function handleGuardar(e) {
    e.preventDefault();
    setGuardando(true);
    const error = await onGuardar({
      secretaria: draft.secretaria,
      director: draft.director,
      ccpIniciales: draft.ccpIniciales,
      logos: {
        izquierdo: draft.logos?.izquierdo ?? null,
        derecho: draft.logos?.derecho ?? null,
      },
    });
    setGuardando(false);
    showToast(
      error
        ? `No se pudo guardar: ${error}`
        : 'Plantilla actualizada. Los cambios se usarán en las constancias nuevas.',
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-space-lg lg:grid-cols-12">
      <form
        onSubmit={handleGuardar}
        className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-sm lg:col-span-5"
      >
        <div className="flex flex-col gap-space-2xs">
          <h2 className="font-semibold text-primary text-title-md">Logos del membrete</h2>
          <p className="text-on-surface-variant text-label-sm">
            Actualiza el escudo institucional izquierdo o el logo del ciclo rectoral (superior derecho). Se
            verán reflejados de inmediato en la vista previa y en los PDF nuevos.
          </p>
        </div>

        <LogoField
          titulo="Logo superior izquierdo"
          descripcion="Escudo institucional de la universidad (parte superior izquierda)."
          value={draft.logos?.izquierdo ?? null}
          fallback={logoUnacar}
          onChange={(valor) => setLogo('izquierdo', valor)}
          onError={(msg) => showToast(msg)}
        />
        <LogoField
          titulo="Logo del ciclo rectoral (superior derecho)"
          descripcion="Logo de la administración o rectoría vigente (parte superior derecha)."
          value={draft.logos?.derecho ?? null}
          fallback={logoFci}
          onChange={(valor) => setLogo('derecho', valor)}
          onError={(msg) => showToast(msg)}
        />

        <div className="flex flex-col gap-space-2xs pt-space-xs">
          <h2 className="font-semibold text-primary text-title-md">Quién firma las constancias</h2>
          <p className="text-on-surface-variant text-label-sm">
            Cámbialo cuando cambie la Secretaria Administrativa o el Director. Solo afecta a las constancias
            nuevas: las ya emitidas conservan la firma y los logos con que se generaron.
          </p>
        </div>

        <FirmanteFields
          titulo="Secretaría Administrativa"
          descripcion="Firma la constancia de reinscripción, la de promedio y la de terminación de estudios."
          firmante={draft.secretaria}
          onChange={(secretaria) => setDraft({ ...draft, secretaria })}
        />
        <FirmanteFields
          titulo="Dirección"
          descripcion="Firma la carta de buena conducta; su nombre y cargo también abren el texto de la carta."
          firmante={draft.director}
          onChange={(director) => setDraft({ ...draft, director })}
          conArticulo
        />
        <Field
          label="Iniciales del C.c.p. (carta de buena conducta)"
          hint="Línea al pie con las iniciales de quien elabora. Ej. FCI/sddm."
        >
          <TextInput
            value={draft.ccpIniciales}
            onChange={(ccpIniciales) => setDraft({ ...draft, ccpIniciales })}
          />
        </Field>

        <button
          type="submit"
          disabled={!cambios || !completo || guardando}
          className="flex h-11 items-center justify-center gap-space-xs rounded-lg bg-primary font-bold text-on-primary shadow-md transition-all hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="save" className="text-[18px]" />
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
        {!completo && (
          <p className="text-center text-error text-label-sm">
            Nombre y cargo son obligatorios en los dos firmantes, y el correo debe ser válido si se llena.
          </p>
        )}
        {firmantes.actualizado && (
          <p className="text-center text-outline text-label-sm">
            Última actualización: {new Date(firmantes.actualizado).toLocaleString('es-MX')}
          </p>
        )}
      </form>

      <section className="sticky top-20 flex flex-col gap-space-sm lg:col-span-7">
        <div className="flex flex-wrap items-center gap-space-xs rounded-xl bg-surface-container-lowest px-space-md py-space-xs shadow-sm">
          <Icon name="visibility" className="text-[20px] text-secondary" />
          <span className="font-semibold text-on-surface text-label-md">Así se verá:</span>
          {Object.values(TIPO_CONSTANCIA).map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setVista(tipo)}
              className={`rounded px-space-xs py-space-2xs text-label-sm ${
                vista === tipo
                  ? 'bg-secondary font-semibold text-on-secondary'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {TIPO_LABEL[tipo]}
            </button>
          ))}
        </div>
        <div className="flex justify-center rounded-xl bg-surface-container-low p-space-md shadow-inner">
          <PreviewDocument tipo={vista} data={{}} folio="AAAA-000" firmantes={draft} />
        </div>
      </section>
    </div>
  );
}
