const safe = value => String(value ?? '');

function canvasSignature() {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 60;
    const context = canvas.getContext('2d');
    if (!context) return '';
    context.textBaseline = 'top';
    context.font = '14px Arial';
    context.fillStyle = '#2a6';
    context.fillRect(8, 8, 80, 22);
    context.fillStyle = '#135';
    context.fillText('Khomasiat • 2027', 12, 12);
    context.strokeStyle = '#b73';
    context.arc(170, 28, 16, 0, Math.PI * 1.7);
    context.stroke();
    return canvas.toDataURL();
  } catch {
    return '';
  }
}

function webglSignature() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return '';
    const extension = gl.getExtension('WEBGL_debug_renderer_info');
    if (!extension) return safe(gl.getParameter(gl.VERSION));
    return [
      gl.getParameter(extension.UNMASKED_VENDOR_WEBGL),
      gl.getParameter(extension.UNMASKED_RENDERER_WEBGL),
      gl.getParameter(gl.VERSION),
    ].join('|');
  } catch {
    return '';
  }
}

function fnv1a(value) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export async function getBrowserFingerprint() {
  const components = [
    navigator.userAgent,
    navigator.language,
    (navigator.languages || []).join(','),
    navigator.platform,
    navigator.hardwareConcurrency,
    navigator.deviceMemory,
    screen.width,
    screen.height,
    screen.colorDepth,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    canvasSignature(),
    webglSignature(),
  ].map(safe);
  const raw = components.join('~');

  if (globalThis.crypto?.subtle && globalThis.TextEncoder) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  return fnv1a(raw);
}
