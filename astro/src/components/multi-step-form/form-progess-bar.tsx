import { useTranslations } from "../../i18n/utils";
import { useMultiStepFormContext } from "./multi-step-form";

export function FormProgressBar() {
  const {
    multiStep: { currentStep, totalSteps },
    lang,
  } = useMultiStepFormContext();
  const t = useTranslations(lang);
  const stepLabel = `${t("booked.step")} ${currentStep} ${t("booked.step.of")} ${totalSteps}`;

  return (
    <div className="space-y-2">
      <p aria-live="polite" className="text-sm font-medium text-muted-foreground">
        {stepLabel}
      </p>
      <div aria-hidden="true" className="flex gap-2">
        {Array.from({ length: totalSteps }, (_, index) => {
          const step = index + 1;
          const color =
            step === currentStep
              ? "bg-brand-red"
              : step < currentStep
                ? "bg-input-border/80"
                : "bg-input-border/40";

          return (
            <span key={step} className={`h-1.5 flex-1 rounded-full ${color}`} />
          );
        })}
      </div>
    </div>
  );
}
