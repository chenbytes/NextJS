// lib/api.js

// Save a score to the database
export async function saveScore(username, gameType, score, options = {}) {
  const response = await fetch('/api/scores', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      playerName: username,
      game: gameType,
      score: score,
      userId: options.userId || null,
      difficulty: options.difficulty || 'normal',
      timeCompleted: options.timeCompleted || null
    })
  });

  if (!response.ok) {
    throw new Error('Failed to save score');
  }

  return response.json();
}

// Get leaderboard for a specific game
export async function getLeaderboard(gameType, options = {}) {
  const params = new URLSearchParams();
  
  if (gameType) {
    params.append('game', gameType);
  }
  
  if (options.difficulty) {
    params.append('difficulty', options.difficulty);
  }
  
  if (options.limit) {
    params.append('limit', options.limit.toString());
  }

  const response = await fetch(`/api/scores?${params.toString()}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch leaderboard');
  }

  return response.json();
}

// Get all leaderboards (for all games)
export async function getAllLeaderboards() {
  const games = ['quiz', 'memory', 'impostor', 'puzzle']; // Add your game types here
  const leaderboards = {};
  
  for (const game of games) {
    try {
      leaderboards[game] = await getLeaderboard(game);
    } catch (error) {
      console.error(`Failed to fetch leaderboard for ${game}:`, error);
      leaderboards[game] = [];
    }
  }
  
  return leaderboards;
}