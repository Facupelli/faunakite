import {
  CourseMode,
  CourseType,
  DetailedSkillLevel,
  Gender,
  MainObjective,
  ReferralSource,
  SkillLevel,
} from "../../modules/booking/booking.entity";
import type { StepConfig } from "../multi-step-form/use-multi-step-form";
import { useForm, type FieldPath } from "react-hook-form";
import { MultiStepForm } from "../multi-step-form/multi-step-form";
import { FormProgressBar } from "../multi-step-form/form-progess-bar";
import { FormStep } from "../multi-step-form/form-step";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormNavigation } from "../multi-step-form/form-navigation";
import { useState, type ReactNode } from "react";
import { primaryFormActionClassName } from "../multi-step-form/form-actions";
import { ForwardActionContent } from "../multi-step-form/forward-action-content";
import type { UIKeys } from "../../i18n/ui";
import { useEnumTranslations, useTranslations } from "../../i18n/utils";
import { BookingInput, BookingSelect, BookingTextarea } from "./booking-field";
import {
  reservationSchema,
  type ReservationFormData,
} from "./booking-form.schema";
import { navigate } from "astro:transitions/client";

const stepsConfig: StepConfig<ReservationFormData>[] = [
  {
    step: 1,
    label: "Personal Data",
    description: "Basic information and contact details",
    fields: [
      "customerName",
      "birthDate",
      "gender",
      "customerEmail",
      "province",
      "customerPhone",
    ],
  },
  {
    step: 2,
    label: "Reservation Details",
    description: "Dates and course information",
    fields: [
      "courseType",
      "courseMode",
      "hoursReserved",
      "arrivalDate",
      "arrivalTime",
      "departureDate",
      "departureTime",
    ],
  },
  {
    step: 3,
    label: "Sports Profile",
    description: "Physical stats and skill level",
    fields: ["weightKg", "heightCm", "currentLevel"],
  },
  {
    step: 4,
    label: "Skill Level & Goals",
    description: "Detailed skill assessment and goals",
    fields: ["detailedSkillLevel", "mainObjective", "additionalNotes"],
  },
  {
    step: 5,
    label: "Marketing",
    description: "How did you find us?",
    fields: [
      "referralSource",
      "referralSourceOther",
      "newsletterOptIn",
      "locale",
    ],
  },
];

const detailedSkillLevels = [
  [DetailedSkillLevel.FIRST_TIME, "detailedSkillLevel.firstTime"],
  [DetailedSkillLevel.THEORY_AND_SAFETY, "detailedSkillLevel.theoryAndSafety"],
  [DetailedSkillLevel.BODY_DRAGS, "detailedSkillLevel.bodyDrags"],
  [DetailedSkillLevel.WATER_START, "detailedSkillLevel.waterStart"],
  [DetailedSkillLevel.SHORT_RIDES, "detailedSkillLevel.shortRides"],
  [
    DetailedSkillLevel.NAVIGATION_WITH_DRIFT,
    "detailedSkillLevel.navigationWithDrift",
  ],
  [
    DetailedSkillLevel.UPWIND_LEARNING_TRANSITIONS,
    "detailedSkillLevel.upwindLearningTransitions",
  ],
  [DetailedSkillLevel.TRANSITIONS, "detailedSkillLevel.transitions"],
  [DetailedSkillLevel.SMALL_JUMPS, "detailedSkillLevel.smallJumps"],
  [
    DetailedSkillLevel.CONTROLLED_JUMPS_AND_MANEUVERS,
    "detailedSkillLevel.controlledJumpsAndManeuvers",
  ],
] as const;

const fieldErrorKeys: Partial<Record<FieldPath<ReservationFormData>, UIKeys>> = {
  customerName: "booked.validation.name",
  birthDate: "booked.validation.date",
  customerEmail: "booked.validation.email",
  province: "booked.validation.province",
  courseMode: "booked.validation.courseMode",
  arrivalDate: "booked.validation.arrivalDate",
  arrivalTime: "booked.validation.time",
  departureDate: "booked.validation.date",
  departureTime: "booked.validation.time",
};

const sectionClassName = "mt-2 min-w-0 [&+*]:mt-2";
const sectionLegendClassName = "mb-2 text-base font-bold";

function BookingStep({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <FormStep step={step} className="space-y-5">
      <h1 className="text-[28px] leading-tight font-bold">{title}</h1>
      <div className="flex flex-col gap-5">{children}</div>
    </FormStep>
  );
}

function BookingFieldPair({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  return (
    <fieldset className={sectionClassName}>
      <legend className={sectionLegendClassName}>{legend}</legend>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function BookingForm({
  lang,
  illustration,
}: {
  lang: "es" | "en";
  illustration?: ReactNode;
}) {
  const [showIntro, setShowIntro] = useState(true);

  const t = useTranslations(lang);
  const enumT = useEnumTranslations(lang);

  const form = useForm<ReservationFormData>({
    resolver: zodResolver(reservationSchema),
    mode: "onChange", // Validate on change for better UX
    defaultValues: {
      locale: lang,
      newsletterOptIn: false,
    },
  });

  const selectedCourseType = form.watch("courseType");
  const detailedSkillLevel = form.watch("detailedSkillLevel");
  const { errors } = form.formState;
  const optionalLabel = t("booked.field.optional");
  const selectPlaceholder = t("booked.field.select");

  const field = (name: FieldPath<ReservationFormData>, label: string) => {
    const error = errors[name];
    const errorKey =
      name === "departureDate" && error?.type === "custom"
        ? "booked.validation.departureDate"
        : fieldErrorKeys[name];

    return {
      registration: form.register(name),
      label,
      invalid: Boolean(error),
      error: error && (errorKey ? t(errorKey) : error.message),
    };
  };

  const pickerField = (
    name: "birthDate" | "arrivalDate" | "arrivalTime" | "departureDate" | "departureTime",
    label: string,
  ) => ({
    ...field(name, label),
    empty: !form.watch(name),
  });

  const detailedSkillRegistration = form.register("detailedSkillLevel");

  const onSubmit = async (data: ReservationFormData) => {
    try {
      const formData = new FormData();

      const appendField = (key: string, value: any) => {
        if (value === undefined || value === null || value === "") {
          // For optional enums, don't append at all if empty
          // OR append empty string if your backend expects the key to exist
          return;
        }

        if (value instanceof Date) {
          formData.append(key, value.toISOString());
        } else if (typeof value === "boolean") {
          formData.append(key, value ? "true" : "false");
        } else if (typeof value === "number") {
          formData.append(key, value.toString());
        } else {
          formData.append(key, value);
        }
      };

      Object.entries(data).forEach(([key, value]) => {
        appendField(key, value);
      });

      const response = await fetch("/_actions/book.createBooking/", {
        method: "POST",
        headers: {
          accept: "application/json",
        },
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const result = await response.json();

      form.reset();
      await navigate(`/${lang}/booked-success/`);

      return result;
    } catch (error) {
      console.error(error);

      form.setError("root", {
        type: "manual",
        message:
          error instanceof Error ? error.message : "Failed to create booking",
      });

      throw error;
    }
  };

  const handleStepChange = (step: number) => {
    console.log("Navigated to step:", step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (showIntro) {
    return (
      <div className="mt-8 flex flex-1 flex-col gap-8 text-left">
        <div className="flex flex-1 flex-col justify-center gap-8">
          {illustration && <div>{illustration}</div>}
          <div className="space-y-4 text-pretty">
            <div className="space-y-2">
              <h1 className="font-salted text-5xl leading-none text-brand-light sm:text-6xl">
                {t("booked.welcome.greeting")}
              </h1>
              <p className="text-[28px] leading-tight font-bold">
                {t("booked.welcome.title")}
              </p>
            </div>
            <p className="max-w-[36ch] text-base text-muted-foreground">
              {t("booked.welcome.description")}
            </p>
            <p className="flex items-center gap-2 text-base text-muted-foreground">
              <svg
                aria-hidden="true"
                className="size-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span>{t("booked.welcome.duration")}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowIntro(false)}
          className={`${primaryFormActionClassName} px-6`}
        >
          <ForwardActionContent>{t("booked.start")}</ForwardActionContent>
        </button>
      </div>
    );
  }

  return (
    <MultiStepForm
      form={form}
      lang={lang}
      totalSteps={stepsConfig.length}
      steps={stepsConfig}
      onSubmit={onSubmit}
      onStepChange={handleStepChange}
      className="mt-5 space-y-5"
    >
      <FormProgressBar />

      <BookingStep step={1} title={t("booked.section1.title")}>
        <BookingInput
          {...field("customerName", t("booked.section1.field.customerName.label"))}
          required
          autoComplete="name"
          placeholder={t("booked.section1.field.customerName.placeholder")}
        />
        <BookingInput
          {...pickerField("birthDate", t("booked.section1.field.birthDate.label"))}
          required
          type="date"
          autoComplete="bday"
        />
        <BookingSelect
          {...field("gender", t("booked.section1.field.gender.label"))}
          optionalLabel={optionalLabel}
        >
          <option value="">{selectPlaceholder}</option>
          <option value={Gender.MALE}>{enumT("gender.male")}</option>
          <option value={Gender.FEMALE}>{enumT("gender.female")}</option>
        </BookingSelect>
        <BookingInput
          {...field("province", t("booked.section1.field.province.label"))}
          required
          autoComplete="address-level1"
          placeholder={t("booked.section1.field.province.placeholder")}
        />
        <BookingInput
          {...field("customerEmail", t("booked.section1.field.customerEmail.label"))}
          required
          type="email"
          autoComplete="email"
          placeholder={t("booked.section1.field.customerEmail.placeholder")}
        />
        <BookingInput
          {...field("customerPhone", t("booked.section1.field.customerPhone.label"))}
          optionalLabel={optionalLabel}
          type="tel"
          autoComplete="tel"
          placeholder={t("booked.section1.field.customerPhone.placeholder")}
        />
      </BookingStep>

      <BookingStep step={2} title={t("booked.section2.title")}>
        <BookingFieldPair legend={t("booked.section2.arrival")}>
          <BookingInput
            {...pickerField("arrivalDate", t("booked.section2.field.date.label"))}
            required
            type="date"
          />
          <BookingInput
            {...pickerField("arrivalTime", t("booked.section2.field.time.label"))}
            required
            type="time"
          />
        </BookingFieldPair>
        <BookingFieldPair legend={t("booked.section2.departure")}>
          <BookingInput
            {...pickerField("departureDate", t("booked.section2.field.date.label"))}
            required
            type="date"
          />
          <BookingInput
            {...pickerField("departureTime", t("booked.section2.field.time.label"))}
            required
            type="time"
          />
        </BookingFieldPair>
        <BookingSelect
          {...field("courseType", t("booked.section2.field.courseType.label"))}
          optionalLabel={optionalLabel}
        >
          <option value="">
            {t("booked.section2.field.courseType.placeholder")}
          </option>
          <option value={CourseType.ZERO_TO_HERO}>
            {enumT("courseType.zeroToHero")}
          </option>
          <option value={CourseType.INITIAL}>
            {enumT("courseType.initial")}
          </option>
          <option value={CourseType.INTENSIVE}>
            {enumT("courseType.intensive")}
          </option>
          <option value={CourseType.INDIVIDUAL_CLASS}>
            {enumT("courseType.individual_class")}
          </option>
          <option value={CourseType.ADVANCED}>
            {enumT("courseType.advanced")}
          </option>
          <option value={CourseType.TEST}>{enumT("courseType.test")}</option>
          <option value={CourseType.GUEST}>{enumT("courseType.guest")}</option>
          <option value={CourseType.EQUIPMENT_RENTAL}>
            {enumT("courseType.equipmentRental")}
          </option>
        </BookingSelect>
        {(selectedCourseType === CourseType.ZERO_TO_HERO ||
          selectedCourseType === CourseType.INITIAL) && (
          <BookingSelect
            {...field(
              "courseMode",
              t("booked.section2.field.courseMode.label"),
            )}
            required
          >
            <option value="">
              {t("booked.section2.field.courseMode.placeholder")}
            </option>
            <option value={CourseMode.INDIVIDUAL}>
              {enumT("courseMode.individual")}
            </option>
            <option value={CourseMode.DOUBLE}>
              {enumT("courseMode.double")}
            </option>
          </BookingSelect>
        )}
        <BookingInput
          {...field(
            "hoursReserved",
            t("booked.section2.field.hoursReserved.label"),
          )}
          optionalLabel={optionalLabel}
          type="number"
          inputMode="decimal"
          min="1"
        />
      </BookingStep>

      <BookingStep step={3} title={t("booked.section3.title")}>
        <BookingInput
          {...field("weightKg", t("booked.section3.field.weightKg.label"))}
          optionalLabel={optionalLabel}
          type="number"
          inputMode="decimal"
          placeholder="70"
          min="1"
        />
        <BookingInput
          {...field("heightCm", t("booked.section3.field.heightCm.label"))}
          optionalLabel={optionalLabel}
          type="number"
          inputMode="decimal"
          placeholder="175"
          min="1"
        />
        <BookingSelect
          {...field(
            "currentLevel",
            t("booked.section3.field.currentLevel.label"),
          )}
          optionalLabel={optionalLabel}
        >
          <option value="">{selectPlaceholder}</option>
          <option value={SkillLevel.BEGINNER}>
            {enumT("skillLevel.beginner")}
          </option>
          <option value={SkillLevel.INTERMEDIATE}>
            {enumT("skillLevel.intermediate")}
          </option>
          <option value={SkillLevel.ADVANCED}>
            {enumT("skillLevel.advanced")}
          </option>
        </BookingSelect>
      </BookingStep>

      <BookingStep step={4} title={t("booked.section4.title")}>
        <fieldset
          className={`${sectionClassName} space-y-2`}
          aria-describedby="detailedSkillLevel-description"
        >
          <legend className="mb-2 text-sm font-medium">
            {t("booked.section4.field.detailedSkillLevel.label")}
            <span className="font-normal text-muted-foreground">
              {` (${optionalLabel})`}
            </span>
          </legend>
          <p
            id="detailedSkillLevel-description"
            className="text-sm text-muted-foreground"
          >
            {t("booked.section4.field.detailedSkillLevel.description")}
          </p>
          <div className="divide-y divide-input-border/45">
            {detailedSkillLevels.map(([value, label]) => (
              <label
                key={value}
                className="flex min-h-12 cursor-pointer items-center gap-3 px-3 py-0.5 text-base leading-snug has-checked:bg-surface has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-brand-light hover:bg-surface/60"
              >
                <input
                  {...detailedSkillRegistration}
                  type="radio"
                  value={value}
                  className="grid size-5 shrink-0 appearance-none place-items-center rounded-full border border-input-border bg-transparent checked:border-brand-light checked:before:size-2.5 checked:before:rounded-full checked:before:bg-brand-light forced-colors:appearance-auto forced-colors:before:hidden"
                />
                <span>{enumT(label)}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            aria-disabled={!detailedSkillLevel}
            tabIndex={detailedSkillLevel ? undefined : -1}
            onClick={() => {
              if (detailedSkillLevel) {
                form.setValue("detailedSkillLevel", null, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }
            }}
            className="ms-auto block min-h-12 cursor-pointer rounded px-2 text-xs font-normal text-muted-foreground underline underline-offset-4 hover:text-brand-light aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light"
          >
            {t("booked.section4.field.detailedSkillLevel.clear")}
          </button>
        </fieldset>
        <BookingSelect
          {...field(
            "mainObjective",
            t("booked.section5.field.mainObjective.label"),
          )}
          optionalLabel={optionalLabel}
        >
          <option value="">{selectPlaceholder}</option>
          <option value={MainObjective.LEARN_TO_NAVIGATE}>
            {enumT("mainObjective.learningToNavigate")}
          </option>
          <option value={MainObjective.BEING_INDEPENDENT}>
            {enumT("mainObjective.beingIndependent")}
          </option>
          <option value={MainObjective.IMPROVE_RIDING}>
            {enumT("mainObjective.improvingRiding")}
          </option>
          <option value={MainObjective.MAKE_TRANSITIONS}>
            {enumT("mainObjective.makeTransitions")}
          </option>
          <option value={MainObjective.LEARN_JUMP}>
            {enumT("mainObjective.learnJump")}
          </option>
          <option value={MainObjective.LEARN_NEW_MANEUVERS}>
            {enumT("mainObjective.learningNewManipulations")}
          </option>
          <option value={MainObjective.KITELOOPS}>
            {enumT("mainObjective.kiteLoops")}
          </option>
        </BookingSelect>
        <BookingTextarea
          {...field(
            "additionalNotes",
            t("booked.section5.field.additionalNotes.label"),
          )}
          optionalLabel={optionalLabel}
          description={t("booked.section5.field.additionalNotes.description")}
          rows={3}
        />
      </BookingStep>

      <BookingStep step={5} title={t("booked.section6.title")}>
        <BookingSelect
          {...field(
            "referralSource",
            t("booked.section6.field.referralSource.label"),
          )}
          optionalLabel={optionalLabel}
        >
          <option value="">{selectPlaceholder}</option>
          <option value={ReferralSource.INSTAGRAM}>Instagram</option>
          <option value={ReferralSource.GOOGLE}>Google</option>
          <option value={ReferralSource.RECOMMENDATION}>
            {enumT("referralSource.recommendation")}
          </option>
          <option value={ReferralSource.CUESTA_DEL_VIENTO}>
            {enumT("referralSource.cuesta_del_viento")}
          </option>
          <option value={ReferralSource.OTHER}>
            {enumT("referralSource.other")}
          </option>
        </BookingSelect>
        {form.watch("referralSource") === ReferralSource.OTHER && (
          <BookingInput
            {...field(
              "referralSourceOther",
              t("booked.section6.field.referralSourceOther.label"),
            )}
            optionalLabel={optionalLabel}
          />
        )}
        <label className="flex min-h-12 cursor-pointer items-start gap-3">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center">
            <input
              type="checkbox"
              {...form.register("newsletterOptIn")}
              aria-labelledby="newsletterOptIn-label"
              aria-describedby="newsletterOptIn-description"
              className="peer col-start-1 row-start-1 size-5 appearance-none rounded-[4px] border border-input-border bg-transparent checked:border-brand-light checked:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light forced-colors:appearance-auto"
            />
            <svg
              aria-hidden="true"
              className="pointer-events-none invisible col-start-1 row-start-1 size-4 text-brand-blue peer-checked:visible forced-colors:hidden"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          </span>
          <span className="space-y-1">
            <span
              id="newsletterOptIn-label"
              className="block text-sm font-medium"
            >
              {t("booked.section6.field.newsLetterOptIn.label")}
            </span>
            <span
              id="newsletterOptIn-description"
              className="block text-sm text-muted-foreground"
            >
              {t("booked.section6.field.newsLetterOptIn.description")}
            </span>
          </span>
        </label>
      </BookingStep>

      <FormNavigation />
    </MultiStepForm>
  );
}
