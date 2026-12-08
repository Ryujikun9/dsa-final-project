import { useNavigate } from 'react-router';
import pinIcon from '../../../../assets/incident-report/pin.png';
import calendarIcon from '../../../../assets/incident-report/calendar.png';
import timeIcon from '../../../../assets/incident-report/time.png';
import { reportStepPath } from '../../../../features/incident-report/steps';
import { MobileLocationDetailsCard } from '../components/MobileLocationDetailsCard';
import { MobileRaisedField } from '../components/MobileRaisedField';

/** Step 03.2: Location, Date and Time. Static like desktop: only Back and Continue work. */
export function MobileLocationStep() {
  const navigate = useNavigate();

  return (
    <MobileLocationDetailsCard
      onBack={() => void navigate(reportStepPath('3-1'))}
      onContinue={() => void navigate(reportStepPath('3-3'))}
    >
      <h2 className="mt-1.5 px-1 text-mobile-section font-bold text-navy">Location</h2>
      <MobileRaisedField
        className="mt-1 px-1.5"
        labelClass="mb-3"
        label="Purok / Street / Nearest Landmark *"
        icon={pinIcon}
        iconClass="size-mobile-pin"
        boxClass="h-mobile-landmark gap-1 rounded-mobile-hotline pl-3"
        placeholder="ex. Purok 5, Rizal Street, Red Gate"
      />
      <MobileRaisedField
        className="mt-5 px-1"
        labelClass="mb-1.5"
        label="Date Observed"
        icon={calendarIcon}
        iconClass="size-6"
        boxClass="h-mobile-date gap-2.5 rounded-mobile-hotline pl-5.5"
        placeholder="ex. November 18, 2026"
      />
      <MobileRaisedField
        className="mt-4 px-1"
        labelClass="mb-1.5"
        label="Time Observed"
        icon={timeIcon}
        iconClass="size-6"
        boxClass="h-mobile-date gap-3 rounded-mobile-hotline pl-5.5"
        placeholder="ex. 8:59 PM"
      />
      <hr className="mx-2.5 mt-19 border-panel-grey" />
    </MobileLocationDetailsCard>
  );
}
