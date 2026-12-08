/**
 * Client-side checks for the "Request Relief Goods/ Queue Number" form, shared by the desktop
 * popup and the mobile sheet. Nothing is sent anywhere yet: the queue has no backend endpoint.
 */

export interface ReliefRequestValues {
  fullName: string;
  age: string;
  contactNumber: string;
  householdSize: string;
}

export type ReliefRequestField = keyof ReliefRequestValues | 'validId';
export type ReliefRequestErrors = Partial<Record<ReliefRequestField, string>>;

export const EMPTY_RELIEF_REQUEST: ReliefRequestValues = { fullName: '', age: '', contactNumber: '', householdSize: '' };

/** For the file picker: the ID types the form asks for. */
export const VALID_ID_ACCEPT = '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf';
const VALID_ID_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const VALID_ID_EXTENSION = /\.(jpe?g|png|pdf)$/i;
export const VALID_ID_MAX_MB = 5;

/** Names: letters (any language), spaces, and . , ' - as in "Ma. Dela Cruz-Santos". */
const NAME = /^[\p{L}][\p{L} .,'-]*$/u;
/** Philippine mobile numbers: 09XXXXXXXXX or +639XXXXXXXXX; spaces and dashes are ignored. */
const PH_MOBILE = /^(09|\+639)\d{9}$/;

function wholeNumber(value: string): number | null {
  return /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
}

/** Problem with the chosen ID file, or undefined when it is fine. */
export function validIdError(file: File | null): string | undefined {
  if (!file) return 'Upload a photo or scan of a valid ID.';
  if (!VALID_ID_TYPES.includes(file.type) && !VALID_ID_EXTENSION.test(file.name)) return 'The ID must be a JPG, PNG or PDF file.';
  if (file.size > VALID_ID_MAX_MB * 1024 * 1024) return `The ID file must be ${VALID_ID_MAX_MB} MB or smaller.`;
  return undefined;
}

interface ValidateOptions {
  /** The mobile sheet marks the contact number as required; desktop leaves it optional. */
  contactRequired?: boolean;
  /** Only the desktop popup has the Valid ID upload. */
  requireValidId?: boolean;
  validId?: File | null;
}

/** Every problem in the form, keyed by field. Empty when the request can be submitted. */
export function validateReliefRequest(values: ReliefRequestValues, options: ValidateOptions = {}): ReliefRequestErrors {
  const errors: ReliefRequestErrors = {};
  const name = values.fullName.trim();
  if (!name) errors.fullName = 'Enter the representative’s full name.';
  else if (name.length < 2 || !NAME.test(name)) errors.fullName = 'Use letters only (spaces, periods and hyphens are fine).';

  const age = wholeNumber(values.age);
  if (!values.age.trim()) errors.age = 'Enter an age.';
  else if (age === null || age < 1 || age > 120) errors.age = 'Enter an age from 1 to 120.';

  const contact = values.contactNumber.replace(/[\s-]/g, '');
  if (!contact) {
    if (options.contactRequired) errors.contactNumber = 'Enter a contact number.';
  } else if (!PH_MOBILE.test(contact)) {
    errors.contactNumber = 'Use a mobile number like 0917-123-4567.';
  }

  const size = wholeNumber(values.householdSize);
  if (!values.householdSize.trim()) errors.householdSize = 'Enter the household size.';
  else if (size === null || size < 1 || size > 50) errors.householdSize = 'Enter a household size from 1 to 50.';

  if (options.requireValidId) {
    const idError = validIdError(options.validId ?? null);
    if (idError) errors.validId = idError;
  }
  return errors;
}

/** Queue rows whose reference number contains the query (dashes and spaces ignored). */
export function matchesReference(reference: string, query: string): boolean {
  const normalize = (text: string) => text.replace(/[\s-]/g, '').toLowerCase();
  return normalize(reference).includes(normalize(query));
}
