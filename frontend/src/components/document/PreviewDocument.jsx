import DocumentShell from './DocumentShell';
import Runs from './Runs';
import { getConstanciaContent } from '../../utils/constanciaText';
import { TIPO_CONSTANCIA } from '../../constants/tipos';

const TITULOS = {
  [TIPO_CONSTANCIA.NORMAL]: 'Constancia de reinscripción',
  [TIPO_CONSTANCIA.PROMEDIO]: 'Constancia de promedio',
  [TIPO_CONSTANCIA.BUENA_CONDUCTA]: 'Carta de buena conducta',
  [TIPO_CONSTANCIA.TERMINACION]: 'Constancia de terminación de estudios',
};

/** Vista previa de cualquier tipo de constancia — el texto vive en utils/constanciaText.js. */
export default function PreviewDocument({ tipo, data, folio, firmantes }) {
  const { addressLines, paragraphs, cierre, firma, ccp, logos } = getConstanciaContent(tipo, data, firmantes);

  return (
    <DocumentShell
      folio={folio}
      titulo={TITULOS[tipo] ?? TITULOS[TIPO_CONSTANCIA.NORMAL]}
      cierre={cierre}
      firma={firma}
      ccp={ccp}
      logos={logos}
    >
      <p className="mb-4 text-left font-bold tracking-wide">
        {addressLines.map((line, i) => (
          <span key={i} className={i === 0 && addressLines.length > 1 ? 'italic' : undefined}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </p>
      {paragraphs.map(({ runs, align, indent, variant }, i) => {
        const alignClass = align === 'center' ? 'text-center' : 'text-justify';
        const variantClass = variant === 'student' ? 'text-[17px]' : 'text-[15.5px]';
        const indentClass = indent ? 'indent-[35.4pt]' : '';
        return (
          <p key={i} className={`${alignClass} ${variantClass} ${indentClass} leading-[1.6]`.trim()}>
            <Runs runs={runs} />
          </p>
        );
      })}
    </DocumentShell>
  );
}
