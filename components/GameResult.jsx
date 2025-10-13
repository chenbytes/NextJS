"use client";
import { useState } from "react";
import { saveScore } from "../lib/api";
import { useUser } from "../context/UserContext";

export default function GameResult({ 
  gameType, 
  score, 
  difficulty = 'normal', 
  timeCompleted = null,
  onScoreSaved = null,
  className = ''
}) {
  const { username, userId } = useUser();
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!username || saving || saved) return;
    
    try {
      setSaving(true);
      setStatus("Saving score...");
      
      const result = await saveScore(username, gameType, score, {
        userId,
        difficulty,
        timeCompleted
      });
      
      setSaved(true);
      
      if (result.isNewBest) {
        if (result.previousBest !== undefined) {
          setStatus(`🎉 New best score! Previous: ${result.previousBest}`);
        } else {
          setStatus("🎉 First score saved!");
        }
      } else {
        setStatus(`Score saved! Best: ${result.currentBest}`);
      }
      
      // Call callback if provided
      if (onScoreSaved) {
        onScoreSaved(result);
      }
      
    } catch (err) {
      console.error('Error saving score:', err);
      setStatus("❌ Error saving score");
    } finally {
      setSaving(false);
    }
  };

  if (!username) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h2 className="text-xl font-bold mb-4 text-gray-800">Your Score: {score}</h2>
        <p className="text-gray-600">Please log in to save your score!</p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h2 className="text-xl font-bold mb-4 text-gray-800">Your Score: {score}</h2>
      
      {difficulty !== 'normal' && (
        <p className="text-sm text-gray-600 mb-2">
          Difficulty: {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
        </p>
      )}
      
      {timeCompleted && (
        <p className="text-sm text-gray-600 mb-4">
          ⏱️ Time: {Math.round(timeCompleted / 1000)}s
        </p>
      )}
      
      {!saved && (
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            saving
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {saving ? 'Saving...' : 'Save Score'}
        </button>
      )}
      
      {status && (
        <p className={`mt-3 text-sm ${
          status.includes('Error') ? 'text-red-600' : 
          status.includes('New best') ? 'text-green-600' : 
          'text-blue-600'
        }`}>
          {status}
        </p>
      )}
    </div>
  );
}
