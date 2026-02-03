# Music Sentiment Analysis (Node.js)

A web application that analyzes the emotional content of song lyrics using sentiment analysis and visualizes the results as a star/radar chart.

**This is the Node.js version** - deployable on Vercel!

## Features

- 🎵 Search for any song using the Genius API
- 🎭 Analyze lyrics with Transformers.js emotion detection
- ⭐ Visualize emotions as an interactive star/radar chart
- 📊 Detect 7 emotions: Joy, Anger, Sadness, Fear, Disgust, Surprise, Neutral

## Technology Stack

- **Backend**: Node.js + Express
- **Lyrics API**: Genius API
- **Emotion Detection**: Transformers.js (@xenova/transformers)
- **Frontend**: HTML/CSS/JavaScript with Chart.js
- **Visualization**: Radar chart

## Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone this repository:
```bash
git clone https://github.com/BenjaminBoughton/music-sentiment-analysis.git
cd music-sentiment-analysis
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your Genius API credentials:
```bash
GENIUS_ACCESS_TOKEN=your_token_here
PORT=3000
```

4. Run the application:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

5. Open your browser to `http://localhost:3000`

## Deployment

### Deploy to Vercel

This app is ready to deploy on Vercel!

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Add your environment variable in Vercel dashboard:
   - Go to your project settings
   - Add `GENIUS_ACCESS_TOKEN` with your token value

Or use the Vercel button:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/BenjaminBoughton/music-sentiment-analysis)

### Environment Variables

For deployment, set:
- `GENIUS_ACCESS_TOKEN` - Your Genius API token

## Usage

1. Enter an artist name and song title
2. Click "Analyze"
3. View the emotion breakdown and star chart visualization

## Example

Try analyzing "Reptilia" by The Strokes to see the anxious, driving energy of the song reflected in the emotion chart!

## Notes

### Model Information

This version uses Transformers.js, which runs transformer models directly in Node.js/browser. The emotion analysis is based on sentiment classification and may differ from the Python version.

For more accurate emotion detection, you can:
1. Use a dedicated emotion classification model
2. Implement multiple classification passes
3. Use a more sophisticated emotion mapping algorithm

### First Run

The first analysis may take a moment as the model is downloaded and cached. Subsequent analyses will be much faster!

## Project Structure

```
music-sentiment-analysis/
├── server.js              # Express server
├── package.json           # Node dependencies
├── .env                   # Environment variables
├── README.md              # This file
└── public/
    ├── index.html         # Main HTML
    ├── css/
    │   └── style.css      # Styling
    └── js/
        └── app.js         # Frontend JavaScript
```

## License

MIT License

## Author

Benjamin Boughton
https://github.com/BenjaminBoughton

## Credits

- Genius API for lyrics
- Transformers.js for ML models
- Chart.js for visualizations
