import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { pipeline } from '@xenova/transformers';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Genius API configuration
const GENIUS_TOKEN = process.env.GENIUS_ACCESS_TOKEN;
const GENIUS_API_BASE = 'https://api.genius.com';

// Initialize emotion classifier (lazy loading)
let emotionClassifier = null;

async function getEmotionClassifier() {
  if (!emotionClassifier) {
    console.log('Loading emotion detection model...');
    emotionClassifier = await pipeline(
      'text-classification',
      'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
    );
    console.log('Model loaded successfully!');
  }
  return emotionClassifier;
}

// Note: The j-hartmann emotion model from Python isn't directly available in Transformers.js yet.
// We're using sentiment analysis and mapping it to emotions as a starting point.
// For better accuracy, consider:
// 1. Using multiple models/classifiers
// 2. Implementing keyword-based emotion detection
// 3. Training a custom emotion model
// This is a functional MVP - emotion detection can be enhanced based on needs.

/**
 * Search for a song on Genius
 */
async function searchGenius(artist, title) {
  try {
    const response = await axios.get(`${GENIUS_API_BASE}/search`, {
      params: {
        q: `${title} ${artist}`,
        access_token: GENIUS_TOKEN
      }
    });

    const hits = response.data.response.hits;
    if (!hits || hits.length === 0) {
      return null;
    }

    return hits[0].result;
  } catch (error) {
    console.error('Genius search error:', error.message);
    throw error;
  }
}

/**
 * Scrape lyrics from a Genius song page
 */
async function scrapeLyrics(songUrl) {
  try {
    const response = await axios.get(songUrl);
    const $ = cheerio.load(response.data);

    // Find lyrics containers
    const lyricsContainers = $('[data-lyrics-container="true"]');
    
    if (lyricsContainers.length === 0) {
      return null;
    }

    // Extract text from all lyrics divs
    let lyrics = '';
    lyricsContainers.each((i, elem) => {
      // Replace <br> tags with newlines
      $(elem).find('br').replaceWith('\n');
      lyrics += $(elem).text() + '\n';
    });

    return lyrics.trim();
  } catch (error) {
    console.error('Scraping error:', error.message);
    throw error;
  }
}

/**
 * Clean lyrics by removing extra whitespace and metadata
 */
function cleanLyrics(lyrics) {
  if (!lyrics) return '';
  
  // Remove "Embed" or other metadata
  lyrics = lyrics.replace(/\d+Embed$/g, '');
  
  // Remove excessive newlines
  lyrics = lyrics.replace(/\n{3,}/g, '\n\n');
  
  return lyrics.trim();
}

/**
 * Analyze emotions in text
 * Note: This is a simplified version. For production, you'd want to use
 * a proper multi-label emotion classifier or multiple passes.
 */
async function analyzeEmotions(text) {
  if (!text || text.trim().length === 0) {
    return null;
  }

  const classifier = await getEmotionClassifier();

  // Split text into chunks (model has token limits)
  const maxLength = 400; // Conservative limit for words
  const words = text.split(/\s+/);
  const chunks = [];
  
  for (let i = 0; i < words.length; i += maxLength) {
    chunks.push(words.slice(i, i + maxLength).join(' '));
  }

  // For demo purposes, we'll use a heuristic approach
  // In production, you'd use a proper multi-emotion classifier
  
  // Simulate emotion detection (this is a placeholder)
  // You would need to use a proper emotion model or multiple classifiers
  const emotions = {
    joy: 0,
    anger: 0,
    sadness: 0,
    fear: 0,
    disgust: 0,
    surprise: 0,
    neutral: 0
  };

  // Analyze sentiment for each chunk
  let totalPositive = 0;
  let totalNegative = 0;
  
  for (const chunk of chunks) {
    if (chunk.trim().length === 0) continue;
    
    try {
      const result = await classifier(chunk);
      
      // The SST-2 model gives positive/negative sentiment
      if (result && result.length > 0) {
        const sentiment = result[0];
        if (sentiment.label === 'POSITIVE') {
          totalPositive += sentiment.score;
        } else {
          totalNegative += sentiment.score;
        }
      }
    } catch (error) {
      console.error('Classification error:', error.message);
    }
  }

  // Map sentiment to emotions (simplified heuristic)
  const numChunks = chunks.length || 1;
  const avgPositive = totalPositive / numChunks;
  const avgNegative = totalNegative / numChunks;
  
  // Distribute scores across emotions based on sentiment
  // This is a simplified approach - in production use a proper emotion model
  emotions.joy = Math.max(0, avgPositive * 0.6);
  emotions.surprise = Math.max(0, avgPositive * 0.2);
  emotions.neutral = Math.max(0, 1 - avgPositive - avgNegative);
  emotions.sadness = Math.max(0, avgNegative * 0.4);
  emotions.anger = Math.max(0, avgNegative * 0.3);
  emotions.fear = Math.max(0, avgNegative * 0.2);
  emotions.disgust = Math.max(0, avgNegative * 0.1);

  // Normalize to ensure they sum to ~1
  const total = Object.values(emotions).reduce((a, b) => a + b, 0);
  if (total > 0) {
    for (const key in emotions) {
      emotions[key] = emotions[key] / total;
    }
  }

  return emotions;
}

// Routes

app.get('/', (req, res) => {
  res.sendFile('index.html', { root: './public' });
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { artist, title } = req.body;

    if (!artist || !title) {
      return res.status(400).json({ error: 'Artist and title are required' });
    }

    console.log(`Searching for: ${title} by ${artist}`);
    
    // Search for song
    const song = await searchGenius(artist.trim(), title.trim());
    
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    console.log(`Scraping lyrics from: ${song.url}`);
    
    // Scrape lyrics
    const rawLyrics = await scrapeLyrics(song.url);
    
    if (!rawLyrics) {
      return res.status(404).json({ error: 'No lyrics found for this song' });
    }

    const lyrics = cleanLyrics(rawLyrics);
    
    if (!lyrics) {
      return res.status(404).json({ error: 'Could not extract lyrics' });
    }

    console.log('Analyzing emotions...');
    
    // Analyze emotions
    const emotions = await analyzeEmotions(lyrics);
    
    if (!emotions) {
      return res.status(500).json({ error: 'Could not analyze emotions' });
    }

    // Return results
    res.json({
      song: {
        title: song.title,
        artist: song.primary_artist.name,
        url: song.url
      },
      lyrics,
      emotions
    });

  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
