const VALID_EMAIL_DOMAINS = [
  'gmail.com', 'hotmail.com', 'hotmail.co.uk', 'hotmail.fr',
  'yahoo.com', 'yahoo.co.uk', 'yahoo.fr',
  'outlook.com', 'outlook.fr',
  'icloud.com', 'me.com', 'mac.com',
  'aol.com', 'protonmail.com', 'proton.me',
  'mail.com', 'zoho.com', 'yandex.com',
  'gmx.com', 'live.com', 'msn.com',
  'companioncare.com'
];

export const validateEmail = (email) => {
  const trimmedEmail = (email || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!trimmedEmail) {
    return { valid: false, message: 'Email is required' };
  }

  if (!emailRegex.test(trimmedEmail)) {
    return { valid: false, message: 'Invalid email format' };
  }

  const domain = trimmedEmail.split('@')[1]?.toLowerCase();
  if (!domain) {
    return { valid: false, message: 'Invalid email format' };
  }

  const isValidDomain = VALID_EMAIL_DOMAINS.some(
    (validDomain) => domain === validDomain || domain.endsWith('.' + validDomain)
  );

  if (!isValidDomain) {
    return { valid: false, message: 'Invalid email domain' };
  }

  return { valid: true };
};

export const validatePassword = (password) => {
  const value = password || '';

  if (!value) {
    return { valid: false, message: 'Password is required' };
  }

  if (value.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long' };
  }

  return { valid: true };
};





