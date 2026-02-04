# PH Fuel Watch API

Backend API that scrapes Philippine fuel price announcements and provides real-time data for the iOS app.

## 🚀 Features

- **Auto-scraping** from GMA News and Top Gear Philippines
- **Caching** with 1-hour refresh intervals
- **RESTful API** endpoints for easy integration
- **CORS enabled** for iOS app access
- **Next Tuesday calculation** for price effective dates
- **Fallback system** if scraping fails

## 📡 API Endpoints

### Get Fuel Prices
```
GET /api/fuel-prices
```

**Response:**
```json
{
  "success": true,
  "data": {
    "effectiveDate": "2026-02-10T06:00:00.000Z",
    "diesel": 1.60,
    "super": 0.80,
    "premium": 0.80,
    "premium98": 0.80
  },
  "lastUpdated": "2026-02-04T10:30:00.000Z",
  "source": "web_scraping"
}
```

### Force Refresh
```
POST /api/fuel-prices/refresh
```

### Health Check
```
GET /api/health
```

## 🛠️ Local Setup

1. **Install dependencies:**
```bash
cd fuel-api
npm install
```

2. **Start the server:**
```bash
npm start
```

3. **Test the API:**
```bash
curl http://localhost:3000/api/fuel-prices
```

## ☁️ Deploy to Vercel (Free!)

Vercel offers free hosting perfect for this API.

### Quick Deploy

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
cd fuel-api
vercel
```

3. **Follow prompts:**
   - Login with GitHub/GitLab/Email
   - Confirm project settings
   - Get your live URL (e.g., `https://ph-fuel-watch.vercel.app`)

4. **Update iOS app** with your new API URL!

### Deploy via GitHub

1. Push this folder to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your GitHub repo
5. Click "Deploy"
6. Done! ✅

## 🔄 Alternative: Deploy to Railway

Railway is another free option:

1. Go to [railway.app](https://railway.app)
2. Click "Start a New Project"
3. Connect GitHub repo or upload files
4. Railway auto-detects Node.js
5. Click "Deploy"
6. Get your URL from the dashboard

## 🔧 How the Scraping Works

The API tries to scrape fuel price data in this order:

1. **GMA News** (`gmanetwork.com/news/money/economy`)
2. **Top Gear PH** (`topgear.com.ph/tag/fuel-price`)
3. **Fallback** to sample data if both fail

**Scraping logic:**
- Looks for keywords: "diesel", "gasoline", "fuel price"
- Extracts numeric values (price changes)
- Caches results for 1 hour
- Auto-refreshes every 6 hours

**Note:** Web scraping may break if websites change their HTML structure. You may need to update the selectors in `server.js`.

## 📝 Customizing Scrapers

To improve scraping accuracy, update these functions in `server.js`:

### For GMA News:
```javascript
async function scrapeGMANews() {
    // Update CSS selectors based on actual HTML
    const articles = $('.article-content').first().text();
    // Customize regex patterns for price extraction
}
```

### For Top Gear PH:
```javascript
async function scrapeTopGearPH() {
    // Update CSS selectors
    const latestArticle = $('.article-title').first().text();
    // Customize regex patterns
}
```

### Add More Sources:
```javascript
async function scrapePhilstar() {
    // Add new scraper function
}

// Then add to fetchLatestPrices():
if (!prices) {
    prices = await scrapePhilstar();
}
```

## 🔒 Environment Variables

You can add these optional variables:

```bash
PORT=3000                    # Server port
NODE_ENV=production          # Environment
CACHE_DURATION=3600          # Cache time in seconds
```

Create a `.env` file:
```
PORT=3000
```

## 🧪 Testing

**Test scraping locally:**
```bash
node test-scraper.js
```

**Test with curl:**
```bash
# Get prices
curl http://localhost:3000/api/fuel-prices

# Force refresh
curl -X POST http://localhost:3000/api/fuel-prices/refresh

# Health check
curl http://localhost:3000/api/health
```

## 📱 iOS App Integration

Once deployed, update your iOS app with the API URL:

```swift
guard let url = URL(string: "https://your-api.vercel.app/api/fuel-prices") else {
    return
}
```

## ⚠️ Important Notes

**Scraping Limitations:**
- Websites may block repeated requests
- HTML structure changes require code updates
- Rate limiting may apply
- Not 100% reliable during website maintenance

**Best Practices:**
- Monitor your API logs
- Set up error notifications
- Have a manual update backup
- Consider adding more scraping sources

**Legal:**
- Web scraping is for personal/educational use
- Respect robots.txt
- Don't overload target servers
- Consider reaching out to news sites for official data access

## 🆘 Troubleshooting

**API returns sample data:**
- Check if websites are accessible
- Verify scraping selectors are correct
- Look at server logs for errors

**Deployment fails:**
- Ensure `package.json` is correct
- Check Node.js version (18+)
- Verify all files are uploaded

**CORS errors in iOS app:**
- Make sure CORS is enabled in `server.js`
- Check API URL is correct (https)

## 📈 Monitoring

**Free monitoring options:**
- Vercel Dashboard (built-in analytics)
- UptimeRobot (uptime monitoring)
- Better Stack (logging)

## 🎯 Future Enhancements

- [ ] Add more news sources
- [ ] Implement proper error notifications
- [ ] Add cron job for Monday evening scraping
- [ ] Store historical price data
- [ ] Add GraphQL support
- [ ] Implement authentication
- [ ] Add webhook notifications

## 📄 License

MIT License - Free to use and modify

---

Need help deploying? Just ask! 🚀
