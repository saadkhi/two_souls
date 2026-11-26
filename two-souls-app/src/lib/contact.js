// Contact details come from Admin → Settings. Empty values and the old starter
// placeholders ('#', +92 300 0000000, another brand's address) are never shown.
const PLACEHOLDER_EMAILS = new Set(['care@ateliernoir.pk']);

export const realUrl = (value) => {
  const url = String(value || '').trim();
  return url && url !== '#' ? url : '';
};

export const realEmail = (value) => {
  const email = String(value || '').trim();
  return email.includes('@') && !PLACEHOLDER_EMAILS.has(email.toLowerCase()) ? email : '';
};

export const realPhone = (value) => {
  const phone = String(value || '').trim();
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && !/0{6,}$/.test(digits) ? phone : '';
};

export const phoneDigits = (value) => realPhone(value).replace(/\D/g, '');
