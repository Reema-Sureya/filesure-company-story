
export interface Filing {
  id: string;
  form: string;
  filed: string;
  financial_year: string | null;

  unit?: string;
  revenue?: number;
  profit?: number;

  name?: string;
  lender?: string;
  amount_inr?: number;
  raised_inr?: number;
  capital_inr?: number;
  shareholders?: number;
  shares?: number;
  directors?: string[];
  note?: string;
}

export interface CompanyData {
  note: string;
  company: string;
  filings: Filing[];
}
