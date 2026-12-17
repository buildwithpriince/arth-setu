'use client';

import { useEffect, useRef, useState } from 'react';
import { person, plainShop } from '../art/drawings';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';

const QUARTERS_PER_YEAR = 4;
const SMALL_SCREEN = 640;

// Every size in the picture, worked out once from its width.
function measure(width, schedule) {
  const small = width < SMALL_SCREEN;
  const height = small ? 300 : 370;
  const deck = small ? 128 : 158;
  const bank = small ? 46 : Math.max(110, width * 0.1);
  const step = (width - 2 * bank) / schedule.length;
  const biggest = Math.max(...schedule.map((row) => row.payment));
  const scale = (height - deck - (small ? 72 : 92)) / biggest;
  return { width, small, height, deck, bank, step, scale, pillar: Math.min(step * 0.62, 46) };
}

// The land is high under the small interest-only payments, so their pillars stand on it.
function leftBank({ height, deck, bank, step, scale }, schedule) {
  const early = schedule.filter((row) => row.phase === 'interest_only');
  const steps = early.map((row, i) => `V${deck + 7 + row.payment * scale}H${bank + step * (i + 1)}`);
  const end = bank + step * early.length;
  return `M0 ${height}V${deck}H${bank}${steps.join('')}L${end + step * 1.5} ${height}Z`;
}

function Pillar({ row, index, size, chosen }) {
  const { deck, bank, step, scale, pillar, height } = size;
  const x = bank + step * (index + 0.5) - pillar / 2;
  const interest = row.payment ? row.interest * scale : 0;
  const payback = row.principal * scale;
  return (
    <g data-payment={index} style={{ cursor: 'pointer' }}>
      <rect x={bank + step * index} y={deck} width={step} height={height - deck} fill="transparent" />
      <rect x={x} y={deck + 9} width={pillar} height={interest} fill="var(--interest)" />
      <rect x={x} y={deck + 9 + interest} width={pillar} height={payback} fill="var(--payback)" />
      {chosen && (
        <rect
          x={x - 3} y={deck + 6} width={pillar + 6} height={interest + payback + 6}
          rx="3" fill="none" stroke="var(--ink)" strokeWidth="3"
        />
      )}
    </g>
  );
}

function Walker({ size, x, label }) {
  const { small, deck, bank, width } = size;
  const labelWidth = label.length * (small ? 9 : 10.6) + 24;
  const left = Math.max(x - labelWidth / 2, small ? 6 : bank / 2 + 52);
  const labelX = Math.min(left, width - labelWidth - 6);
  const top = deck - (small ? 104 : 112);
  return (
    <>
      <g transform={`translate(${x} ${deck - 42}) scale(.72)`}>
        <path d="M-7 44V58M7 44V58" stroke="var(--ink)" strokeWidth="7" />
        <g dangerouslySetInnerHTML={{ __html: person(0, 0, '#d4572f') }} />
      </g>
      <rect x={labelX} y={top} width={labelWidth} height="36" rx="9" fill="var(--ink)" />
      <path d={`M${x - 8} ${top + 35}h16l-8 9Z`} fill="var(--ink)" />
      <text
        x={labelX + labelWidth / 2} y={top + 24} textAnchor="middle"
        fontSize={small ? 15 : 18} fontWeight="700" fill="#fff"
      >
        {label}
      </text>
    </>
  );
}

function Scenery({ size, schedule }) {
  const { width, height, deck, bank, step, small } = size;
  const water = deck + (height - deck) * 0.35;
  const flag = deck - (small ? 56 : 84);
  return (
    <>
      <path
        d={`M0 ${deck}Q${width * 0.2} ${deck - 60} ${width * 0.42} ${deck - 18}T${width * 0.8} ${deck - 26}T${width} ${deck - 20}V${height}H0Z`}
        fill="#c4dfc9"
      />
      <rect y={water} width={width} height={height} fill="var(--water)" />
      <path d={leftBank(size, schedule)} fill="#c9a675" />
      <path d={`M${width} ${height}V${deck}H${width - bank}L${width - bank - step * 1.5} ${height}Z`} fill="#c9a675" />
      <path d={`M0 ${deck}H${width}V${deck + 9}H0Z`} fill="#6fa37a" />
      <path d={`M${width - bank / 2} ${deck}V${flag}`} stroke="var(--ink)" strokeWidth="4" />
      <path d={`M${width - bank / 2} ${flag}l${small ? -26 : -46} 13l${small ? 26 : 46} 13Z`} fill="#d4572f" />
      <g
        transform={`translate(${small ? 2 : bank / 2 - 46} ${deck}) scale(${small ? 0.2 : 0.42})`}
        dangerouslySetInnerHTML={{ __html: plainShop(1) }}
      />
    </>
  );
}

// "Setu" means bridge. Each pillar is one payment, and the flag is the end of the loan.
export default function LoanBridge({ schedule, chosen, onChoose }) {
  const { t } = useLanguage('screens');
  const box = useRef(null);
  const [width, setWidth] = useState(1200);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(300, entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const size = measure(width, schedule);
  const { height, deck, bank, step, small } = size;
  const left = schedule[chosen].closing;
  const label = left ? t('left_to_pay', { amount: formatRupees(left) }) : t('loan_finished');
  const pick = (event) => {
    const pillar = event.target.closest('[data-payment]');
    if (pillar) onChoose(Number(pillar.dataset.payment));
  };

  return (
    <div ref={box}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ display: 'block' }} aria-hidden="true" onClick={pick}>
        <Scenery size={size} schedule={schedule} />
        {schedule.map((row, i) => (
          <Pillar key={row.quarter} row={row} index={i} size={size} chosen={i === chosen} />
        ))}
        <path d={`M${bank - 6} ${deck + 4.5}H${width - bank + 6}`} stroke="var(--deep)" strokeWidth="9" />
        <path d={`M${bank} ${deck - 18}H${width - bank}`} stroke="var(--deep)" strokeWidth="2.5" />
        {Array.from({ length: schedule.length / QUARTERS_PER_YEAR }, (_, year) => (
          <text
            key={year} x={bank + step * (year * QUARTERS_PER_YEAR + 2)} y={height - 16}
            textAnchor="middle" fontSize={small ? 15 : 18} fontWeight="700" fill="var(--deep)"
          >
            {small && year > 0 ? year + 1 : t('year', { number: year + 1 })}
          </text>
        ))}
        <Walker size={size} x={bank + step * (chosen + 0.5)} label={label} />
      </svg>
    </div>
  );
}
