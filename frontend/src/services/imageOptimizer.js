/**
 * Otimizacao de imagens no navegador antes do upload: redimensiona para um
 * teto de resolucao por categoria e reencoda em WebP. Reduz drasticamente o
 * consumo de banda do servidor (mapas exportados do Canva chegam com 10+ MB)
 * e acelera o carregamento na tela dos jogadores. Qualquer falha retorna o
 * arquivo original — a otimizacao nunca bloqueia o envio.
 */

const MAX_EDGE_BY_CATEGORY = {
  map: 2560,
  scene: 2560,
  monster: 1024,
  token: 640
};
const DEFAULT_MAX_EDGE = 1280;
const WEBP_QUALITY = 0.85;

function targetSize(width, height, maxEdge) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale))
  };
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function optimizeImageForUpload(file, category = 'token') {
  // GIFs animados perderiam a animacao na reencodagem; mantem o original.
  if (!file || file.type === 'image/gif') return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    try {
      const maxEdge = MAX_EDGE_BY_CATEGORY[category] ?? DEFAULT_MAX_EDGE;
      const { width, height } = targetSize(bitmap.width, bitmap.height, maxEdge);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, width, height);
      const blob = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);
      // Se a reencodagem nao reduziu o arquivo, o original ja esta otimizado.
      if (!blob || blob.size >= file.size) return file;
      const finalType = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/webp';
      const ext = finalType === 'image/webp' ? '.webp' : finalType === 'image/png' ? '.png' : '.jpg';
      const baseName = (file.name || 'imagem').replace(/\.[^.]+$/, '');
      return new File([blob], `${baseName}${ext}`, { type: finalType });
    } finally {
      bitmap.close?.();
    }
  } catch {
    return file;
  }
}
