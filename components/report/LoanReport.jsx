'use client';

import { changeAnswers } from '../start/useAnswers';
import BudgetSplit from './BudgetSplit';
import KeyNumbers from './KeyNumbers';
import Payments from './Payments';
import ReportFrame from './ReportFrame';
import SalesCheck from './SalesCheck';

export default function LoanReport() {
  return (
    <ReportFrame otherPage={{ href: '/report/area', label: 'nav_area' }}>
      {(answers, plan) => (
        <>
          <KeyNumbers plan={plan} />
          <SalesCheck answers={answers} change={changeAnswers} plan={plan} />
          <Payments plan={plan} change={changeAnswers} />
          <BudgetSplit category={answers.category} plan={plan} />
        </>
      )}
    </ReportFrame>
  );
}
