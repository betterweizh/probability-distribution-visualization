import type { LocaleBundle } from '../../types';
import { bivariate } from './bivariate';
import { continuous } from './continuous';
import { discrete } from './discrete';
import { relationships } from './relationships';
import { ui } from './ui';

export const en: LocaleBundle = {
  languageName: 'English',
  ui,
  distributions: { ...discrete, ...continuous, ...bivariate },
  relationships,
};
