import type { VulnerableSector } from './components/AuthFields';
import { isPhMobile } from './validation';

export interface HouseholdMember {
  /** Stable React key, so removing members from the end keeps what was typed in the others. */
  key: string;
  firstName: string;
  lastName: string;
  relationship: string;
  birthday: string;
  sex: string;
  contact: string;
  sectors: VulnerableSector[];
  idFile: File | null;
}

export type MemberErrors = Partial<Record<keyof HouseholdMember, string>>;

let nextKey = 0;

export const emptyMember = (): HouseholdMember => ({
  key: `member-${nextKey++}`,
  firstName: '',
  lastName: '',
  relationship: '',
  birthday: '',
  sex: '',
  contact: '',
  sectors: [],
  idFile: null,
});

export function memberErrors(member: HouseholdMember): MemberErrors {
  const errors: MemberErrors = {};
  if (!member.firstName.trim()) errors.firstName = 'Required.';
  if (!member.lastName.trim()) errors.lastName = 'Required.';
  if (!member.relationship) errors.relationship = 'Required.';
  if (!member.birthday) errors.birthday = 'Required.';
  if (!member.sex) errors.sex = 'Required.';
  if (member.contact.trim() && !isPhMobile(member.contact)) errors.contact = 'Use a PH mobile number.';
  return errors;
}
