import { useNavigate } from 'react-router';
import pinIcon from '../../../assets/incident-report/pin.png';
import calendarIcon from '../../../assets/incident-report/calendar.png';
import timeIcon from '../../../assets/incident-report/time.png';
import { TextField } from '../../../components/TextField';
import { AuthoritiesPrompt } from '../components/AuthoritiesPrompt';
import { LocationDetailsCard } from '../components/LocationDetailsCard';
import { NotifiedBanner } from '../components/NotifiedBanner';
import { SectionHeading } from '../components/SectionHeading';
import { reportStepPath } from '../steps';
import { useWithBase } from '../../../lib/routeBase';

/** Step 03.2: Location, Date and Time (flow screen 10), as in Figma with YES selected. */
export function LocationStep() {
  const navigate = useNavigate();
  const withBase = useWithBase();

  return (
    <LocationDetailsCard
      onBack={() => void navigate(withBase(reportStepPath('3-1')))}
      onContinue={() => void navigate(withBase(reportStepPath('3-3')))}
    >
      <SectionHeading title="Location" className="mt-2" />
      <div className="mt-2.5 mr-7 ml-7.5 flex flex-col gap-2.5">
        <TextField
          variant="raised"
          boxClass="h-15.25 rounded-aid pl-4"
          label="Purok / Street / Nearest Landmark"
          required
          icon={pinIcon}
          iconClass="size-8.25"
          placeholder="ex. Purok 5, Rizal Street, Red Gate"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <TextField variant="raised" label="Date Observed" icon={calendarIcon} placeholder="ex. November 18, 2026" />
          <TextField variant="raised" label="Time Observed" icon={timeIcon} placeholder="ex. 8:59 PM" />
        </div>
        <div className="rounded-slide border border-field-border bg-white px-4 pt-3 pb-2 shadow-raised">
          <AuthoritiesPrompt notified />
          <hr className="mt-3 border-panel-grey" />
          <div className="mt-2">
            <NotifiedBanner />
          </div>
        </div>
      </div>
    </LocationDetailsCard>
  );
}
