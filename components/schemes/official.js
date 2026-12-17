import { formatRupees } from '../formatRupees';

// Pages where the user can check each scheme. Opened and read on 17 Dec 2026, except SBI:
// its site did not open for us, so those terms were read from a search result.
export const OFFICIAL_PAGES = {
  nsfdc: 'https://nsfdc.nic.in/faqs',
  mudra: 'https://sbi.bank.in/web/business/sme/sme-government-schemes/pmmy',
  pmegp: 'https://pmegp.msme.gov.in/',
};

// Adds who runs it, because "Term Loan Scheme" alone does not say that.
export const schemeName = ({ id, name }) => (id === 'nsfdc' ? `NSFDC ${name}` : name);

// NSFDC: the whole family's income for one year, from 7 January 2026.
export const NSFDC_INCOME_LIMIT = formatRupees(500000);
