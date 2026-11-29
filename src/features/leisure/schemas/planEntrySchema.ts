import { format } from 'date-fns';
import * as z from '@/lib/validation/zod';

import { toDateKey } from '../utils/dateHelpers';

const recurrenceValues = ['none', 'daily', 'weekly', 'custom'] as const;

/**
 * Plain `z.number().optional()`, not `z.preprocess(...)` — wrapping in
 * `z.preprocess` makes the resolver's *input* type `unknown`, which
 * breaks `zodResolver`'s generic match against `useForm<T>()` (the
 * same pitfall documented for Nutrição's `recipeSchema`). The real fix
 * for "RHF's `valueAsNumber` turns a blank field into `NaN`" belongs
 * at the `register()` call site instead, via `setValueAs`.
 */
const planEntryFieldsSchema = z.object({
  title: z.string().check(z.minLength(1, 'Informe um título')),
  date: z.string().check(z.minLength(1, 'Informe uma data')),
  startTime: z.string().check(z.minLength(1, 'Informe o horário de início')),
  endTime: z.string().check(z.minLength(1, 'Informe o horário de término')),
  // Kept `.optional()` (not required) purely so an empty number field can
  // hold `undefined` as its RHF default — see the comment above this
  // schema. "Required" is enforced below in `superRefine` instead, the
  // same place the rest of this schema's cross-field/custom rules live.
  duration: z.optional(
    z
      .number()
      .check(z.int('A duração deve ser um número inteiro'))
      .check(z.positive('Informe uma duração válida'))
      .check(z.lte(100_000, 'Duração muito longa')),
  ),
  recurrence: z.optional(z.enum(recurrenceValues)),
  customDates: z.optional(z.array(z.string())),
  notes: z.optional(z.string()),
  reminder: z.optional(z.boolean()),
});

export type PlanEntryFormValues = z.infer<typeof planEntryFieldsSchema>;

/**
 * The date/startTime/endTime a plan entry already had when its dialog
 * was opened for editing. The "not in the past" rules below only ever
 * hold *new* picks to account against `now` — an entry planned last
 * week must stay editable (title, notes, ...) without being forced
 * onto a fresh date just because its original date has since passed.
 * `undefined` (the `create` case) means every value is a fresh pick.
 */
export interface PlanEntryPastReference {
  date?: string;
  startTime?: string;
  endTime?: string;
  customDates?: string[];
}

/**
 * Builds the validated schema against `reference` — see
 * `PlanEntryPastReference`. `planEntrySchema` (no reference) is the
 * `create` case, where every value counts as new.
 */
export function buildPlanEntrySchema(reference?: PlanEntryPastReference) {
  return planEntryFieldsSchema.check(
    z.superRefine((values, ctx) => {
      const now = new Date();
      const todayKey = toDateKey(now);
      const nowTime = format(now, 'HH:mm');
      const isCustomRecurrence = values.recurrence === 'custom';

      // "Personalizado" hides the single `date` field (it becomes just an
      // internal anchor, derived from `customDates` on submit) — never
      // user-facing, so it must never be held to "not in the past" itself;
      // `customDates`'s own check below already covers that.
      const dateChanged = values.date !== reference?.date;
      if (!isCustomRecurrence && dateChanged && values.date < todayKey) {
        ctx.addIssue({
          code: 'custom',
          path: ['date'],
          message: 'A data não pode estar no passado',
        });
      }

      // Whether "now" is a meaningful floor for startTime/endTime: for every
      // other recurrence that's simply "is the picked date today", but for
      // "custom" the hidden `date` field says nothing about which of the
      // marked dates the user actually picked — it's today only if today
      // itself is one of them.
      const isToday = isCustomRecurrence
        ? (values.customDates ?? []).includes(todayKey)
        : values.date === todayKey;
      // Same "only a fresh pick counts" spirit as `dateChanged` above, but
      // for "custom" there's no single date to compare — today counts as a
      // fresh pick only when it wasn't already one of the entry's marked
      // dates before this edit (an unrelated field change must not suddenly
      // re-validate a startTime that was already fine when the day opened).
      const timeDateChanged = isCustomRecurrence
        ? isToday && !(reference?.customDates ?? []).includes(todayKey)
        : dateChanged;

      if (isToday && values.startTime) {
        const startChanged = timeDateChanged || values.startTime !== reference?.startTime;
        if (startChanged && values.startTime < nowTime) {
          ctx.addIssue({
            code: 'custom',
            path: ['startTime'],
            message: 'O horário de início não pode estar no passado',
          });
        }
      }
      if (isToday && values.endTime) {
        const endChanged = timeDateChanged || values.endTime !== reference?.endTime;
        if (endChanged && values.endTime < nowTime) {
          ctx.addIssue({
            code: 'custom',
            path: ['endTime'],
            message: 'O horário de término não pode estar no passado',
          });
        }
      }

      if (values.duration === undefined) {
        ctx.addIssue({ code: 'custom', path: ['duration'], message: 'Informe uma duração' });
      }

      // "Personalizado" has no computable pattern — it's only ever the
      // explicit dates the user marked, so at least one is required. Only
      // newly-added dates are held to "not in the past" (same spirit as
      // `date`'s own `dateChanged` check above), so an already-past date
      // already in the series when the form opened stays there untouched.
      if (values.recurrence === 'custom') {
        if (!values.customDates || values.customDates.length === 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['customDates'],
            message: 'Marque ao menos uma data',
          });
        } else {
          const previousDates = new Set(reference?.customDates ?? []);
          const hasNewPastDate = values.customDates.some(
            (day) => !previousDates.has(day) && day < todayKey,
          );
          if (hasNewPastDate) {
            ctx.addIssue({
              code: 'custom',
              path: ['customDates'],
              message: 'Nenhuma data marcada pode estar no passado',
            });
          }
        }
      }
    }),
  );
}

export const planEntrySchema = buildPlanEntrySchema();

export const planEntryDefaultValues: PlanEntryFormValues = {
  title: '',
  date: '',
  startTime: '',
  endTime: '',
  recurrence: 'none',
  customDates: [],
  notes: '',
  reminder: false,
};
