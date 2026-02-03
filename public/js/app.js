let chart = null;

// Emoji mapping for emotions
const emotionEmojis = {
    'joy': '😀',
    'anger': '🤬',
    'sadness': '😭',
    'fear': '😨',
    'disgust': '🤢',
    'surprise': '😲',
    'neutral': '😐'
};

// Color mapping for emotions
const emotionColors = {
    'joy': '#ffd700',
    'anger': '#ff4444',
    'sadness': '#4444ff',
    'fear': '#9b59b6',
    'disgust': '#27ae60',
    'surprise': '#f39c12',
    'neutral': '#95a5a6'
};

async function analyzeSong() {
    const artist = document.getElementById('artist').value.trim();
    const title = document.getElementById('title').value.trim();
    
    if (!artist || !title) {
        showError('Please enter both artist and song title');
        return;
    }
    
    // Show loading, hide results and errors
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('results').classList.add('hidden');
    document.getElementById('error').classList.add('hidden');
    
    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ artist, title })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to analyze song');
        }
        
        displayResults(data);
    } catch (error) {
        showError(error.message);
    } finally {
        document.getElementById('loading').classList.add('hidden');
    }
}

function displayResults(data) {
    // Update song info
    document.getElementById('songTitle').textContent = data.song.title;
    document.getElementById('songArtist').textContent = `by ${data.song.artist}`;
    document.getElementById('geniusLink').href = data.song.url;
    
    // Display lyrics
    document.getElementById('lyrics').textContent = data.lyrics;
    
    // Create radar chart
    createRadarChart(data.emotions);
    
    // Create emotion bars
    createEmotionBars(data.emotions);
    
    // Show results
    document.getElementById('results').classList.remove('hidden');
}

function createRadarChart(emotions) {
    const ctx = document.getElementById('emotionChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (chart) {
        chart.destroy();
    }
    
    // Prepare data for radar chart
    const labels = Object.keys(emotions).map(e => {
        return emotionEmojis[e] + ' ' + e.charAt(0).toUpperCase() + e.slice(1);
    });
    
    const values = Object.values(emotions).map(v => (v * 100).toFixed(2));
    
    const backgroundColors = Object.keys(emotions).map(e => {
        const color = emotionColors[e];
        return color + '40'; // Add transparency
    });
    
    const borderColors = Object.keys(emotions).map(e => emotionColors[e]);
    
    chart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Emotion Intensity',
                data: values,
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                pointBackgroundColor: borderColors,
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: borderColors,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        callback: function(value) {
                            return value + '%';
                        }
                    },
                    pointLabels: {
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Intensity: ' + context.formattedValue + '%';
                        }
                    }
                }
            }
        }
    });
}

function createEmotionBars(emotions) {
    const container = document.getElementById('emotionBars');
    container.innerHTML = '';
    
    // Sort emotions by value (descending)
    const sortedEmotions = Object.entries(emotions)
        .sort(([, a], [, b]) => b - a);
    
    sortedEmotions.forEach(([emotion, value]) => {
        const percentage = (value * 100).toFixed(1);
        
        const barDiv = document.createElement('div');
        barDiv.className = 'emotion-bar';
        
        barDiv.innerHTML = `
            <div class="emotion-label">${emotionEmojis[emotion]} ${emotion.charAt(0).toUpperCase() + emotion.slice(1)}</div>
            <div class="bar-wrapper">
                <div class="bar-fill emotion-${emotion}" style="width: ${percentage}%">
                    ${percentage}%
                </div>
            </div>
        `;
        
        container.appendChild(barDiv);
    });
}

function toggleLyrics() {
    const lyrics = document.getElementById('lyrics');
    lyrics.classList.toggle('hidden');
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

// Allow Enter key to submit
document.addEventListener('DOMContentLoaded', () => {
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                analyzeSong();
            }
        });
    });
});
