import React, { useEffect, useState } from "react";
import GameLayout from "../components/GameLayout";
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
    const [rounds, setRounds] = useState(0);

    useEffect(() => {
        startGame();
    }, []);

    const startGame = async () => {
        setMessage("Find the impostor!");
        setImages([]);
        setImpostorIndex(null);
        setMainBreed("");
        setImpostorBreed("");
        setSelected(null);
        setRevealed(false);
        setLoading(true);

        try {
            // Get list of all breeds
            const breedsResponse = await axios.get(
                "https://dog.ceo/api/breeds/list/all"
            );
            const breeds = Object.keys(breedsResponse.data.message);

            // Select two random breeds
            const shuffledBreeds = breeds.sort(() => 0.5 - Math.random());
            const mainBreedName = shuffledBreeds[0];
            const impostorBreedName = shuffledBreeds[1];

            // Fetch 3-4 images of the main breed
            const mainBreedImages = await Promise.all([
                axios.get(
                    `https://dog.ceo/api/breed/${mainBreedName}/images/random`
                ),
                axios.get(
                    `https://dog.ceo/api/breed/${mainBreedName}/images/random`
                ),
                axios.get(
                    `https://dog.ceo/api/breed/${mainBreedName}/images/random`
                ),
            ]);

            // Fetch 1 image of the impostor breed
            const impostorResponse = await axios.get(
                `https://dog.ceo/api/breed/${impostorBreedName}/images/random`
            );

            // Create images array
            const gameImages = [
                ...mainBreedImages.map((res) => ({
                    url: res.data.message,
                    isImpostor: false,
                })),
                { url: impostorResponse.data.message, isImpostor: true },
            ];

            // Shuffle the images
            const shuffledImages = gameImages.sort(() => 0.5 - Math.random());
            const impostorIdx = shuffledImages.findIndex(
                (img) => img.isImpostor
            );

            setImages(shuffledImages);
            setImpostorIndex(impostorIdx);
            setMainBreed(mainBreedName);
            setImpostorBreed(impostorBreedName);
            setRounds((r) => r + 1);
        } catch (error) {
            console.error("Error fetching dogs:", error);
            setMessage("Error loading game. Try again!");

            // Fallback with placeholder images
            const fallbackImages = [
                { url: "https://placedog.net/200/200?random=1", isImpostor: false },
                { url: "https://placedog.net/200/200?random=2", isImpostor: false },
                { url: "https://placedog.net/200/200?random=3", isImpostor: false },
                { url: "https://placedog.net/200/200?random=4", isImpostor: true },
            ];
            const shuffledFallback = fallbackImages.sort(() => 0.5 - Math.random());
            setImages(shuffledFallback);
            setImpostorIndex(shuffledFallback.findIndex((img) => img.isImpostor));
            setMainBreed("Unknown");
            setImpostorBreed("Mystery");
        } finally {
            setLoading(false);
        }
    };

    const checkChoice = (index) => {
        if (revealed) return;
        setSelected(index);
        setRevealed(true);
        if (index === impostorIndex) {
            setMessage("🎉 Correct! That’s the impostor!");
            setScore((s) => s + 1);
        } else {
            setMessage("❌ Try Again. The impostor was highlighted!");
        }
    };

    const getBreedName = (img) => (img.isImpostor ? impostorBreed : mainBreed);

    return (
        <GameLayout>
            <div className="p-6 text-center max-w-2xl mx-auto w-full flex flex-col items-center">
                <h2 className="text-2xl font-bold mb-4">🐶 Dog Impostor</h2>
                <div className="mb-2 flex flex-wrap justify-center gap-6 items-center">
                    <span className="text-lg font-semibold text-green-700">
                        Score: {score}
                    </span>
                    <span className="text-lg text-gray-500">
                        Rounds: {rounds}
                    </span>
                </div>
                <p className="mb-2">{message}</p>
                {mainBreed && !revealed && (
                    <p className="mb-4 text-gray-600">
                        Find the impostor among the{" "}
                        <span className="font-semibold capitalize">
                            {mainBreed}
                        </span>{" "}
                        dogs!
                    </p>
                )}

                <div
                    className="flex flex-col items-center justify-center w-full mb-6"
                    style={{ minHeight: 360 }}
                >
                    {loading ? (
                        <div className="flex flex-col items-center justify-center w-full h-full">
                            <svg
                                className="animate-spin h-8 w-8 text-blue-500 mb-2"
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
                                    d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 01-8 8z"
                                />
                            </svg>
                            <span className="text-lg text-blue-500">
                                Loading dogs...
                            </span>
                        </div>
                    ) : (
                        <div
                            className={`
                                grid
                                gap-6 justify-center w-full
                                grid-cols-1
                                sm:grid-cols-2
                                ${images.length > 4 ? "md:grid-cols-3" : ""}
                                transition-all
                            `}
                        >
                            {images.map((img, i) => {
                                let border = "border-4 border-transparent";
                                if (revealed) {
                                    if (i === impostorIndex) {
                                        border =
                                            selected === impostorIndex
                                                ? "border-4 border-green-500"
                                                : "border-4 border-yellow-400";
                                    } else if (i === selected) {
                                        border = "border-4 border-red-400";
                                    }
                                } else if (i === selected) {
                                    border = "border-4 border-blue-400";
                                }
                                return (
                                    <div
                                        key={i}
                                        className={`flex flex-col items-center transition-all duration-200 ${border} rounded-2xl bg-white shadow-lg hover:scale-105 cursor-pointer`}
                                        onClick={() => checkChoice(i)}
                                        tabIndex={0}
                                        aria-label={`Dog image ${i + 1}`}
                                        role="button"
                                        style={{ outline: "none" }}
                                    >
                                        <img
                                            src={img.url}
                                            alt={`dog ${i + 1}`}
                                            className="rounded-2xl w-full h-40 object-cover"
                                        />
                                        {revealed && (
                                            <span
                                                className={`mt-2 text-sm capitalize font-medium ${
                                                    img.isImpostor
                                                        ? selected ===
                                                          impostorIndex
                                                            ? "text-green-600"
                                                            : "text-yellow-600"
                                                        : "text-gray-700"
                                                }`}
                                            >
                                                {getBreedName(img)}
                                                {img.isImpostor &&
                                                    " (Impostor)"}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="min-h-[48px] flex items-center justify-center w-full">
                    <button
                        onClick={startGame}
                        className={`px-5 py-2 bg-blue-500 text-white rounded-xl shadow hover:bg-blue-600 transition w-full sm:w-auto ${
                            revealed ? "visible" : "invisible"
                        }`}
                        disabled={loading}
                    >
                        🔄 Play Again
                    </button>
                </div>
            </div>
        </GameLayout>
    );
}
