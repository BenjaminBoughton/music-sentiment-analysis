# Migration Guide: Python → Node.js

## What Changed

### Backend
- **Flask** → **Express.js**
- **lyricsgenius** → Direct Axios + Cheerio scraping (same as Python version)
- **Hugging Face Transformers (Python)** → **Transformers.js (@xenova/transformers)**

### Frontend
- **No changes!** Same HTML, CSS, and JavaScript
- API endpoint changed from `/analyze` to `/api/analyze`

### Deployment
- **Python**: Render, Railway, PythonAnywhere
- **Node.js**: Vercel, Netlify, Railway (all work great)

## Key Differences

### Emotion Detection

**Important**: The Node.js version uses a simpler emotion detection model as a starting point. The exact j-hartmann/emotion-english-distilroberta-base model isn't available in Transformers.js yet.

**Current approach:**
- Uses sentiment analysis (positive/negative)
- Maps sentiment scores to 7 emotions heuristically
- Works for demo/MVP purposes

**To improve:**
1. Add keyword-based emotion detection
2. Use multiple classifier models
3. Implement a custom emotion mapping algorithm
4. Wait for more emotion models to be ported to Transformers.js

### Performance

**Python version:**
- Faster emotion detection (native PyTorch)
- Larger memory footprint
- Model downloads to disk

**Node.js version:**
- Slightly slower emotion detection
- Smaller memory footprint
- Model caches via Transformers.js
- Better for serverless (Vercel)

## Setup Instructions

### 1. Install Dependencies

```bash
cd music-sentiment-analysis-nodejs
npm install
```

### 2. Environment Variables

Copy your `.env` file or create a new one:
```bash
GENIUS_ACCESS_TOKEN=tu2fxrb-8uEOSc-5bV61AghQgK_i_iAcbaSWeO8SjSfE2G2Sl4BErh211C3yRoxX
PORT=3000
```

### 3. Run Locally

```bash
npm start
```

Or with auto-reload:
```bash
npm run dev
```

### 4. Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts
# Add GENIUS_ACCESS_TOKEN in Vercel dashboard
```

## Side-by-Side Comparison

| Feature | Python | Node.js |
|---------|--------|---------|
| Runtime | Python 3.8+ | Node.js 18+ |
| Framework | Flask | Express |
| ML Library | transformers | @xenova/transformers |
| Lyrics API | lyricsgenius | axios + cheerio |
| Deployment | Render/Railway | Vercel/Netlify |
| Setup Time | ~2 min | ~1 min |
| First Analysis | 1-2 min | 30-60 sec |
| Emotion Accuracy | High | Medium (MVP) |
| Serverless Ready | No | Yes |

## Which Version to Use?

### Use Python if:
- You need the most accurate emotion detection
- You're running on a traditional server
- You're already familiar with Python
- You want to use the exact j-hartmann model

### Use Node.js if:
- You want to deploy on Vercel
- You want to integrate with your React/Next.js site
- You prefer JavaScript
- You need serverless/edge deployment
- You're okay with MVP-level emotion detection

## Improving Emotion Detection in Node.js

Here are ways to enhance the emotion detection:

### Option 1: Keyword-Based Enhancement
Add emotion keywords to improve detection:
```javascript
const emotionKeywords = {
  joy: ['happy', 'joy', 'love', 'great', 'wonderful'],
  anger: ['hate', 'angry', 'mad', 'furious', 'rage'],
  sadness: ['sad', 'cry', 'tears', 'lonely', 'depressed'],
  // etc.
};
```

### Option 2: Multiple Model Passes
Run sentiment analysis multiple times with different prompts:
```javascript
const prompts = [
  "Is this text expressing joy or sadness?",
  "Is this text angry or calm?",
  "Is this text fearful or confident?"
];
```

### Option 3: Use NLP.js
Add natural language processing:
```bash
npm install node-nlp
```

### Option 4: Custom Fine-tuning
Fine-tune a model specifically for lyric emotion detection (advanced).

## Integration with benjaminboughton.com

### Standalone Deployment
1. Deploy Node.js version to Vercel
2. Add link on your main site
3. Keep projects separate

### Embedded Integration
1. Deploy as API-only backend
2. Rebuild frontend in your site's framework
3. Call `/api/analyze` from your site

### Full Integration
1. Add Express routes to your existing Node server
2. Merge codebases
3. Share components/styling

## Recommendation

For **benjaminboughton.com**, I recommend:
1. Deploy Node.js version to Vercel as standalone app
2. Link to it from your main site
3. Later: migrate frontend to match your site's design
4. Eventually: enhance emotion detection with keywords/multiple models

This gives you:
- Fast deployment ✅
- Easy maintenance ✅
- Room to grow ✅
- Same tech stack ✅

## Next Steps

1. Test Node.js version locally
2. Deploy to Vercel
3. Add to your website
4. Iterate on emotion detection
5. Match design to your personal site

Let me know if you need help with any of these steps!
