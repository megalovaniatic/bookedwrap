import { policy } from '../data/policy.js';
import { header, mountHeader } from '../ui/header.js';

export default {
  title: 'Política de privacidad',
  nav: '',
  html: () => `${header({ title: 'Política de privacidad', view: 'muralla', lines: 2, max: 110 })}<div class="hoja"><div class="politica">${policy()}</div></div>`,
  mount: mountHeader,
};
