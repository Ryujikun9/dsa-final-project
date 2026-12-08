import { useNavigate } from 'react-router';
import pinIcon from '../../../assets/incident-report/pin.png';
import calendarIcon from '../../../assets/incident-report/calendar.png';
import timeIcon from '../../../assets/incident-report/time.png';
import { TextField } from '../../../components/TextField';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { SectionHeading } from '../components/SectionHeading';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 03.2: Location, Date and Time (flow screen 10, Figma 1:13). */
export function LocationStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('3-1')))}
      onContinue={() => void navigate(withBase(reportStepPath('3-3')))}
    >
      <SectionHeading title="Location" titleClass="text-base" className="mt-5.25" />
      <TextField
        className="mt-4.75"
        variant="raised"
        boxClass="h-18.75 gap-3.5 rounded-aid pl-4"
        label="Purok / Street / Nearest Landmark"
        required
        icon={pinIcon}
        iconClass="size-9.5"
        placeholder="ex. Purok 5, Rizal Street, Red Gate"
        placeholderClass="text-base"
      />
      <div className="mt-4.75 grid grid-cols-2 gap-6.75">
        <TextField
          variant="raised"
          label="Date Observed"
          icon={calendarIcon}
          iconClass="size-6.75"
          placeholder="ex. November 18, 2026"
          placeholderClass="text-label"
        />
        <TextField
          variant="raised"
          label="Time Observed"
          icon={timeIcon}
          iconClass="size-6.75"
          placeholder="ex. 8:59 PM"
          placeholderClass="text-label"
        />
      </div>
      <hr className="mt-9 border-panel-grey" />
    </LocationDetailsCard>
  );
}
