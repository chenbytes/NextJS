import React, { useState, useEffect, useRef } from "react";
import GameLayout from "../components/GameLayout";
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
    const timerRef = useRef();

    useEffect(() => {
        async function fetchDogs() {
            setLoading(true);
            setFlipped([]);
            setMatched([]);
            const config = levels[level - 1];
            try {
                // Fetch multiple dog images for the memory game
                const promises = [];
                for (let i = 0; i < config.pairs; i++) {
                    promises.push(axios.get("https://dog.ceo/api/breeds/image/random"));
                }
                const responses = await Promise.all(promises);
                const dogs = responses.map((res, index) => ({
                    image: res.data.message,
                    breed: "Dog", // Dog CEO API doesn't provide breed names easily
                    id: index
                }));
                setCards(generateCards(dogs));
            } catch (error) {
                // Fallback to placeholder images if API fails
                const fallbackDogs = Array.from({ length: config.pairs }, (_, i) => ({
                    image: `https://placedog.net/200/200?random=${i}`,
                    breed: "Unknown",
                    id: i
                }));
                setCards(generateCards(fallbackDogs));
            }
            setLoading(false);
        }
        fetchDogs();
    }, [level]);

    useEffect(() => {
        if (gameState !== "playing" || loading) return;
        timerRef.current = setInterval(() => {
            setTimer((t) => {
                if (t <= 1) {
                    clearInterval(timerRef.current);
                    setGameState("lost");
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(timerRef.current);
    }, [gameState, loading]);

    useEffect(() => {
        if (
            matched.length === cards.length &&
            cards.length > 0 &&
            gameState === "playing"
        ) {
            if (level < levels.length) {
                setShowLevelUp(true);
                setTimeout(() => {
                    setShowLevelUp(false);
                    setLevel((prev) => prev + 1);
                    setFlipped([]);
                    setMatched([]);
                    setLoading(true);
                }, 1500);
            } else {
                clearInterval(timerRef.current);
                setGameState("won");
            }
        }
    }, [matched, cards, gameState, level]);

    function handleFlip(idx) {
        const config = levels[level - 1];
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
    }

    const config = levels[level - 1];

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
                            Level {level + 1}
                        </div>
                        <div className="text-lg text-gray-700">
                            Get ready for the next challenge!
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
                <div className="mt-6 text-center">
                    <button
                        className="px-4 py-2 bg-blue-500 text-white rounded"
                        onClick={restartGame}
                    >
                        Restart
                    </button>
                    {gameState === "won" ? (
                        <div className="text-green-600 font-bold text-lg mt-2">
                            🎉 You matched all pairs!
                        </div>
                    ) : (
                        <div className="text-red-600 font-bold text-lg mt-2">
                            ⏰ Time’s up! Game Over.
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
