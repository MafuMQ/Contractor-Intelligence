import express from 'express';
import cors from 'cors';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

// Initialize Firebase Admin
let db;
try {
  let serviceAccount;
  
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    // If deployed, read the JSON string from an environment variable
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    console.log('✅ Found FIREBASE_SERVICE_ACCOUNT environment variable');
  } else {
    // If local, read from the service-account.json file
    serviceAccount = JSON.parse(fs.readFileSync('./service-account.json', 'utf8'));
  }
  
  initializeApp({
    credential: cert(serviceAccount)
  });
  db = getFirestore();
  console.log('✅ Firebase Admin initialized');
} catch (error) {
  console.error('❌ Failed to initialize Firebase Admin. Please ensure FIREBASE_SERVICE_ACCOUNT env var or service-account.json exists.', error.message);
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3001;

const BASE_URL = 'https://easytenders.co.za/tenders';

/**
 * POST /scrape
 * Body: { provinces: ['gauteng'], industries: ['civil', 'construction-and-skilled-trades'] }
 * 
 * Builds URLs from the user's preferences, fetches the listing pages, 
 * parses tender cards, and upserts them into the tender_alerts table.
 */
app.post('/scrape', async (req, res) => {
  const { provinces = ['all'], industries = ['any'] } = req.body;
  
  console.log(`\n🔍 Scrape request received`);
  console.log(`   Provinces: ${provinces.join(', ')}`);
  console.log(`   Industries: ${industries.join(', ')}`);

  const allTenders = [];

  try {
    // Build a URL for each province+industry combination
    for (const province of provinces) {
      for (const industry of industries) {
        const url = `${BASE_URL}?province=${province}&industry=${industry}&status=open-tenders&filter=1`;
        console.log(`   Fetching: ${url}`);
        
        try {
          const { data: html } = await axios.get(url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            timeout: 15000
          });

          const $ = cheerio.load(html);
          
          // Each tender card
          $('.tender-listing .card.tender').each((_, el) => {
            const card = $(el);
            const link = card.find('a[data-id]');
            
            const detailUrl = link.attr('href') || '';
            const easytendersId = link.attr('data-id') || '';
            const company = card.find('.font-weight-bold.text-primary').text().trim();
            const title = card.find('.text-dark.font-size-14').text().trim();
            const closingDateText = card.find('.closing-date').text().trim();
            const tenderNumber = card.find('.side-col .font-weight-bold.font-size-13').text().trim();
            const provinceBadge = card.find('.badge-pill.badge-info').text().trim();

            if (!easytendersId || !title) return; // Skip empty/ad cards

            // Parse closing date from text like "Closing Thursday, 23 Jul 2026 12:00PM"
            let closingDate = null;
            const dateMatch = closingDateText.match(/Closing\s+\w+,\s+(.+)/i);
            if (dateMatch) {
              const parsed = new Date(dateMatch[1]);
              if (!isNaN(parsed.valueOf())) {
                closingDate = parsed.toISOString();
              }
            }

            allTenders.push({
              easytenders_id: easytendersId,
              title,
              company,
              tender_number: tenderNumber,
              closing_date_text: closingDateText,
              closing_date: closingDate,
              province: provinceBadge,
              detail_url: detailUrl,
              industry: industry === 'any' ? null : industry,
              source: 'easytenders'
            });
          });

          console.log(`   ✅ Found ${allTenders.length} tenders so far`);
        } catch (fetchErr) {
          console.error(`   ❌ Failed to fetch ${url}: ${fetchErr.message}`);
        }
      }
    }

    if (allTenders.length === 0) {
      return res.json({ success: true, message: 'No tenders found for the given filters.', count: 0 });
    }

    // Deduplicate by easytenders_id
    const unique = [...new Map(allTenders.map(t => [t.easytenders_id, t])).values()];
    console.log(`\n📦 ${unique.length} unique tenders to upsert`);

    // Upsert into tender_alerts
    let insertedCount = 0;
    const batch = db.batch();
    const alertsRef = db.collection('tender_alerts');
    
    for (const tender of unique) {
      // Check if already exists
      const snapshot = await alertsRef.where('easytenders_id', '==', tender.easytenders_id).limit(1).get();

      if (!snapshot.empty) {
        // Update closing date if it changed
        const docId = snapshot.docs[0].id;
        batch.update(alertsRef.doc(docId), {
          closing_date: tender.closing_date,
          closing_date_text: tender.closing_date_text,
          updated_at: FieldValue.serverTimestamp()
        });
      } else {
        // Insert new
        const newRef = alertsRef.doc();
        batch.set(newRef, {
          title: tender.title,
          company: tender.company,
          tender_number: tender.tender_number,
          closing_date: tender.closing_date,
          closing_date_text: tender.closing_date_text,
          province: tender.province,
          detail_url: tender.detail_url,
          industry: tender.industry,
          easytenders_id: tender.easytenders_id,
          source: 'easytenders',
          is_saved: false,
          created_at: FieldValue.serverTimestamp(),
          updated_at: FieldValue.serverTimestamp()
        });
        insertedCount++;
      }
    }
    
    await batch.commit();

    console.log(`✅ Scrape complete: ${insertedCount} new, ${unique.length - insertedCount} updated`);
    res.json({ success: true, count: unique.length, inserted: insertedCount, updated: unique.length - insertedCount });

  } catch (err) {
    console.error('❌ Scrape failed:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /scrape/detail
 * Body: { url: 'https://easytenders.co.za/tenders/some-tender-slug' }
 * 
 * Fetches the individual tender page and extracts detailed information
 * including document URLs (NOT the documents themselves).
 */
app.post('/scrape/detail', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  console.log(`\n🔍 Detail scrape: ${url}`);

  try {
    const { data: html } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 15000
    });

    const $ = cheerio.load(html);

    // Extract details from the tab content
    const detailsHtml = $('[id^="details-"]').html() || '';
    
    // Parse key-value pairs from the details section
    const extract = (label) => {
      const regex = new RegExp(`<strong>${label}:?<\\/strong>\\s*(.+?)(?:<br>|<\\/p>|$)`, 'is');
      const match = detailsHtml.match(regex);
      return match ? cheerio.load(match[1]).text().trim() : null;
    };

    const details = {
      rfp_code: extract('Request for Proposal') || extract('Tender No') || extract('RFQ'),
      department: extract('Department'),
      bid_description: extract('Bid Description'),
      location: extract('Place where goods, works or services are required'),
      opening_date: extract('Opening Date'),
      closing_date: extract('Closing Date'),
      contact_person: extract('Enquiries/Contact Person'),
      briefing_session: extract('Briefing Session'),
      special_conditions: extract('Special Conditions'),
    };

    // Extract documents from list-group
    const documents = [];
    $('.list-group.list-group-flush a.tender-document').each((_, el) => {
      const a = $(el);
      documents.push({
        name: a.attr('data-title') || a.find('.document-title').text().trim(),
        url: a.attr('href'),
        size: a.find('.badge.badge-light').text().trim() || null
      });
    });

    // Extract source link
    const sourceLink = $('[id^="source-"] a.btn').attr('href') || null;

    console.log(`   ✅ Extracted ${documents.length} document(s)`);
    res.json({ success: true, details, documents, sourceLink });

  } catch (err) {
    console.error('❌ Detail scrape failed:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/proxy/fetch', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000 });
    const contentType = response.headers['content-type'] || '';
    
    if (contentType.includes('text/html')) {
      // It's a webpage, parse text
      const $ = cheerio.load(response.data);
      $('script, style, nav, footer, header').remove();
      const text = $('body').text().replace(/\s+/g, ' ').trim();
      res.json({ success: true, type: 'text', content: text });
    } else {
      // It's a file (PDF, etc), return base64
      const base64 = Buffer.from(response.data, 'binary').toString('base64');
      res.json({ success: true, type: 'file', mimeType: contentType, base64 });
    }
  } catch (err) {
    console.error('❌ Proxy fetch failed:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'contractor-intelligence-scraper' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Scraper service running on http://localhost:${PORT}`);
  console.log(`   POST /scrape         - Scrape tender listings`);
  console.log(`   POST /scrape/detail  - Scrape individual tender details`);
  console.log(`   GET  /health         - Health check\n`);
});

export default app;
