"use client";
import { useEffect, useState } from "react";
import { getLeaderboard } from "../lib/api";

export default function Leaderboard({ gameType, difficulty = 'normal', className = '', limit }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const data = await getLeaderboard(gameType, { difficulty, limit });
        setLeaderboard(data);
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
        setError('Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    }
    
    if (gameType) {
      fetchData();
    }
  }, [gameType, difficulty, limit]);

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 border border-gray-100 ${className}`}>
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          {gameType && `${gameType.charAt(0).toUpperCase() + gameType.slice(1)}`} Leaderboard
        </h2>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-blue-600 mb-4"></div>
          <span className="text-gray-600">Loading scores...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 border border-gray-100 ${className}`}>
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          {gameType && `${gameType.charAt(0).toUpperCase() + gameType.slice(1)}`} Leaderboard
        </h2>
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-2xl text-red-500">!</span>
          </div>
          <p className="text-red-600 font-medium">{error}</p>
          <p className="text-gray-500 text-sm mt-2">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 border border-gray-100 ${className}`}>
      <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
        {gameType && `${gameType.charAt(0).toUpperCase() + gameType.slice(1)}`} Leaderboard
        {difficulty !== 'normal' && ` - ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}`}
      </h2>
      
      {leaderboard.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-2xl text-gray-400">?</span>
          </div>
          <p className="text-gray-500 text-lg">No scores yet</p>
          <p className="text-gray-400 text-sm mt-1">Be the first to play!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((item, index) => (
            <div
              key={`${item.user_id}-${item.game}-${item.difficulty}`}
              className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 hover:shadow-md ${
                index === 0
                  ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 shadow-sm'
                  : index === 1
                  ? 'bg-gradient-to-r from-slate-50 to-gray-50 border-2 border-slate-200'
                  : index === 2
                  ? 'bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200'
                  : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg ${
                  index === 0
                    ? 'bg-amber-400 text-white shadow-md'
                    : index === 1
                    ? 'bg-slate-400 text-white shadow-md'
                    : index === 2
                    ? 'bg-orange-400 text-white shadow-md'
                    : 'bg-blue-500 text-white'
                }`}>
                  {index + 1}
                </div>
                
                <div>
                  <div className="font-semibold text-gray-800 text-lg">
                    {item.username || item.player_name}
                  </div>
                  {item.time_completed && (
                    <div className="text-sm text-gray-500 mt-1">
                      Completed in {Math.round(item.time_completed / 1000)}s
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <div className="font-bold text-xl text-gray-800">
                  {item.best_score.toLocaleString()}
                </div>
                {item.updated_at && (
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(item.updated_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
