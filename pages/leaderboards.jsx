import { useState, useEffect } from 'react';
import { getAllLeaderboards } from '../lib/api';
import Leaderboard from '../components/Leaderboard';
import GameLayout from '../components/GameLayout';

export default function LeaderboardsPage() {
  const [selectedGame, setSelectedGame] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const games = [
    { id: 'quiz', name: 'Quiz', description: 'Dog breed knowledge test' },
    { id: 'memory', name: 'Memory', description: 'Remember the sequence' },
    { id: 'impostor', name: 'Impostor', description: 'Find the impostor dog' },
    { id: 'puzzle', name: 'Puzzle', description: 'Solve the puzzle' }
  ];

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <GameLayout title="Leaderboards">
      <div className="min-h-screen   py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Leaderboards
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See how you rank against other players across all games
            </p>
          </div>

          {/* Game Selector */}
          <div className="mb-12">
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              <button
                onClick={() => setSelectedGame('all')}
                className={`px-6 py-3 rounded-full font-semibold transition-all duration-200 ${
                  selectedGame === 'all'
                    ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                All Games
              </button>
              {games.map((game) => (
                <button
                  key={game.id}
                  onClick={() => setSelectedGame(game.id)}
                  className={`px-6 py-3 rounded-full font-semibold transition-all duration-200 ${
                    selectedGame === game.id
                      ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {game.name}
                </button>
              ))}
            </div>
          </div>

          {/* Leaderboards Display */}
          <div className="max-w-7xl mx-auto">
            {selectedGame === 'all' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
                {games.map((game) => (
                  <Leaderboard
                    key={game.id}
                    gameType={game.id}
                    className="h-fit"
                    limit={3}
                  />
                ))}
              </div>
            ) : (
              <div className="max-w-3xl mx-auto">
                <Leaderboard
                  gameType={selectedGame}
                  className="mb-8"
                />
                
                {/* Game Description */}
                {games.find(g => g.id === selectedGame) && (
                  <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-gray-100">
                    <h3 className="text-2xl font-bold text-gray-800 mb-3">
                      {games.find(g => g.id === selectedGame).name}
                    </h3>
                    <p className="text-gray-600 text-lg mb-6">
                      {games.find(g => g.id === selectedGame).description}
                    </p>
                    <div className="mt-6">
                      <a
                        href={`/${selectedGame}`}
                        className="inline-block px-8 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                      >
                        Play {games.find(g => g.id === selectedGame).name}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stats Section */}
          <div className="mt-16 bg-white rounded-xl shadow-lg p-8 max-w-5xl mx-auto border border-gray-100">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
              How Scoring Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Quiz Game</h3>
                <p className="text-gray-600">
                  Points are awarded for each correct answer. Only your best score per profile is recorded on the leaderboard.
                </p>
              </div>
              <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Memory Game</h3>
                <p className="text-gray-600">
                  Score based on sequence length and completion time. Higher sequences and faster times earn more points.
                </p>
              </div>
              <div className="p-6 bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg border border-purple-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Impostor Game</h3>
                <p className="text-gray-600">
                  Points for each impostor correctly identified. Accuracy and speed both contribute to your final score.
                </p>
              </div>
              <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg border border-orange-100">
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Puzzle Game</h3>
                <p className="text-gray-600">
                  Score based on puzzle completion time and moves. Faster solutions with fewer moves rank higher.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}