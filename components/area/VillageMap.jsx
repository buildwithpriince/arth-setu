import styles from './Area.module.css';

const PX_PER_KM = 20.5;
const CENTRE = { x: 310, y: 235 };

function Ring({ km, colour, fill }) {
  return (
    <>
      <circle cx={CENTRE.x} cy={CENTRE.y} r={km * PX_PER_KM} fill={fill} stroke={colour} strokeWidth="2.5" strokeDasharray="9 7" />
      <text x={CENTRE.x} y={CENTRE.y + km * PX_PER_KM - 8} textAnchor="middle" fontSize="16" fontWeight="700" fill={colour}>
        {km} km
      </text>
    </>
  );
}

const xOf = (dot) => CENTRE.x + dot.east * PX_PER_KM;
const yOf = (dot) => CENTRE.y - dot.north * PX_PER_KM;

// Hidden from screen readers, because the facts beside it say the same in words.
export default function VillageMap({ area }) {
  return (
    <svg className={styles.map} viewBox="0 0 620 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Ring km={10} colour="var(--brand)" fill="#f5f2eb" />
      <Ring km={5} colour="var(--tight)" fill="#fef3c7" />
      {area.dots.map((dot) => (
        <circle key={dot.code} cx={xOf(dot)} cy={yOf(dot)} r={dot.near ? 4.5 : 3} fill={dot.near ? 'var(--brand)' : '#9bb8a0'} />
      ))}
      {/* Names come after all dots, so no dot covers a name. */}
      {area.dots.filter((dot) => dot.label).map((dot) => (
        <text key={dot.code} x={xOf(dot) + 8} y={yOf(dot) + 5} className={styles.villageName}>{dot.label}</text>
      ))}
      <circle cx={CENTRE.x} cy={CENTRE.y} r="9" fill="var(--bad)" stroke="#fff" strokeWidth="3" />
      <text x={CENTRE.x} y={CENTRE.y + 30} textAnchor="middle" className={styles.centreName}>{area.name}</text>
    </svg>
  );
}
