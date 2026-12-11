import { DateInput, IdUpload, SelectInput, TextInput, VulnerableSectors } from './AuthFields';
import type { HouseholdMember, MemberErrors } from '../household';

const RELATIONSHIPS = ['Spouse', 'Partner', 'Child', 'Parent', 'Sibling', 'Grandparent', 'Grandchild', 'Other relative', 'Non-relative'].map(
  (label) => ({ value: label, label }),
);

const SEXES = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
];

interface HouseholdMemberCardProps {
  number: number;
  member: HouseholdMember;
  errors?: MemberErrors;
  onChange: (member: HouseholdMember) => void;
}

/** Auth/Household member (Figma 261:2400): numbered card with one member's details and ID. */
export function HouseholdMemberCard({ number, member, errors = {}, onChange }: HouseholdMemberCardProps) {
  const set = <K extends keyof HouseholdMember>(key: K) => (value: HouseholdMember[K]) => onChange({ ...member, [key]: value });

  return (
    <section aria-label={`Household member ${number}`} className="flex w-full flex-col gap-3.5 rounded-xl border border-auth-line bg-white p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-6.5 items-center justify-center rounded-full bg-navy font-heading text-[13px] font-bold text-white">
          {number}
        </span>
        <h3 className="font-heading text-[15px] font-semibold text-ink">Household member {number}</h3>
      </div>
      <div className="flex gap-3">
        <TextInput label="First name" placeholder="Maria" value={member.firstName} onChange={set('firstName')} error={errors.firstName} className="flex-1" />
        <TextInput label="Last name" placeholder="Dela Cruz" value={member.lastName} onChange={set('lastName')} error={errors.lastName} className="flex-1" />
      </div>
      <div className="flex gap-3">
        <SelectInput label="Relationship" placeholder="Select" options={RELATIONSHIPS} value={member.relationship} onChange={set('relationship')} error={errors.relationship} className="flex-1" />
        <DateInput label="Birthday" value={member.birthday} onChange={set('birthday')} error={errors.birthday} className="flex-1" />
      </div>
      <div className="flex gap-3">
        <SelectInput label="Sex" placeholder="Select" options={SEXES} value={member.sex} onChange={set('sex')} error={errors.sex} className="flex-1" />
        <TextInput label="Contact number (optional)" type="tel" placeholder="+63 9XX XXX XXXX" value={member.contact} onChange={set('contact')} error={errors.contact} className="flex-1" />
      </div>
      <VulnerableSectors value={member.sectors} onChange={set('sectors')} />
      <IdUpload
        title="Upload valid ID or birth certificate"
        hint="Optional for minors. JPG or PNG, up to 5 MB"
        file={member.idFile}
        onChange={set('idFile')}
      />
    </section>
  );
}
