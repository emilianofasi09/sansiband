import type { Direction, FeedbackProfile, HeatLevel, Mode } from '../types';

const oneDecimal = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const rounded = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 });

export const decimal = (value: number): string => oneDecimal.format(value);
export const integer = (value: number): string => rounded.format(value);

export const meters = (value: number): string => `${decimal(value)} m`;
export const celsius = (value: number): string => `${decimal(value)} °C`;
export const percent = (value: number): string => `${integer(value)}%`;
export const metersSpeech = (value: number): string => `${decimal(value)} metri`;
export const celsiusSpeech = (value: number): string => `${decimal(value)} gradi`;

export const clock = (timestamp: number): string =>
  new Date(timestamp).toLocaleTimeString('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

export const timeShort = (timestamp: number): string =>
  new Date(timestamp).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

export const directionWord: Record<Direction, string> = {
  front: 'davanti',
  left: 'a sinistra',
  right: 'a destra',
  back: 'dietro',
};

export const modeLabel: Record<Mode, string> = {
  outdoor: 'Sport Outdoor',
  swim: 'Nuoto Libero',
};

export const heatLevelLabel: Record<HeatLevel, string> = {
  off: 'Spento',
  low: 'Basso',
  medium: 'Medio',
  high: 'Alto',
  auto: 'Automatico',
};

export const profileLabel: Record<FeedbackProfile, string> = {
  audio: 'Audio / Sintesi vocale',
  haptic: 'Vibrazione + LED',
  combined: 'Combinato',
};
