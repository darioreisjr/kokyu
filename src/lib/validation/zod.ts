import { config } from 'zod/mini';
import en from 'zod/v4/locales/en.js';

/**
 * The project's single zod entry point: `zod/mini` (functional API, about
 * a third of classic zod's weight in every bundle that validates a form)
 * with the same English default messages classic zod used, so any error a
 * schema doesn't word itself reads exactly as before.
 *
 * Use as `import * as z from '@/lib/validation/zod'`, never from 'zod'
 * directly (ESLint enforces it). Members are re-exported one by one on
 * purpose: re-exporting a `* as z` namespace object would make bundlers
 * keep all of it — every locale zod ships included.
 */
config(en());

export * from 'zod/mini';
