'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';

// The phone's own menu: it never covers the page by mistake, and it works with a keyboard.
export default function ExamplePicker({ examples, onChoose }) {
  const { t } = useLanguage('screens');
  return (
    <select
      value="" aria-label={t('try_example')}
      onChange={(event) => onChoose(examples.find((example) => example.id === event.target.value))}
    >
      <option value="" disabled>{t('try_example')}</option>
      {examples.map(({ id, inputs, village }) => (
        <option key={id} value={id}>
          {t(`shop_${inputs.category}`)}, {village.name}, {formatRupees(inputs.margin)}
        </option>
      ))}
    </select>
  );
}
