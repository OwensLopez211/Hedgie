import axios from 'axios';
import * as cheerio from 'cheerio';
import { ScrapedHolding, ScrapedManager, MANAGER_SLUGS } from './types';

const DATAROMA_BASE_URL = 'https://www.dataroma.com/m/holdings.php';

// User agent to avoid being blocked
const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

export async function scrapeManagerHoldings(slug: string): Promise<ScrapedManager | null> {
  const managerInfo = MANAGER_SLUGS[slug];
  if (!managerInfo) {
    console.error(`Unknown manager slug: ${slug}`);
    return null;
  }

  try {
    const url = `${DATAROMA_BASE_URL}?m=${slug}`;
    const response = await axios.get(url, { headers });
    const $ = cheerio.load(response.data);

    const holdings: ScrapedHolding[] = [];

    // Parse the holdings table
    // Dataroma table structure: History, Stock, % of Portfolio, Activity, Shares, Reported Price, Value, ...
    $('#grid tbody tr').each((_, row) => {
      const cells = $(row).find('td');
      if (cells.length < 7) return;

      // cells[0] = History icon
      // cells[1] = Stock (ticker + company in span)
      // cells[2] = % of Portfolio
      // cells[3] = Recent Activity
      // cells[4] = Shares
      // cells[5] = Reported Price
      // cells[6] = Value

      const stockCell = $(cells[1]);
      const stockLink = stockCell.find('a');

      // Ticker is the text directly in <a>, company name is in <span>
      const fullText = stockLink.text();
      const companySpan = stockLink.find('span').text().trim();
      const ticker = fullText.replace(companySpan, '').trim();
      // Remove leading " - " from company name
      const companyName = companySpan.replace(/^[\s-]+/, '').trim();

      const weightText = $(cells[2]).text().trim();
      const weight = parseFloat(weightText.replace('%', '')) || 0;

      const sharesText = $(cells[4]).text().trim();
      const shares = parseShares(sharesText);

      const valueText = $(cells[6]).text().trim();
      const value = parseValue(valueText);

      if (ticker && ticker.length <= 5 && ticker.match(/^[A-Z]+$/)) {
        holdings.push({
          ticker,
          company_name: companyName || ticker,
          shares,
          value_usd: value,
          weight_percent: weight,
          filing_date: new Date().toISOString().split('T')[0]
        });
      }
    });

    return {
      name: managerInfo.name,
      fund_name: managerInfo.fund,
      type: 'hedge_fund',
      holdings
    };
  } catch (error) {
    console.error(`Error scraping ${slug}:`, error);
    return null;
  }
}

export async function scrapeAllManagers(): Promise<ScrapedManager[]> {
  const managers: ScrapedManager[] = [];

  for (const slug of Object.keys(MANAGER_SLUGS)) {
    console.log(`Scraping ${MANAGER_SLUGS[slug].name}...`);
    const manager = await scrapeManagerHoldings(slug);
    if (manager) {
      managers.push(manager);
    }
    // Delay between requests to be respectful
    await delay(1000);
  }

  return managers;
}

function parseValue(text: string): number {
  // Parse values like "$1,234,567" or "$1.23B" or "$456M"
  const cleaned = text.replace(/[$,]/g, '').trim();

  if (cleaned.endsWith('B')) {
    return parseFloat(cleaned) * 1_000_000_000;
  }
  if (cleaned.endsWith('M')) {
    return parseFloat(cleaned) * 1_000_000;
  }
  if (cleaned.endsWith('K')) {
    return parseFloat(cleaned) * 1_000;
  }

  return parseFloat(cleaned) || 0;
}

function parseShares(text: string): number {
  // Parse shares like "1,234,567" or "1.23M"
  const cleaned = text.replace(/,/g, '').trim();

  if (cleaned.endsWith('M')) {
    return Math.round(parseFloat(cleaned) * 1_000_000);
  }
  if (cleaned.endsWith('K')) {
    return Math.round(parseFloat(cleaned) * 1_000);
  }

  return parseInt(cleaned, 10) || 0;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
