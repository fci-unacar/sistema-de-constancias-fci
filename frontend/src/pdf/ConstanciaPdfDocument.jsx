import { Document, Page, Text, View, Image, StyleSheet, Font } from '@react-pdf/renderer';
import { getConstanciaContent, PIE_INSTITUCIONAL } from '../utils/constanciaText';
import logoUnacar from '../assets/logo-unacar.png';
import logoFci from '../assets/logo-fci.png';
import calibriRegular from '../assets/fonts/calibri.ttf';
import calibriBold from '../assets/fonts/calibrib.ttf';
import calibriItalic from '../assets/fonts/calibrii.ttf';
import calibriBoldItalic from '../assets/fonts/calibriz.ttf';

Font.register({
  family: 'Calibri',
  fonts: [
    { src: calibriRegular, fontWeight: 'normal', fontStyle: 'normal' },
    { src: calibriBold, fontWeight: 'bold', fontStyle: 'normal' },
    { src: calibriItalic, fontWeight: 'normal', fontStyle: 'italic' },
    { src: calibriBoldItalic, fontWeight: 'bold', fontStyle: 'italic' },
  ],
});

/** Sangría equivalente al tabulador de 1.25 cm (35.4 pt) en el párrafo de expedición. */
const PARAGRAPH_INDENT = '\u2003\u2003\u2003';

const styles = StyleSheet.create({
  page: {
    paddingTop: 50,
    paddingBottom: 68,
    paddingHorizontal: 70,
    fontSize: 12,
    fontFamily: 'Calibri',
    lineHeight: 1.35,
    color: '#111111',
  },
  letterhead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  logo: {
    width: 58,
    height: 58,
    objectFit: 'contain',
  },
  letterheadText: {
    flex: 1,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  uni: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
  },
  fac: {
    textAlign: 'center',
    fontSize: 12,
  },
  folio: {
    textAlign: 'right',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 18,
  },
  addr: {
    marginBottom: 14,
    fontWeight: 'bold',
  },
  addrFirstItalic: {
    fontStyle: 'italic',
  },
  paragraph: {
    marginBottom: 12,
    textAlign: 'justify',
  },
  paragraphCenter: {
    marginBottom: 12,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  closing: {
    textAlign: 'left',
    fontWeight: 'bold',
    marginTop: 26,
  },
  motto: {
    textAlign: 'left',
    fontWeight: 'bold',
  },
  signWrap: {
    marginTop: 52,
    alignItems: 'flex-start',
  },
  signRule: {
    borderTopWidth: 1,
    borderTopColor: '#111111',
    width: 220,
    marginBottom: 4,
  },
  signName: {
    fontWeight: 'bold',
    textAlign: 'left',
  },
  signRole: {
    textAlign: 'left',
    fontWeight: 'bold',
    fontStyle: 'italic',
    color: '#44474e',
  },
  signEmail: {
    textAlign: 'left',
    marginTop: 2,
    color: '#0563c1',
    textDecoration: 'underline',
  },
  ccp: {
    marginTop: 20,
    fontSize: 9.5,
    lineHeight: 1.3,
    textAlign: 'left',
  },
  footer: {
    position: 'absolute',
    bottom: 28,
    left: 36,
    right: 36,
    textAlign: 'center',
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111111',
  },
  bold: {
    fontWeight: 'bold',
  },
  italic: {
    fontStyle: 'italic',
  },
  boldItalic: {
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
});

function runStyle(run) {
  if (run.bold && run.italic) return styles.boldItalic;
  if (run.bold) return styles.bold;
  if (run.italic) return styles.italic;
  return undefined;
}

/** Runs de utils/constanciaText.js como <Text> anidados (equivalente a spans en línea). */
function Runs({ runs }) {
  return runs.map((run, i) => (
    <Text key={i} style={runStyle(run)}>
      {'value' in run ? run.value || run.placeholder : run.text}
    </Text>
  ));
}

/**
 * PDF real de una constancia, con el mismo texto que la vista previa en
 * pantalla (ambos leen utils/constanciaText.js) para que nunca queden
 * desalineados.
 */
export default function ConstanciaPdfDocument({ tipo, data, folio, firmantes }) {
  const { addressLines, paragraphs, cierre, firma, ccp, logos } = getConstanciaContent(tipo, data, firmantes);

  return (
    <Document title={`Constancia FCI-${folio}`} author="Facultad de Ciencias de la Información — UNACAR">
      <Page size="LETTER" style={styles.page}>
        <View style={styles.letterhead}>
          <Image src={logos?.izquierdo || logoUnacar} style={styles.logo} />
          <View style={styles.letterheadText}>
            <Text style={styles.uni}>Universidad Autónoma del Carmen</Text>
            <Text style={styles.fac}>Facultad de Ciencias de la Información</Text>
          </View>
          <Image src={logos?.derecho || logoFci} style={styles.logo} />
        </View>

        <Text style={styles.folio}>Constancia - FCI-{folio}</Text>

        <View style={styles.addr}>
          {addressLines.map((line, i) => (
            <Text key={i} style={i === 0 && addressLines.length > 1 ? styles.addrFirstItalic : undefined}>
              {line}
            </Text>
          ))}
        </View>

        {paragraphs.map(({ runs, align, indent }, i) => (
          <Text key={i} style={align === 'center' ? styles.paragraphCenter : styles.paragraph}>
            {indent ? PARAGRAPH_INDENT : ''}
            <Runs runs={runs} />
          </Text>
        ))}

        <Text style={styles.closing}>{cierre}</Text>
        <Text style={styles.motto}>&ldquo;Por la Grandeza de México&rdquo;</Text>

        <View style={styles.signWrap}>
          <View style={styles.signRule} />
          <Text style={styles.signName}>{firma.nombre}</Text>
          {firma.cargo && <Text style={styles.signRole}>{firma.cargo}</Text>}
          {firma.email && <Text style={styles.signEmail}>{firma.email}</Text>}
        </View>

        {ccp.length > 0 && <Text style={styles.ccp}>{ccp.join('\n')}</Text>}

        <Text fixed style={styles.footer}>
          {PIE_INSTITUCIONAL}
        </Text>
      </Page>
    </Document>
  );
}
