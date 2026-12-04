const MAX_ARCHIVO_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION_PX = 320;
const TIPOS_PERMITIDOS = new Set(['image/png', 'image/jpeg', 'image/webp']);

/**
 * Convierte una imagen elegida por el usuario (PNG, JPG o WebP) en un Data URL
 * PNG redimensionado (máx. 320 px por lado), compatible tanto con la vista
 * previa en HTML como con @react-pdf/renderer y ligero para guardarse en la
 * configuración de plantillas.
 */
export async function fileToLogoDataUrl(file) {
  if (!file) throw new Error('No se seleccionó ningún archivo.');
  if (!TIPOS_PERMITIDOS.has(file.type)) {
    throw new Error('Formato no compatible. Usa una imagen PNG, JPG o WebP.');
  }
  if (file.size > MAX_ARCHIVO_BYTES) {
    throw new Error('La imagen pesa demasiado (máximo 5 MB).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      el.src = objectUrl;
    });

    const maxSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const scale = maxSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / maxSide : 1;
    const width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
