export interface ScrapedHolding {
  ticker: string;
  company_name: string;
  shares: number;
  value_usd: number;
  weight_percent: number;
  filing_date: string;
}

export interface ScrapedManager {
  name: string;
  fund_name: string;
  type: 'hedge_fund' | 'politician';
  holdings: ScrapedHolding[];
}

// Dataroma manager identifiers (correct slugs from dataroma.com)
export const MANAGER_SLUGS: Record<string, { name: string; fund: string }> = {
  'SAM': { name: 'Michael Burry', fund: 'Scion Asset Management' },
  'psc': { name: 'Bill Ackman', fund: 'Pershing Square Capital' },
  'BRK': { name: 'Warren Buffett', fund: 'Berkshire Hathaway' },
  'him': { name: 'Li Lu', fund: 'Himalaya Capital' },
  'AM': { name: 'David Tepper', fund: 'Appaloosa Management' }
};
