import { ptBR } from '@mui/x-date-pickers/locales';

/**
 * Portuguese texts for the MUI X date/time pickers. `adapterLocale` only
 * formats the dates; the pickers' own texts ("Escolha uma data", and the
 * Dia/Mês/Ano section names screen readers announce) come from `localeText`.
 * Shared by `app/providers.tsx` and `test/test-utils.tsx` so the tests see the
 * same labels as the app. Only `ptBR` is imported: the package declares no
 * side effects, so the other locales are dropped from the bundle.
 */
export const PICKERS_LOCALE_TEXT = ptBR.components.MuiLocalizationProvider.defaultProps.localeText;
