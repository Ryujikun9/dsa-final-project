import { UnderlineTab } from '../../../../components/UnderlineTab';

/** °C / °F switch. [UNCONNECTED] in the flow doc: °C stays selected. */
export function UnitToggle() {
  const handleSelect = () => {
    // TODO(unconnected): switch the panel between Celsius and Fahrenheit.
  };
  return (
    <div role="tablist" aria-label="Temperature unit" className="flex gap-4.5">
      <UnderlineTab label="°C" active tone="light" onClick={handleSelect} />
      <UnderlineTab label="°F" active={false} tone="light" onClick={handleSelect} />
    </div>
  );
}
