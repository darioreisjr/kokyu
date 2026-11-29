import { getLeisureItemTypeDefinition } from '../constants/leisureItemTypes';
import type { LeisureItemType } from '../types/leisureItem.types';

const messageBySection = {
  hidden: 'Adicionado para depois.',
  library: 'Adicionado à Biblioteca.',
  places: 'Adicionado a Lugares & Passeios.',
  hobbies: 'Adicionado a Hobbies.',
} as const;

/**
 * Success message for the quick capture ("Guardar para depois"). Only
 * `unsorted` items stay in Para depois: picking a type in the dialog files the
 * item straight into its own section, so the message says where it went
 * instead of a fixed "Adicionado para depois." the list then contradicts.
 */
export function quickCaptureSuccessMessage(type: LeisureItemType): string {
  return messageBySection[getLeisureItemTypeDefinition(type).section];
}
