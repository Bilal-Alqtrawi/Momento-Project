/**
 * الوضع الخفيف لصفحة الهبوط: الأجهزة الضعيفة (لابتوب بنواتين مثلاً) بتشوف نفس الصفحة بدون حركات النزول.
 * عشرات الحركات مع بعض وقت النزول كانت تنزّل الإطارات للنص على هالأجهزة.
 */
const KEY = 'momento-lite';
const WEAK_CORES = 4;

export function isLite() {
  try {
    if (sessionStorage.getItem(KEY)) return true;
  } catch {
    // التخزين مقفول: بنكمّل بعدد الأنوية
  }
  // Safari بيخفي عدد الأنوية الحقيقي حتى على الأجهزة القوية، فهناك منعتمد على قياس النزول بس
  if (navigator.vendor.startsWith('Apple')) return false;
  return (navigator.hardwareConcurrency || WEAK_CORES + 1) <= WEAK_CORES;
}

export function enterLite() {
  document.documentElement.dataset.lite = '';
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    // بيضل شغّال لهالصفحة بس
  }
}
