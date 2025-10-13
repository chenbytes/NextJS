import React, { useEffect, useState, useRef } from "react";
import GameLayout from "../components/GameLayout";
import GameResult from "../components/GameResult";
import axios from "axios";

export default function DogImpostor() {
    const [images, setImages] = useState([]);
    const [impostorIndex, setImpostorIndex] = useState(null);
    const [message, setMessage] = useState("Find the impostor!");
    const [mainBreed, setMainBreed] = useState("");
    const [impostorBreed, setImpostorBreed] = useState("");
    const [selected, setSelected] = useState(null);
    const [revealed, setRevealed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [gameOver, setGameOver] = useState(false);
    const [timeLeft, setTimeLeft] = useState(15);
    const timerRef = useRef(null);

    useEffect(() => {
        startGame();
    }, []);

    useEffect(() => {
        if (timeLeft > 0 && !revealed && !loading && !gameOver) {
            timerRef.current = setTimeout(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
        } else if (timeLeft === 0 && !revealed && !gameOver) {
            // Time's up - treat as wrong answer
            handleTimeUp();
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [timeLeft, revealed, loading, gameOver]);

    const handleTimeUp = () => {
        setSelected(null);
        setRevealed(true);
        setMessage("⏰ Time's up! The impostor was highlighted!");
        const newLives = lives - 1;
        setLives(newLives);
        if (newLives === 0) {
            setGameOver(true);
        } else {
            setTimeout(() => {
                startGame();
            }, 2000);
        }
    };

    const startGame = async () => {
        setMessage("Find the impostor!");
        setImages([]);
        setImpostorIndex(null);
        setMainBreed("");
        setImpostorBreed("");
        setSelected(null);
        setRevealed(false);
        setLoading(true);
        setTimeLeft(15);

        // Clear any existing timer
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        try {
            const response = await axios.get("/api/dog/impostor");
            const data = response.data;

            // Validate API response structure
            if (!data || typeof data !== 'object') {
                throw new Error("Invalid API response structure");
            }

            const {
                images: gameImages,
                impostorIndex: idx,
                mainBreed: main,
                impostorBreed: impostor,
            } = data;

            // Validate required fields
            if (!Array.isArray(gameImages) || gameImages.length === 0) {
                throw new Error("No valid images array from API");
            }

            if (typeof idx !== 'number' || idx < 0) {
                throw new Error("Invalid impostor index from API");
            }

            if (!main || !impostor) {
                throw new Error("Missing breed information from API");
            }

            // Process images to ensure exactly 4 with proper structure
            let processedImages = gameImages.map((img, index) => ({
                url: img.url || img,
                isImpostor: index === idx,
                breed: index === idx ? impostor : main
            }));

            // Handle different image counts
            if (processedImages.length > 4) {
                // If more than 4, prioritize keeping the impostor
                const impostorImg = processedImages[idx];
                const otherImages = processedImages.filter((_, i) => i !== idx).slice(0, 3);
                processedImages = [...otherImages, impostorImg];
                
                // Shuffle to randomize positions
                processedImages = processedImages.sort(() => Math.random() - 0.5);
                
                // Find new impostor index after shuffle
                const newImpostorIndex = processedImages.findIndex(img => img.isImpostor);
                setImpostorIndex(newImpostorIndex);
            } else if (processedImages.length < 4) {
                // If fewer than 4, pad with duplicates or use fallback
                while (processedImages.length < 4) {
                    const randomExisting = processedImages[Math.floor(Math.random() * processedImages.length)];
                    processedImages.push({
                        ...randomExisting,
                        isImpostor: false,
                        url: randomExisting.url + `?duplicate=${processedImages.length}`
                    });
                }
                setImpostorIndex(idx);
            } else {
                // Exactly 4 images
                setImpostorIndex(idx);
            }

            // Final validation
            if (processedImages.length !== 4) {
                throw new Error("Failed to process exactly 4 images");
            }

            const finalImpostorIndex = processedImages.findIndex(img => img.isImpostor);
            if (finalImpostorIndex === -1) {
                throw new Error("No impostor found in processed images");
            }

            setImages(processedImages);
            setImpostorIndex(finalImpostorIndex);
            setMainBreed(main);
            setImpostorBreed(impostor);
            
        } catch (error) {
            console.error("Error in startGame:", error);
            
            // Enhanced fallback with better randomization
            const createFallbackGame = () => {
                const fallbackBreeds = ["golden-retriever", "labrador", "poodle", "husky", "bulldog"];
                const mainBreedFallback = fallbackBreeds[Math.floor(Math.random() * fallbackBreeds.length)];
                const impostorBreedFallback = fallbackBreeds.find(breed => breed !== mainBreedFallback);
                
                const fallbackImages = [
                    { url: `https://dog.ceo/api/breed/${mainBreedFallback}/images/random`, isImpostor: false },
                    { url: `https://dog.ceo/api/breed/${mainBreedFallback}/images/random`, isImpostor: false },
                    { url: `https://dog.ceo/api/breed/${mainBreedFallback}/images/random`, isImpostor: false },
                    { url: `https://dog.ceo/api/breed/${impostorBreedFallback}/images/random`, isImpostor: true },
                ];

                // Shuffle the fallback images
                const shuffledFallback = fallbackImages.sort(() => Math.random() - 0.5);
                const fallbackImpostorIndex = shuffledFallback.findIndex((img) => img.isImpostor);

                return {
                    images: shuffledFallback,
                    impostorIndex: fallbackImpostorIndex,
                    mainBreed: mainBreedFallback,
                    impostorBreed: impostorBreedFallback
                };
            };

            const fallback = createFallbackGame();
            setImages(fallback.images);
            setImpostorIndex(fallback.impostorIndex);
            setMainBreed(fallback.mainBreed);
            setImpostorBreed(fallback.impostorBreed);
            
            // Show error message briefly, then reset to game message
            setMessage("Using backup images - API unavailable");
            setTimeout(() => setMessage("Find the impostor!"), 2000);
            
        } finally {
            setLoading(false);
        }
    };

    const checkChoice = (index) => {
        if (revealed || gameOver || loading) return;
        
        // Validate choice
        if (typeof index !== 'number' || index < 0 || index >= images.length) {
            console.error("Invalid choice index:", index);
            return;
        }

        setSelected(index);
        setRevealed(true);

        // Clear timer
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        const isCorrect = index === impostorIndex;
        
        if (isCorrect) {
            setMessage("🎉 Correct! That's the impostor!");
            setScore((prevScore) => prevScore + 1);
            setTimeout(() => {
                if (!gameOver) { // Additional check to prevent race conditions
                    startGame();
                }
            }, 1500);
        } else {
            setMessage("❌ Wrong! The impostor was highlighted!");
            const newLives = lives - 1;
            setLives(newLives);
            if (newLives === 0) {
                setGameOver(true);
            } else {
                setTimeout(() => {
                    if (!gameOver) { // Additional check to prevent race conditions
                        startGame();
                    }
                }, 2000);
            }
        }
    };

    const resetGame = async () => {
        try {
            // Clear any existing timer first
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            // Reset all state to initial values
            setScore(0);
            setLives(3);
            setGameOver(false);
            setTimeLeft(15);
            setMessage("Loading new game...");
            setRevealed(false);
            setSelected(null);
            setImages([]);
            setImpostorIndex(null);
            setMainBreed("");
            setImpostorBreed("");

            // Start the game
            await startGame();
        } catch (error) {
            console.error("Error resetting game:", error);
            setMessage("Error starting new game. Please refresh the page.");
        }
    };

    const getBreedName = (img) => {
        if (!img) return "Unknown";
        
        // Use the breed from the image object if available, otherwise fallback to state
        if (img.breed) {
            return img.breed;
        }
        
        return img.isImpostor ? impostorBreed : mainBreed;
    };

    if (gameOver) {
        return (
            <GameLayout>
                <div className="min-h-screen flex items-center justify-center p-6">
                    <div className="text-center max-w-2xl mx-auto w-full">
                        {/* Animated Game Over Header */}
                        <div className="mb-12 animate-fade-in">
                            <div className="text-8xl mb-6 animate-bounce">💀</div>
                            <h2 className="text-6xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent mb-4 animate-pulse">
                                Game Over
                            </h2>
                            <p className="text-xl text-gray-300 mb-8">
                                The dogs got the best of you this time!
                            </p>
                        </div>
                        
                        {/* Enhanced Score Card */}
                        <div className="bg-white rounded-3xl shadow-2xl p-10 mb-10 border border-gray-200 transform hover:scale-105 transition-transform duration-300">
                            <div className="flex items-center justify-center mb-8">
                                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-full p-4 mr-4">
                                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800">
                                    Final Results
                                </h3>
                            </div>
                            
                            {/* Score Display with Animation */}
                            <div className="mb-8">
                                <div className="text-8xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4 animate-pulse">
                                    {score}
                                </div>
                                <p className="text-lg text-gray-600 mb-2">
                                    {score === 0 ? "No impostors caught" : 
                                     score === 1 ? "Impostor caught!" : 
                                     `Impostors caught!`}
                                </p>
                                <div className="flex justify-center items-center gap-2 text-sm text-gray-500">
                                    <span>🎯</span>
                                    <span>Accuracy: {score > 0 ? Math.round((score / (score + (3 - lives))) * 100) : 0}%</span>
                                </div>
                            </div>
                            
                            {/* Stats Row */}
                            <div className="grid grid-cols-2 gap-6 mb-8">
                                {/* Grade */}
                                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200">
                                    <div className="text-4xl font-bold text-purple-600 mb-2">
                                        {score >= 10 ? "S" : score >= 7 ? "A" : score >= 4 ? "B" : score >= 1 ? "C" : "D"}
                                    </div>
                                    <div className="text-sm font-medium text-purple-700">Grade</div>
                                </div>
                                
                                {/* Best Streak */}
                                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                                    <div className="text-4xl font-bold text-green-600 mb-2">
                                        {score}
                                    </div>
                                    <div className="text-sm font-medium text-green-700">Best Score</div>
                                </div>
                            </div>
                            
                            {/* Achievement Badges */}
                            <div className="space-y-4">
                                {score >= 10 && (
                                    <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-2xl p-6 border border-yellow-300 animate-bounce">
                                        <div className="flex items-center justify-center gap-3">
                                            <span className="text-3xl">🏆</span>
                                            <div>
                                                <div className="text-xl font-bold text-yellow-800">Master Detective!</div>
                                                <div className="text-sm text-yellow-700">Perfect instincts - you caught them all!</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {score >= 7 && score < 10 && (
                                    <div className="bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl p-6 border border-blue-300">
                                        <div className="flex items-center justify-center gap-3">
                                            <span className="text-3xl">🎖️</span>
                                            <div>
                                                <div className="text-xl font-bold text-blue-800">Expert Spotter!</div>
                                                <div className="text-sm text-blue-700">Exceptional detective work!</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {score >= 4 && score < 7 && (
                                    <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl p-6 border border-green-300">
                                        <div className="flex items-center justify-center gap-3">
                                            <span className="text-3xl">🎯</span>
                                            <div>
                                                <div className="text-xl font-bold text-green-800">Good Eye!</div>
                                                <div className="text-sm text-green-700">You've got sharp instincts!</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {score === 0 && (
                                    <div className="bg-gradient-to-r from-gray-100 to-slate-100 rounded-2xl p-6 border border-gray-300">
                                        <div className="flex items-center justify-center gap-3">
                                            <span className="text-3xl">🐕</span>
                                            <div>
                                                <div className="text-xl font-bold text-gray-800">The Dogs Won!</div>
                                                <div className="text-sm text-gray-700">They were too sneaky this time!</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {/* Score saving component */}
                        <GameResult
                            gameType="impostor"
                            score={score}
                            difficulty="normal"
                            className="max-w-2xl mx-auto mb-8"
                        />
                        
                        {/* Action Buttons */}
                        <div className="flex justify-center">
                            <button
                                onClick={resetGame}
                                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-2xl font-bold text-lg transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
                            >
                                Play Again
                            </button>
                        </div>
                    </div>
                </div>
                
                {/* Add CSS animations */}
                <style jsx>{`
                    @keyframes fade-in {
                        from { opacity: 0; transform: translateY(-20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .animate-fade-in {
                        animation: fade-in 0.8s ease-out;
                    }
                `}</style>
            </GameLayout>
        );
    }

    return (
        <GameLayout>
            <div className="min-h-screen p-4">
                <div className="text-center max-w-7xl mx-auto w-full">
                    {/* Header */}
                    <div>
                        <h1 className="text-5xl font-bold text-gray-800 mb-4">
                            Dog Impostor
                        </h1>
                        
                        {/* Stats */}
                        <div className="bg-white rounded-2xl shadow-md p-4 border border-gray-100">
                            <div className="flex flex-wrap justify-center gap-8 items-center">
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-600 font-medium">Score:</span>
                                    <span className="text-2xl font-bold text-blue-600">{score}</span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-600 font-medium">Lives:</span>
                                    <div className="flex gap-1">
                                        {Array.from({length: 3}, (_, i) => (
                                            <span key={i} className={`text-xl ${i < lives ? '' : 'opacity-30'}`}>
                                                ❤️
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-2 min-w-[100px]">
                                    <span className="text-gray-600 font-medium">Time:</span>
                                    {!loading && !revealed ? (
                                        <span className={`text-xl font-bold ${
                                            timeLeft <= 5 ? 'text-red-500' : 'text-orange-500'
                                        }`}>
                                            {timeLeft}s
                                        </span>
                                    ) : (
                                        <span className="text-xl font-bold text-gray-400">--</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Breed Info / Message */}
                    <div className="h-16 flex items-center justify-center">
                        {revealed ? (
                            <div className={`p-3 rounded-xl font-medium ${
                                message.includes('Correct') ? 'bg-green-100 text-green-800 border border-green-200' :
                                message.includes('Wrong') ? 'bg-red-100 text-red-800 border border-red-200' :
                                'bg-yellow-100 text-yellow-800 border border-yellow-200'
                            }`}>
                                {message}
                            </div>
                        ) : mainBreed ? (
                            <div className="p-3">
                                <p className="text-gray-800 text-xl font-semibold">
                                    Find the impostor among the{" "}
                                    <span className="font-bold text-blue-600 capitalize text-2xl">
                                        {mainBreed}
                                    </span>{" "}
                                    dogs!
                                </p>
                            </div>
                        ) : null}
                    </div>

                    {/* Game Area */}
                    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 h-[600px]">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-full">
                                <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                                <span className="text-lg text-gray-600">
                                    Loading dogs...
                                </span>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-6 justify-center w-full h-full content-center max-w-4xl mx-auto">
                                {images.map((img, i) => {
                                    let borderClass = "border-2 border-gray-200";
                                    let shadowClass = "shadow-sm hover:shadow-md";
                                    
                                    if (revealed) {
                                        if (i === impostorIndex) {
                                            borderClass = selected === impostorIndex
                                                ? "border-4 border-green-500"
                                                : "border-4 border-yellow-400";
                                            shadowClass = "shadow-md";
                                        } else if (i === selected) {
                                            borderClass = "border-4 border-red-400";
                                            shadowClass = "shadow-md";
                                        }
                                    } else if (i === selected) {
                                        borderClass = "border-4 border-blue-400";
                                        shadowClass = "shadow-md";
                                    }
                                    
                                    return (
                                        <div
                                            key={i}
                                            className={`group flex flex-col items-center transition-all duration-200 ${borderClass} ${shadowClass} rounded-lg bg-white hover:scale-[1.02] cursor-pointer overflow-hidden`}
                                            onClick={() => checkChoice(i)}
                                            tabIndex={0}
                                            aria-label={`Dog image ${i + 1}`}
                                            role="button"
                                            style={{ outline: "none" }}
                                        >
                                            <div className="w-full overflow-hidden">
                                                <img
                                                    src={img.url}
                                                    alt={`dog ${i + 1}`}
                                                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            </div>
                                            
                                            {revealed && (
                                                <div className="p-3 w-full text-center bg-gray-50">
                                                    <span className={`text-sm font-medium capitalize ${
                                                        img.isImpostor
                                                            ? selected === impostorIndex
                                                                ? "text-green-600"
                                                                : "text-yellow-600"
                                                            : "text-gray-700"
                                                    }`}>
                                                        {getBreedName(img)}
                                                        {img.isImpostor && (
                                                            <span className="ml-2 px-2 py-1 bg-yellow-200 text-yellow-800 rounded-full text-xs font-semibold">
                                                                IMPOSTOR
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </GameLayout>
    );
}