/** فحوصات الحقول. مشتركة بين الخادم والمتصفح */

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** الأرقام العربية والفارسية → لاتينية، عشان الكيبورد العربي ما يوقّف الفورم */
export function normalizePhone(value: string) {
  const localizedDigits = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹';
  return value.trim().replace(/[٠-٩۰-۹]/g, (digit) => String(localizedDigits.indexOf(digit) % 10));
}

export function isPhone(value: string) {
  const number = normalizePhone(value);
  const digits = number.replace(/\D/g, '').length;
  return digits >= 8 && digits <= 15 && !/[^\d\s+()-]/.test(number);
}

/** رابط منسوخ بدون https (maps.app.goo.gl/…) بينكمّل لحاله */
export function completeUrl(value: string) {
  const url = value.trim().replace(/^http:\/\//i, 'https://');
  return /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(url) ? `https://${url}` : url;
}

export const isHttpsUrl = (value: string) => /^https:\/\/[^\s/]+\.[^\s/]+/.test(value);
