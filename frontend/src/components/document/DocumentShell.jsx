import VarField from '../atoms/VarField';
import { PIE_INSTITUCIONAL } from '../../utils/constanciaText';
import logoUnacar from '../../assets/logo-unacar.png';
import logoFci from '../../assets/logo-fci.png';

/**
 * Membrete, folio y cierre/firma — el texto fijo de la plantilla
 * (Regla PDF1). El cierre, la firma y las copias vienen de
 * getConstanciaContent (utils/constanciaText.js) porque cambian según
 * quién firma cada tipo. Los párrafos variables se pasan como children.
 * Tipografía Calibri: es la misma que se usa en el PDF real generado
 * con @react-pdf/renderer y en las plantillas oficiales de Word, para que
 * esta vista previa no prometa un documento distinto del que se descarga.
 */
export default function DocumentShell({ folio, titulo, cierre, firma, ccp = [], logos, children }) {
  const logoIzquierdo = logos?.izquierdo || logoUnacar;
  const logoDerecho = logos?.derecho || logoFci;

  return (
    <div className="doc-paper w-full max-w-[680px] rounded-sm bg-surface-container-lowest px-10 py-11 text-on-surface shadow-xl">
      <div className="mb-space-lg flex items-center justify-between gap-space-sm">
        <img
          src={logoIzquierdo}
          alt="Logo institucional izquierdo"
          className="h-[70px] w-auto shrink-0 object-contain"
        />
        <div className="text-center">
          <div className="uppercase tracking-[0.04em] text-[15px]">Universidad Autónoma del Carmen</div>
          <div className="mt-1 text-[13.5px] font-bold">Facultad de Ciencias de la Información</div>
        </div>
        <img
          src={logoDerecho}
          alt="Logo del ciclo rectoral"
          className="h-[70px] w-auto shrink-0 object-contain"
        />
      </div>

      <div className="mb-space-md flex items-center justify-between border-b border-outline-variant pb-space-xs font-mono text-outline text-label-sm">
        <span className="uppercase tracking-wide">{titulo}</span>
        <span className="font-bold text-primary">
          FCI-
          <VarField value={folio} placeholder="‹folio›" />
        </span>
      </div>

      {children}

      <p className="mt-[26px] text-left font-bold">{cierre}</p>
      <p className="text-left font-bold">&ldquo;Por la Grandeza de México&rdquo;</p>
      <div className="mt-space-xl text-left">
        <div className="mb-space-2xs w-[230px] border-t border-on-surface" />
        <div className="text-[15.5px] font-bold">{firma.nombre}</div>
        {firma.cargo && (
          <div className="font-bold italic text-on-surface-variant text-[15px]">{firma.cargo}</div>
        )}
        {firma.email && (
          <div className="mt-space-2xs text-[#0563c1] underline text-[15px]">{firma.email}</div>
        )}
      </div>
      {ccp.length > 0 && (
        <div className="mt-space-lg text-on-surface-variant text-label-sm">
          {ccp.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      )}

      <div className="mt-10 text-center font-[Arial,sans-serif] text-[11.5px] text-[#111111]">
        {PIE_INSTITUCIONAL}
      </div>
    </div>
  );
}
