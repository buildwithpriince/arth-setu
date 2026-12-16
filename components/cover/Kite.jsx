import styles from './Kite.module.css';

// The kite is the loan. status is 'comfortable', 'tight' or 'not_affordable'.
// The picture is hidden from screen readers, because the words beside it say the same.
export default function Kite({ status }) {
  return (
    <div className={`${styles.scene} ${styles[status]}`} aria-hidden="true">
      <div className={styles.farRoof} />
      <div className={styles.roof} />
      <div className={styles.string} />
      <svg className={styles.kite} viewBox="-55 -68 110 156">
        <path d="M0 -62L50 0L0 62L-50 0Z" fill="var(--kite-yellow)" />
        <path d="M0 -62L50 0H-50Z" fill="var(--kite-purple)" />
        <path d="M0 -62V62M-50 0Q0 -44 50 0" fill="none" stroke="var(--ink)" strokeWidth="3" />
        <path d="M0 58L-16 84H16Z" fill="var(--kite-purple)" />
      </svg>
      <svg className={styles.person} viewBox="-20 -72 50 74">
        <circle cy="-58" r="10" fill="var(--ink)" />
        <path d="M-11 -18Q-13 -46 0 -46Q13 -46 11 -18Z" fill="#fff" />
        <path
          d="M4 -40L24 -56M-5 -18L-8 -3M5 -18L8 -3"
          stroke="var(--ink)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
