import React, { useState, useEffect, useRef } from "react";
import GameLayout from "../components/GameLayout";
import GameResult from "../components/GameResult";
import axios from "axios";

const levels = [
    { level: 1, rows: 3, cols: 4, pairs: 6, flipBack: 1000 },
    { level: 2, rows: 4, cols: 4, pairs: 8, flipBack: 1000 },
    { level: 3, rows: 5, cols: 4, pairs: 10, flipBack: 1000 },
    { level: 4, rows: 6, cols: 4, pairs: 12, flipBack: 600 },
];

function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

function generateCards(images) {
    let cards = [];
    images.forEach((dog, pairIdx) => {
        cards.push({ ...dog, id: `${dog.image}-a-${pairIdx}` });
        cards.push({ ...dog, id: `${dog.image}-b-${pairIdx}` });
    });
    return shuffle(cards);
}

export default function Memory() {
    const [level, setLevel] = useState(1);
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [timer, setTimer] = useState(180);
    const [gameState, setGameState] = useState("playing");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [showLevelUp, setShowLevelUp] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [gameScore, setGameScore] = useState(0);
    const [completionTime, setCompletionTime] = useState(null);
    const [levelingUp, setLevelingUp] = useState(false); // Add this to prevent multiple level ups
    const timerRef = useRef();

    useEffect(() => {
        async function fetchDogs() {
            console.log(`fetchDogs called for level ${level}`);
            setLoading(true);
            // Reset game state for new level
            setFlipped([]);
            setMatched([]);
            setBusy(false);
            
            // Safety check to ensure level is valid
            if (level < 1) {
                console.error('Invalid level (too low):', level);
                setLevel(1);
                return;
            }
            
            if (level > levels.length) {
                console.error('Invalid level (too high):', level);
                // Don't reset to 1, this should not happen in normal gameplay
                return;
            }
            
            const config = levels[level - 1];
            
            try {
                console.log(`Fetching ${config.pairs} dog images for level ${level}`);
                const response = await axios.get(`/api/dog/multiple/${config.pairs}`);
                const dogs = response.data;
                console.log(`Successfully fetched ${dogs.length} dog images`);
                setCards(generateCards(dogs));
            } catch (error) {
                console.error('Failed to fetch dogs from API:', error);
                
                // Fallback to local images if API fails
                const generateLocalImages = () => {
                    const dogEmojis = ['🐕', '🐶', '🐕‍🦺', '🦮', '🐩', '🐺', '🦊', '🐾', '🦴', '🎾', '🏆', '⭐'];
                    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'];
                    
                    const svgString = (emoji, color) => `
                        <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
                            <rect width="200" height="200" fill="${color}" rx="15"/>
                            <text x="100" y="120" font-family="Arial, sans-serif" font-size="80" text-anchor="middle" fill="white">
                                ${emoji}
                            </text>
                        </svg>
                    `;
                    
                    return Array.from({ length: config.pairs }, (_, i) => ({
                        image: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString(dogEmojis[i % dogEmojis.length], colors[i % colors.length])),
                        breed: `Doggo ${i + 1}`,
                        id: i,
                    }));
                };
                
                console.log(`Using local images as fallback for ${config.pairs} dogs`);
                const localDogs = generateLocalImages();
                setCards(generateCards(localDogs));
            }
            
            setLoading(false);
        }
        fetchDogs();
    }, [level]);

    // Initialize start time when game begins
    useEffect(() => {
        console.log(`Start time effect - Level: ${level}, StartTime: ${startTime}, GameState: ${gameState}`);
        if (level === 1 && !startTime && gameState === "playing") {
            setStartTime(Date.now());
        }
    }, [level, startTime, gameState]);

    useEffect(() => {
        if (gameState !== "playing" || loading) return;
        timerRef.current = setInterval(() => {
            setTimer((t) => {
                if (t <= 1) {
                    clearInterval(timerRef.current);
                    
                    // Calculate partial score when time runs out
                    const currentTime = Date.now();
                    const totalTime = startTime ? currentTime - startTime : 0;
                    setCompletionTime(totalTime);
                    
                    // Give partial score based on completed levels
                    const levelBonus = (level - 1) * 1000; // Previous completed levels
                    setGameScore(levelBonus);
                    
                    setGameState("lost");
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(timerRef.current);
    }, [gameState, loading, startTime, level]);

    useEffect(() => {
        if (
            matched.length === cards.length &&
            cards.length > 0 &&
            gameState === "playing" &&
            !levelingUp // Prevent multiple executions
        ) {
            console.log(`Level completion detected - Level: ${level}, Matched: ${matched.length}, Cards: ${cards.length}`);
            
            if (level < levels.length) {
                console.log(`Advancing from level ${level} to level ${level + 1}`);
                setLevelingUp(true); // Set flag to prevent multiple executions
                setShowLevelUp(true);
                setTimeout(() => {
                    setShowLevelUp(false);
                    setLevel((prev) => {
                        const nextLevel = prev + 1;
                        console.log(`Setting level from ${prev} to ${nextLevel}`);
                        return nextLevel;
                    });
                    // Reset game state for next level (but NOT the timer)
                    setFlipped([]);
                    setMatched([]);
                    // Timer continues counting down - no reset!
                    setLevelingUp(false); // Reset flag after level change
                }, 1500);
            } else {
                console.log(`Game completed at level ${level}`);
                clearInterval(timerRef.current);
                
                // Calculate final score and completion time
                const currentTime = Date.now();
                const totalTime = startTime ? currentTime - startTime : 0;
                setCompletionTime(totalTime);
                
                // Calculate score based on time remaining and levels completed
                const timeBonus = Math.max(0, timer * 10); // 10 points per second remaining
                const levelBonus = level * 1000; // 1000 points per level completed
                const finalScore = timeBonus + levelBonus;
                setGameScore(finalScore);
                
                setGameState("won");
            }
        }
    }, [matched, cards, gameState, level, timer, startTime, levelingUp]);

    function handleFlip(idx) {
        const config = levels[level - 1];
        
        // Safety check for config
        if (!config) {
            console.error('Invalid level configuration:', level);
            return;
        }
        
        if (
            busy ||
            flipped.includes(idx) ||
            matched.includes(idx) ||
            flipped.length === 2 ||
            gameState !== "playing"
        )
            return;

        const newFlipped = [...flipped, idx];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setBusy(true);
            const [first, second] = newFlipped;
            if (cards[first].image === cards[second].image) {
                setTimeout(() => {
                    setMatched((prev) => [...prev, first, second]);
                    setFlipped([]);
                    setBusy(false);
                }, 500);
            } else {
                setTimeout(() => {
                    setFlipped([]);
                    setBusy(false);
                }, config.flipBack);
            }
        }
    }

    function restartGame() {
        setLevel(1);
        setTimer(180);
        setGameState("playing");
        setCards([]);
        setFlipped([]);
        setMatched([]);
        setLoading(true);
        setStartTime(null);
        setGameScore(0);
        setCompletionTime(null);
        setLevelingUp(false); // Reset the leveling up flag
    }

    const config = levels[level - 1] || levels[0]; // Default to first level if invalid

    // Safety check to prevent undefined config
    if (!config) {
        return (
            <GameLayout>
                <div className="text-center text-red-600">
                    Error: Invalid game configuration. Please refresh the page.
                </div>
            </GameLayout>
        );
    }

    return (
        <GameLayout>
            <h2 className="text-2xl font-extrabold text-blue-700 mb-2 tracking-tight text-center drop-shadow">
                🐾 Memory Game
            </h2>
            <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-4 w-full px-2 md:px-0">
                <span className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-lg shadow">
                    Level:{" "}
                    <span className="ml-2 text-blue-600 text-xl">{level}</span>
                </span>
                <span className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-lg shadow">
                    ⏰ Time:{" "}
                    <span className="ml-2 text-blue-600 text-xl">
                        {Math.floor(timer / 60)}:
                        {String(timer % 60).padStart(2, "0")}
                    </span>
                </span>
            </div>

            {showLevelUp && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40">
                    <div className="bg-white rounded-2xl shadow-xl px-8 py-8 text-center animate-bounce-in">
                        <div className="text-4xl mb-2">🎉</div>
                        <div className="text-2xl font-bold text-blue-700 mb-1">
                            Level {level} Complete!
                        </div>
                        <div className="text-lg text-gray-700">
                            Get ready for Level {level + 1}!
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex flex-col items-center justify-center mt-12">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-400 border-solid mb-4"></div>
                    <div className="text-blue-700 font-bold text-lg">
                        Loading doggos...
                    </div>
                </div>
            ) : (
                <div
                    className={`grid gap-2 sm:gap-3 md:gap-4 mt-2 justify-center w-full px-1 sm:px-0 md:max-w-[${
                        config.cols * 7.5
                    }rem] md:overflow-x-visible md:w-auto md:mx-auto`}
                    style={{
                        gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
                        gridTemplateRows: `repeat(${config.rows}, minmax(0, 1fr))`,
                        maxWidth: `min(100vw, ${config.cols * 7.5}rem)`,
                    }}
                >
                    {cards.map((card, idx) => {
                        const isFlipped =
                            flipped.includes(idx) || matched.includes(idx);
                        const isMatched = matched.includes(idx);
                        return (
                            <div
                                key={card.id}
                                className={`w-20 h-28 sm:w-24 sm:h-32 md:w-28 md:h-36 cursor-pointer relative transition-transform duration-300 ${
                                    isMatched
                                        ? "scale-110 ring-4 ring-green-400"
                                        : ""
                                }`}
                                style={{ perspective: "600px" }}
                                onClick={() => handleFlip(idx)}
                            >
                                <div
                                    className={`card-flip w-full h-full relative ${
                                        isFlipped ? "flipped" : ""
                                    }`}
                                >
                                    <div className="card-face flex items-center justify-center bg-[#BEE3F8] rounded-xl border-2 border-[#3182CE] card-front-3d">
                                        <span className="text-3xl sm:text-4xl">
                                            🐶
                                        </span>
                                    </div>

                                    <div className="card-face card-back flex items-center justify-center bg-gray-200 rounded-lg border-2 border-green-500">
                                        <img
                                            src={card.image}
                                            alt="dog"
                                            className="w-full h-full object-cover rounded-lg"
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {gameState !== "playing" && (
                <div className="mt-6 text-center space-y-4">
                    <button
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                        onClick={restartGame}
                    >
                        Restart
                    </button>
                    
                    {gameState === "won" ? (
                        <div>
                            <div className="text-green-600 font-bold text-lg mb-4">
                                🎉 You matched all pairs and completed all levels!
                            </div>
                            <GameResult
                                gameType="memory"
                                score={gameScore}
                                difficulty="normal"
                                timeCompleted={completionTime}
                                className="max-w-lg mx-auto"
                            />
                        </div>
                    ) : (
                        <div>
                            <div className="text-red-600 font-bold text-lg mb-4">
                                ⏰ Time's up! Game Over.
                            </div>
                            {gameScore > 0 && (
                                <GameResult
                                    gameType="memory"
                                    score={gameScore}
                                    difficulty="normal"
                                    timeCompleted={completionTime}
                                    className="max-w-lg mx-auto"
                                />
                            )}
                        </div>
                    )}
                </div>
            )}

            <p className="mt-4 text-center text-sm text-gray-700">
                Match the dog images by flipping the cards!
            </p>

            <style>{`
        @media (max-width: 640px) {
          .w-24, .sm\\:w-24 { width: 5.5rem !important; }
          .h-32, .sm\\:h-32 { height: 7.5rem !important; }
        }
        @media (max-width: 480px) {
          .w-24, .sm\\:w-24, .w-20 { width: 4.5rem !important; }
          .h-32, .sm\\:h-32, .h-28 { height: 6rem !important; }
        }
        @keyframes bounce-in {
          0% { transform: scale(0.7); opacity: 0; }
          60% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.7s cubic-bezier(.68,-0.55,.27,1.55);
        }
        .card-flip {
          transition: transform 0.6s;
          transform-style: preserve-3d;
        }
        .card-flip.flipped {
          transform: rotateY(180deg);
        }
        .card-face {
          backface-visibility: hidden;
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
        }
        .card-back {
          transform: rotateY(180deg);
        }
        .card-front-3d {
          box-shadow: 0 8px 24px rgba(49, 130, 206, 0.25),
            0 1.5px 6px rgba(0, 0, 0, 0.1);
          background: linear-gradient(135deg, #bee3f8 60%, #90cdf4 100%);
          transition: box-shadow 0.3s, transform 0.3s;
        }
        .w-24:hover .card-front-3d {
          box-shadow: 0 16px 32px rgba(49, 130, 206, 0.35),
            0 3px 12px rgba(0, 0, 0, 0.15);
          transform: translateY(-4px) scale(1.04);
        }
      `}</style>
        </GameLayout>
    );
}