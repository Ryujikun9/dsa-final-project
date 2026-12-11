import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button } from '../../../components/Button';
import { Modal } from '../../../components/Modal';
import { INCIDENT_CATEGORIES, INCIDENT_PRIORITIES } from '../../../data/incidentReport';
import { ROUTES } from '../../../routes';
import { useWithBase } from '../../../lib/routeBase';
import { useIncidentReportForm } from '../IncidentReportLayout';
import { CategoryOption } from '../components/CategoryOption';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { PriorityOption } from '../components/PriorityOption';
import { SlaChip } from '../components/SlaChip';
import { StepCard } from '../components/StepCard';
import { StepFooter } from '../components/StepFooter';
import { reportStepPath } from '../steps';
import type { IncidentPriority } from '../types';

/** Step 02: Incident & Priority (flow screen 8). */
export function IncidentPriorityStep() {
  const navigate = useNavigate();
  const location = useLocation();
  const withBase = useWithBase();
  const { form, updateForm } = useIncidentReportForm();
  const [error, setError] = useState<string | null>(null);
  const [showCriticalAlert, setShowCriticalAlert] = useState(false);

  const handleSelectPriority = (value: IncidentPriority) => {
    setError(null);
    updateForm({ priority: value });
    if (value === 'critical') {
      setShowCriticalAlert(true);
    }
  };

  const handleContinue = () => {
    if (!form.category) {
      setError('Please select an incident category.');
      return;
    }
    if (!form.priority) {
      setError('Please select an urgency/priority level.');
      return;
    }
    setError(null);
    void navigate(withBase(reportStepPath('3-1')));
  };

  const isCallHotlineCategory =
    form.category === 'crime' || form.category === 'medical' || form.category === 'other' || form.category === null;

  return (
    <>
      <StepCard
        stage={2}
        title="Incident & Priority"
        description="Select the category that best describes the emergency and assign its urgency level."
        footer={
          <StepFooter
            onBack={() => void navigate(withBase(reportStepPath('1')))}
            onContinue={handleContinue}
          />
        }
      >
        <ChoiceGroup label="Select Incident Category" className="mt-4.75">
          <div className="mx-5.75 mt-3 grid grid-cols-3 gap-x-2.25 gap-y-1.5">
            {INCIDENT_CATEGORIES.map((choice) => (
              <CategoryOption
                key={choice.value}
                choice={choice}
                selected={form.category === choice.value}
                onSelect={() => {
                  setError(null);
                  updateForm({ category: choice.value });
                }}
              />
            ))}
          </div>
        </ChoiceGroup>
        <ChoiceGroup label="Urgency / Priority Level" aside={<SlaChip priority={form.priority} />} className="mt-6.5 pr-4.5">
          <div className="mt-5.75 ml-3.5 grid grid-cols-2 gap-x-3.25 gap-y-1.75">
            {INCIDENT_PRIORITIES.map((choice) => (
              <PriorityOption
                key={choice.value}
                choice={choice}
                selected={form.priority === choice.value}
                onSelect={() => handleSelectPriority(choice.value)}
              />
            ))}
          </div>
        </ChoiceGroup>
        {error && (
          <p role="alert" className="mt-3 text-base font-semibold text-exit">
            {error}
          </p>
        )}
      </StepCard>

      {showCriticalAlert && (
        <Modal onClose={() => setShowCriticalAlert(false)} labelledBy="critical-alert-title">
          <div className="flex w-popup flex-col rounded-popup bg-white p-8 shadow-modal">
            <h2 id="critical-alert-title" className="font-display text-2xl font-extrabold text-exit">
              Critical (Priority 1) Emergency Guidance
            </h2>
            <p className="mt-2 text-base leading-relaxed text-navy">
              {isCallHotlineCategory
                ? 'For life-threatening Crime, Medical, or urgent emergencies, call the Primary Hotline immediately. If unanswered, try the fallback emergency lines below.'
                : 'For Critical Fire, Rescue, or Utility emergencies, check Disaster Safeway for immediate evacuation facilities and emergency hotlines.'}
            </p>
            <div className="mt-4 flex flex-col gap-2 rounded-card border border-banner-critical-line/60 bg-banner-critical/30 p-4 text-sm font-bold text-navy">
              <span>Primary Hotline: 911 / 0917-516-0037 (Bacacay MDRRMO)</span>
              <span>Fallback 1 (PNP): 0998-598-5935 / 0908-571-5110</span>
              <span>Fallback 2 (BFP): 0917-524-0697 / (052) 481-5013</span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="bare"
                className="h-auto min-h-13.5 border border-navy/40 px-4 py-2 text-sm leading-tight font-bold shadow-raised"
                onClick={() => {
                  setShowCriticalAlert(false);
                  void navigate(withBase(isCallHotlineCategory ? ROUTES.hotlines : ROUTES.evacuation), {
                    state: { returnTo: location.pathname },
                  });
                }}
              >
                {isCallHotlineCategory ? 'Open Emergency Hotlines' : 'Open Disaster Safeway'}
              </Button>
              {/* Long labels: equal columns that wrap, instead of the fixed form-button width. */}
              <Button
                size="bare"
                className="h-auto min-h-13.5 border border-navy/40 px-4 py-2 text-sm leading-tight font-bold shadow-raised"
                onClick={() => {
                  setShowCriticalAlert(false);
                  if (form.category) {
                    void navigate(withBase(reportStepPath('3-1')));
                  }
                }}
              >
                Continue Submitting GPS &amp; Evidence Details
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
