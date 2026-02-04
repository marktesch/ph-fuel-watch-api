// server.js - Node.js API for Philippine Fuel Price Scraping
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for iOS app
app.use(cors());
app.use(express.json());

// In-memory cache for fuel prices
let cachedPrices = null;
let lastUpdated = null;

// Helper function to get next Tuesday
function getNextTuesday() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const daysUntilTuesday = dayOfWeek <= 2 ? 2 - dayOfWeek : 9 - dayOfWeek;
    
    const nextTuesday = new Date(now);
    nextTuesday.setDate(now.getDate() + daysUntilTuesday);
    nextTuesday.setHours(6, 0, 0, 0);
    
    return nextTuesday.toISOString();
}

// Scrape GMA News for fuel prices
async function scrapeGMANews() {
    try {
        const response = await axios.get('https://www.gmanetwork.com/news/money/economy/', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            timeout: 10000
        });
        
        const $ = cheerio.load(response.data);
        const prices = {
            diesel: 0,
            super: 0,
            premium: 0,
            premium98: 0
        };
        
        // Look for articles about fuel/oil price changes
        const articles = $('article').first().text().toLowerCase();
        
        // Extract price changes (this is a simplified example)
        // You'll need to customize this based on actual HTML structure
        const dieselMatch = articles.match(/diesel.*?([+-]?\d+\.?\d*)/i);
        const gasolineMatch = articles.match(/gasoline.*?([+-]?\d+\.?\d*)/i);
        
        if (dieselMatch) prices.diesel = parseFloat(dieselMatch[1]);
        if (gasolineMatch) {
            prices.super = parseFloat(gasolineMatch[1]);
            prices.premium = parseFloat(gasolineMatch[1]);
            prices.premium98 = parseFloat(gasolineMatch[1]);
        }
        
        return prices;
    } catch (error) {
        console.error('GMA scraping error:', error.message);
        return null;
    }
}

// Scrape Top Gear Philippines
async function scrapeTopGearPH() {
    try {
        const response = await axios.get('https://www.topgear.com.ph/tag/fuel-price', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            timeout: 10000
        });
        
        const $ = cheerio.load(response.data);
        const prices = {
            diesel: 0,
            super: 0,
            premium: 0,
            premium98: 0
        };
        
        // Look for latest article with fuel prices
        const latestArticle = $('.tease-text').first().text().toLowerCase();
        
        // Extract numbers (customize based on actual format)
        const dieselMatch = latestArticle.match(/diesel.*?([+-]?\d+\.?\d*)/i);
        const gasolineMatch = latestArticle.match(/gasoline.*?([+-]?\d+\.?\d*)/i);
        
        if (dieselMatch) prices.diesel = parseFloat(dieselMatch[1]);
        if (gasolineMatch) {
            prices.super = parseFloat(gasolineMatch[1]);
            prices.premium = parseFloat(gasolineMatch[1]);
            prices.premium98 = parseFloat(gasolineMatch[1]);
        }
        
        return prices;
    } catch (error) {
        console.error('Top Gear scraping error:', error.message);
        return null;
    }
}

// Try multiple sources
async function fetchLatestPrices() {
    console.log('Fetching latest fuel prices...');
    
    // Try GMA News first
    let prices = await scrapeGMANews();
    
    // If GMA fails, try Top Gear
    if (!prices || (prices.diesel === 0 && prices.super === 0)) {
        console.log('GMA failed, trying Top Gear...');
        prices = await scrapeTopGearPH();
    }
    
    // If all scraping fails, return sample data
    if (!prices || (prices.diesel === 0 && prices.super === 0)) {
        console.log('All scraping failed, using sample data');
        prices = {
            diesel: 1.60,
            super: 0.80,
            premium: 0.80,
            premium98: 0.80
        };
    }
    
    cachedPrices = {
        effectiveDate: getNextTuesday(),
        diesel: prices.diesel,
        super: prices.super,
        premium: prices.premium,
        premium98: prices.premium98
    };
    
    lastUpdated = new Date().toISOString();
    console.log('Prices updated:', cachedPrices);
    
    return cachedPrices;
}

// API Routes

// Health check
app.get('/', (req, res) => {
    res.json({
        status: 'OK',
        message: 'PH Fuel Watch API',
        version: '1.0.0',
        endpoints: {
            prices: '/api/fuel-prices',
            health: '/api/health'
        }
    });
});

// Get fuel prices
app.get('/api/fuel-prices', async (req, res) => {
    try {
        // If cache is older than 1 hour, refresh
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        if (!cachedPrices || !lastUpdated || new Date(lastUpdated) < oneHourAgo) {
            await fetchLatestPrices();
        }
        
        res.json({
            success: true,
            data: cachedPrices,
            lastUpdated: lastUpdated,
            source: 'web_scraping'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Force refresh prices
app.post('/api/fuel-prices/refresh', async (req, res) => {
    try {
        const prices = await fetchLatestPrices();
        res.json({
            success: true,
            data: prices,
            lastUpdated: lastUpdated
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        cachedPrices: cachedPrices !== null,
        lastUpdated: lastUpdated
    });
});

// Initialize cache on startup
fetchLatestPrices();

// Auto-refresh every 6 hours
setInterval(fetchLatestPrices, 6 * 60 * 60 * 1000);

app.listen(PORT, () => {
    console.log(`🚀 PH Fuel Watch API running on port ${PORT}`);
    console.log(`📊 Endpoints:`);
    console.log(`   GET  http://localhost:${PORT}/api/fuel-prices`);
    console.log(`   POST http://localhost:${PORT}/api/fuel-prices/refresh`);
    console.log(`   GET  http://localhost:${PORT}/api/health`);
});

module.exports = app;
