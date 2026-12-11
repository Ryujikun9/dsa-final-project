const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string) => EMAIL.test(value.trim());

/** Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX, spaces and dashes allowed. */
export const isPhMobile = (value: string) => /^(\+?63|0)9\d{9}$/.test(value.replace(/[\s-]/g, ''));
