import * as pdfjsLib from 'pdfjs-dist';

// CORRECT Vite approach — uses installed package, no CDN dependency
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.js',
  import.meta.url
).href;

const MAX_BYTES = 4 * 1024 * 1024;

export function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function parseTime(str) {
  if (!str) return null;
  const m = str.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  let h = parseInt(m[1]); const min = parseInt(m[2]);
  if (m[3].toUpperCase()==='PM' && h!==12) h+=12;
  if (m[3].toUpperCase()==='AM' && h===12) h=0;
  return { h, min };
}

function readFile(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload  = e => res({ b64: e.target.result.split(',')[1], mime: file.type || 'image/jpeg' });
    r.onerror = () => rej(new Error('Could not read ' + file.name));
    r.readAsDataURL(file);
  });
}

function loadImage(b64, mime) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload  = () => res(img);
    img.onerror = () => {
      const img2 = new Image();
      img2.onload  = () => res(img2);
      img2.onerror = () => rej(new Error('Cannot decode image. Try a JPG photo.'));
      img2.src = `data:image/jpeg;base64,${b64}`;
    };
    img.src = `data:${mime};base64,${b64}`;
  });
}

function drawToCanvas(img, maxW = 2400) {
  const scale = img.width > maxW ? maxW / img.width : 1;
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  try {
    const id = ctx.getImageData(0, 0, w, h); const d = id.data;
    const f  = (259 * 70) / (255 * (259 - 70));
    for (let i = 0; i < d.length; i += 4) {
      d[i]   = Math.min(255, Math.max(0, f*(d[i]  -128)+128));
      d[i+1] = Math.min(255, Math.max(0, f*(d[i+1]-128)+128));
      d[i+2] = Math.min(255, Math.max(0, f*(d[i+2]-128)+128));
    }
    ctx.putImageData(id, 0, 0);
  } catch {}
  return c;
}

function stitchCanvases(canvases) {
  const maxW   = Math.max(...canvases.map(c => c.width));
  const totalH = canvases.reduce((s, c) => s + c.height + 10, 0);
  const out    = document.createElement('canvas');
  out.width = maxW; out.height = totalH;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, maxW, totalH);
  let y = 0; canvases.forEach(c => { ctx.drawImage(c, 0, y); y += c.height + 10; });
  return out;
}

function canvasToJpeg(canvas, q = 0.90) {
  let quality = q, result;
  do { result = canvas.toDataURL('image/jpeg', quality).split(',')[1]; quality -= 0.08; }
  while (result.length > MAX_BYTES && quality > 0.20);
  return result;
}

async function pdfToCanvases(file, onProg) {
  onProg?.('Reading PDF…');
  const { b64 } = await readFile(file);
  const binary  = atob(b64);
  const bytes   = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  let pdf;
  try {
    pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
  } catch (e) {
    throw new Error('Cannot open "' + file.name + '". ' +
      (e.message?.toLowerCase().includes('password') ? 'It is password-protected.' : 'File may be corrupted. Try taking a photo instead.'));
  }
  const total = pdf.numPages;
  onProg?.(`PDF has ${total} page${total>1?'s':''}…`);
  const canvases = [];
  for (let p = 1; p <= total; p++) {
    onProg?.(`Converting page ${p} of ${total}…`);
    const page     = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas   = document.createElement('canvas');
    canvas.width = viewport.width; canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    canvases.push(canvas);
  }
  if (!canvases.length) throw new Error('No pages found in PDF. Try uploading as image.');
  return canvases;
}

function isImage(f) {
  const mime = (f.type||'').toLowerCase(), name = (f.name||'').toLowerCase();
  return mime.startsWith('image/') ||
    ['.jpg','.jpeg','.png','.heic','.heif','.webp','.bmp'].some(e=>name.endsWith(e));
}
function isPDF(f) {
  return f.type==='application/pdf' || (f.name||'').toLowerCase().endsWith('.pdf');
}

export async function processFiles(files, onProg) {
  const arr = Array.from(files||[]);
  if (!arr.length) throw new Error('No files selected.');
  const pdfs = arr.filter(isPDF);
  const imgs = arr.filter(isImage);
  if (!pdfs.length && !imgs.length) throw new Error('Please select JPG, PNG or PDF files.');
  onProg?.('Reading files…');

  if (imgs.length===1 && pdfs.length===0) {
    onProg?.('Preparing image…');
    const {b64,mime} = await readFile(imgs[0]);
    return { base64: canvasToJpeg(drawToCanvas(await loadImage(b64,mime)), 0.92), mimeType:'image/jpeg' };
  }
  if (imgs.length>1 && pdfs.length===0) {
    const cs = [];
    for (let i=0;i<imgs.length;i++) {
      onProg?.(`Loading image ${i+1} of ${imgs.length}…`);
      const {b64,mime} = await readFile(imgs[i]);
      cs.push(drawToCanvas(await loadImage(b64,mime)));
    }
    return { base64: canvasToJpeg(stitchCanvases(cs), 0.88), mimeType:'image/jpeg' };
  }
  if (pdfs.length===1 && imgs.length===0) {
    const cs = await pdfToCanvases(pdfs[0], onProg);
    return { base64: canvasToJpeg(cs.length===1?cs[0]:stitchCanvases(cs), 0.90), mimeType:'image/jpeg' };
  }
  const all = [];
  for (const pdf of pdfs) { const cs=await pdfToCanvases(pdf,onProg); all.push(...cs); }
  for (let i=0;i<imgs.length;i++) {
    const {b64,mime} = await readFile(imgs[i]);
    all.push(drawToCanvas(await loadImage(b64,mime)));
  }
  return { base64: canvasToJpeg(stitchCanvases(all), 0.88), mimeType:'image/jpeg' };
}
