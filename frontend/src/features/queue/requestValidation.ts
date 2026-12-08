import type { ReliefRequestForm, VulnerabilityKey } from '../../services/reliefRequests';

/**
 * Checks for the Request Relief Goods form. The backend (ReliefRequestSubmitController)
 * runs the same rules again, so these are for quick feedback, not security.
 */

/** Field keys shown in the form. Vulnerability files use "file-<id>". */
export type RequestFieldKey =
  | 'fullName'
  | 'age'
  | 'contactNumber'
  | 'householdSize'
  | 'validId'
  | `file-${VulnerabilityKey}`;

export type RequestErrors = Partial<Record<RequestFieldKey, string>>;

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_FILE_TYPES = '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf';

const NAME = /^\p{L}[\p{L} .'-]*$/u;
const WHOLE_NUMBER = /^\d{1,3}$/;
const PH_MOBILE = /^(09|\+639)\d{9}$/;

export function validateFullName(value: string): string | undefined {
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name) return 'Full name is required.';
  if (name.length < 2 || name.length > 100) return 'Full name must be 2 to 100 characters.';
  if (!NAME.test(name)) return 'Use letters, spaces, periods, apostrophes or hyphens only.';
  if (!name.includes(' ')) return 'Enter your first and last name.';
  return undefined;
}

export function validateAge(value: string): string | undefined {
  const text = value.trim();
  if (!text) return 'Age is required.';
  if (!WHOLE_NUMBER.test(text)) return 'Age must be a whole number.';
  const age = Number(text);
  if (age < 18) return 'The household representative must be at least 18.';
  if (age > 120) return 'Enter a valid age.';
  return undefined;
}

/** Optional; checked only when something was typed. */
export function validateContactNumber(value: string): string | undefined {
  const digits = value.replace(/[\s-]/g, '');
  if (!digits) return undefined;
  if (!PH_MOBILE.test(digits)) return 'Use an 11-digit mobile number, e.g. 0917-123-4567.';
  return undefined;
}

export function validateHouseholdSize(value: string): string | undefined {
  const text = value.trim();
  if (!text) return 'Household size is required.';
  if (!WHOLE_NUMBER.test(text)) return 'Household size must be a whole number.';
  const size = Number(text);
  if (size < 1 || size > 30) return 'Household size must be between 1 and 30.';
  return undefined;
}

/** File type is checked from its first bytes on the backend; here by name and MIME type. */
export function validateFile(file: File | null | undefined, required: boolean): string | undefined {
  if (!file) return required ? 'Please upload this ID.' : undefined;
  const name = file.name.toLowerCase();
  const okName = /\.(jpe?g|png|pdf)$/.test(name);
  const okType = !file.type || ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
  if (!okName || !okType) return 'Only JPG, PNG or PDF files are accepted.';
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_FILE_BYTES) return 'File is too large. The limit is 5 MB.';
  return undefined;
}

export function validateRequestForm(form: ReliefRequestForm): RequestErrors {
  const errors: RequestErrors = {
    fullName: validateFullName(form.fullName),
    age: validateAge(form.age),
    contactNumber: validateContactNumber(form.contactNumber),
    householdSize: validateHouseholdSize(form.householdSize),
    validId: validateFile(form.validId, true),
  };
  for (const key of form.vulnerabilities) {
    errors[`file-${key}`] = validateFile(form.vulnerabilityFiles[key], true);
  }
  // Drop the empty entries so Object.keys(errors).length counts real problems.
  for (const key of Object.keys(errors) as RequestFieldKey[]) {
    if (!errors[key]) delete errors[key];
  }
  return errors;
}

/** Backend field name -> form field key, for errors the server sends back. */
export const SERVER_FIELD_TO_KEY: Record<string, RequestFieldKey> = {
  fullName: 'fullName',
  age: 'age',
  contactNumber: 'contactNumber',
  householdSize: 'householdSize',
  validId: 'validId',
  pwdId: 'file-pwd',
  seniorCitizenId: 'file-senior',
  singleParentId: 'file-single-parent',
  pregnancyRecord: 'file-pregnant',
};

/** "photo.jpg (1.2 MB)" */
export const describeFile = (file: File) =>
  `${file.name} (${file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`})`;
