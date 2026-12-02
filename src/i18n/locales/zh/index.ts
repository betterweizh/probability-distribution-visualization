import type { LocaleBundle } from '../../types';
import { bivariate } from './bivariate';
import { continuous } from './continuous';
import { discrete } from './discrete';
import { relationships } from './relationships';
import { texPhrases } from './texPhrases';
import { ui } from './ui';

export const zh: LocaleBundle = {
  languageName: '简体中文',
  ui,
  distributions: { ...discrete, ...continuous, ...bivariate },
  relationships,
  texPhrases,
};
