import { useTranslations } from "../../i18n/utils";
import {
  primaryFormActionClassName,
  secondaryFormActionClassName,
} from "./form-actions";
import { ForwardActionContent } from "./forward-action-content";
import { useMultiStepFormContext } from "./multi-step-form";

export function FormNavigation() {
  const { multiStep, form, lang } = useMultiStepFormContext();
  const t = useTranslations(lang);
  const { isSubmitting } = form.formState;
  const primaryAction = `${primaryFormActionClassName} min-w-0 px-4`;
  const columns = multiStep.isFirstStep
    ? "grid-cols-1"
    : "grid-cols-[auto_minmax(0,1fr)]";

  return (
    <div className={`grid gap-3 pt-3 ${columns}`}>
      {!multiStep.isFirstStep && (
        <button
          type="button"
          onClick={multiStep.goToBack}
          disabled={!multiStep.canGoBack}
          className={`${secondaryFormActionClassName} px-4`}
        >
          {t("booked.button.previous")}
        </button>
      )}
      {multiStep.isLastStep ? (
        <button
          type="submit"
          disabled={isSubmitting}
          className={primaryAction}
        >
          <ForwardActionContent pending={isSubmitting}>
            {t(isSubmitting ? "booked.button.processing" : "booked.button.submit")}
          </ForwardActionContent>
        </button>
      ) : (
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void multiStep.goToNext();
          }}
          disabled={!multiStep.canGoNext}
          className={primaryAction}
        >
          <ForwardActionContent>
            {t("booked.button.continue")}
          </ForwardActionContent>
        </button>
      )}
    </div>
  );
}
