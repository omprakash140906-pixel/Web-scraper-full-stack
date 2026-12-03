
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const dns = require('dns').promises;
const ipaddr = require('ipaddr.js');

const ScrapedData = require('../models/ScrapedData');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Validate URL and prevent requests to private networks
async function validateURL(value) {
  let parsed;

  try {
    parsed = new URL(value);
  } catch {
    throw new Error('Invalid website URL');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are allowed');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs containing credentials are not allowed');
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '');

  if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
    throw new Error('Local addresses are not allowed');
  }

  const addresses = await dns.lookup(hostname, {
    all: true,
    verbatim: true
  });

  if (!addresses.length) {
    throw new Error('Website address could not be resolved');
  }

  for (const item of addresses) {
    const address = ipaddr.parse(item.address);

    if (address.range() !== 'unicast') {
      throw new Error('Private or reserved network addresses are not allowed');
    }
  }

  return parsed;
}

// SCRAPE WEBSITE
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({
        message: 'Website URL is required'
      });
    }

    const parsedURL = await validateURL(url.trim());

    
const response = await axios.get(parsedURL.href, {
  timeout: 15000,
  maxRedirects: 5,
  maxContentLength: 2 * 1024 * 1024,
  responseType: 'text',
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; WebScraperMiniProject/1.0)'
  }
});


    const contentType = response.headers['content-type'] || '';

    if (!contentType.toLowerCase().includes('text/html')) {
      return res.status(400).json({
        message: 'The provided URL does not return HTML content'
      });
    }

    const $ = cheerio.load(response.data);

    // Extract title
    const pageTitle = $('title').first().text().trim() || 'Untitled';

    // Extract headings
    const headings = [];

    $('h1, h2, h3').each((index, element) => {
      const text = $(element).text().trim();

      if (text) {
        headings.push(text);
      }
    });

    // Extract links
    const links = [];

    $('a[href]').each((index, element) => {
      if (links.length >= 100) return;

      const text = $(element).text().trim();
      const href = $(element).attr('href');

      try {
        const absoluteURL = new URL(href, parsedURL.href);

        if (
          ['http:', 'https:'].includes(absoluteURL.protocol)
        ) {
          links.push({
            text: text || 'Untitled Link',
            url: absoluteURL.href
          });
        }
      } catch {
        // Ignore invalid links
      }
    });

    // Save scraped information
    const scrapedRecord = await ScrapedData.create({
      user: req.user.id,
      url: parsedURL.href,
      pageTitle,
      headings,
      links
    });

    res.status(201).json({
      message: 'Website scraped successfully',
      data: scrapedRecord
    });

  } catch (error) {
  console.error('Scraping error:', {
    message: error.message,
    code: error.code,
    status: error.response?.status
  });

  if (error.code === 'ECONNRESET') {
    return res.status(502).json({
      message: 'Connection was reset by the target website. Please try another URL.'
    });
  }

  if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
    return res.status(504).json({
      message: 'Website took too long to respond.'
    });
  }

  res.status(500).json({
    message: 'Unable to scrape website',
    error: error.message
  });
}
});

module.exports = router;
