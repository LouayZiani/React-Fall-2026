// Scouting report images are shrunk in the browser and stored as a small JPEG data URL inside the Firestore
// document (Firebase Storage needs a paid plan for new projects). Max ~300 KB per image keeps documents far
// below Firestore's 1 MiB limit.
const MAX_SIDE = 900;
const MAX_BYTES = 300 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export function checkImageFile(file) {
  if (!file) return '';
  if (!ALLOWED.includes(file.type)) return 'Use a JPG, PNG or WebP image.';
  if (file.size > 8 * 1024 * 1024) return 'That image is larger than 8 MB.';
  return '';
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
    img.src = url;
  });
}

export async function fileToResizedDataUrl(file) {
  const problem = checkImageFile(file);
  if (problem) throw new Error(problem);

  const img = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // PNGs with transparency would turn black as JPEG otherwise
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  for (let quality = 0.82; quality >= 0.4; quality -= 0.14) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    // base64 length -> bytes
    if (Math.floor((dataUrl.length - 23) * 0.75) <= MAX_BYTES) return dataUrl;
  }
  throw new Error('That image is too detailed to store. Try a smaller screenshot.');
}
