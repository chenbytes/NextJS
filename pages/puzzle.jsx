import React, { useState } from "react";
import GameLayout from "../components/GameLayout";
import axios from "axios";

export default function Puzzle() {
    const [dogImage, setDogImage] = useState("");
    const [tiles, setTiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [gameStarted, setGameStarted] = useState(false);
    const [moves, setMoves] = useState(0);
    const [solved, setSolved] = useState(false);
    const [breed, setBreed] = useState("");
    const [showSolution, setShowSolution] = useState(false);
    const [difficulty, setDifficulty] = useState(3);

    const gridSize = difficulty;
    const totalTiles = gridSize * gridSize;

    const fetchDogImage = async () => {
        try {
            setLoading(true);
            const response = await axios.get("https://dog.ceo/api/breeds/image/random");
            setDogImage(response.data.message);
            // Extract breed name from URL if possible, otherwise use "Dog"
            const urlParts = response.data.message.split('/');
            const breedIndex = urlParts.findIndex(part => part === 'breeds');
            const breed = breedIndex !== -1 && urlParts[breedIndex + 1] 
                ? urlParts[breedIndex + 1].charAt(0).toUpperCase() + urlParts[breedIndex + 1].slice(1)
                : "Dog";
            setBreed(breed);
        } catch (error) {
            // Fallback to placeholder images if API fails
            const fallback = `https://placedog.net/300/300?random=${Date.now()}`;
            setDogImage(fallback);
            setBreed("Unknown");
        } finally {
            setLoading(false);
        }
    };

    const initializePuzzle = () => {
        const initialTiles = Array.from({ length: totalTiles }, (_, i) => ({
            index: i,
            isEmpty: i === totalTiles - 1,
        }));
        const shuffled = shuffleTiles([...initialTiles]);
        setTiles(shuffled);
        setMoves(0);
        setSolved(false);
    };

    const shuffleTiles = (tilesArr) => {
        let arr = [...tilesArr];

        for (let i = 0; i < 100; i++) {
            const possibleMoves = getPossibleMoves(arr);
            const randomMove =
                possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
            arr = moveTile(arr, randomMove);
        }
        return arr;
    };

    const getPossibleMoves = (tilesArr) => {
        const emptyIndex = tilesArr.findIndex((tile) => tile.isEmpty);
        const row = Math.floor(emptyIndex / gridSize);
        const col = emptyIndex % gridSize;
        const moves = [];
        if (row > 0) moves.push(emptyIndex - gridSize);
        if (row < gridSize - 1) moves.push(emptyIndex + gridSize);
        if (col > 0) moves.push(emptyIndex - 1);
        if (col < gridSize - 1) moves.push(emptyIndex + 1);
        return moves;
    };

    const moveTile = (tilesArr, tileIndex) => {
        const emptyTileIndex = tilesArr.findIndex((tile) => tile.isEmpty);
        const newTiles = [...tilesArr];
        [newTiles[emptyTileIndex], newTiles[tileIndex]] = [
            newTiles[tileIndex],
            newTiles[emptyTileIndex],
        ];
        return newTiles;
    };

    const handleTileClick = (clickedIndex) => {
        if (solved) return;
        const emptyTileIndex = tiles.findIndex((tile) => tile.isEmpty);

        const row1 = Math.floor(clickedIndex / gridSize);
        const col1 = clickedIndex % gridSize;
        const row2 = Math.floor(emptyTileIndex / gridSize);
        const col2 = emptyTileIndex % gridSize;
        const isAdjacent = Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
        if (isAdjacent) {
            const newTiles = moveTile(tiles, clickedIndex);
            setTiles(newTiles);
            setMoves(moves + 1);
            checkSolution(newTiles);
        }
    };

    const checkSolution = (tilesArr) => {
        const isSolved = tilesArr.every((tile, idx) => tile.index === idx);
        if (isSolved) setSolved(true);
    };

    const startGame = async () => {
        setGameStarted(true);
        setLoading(true);
        await fetchDogImage();
        initializePuzzle();
        setLoading(false);
        setShowSolution(false);
    };

    const resetGame = () => {
        initializePuzzle();
        setShowSolution(false);
    };

    const handleNewDog = async () => {
        setLoading(true);
        await fetchDogImage();
        initializePuzzle();
        setShowSolution(false);
        setLoading(false);
    };

    const getBackgroundPosition = (index) => {
        const row = Math.floor(index / gridSize);
        const col = index % gridSize;
        return `${(col * 100) / (gridSize - 1)}% ${
            (row * 100) / (gridSize - 1)
        }%`;
    };

    if (!gameStarted) {
        return (
            <GameLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <h2 className="text-3xl font-extrabold text-blue-700 mb-4">
                        🐶 Dog Puzzle
                    </h2>
                    <p className="text-lg text-gray-700 mb-6">
                        Rearrange the tiles to solve the puzzle!
                    </p>
                    <div className="mb-4 flex flex-col items-center">
                        <label className="mb-2 font-semibold text-blue-700">
                            Select Difficulty:
                        </label>
                        <div className="flex gap-2">
                            {[3, 4, 5].map((size) => (
                                <button
                                    key={size}
                                    className={`px-4 py-2 rounded-lg font-bold border transition-colors ${
                                        difficulty === size
                                            ? "bg-blue-600 text-white border-blue-700"
                                            : "bg-white text-blue-700 border-blue-300 hover:bg-blue-100"
                                    }`}
                                    onClick={() => setDifficulty(size)}
                                >
                                    {size} x {size}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button
                        onClick={startGame}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors mt-4 shadow-lg"
                    >
                        Start Puzzle
                    </button>
                </div>
            </GameLayout>
        );
    }

    return (
        <GameLayout>
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 rounded-xl shadow-lg">
                <h2 className="text-3xl font-extrabold text-blue-700 mb-4 drop-shadow-lg">
                    🐶 Dog Puzzle
                </h2>
                <div className="mb-2 text-center">
                    <p className="text-lg text-blue-900 font-bold mb-2">
                        Fix this {breed} image
                    </p>
                </div>
                <div className="mb-6 text-center">
                    <p className="text-lg text-blue-800 font-semibold mb-2 bg-blue-100 px-4 py-1 rounded shadow inline-block">
                        Moves: {moves}
                    </p>
                    {solved && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-xl mb-4 shadow-lg animate-bounce-in">
                            <span className="text-2xl">🎉</span>{" "}
                            <span className="font-bold">Congratulations!</span>{" "}
                            <br />
                            <span className="text-lg">
                                You solved the puzzle in{" "}
                                <span className="font-bold">{moves}</span>{" "}
                                moves!
                            </span>
                        </div>
                    )}
                </div>
                {loading ? (
                    <div className="flex flex-col items-center justify-center min-h-[40vh]">
                        <svg
                            className="animate-spin h-10 w-10 text-blue-400 mb-4"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="none"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v8z"
                            />
                        </svg>
                        <span className="text-gray-400 text-lg">
                            Loading dog...
                        </span>
                    </div>
                ) : (
                    <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                        <div
                            className="grid mb-8 max-w-md mx-auto bg-white rounded-2xl border-4 border-blue-200 shadow-2xl p-0 relative transition-all duration-300 hover:shadow-blue-200 hover:scale-[1.01] overflow-hidden"
                            style={{
                                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                                width: 100 * gridSize,
                                height: 100 * gridSize,
                                boxShadow:
                                    "0 8px 32px 0 rgba(31, 38, 135, 0.15) inset",
                            }}
                        >
                            {showSolution
                                ? Array.from(
                                      { length: totalTiles },
                                      (_, idx) => (
                                          <div
                                              key={idx}
                                              className="aspect-square overflow-hidden select-none bg-white border border-blue-100"
                                              style={{
                                                  width: 100,
                                                  height: 100,
                                                  backgroundImage: `url(${dogImage})`,
                                                  backgroundSize: `${
                                                      100 * gridSize
                                                  }px ${100 * gridSize}px`,
                                                  backgroundPosition:
                                                      getBackgroundPosition(
                                                          idx
                                                      ),
                                                  backgroundRepeat: "no-repeat",
                                                  opacity: 0.7,
                                                  filter: "blur(1px)",
                                              }}
                                          />
                                      )
                                  )
                                : tiles.map((tile, idx) => {
                                      const emptyTileIndex = tiles.findIndex(
                                          (t) => t.isEmpty
                                      );
                                      const row1 = Math.floor(idx / gridSize);
                                      const col1 = idx % gridSize;
                                      const row2 = Math.floor(
                                          emptyTileIndex / gridSize
                                      );
                                      const col2 = emptyTileIndex % gridSize;
                                      const isMovable =
                                          Math.abs(row1 - row2) +
                                              Math.abs(col1 - col2) ===
                                          1;
                                      return tile.isEmpty ? (
                                          <div
                                              key={idx}
                                              className="aspect-square rounded-none overflow-hidden transition-transform duration-200 select-none bg-gradient-to-br from-gray-100 to-gray-300 border-2 border-dashed border-blue-200 flex items-center justify-center"
                                              style={{
                                                  width: 100,
                                                  height: 100,
                                                  boxSizing: "border-box",
                                                  transition:
                                                      "box-shadow 0.2s, transform 0.2s",
                                              }}
                                          >
                                              <span className="flex w-full h-full items-center justify-center text-blue-200 text-5xl font-extrabold opacity-60 select-none">
                                                  •
                                              </span>
                                          </div>
                                      ) : (
                                          <div
                                              key={idx}
                                              className={`aspect-square rounded-none overflow-hidden transition-transform duration-200 select-none bg-white ${
                                                  isMovable
                                                      ? "ring-2 ring-blue-400 border-2 border-blue-400 cursor-pointer hover:scale-110 animate-pulse-border"
                                                      : ""
                                              } hover:shadow-xl`}
                                              onClick={() =>
                                                  handleTileClick(idx)
                                              }
                                              style={{
                                                  width: 100,
                                                  height: 100,
                                                  backgroundImage: `url(${dogImage})`,
                                                  backgroundSize: `${
                                                      100 * gridSize
                                                  }px ${100 * gridSize}px`,
                                                  backgroundPosition:
                                                      getBackgroundPosition(
                                                          tile.index
                                                      ),
                                                  backgroundRepeat: "no-repeat",
                                                  boxSizing: "border-box",
                                                  transition:
                                                      "box-shadow 0.2s, transform 0.2s",
                                              }}
                                              tabIndex={isMovable ? 0 : -1}
                                              aria-label={
                                                  isMovable
                                                      ? "Move tile"
                                                      : undefined
                                              }
                                              onKeyDown={(e) => {
                                                  if (
                                                      isMovable &&
                                                      (e.key === "Enter" ||
                                                          e.key === " ")
                                                  ) {
                                                      handleTileClick(idx);
                                                  }
                                              }}
                                          />
                                      );
                                  })}
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-sm text-gray-500 mb-2">
                                Reference
                            </span>
                            <img
                                src={dogImage}
                                alt="Reference Dog"
                                className="w-[120px] h-[120px] object-cover rounded-xl border-2 border-blue-200 shadow-md bg-white"
                                style={{ minWidth: 80, minHeight: 80 }}
                            />
                        </div>
                    </div>
                )}
                <div className="flex flex-wrap gap-3 mt-2 justify-center">
                    <button
                        onClick={resetGame}
                        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
                    >
                        Reshuffle
                    </button>
                    <button
                        onClick={handleNewDog}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
                    >
                        New Dog
                    </button>
                    <button
                        onClick={() => setShowSolution(!showSolution)}
                        className={`${
                            showSolution
                                ? "bg-blue-300 text-blue-900"
                                : "bg-blue-600 text-white"
                        } font-bold py-2 px-4 rounded-lg shadow transition-colors`}
                    >
                        {showSolution ? "Hide Solution" : "Show Solution"}
                    </button>
                    {solved && (
                        <button
                            onClick={startGame}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow transition-colors"
                        >
                            Play Again
                        </button>
                    )}
                </div>
            </div>
        </GameLayout>
    );
}
