import { formatRupees } from '../formatRupees';
import { readNumber } from './answers';
import styles from './Questions.module.css';

const LONGEST_NUMBER = 9;

// The amount is repeated with commas, because 100000 and 1000000 look alike.
export default function NumberField({ label, value, onChange, isMoney = true }) {
  return (
    <label className={styles.field}>
      {label}
      <span className={styles.number}>
        <input
          className={styles.box} inputMode="numeric" autoComplete="off" maxLength={LONGEST_NUMBER}
          value={value ?? ''} onChange={(event) => onChange(readNumber(event.target.value))}
        />
        {isMoney && value !== undefined && <output>{formatRupees(value)}</output>}
      </span>
    </label>
  );
}
