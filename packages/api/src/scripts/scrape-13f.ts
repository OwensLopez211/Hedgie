import dotenv from 'dotenv';
dotenv.config({ path: '../../../.env' });

import { scrapeAllManagers } from '../services/scraper/dataroma';
import { upsertManager, upsertHoldings } from '../db/portfolios';

async function main() {
  console.log('Starting 13F scraper...\n');

  try {
    const managers = await scrapeAllManagers();
    console.log(`\nScraped ${managers.length} managers\n`);

    for (const manager of managers) {
      console.log(`Saving ${manager.name} (${manager.holdings.length} holdings)...`);

      // Save manager to database
      const savedManager = await upsertManager({
        name: manager.name,
        fund_name: manager.fund_name,
        photo_url: undefined,
        bio: undefined,
        type: manager.type
      });

      // Save holdings
      await upsertHoldings(savedManager.id, manager.holdings);

      console.log(`  ✓ Saved ${manager.name}`);
    }

    console.log('\n✓ Scraping complete!');
  } catch (error) {
    console.error('Scraping failed:', error);
    process.exit(1);
  }
}

main();
