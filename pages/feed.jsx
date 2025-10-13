import React, { useState, useEffect } from "react";
import GameLayout from "../components/GameLayout";
import axios from "axios";
import { useBgMusic } from "../pages/BgMusicProvider";

export default function Feed() {
    const { clickSoundEnabled } = useBgMusic();

    const clickAudio = React.useRef(null);
    React.useEffect(() => {
        clickAudio.current = new Audio("/audio/click.mp3");
        clickAudio.current.volume = 0.7;
    }, []);
    const playClick = () => {
        if (clickSoundEnabled && clickAudio.current) {
            clickAudio.current.currentTime = 0;
            clickAudio.current.play();
        }
    };

    const [dogs, setDogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDog, setSelectedDog] = useState(null);
    const [search, setSearch] = useState("");

    const fetchDogs = async () => {
        try {
            setLoading(true);
            // Use our backend API instead of calling Dog CEO directly
            const response = await axios.get("/api/dog/multiple/50");
            const dogsData = response.data.map((dog, index) => ({
                image: dog.image,
                breed: dog.breed,
                description: dog.description,
                id: index,
            }));
            setDogs(dogsData);
        } catch (error) {
            console.error("Error fetching dogs:", error);
            // Fallback to placeholder images if API fails
            const fallbackDogs = Array.from({ length: 50 }, (_, i) => ({
                image: `https://placedog.net/400/400?random=${i}`,
                breed: "Unknown",
                description: "No description available.",
                id: i,
            }));
            setDogs(fallbackDogs);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDogs();
    }, []);

    const filteredDogs = dogs.filter((dog) =>
        dog.breed.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <GameLayout>
            <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
                <h2 className="text-2xl font-bold text-center tracking-tight flex-1">
                    Dogstagram
                </h2>
                <input
                    type="text"
                    className="border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 transition w-full sm:w-64"
                    placeholder="Search breeds..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex justify-center items-center min-h-[40vh]">
                    <svg
                        className="animate-spin h-8 w-8 text-blue-400 mr-3"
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
                        Loading dogs...
                    </span>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-5 md:gap-8">
                    {filteredDogs.length === 0 ? (
                        <div className="col-span-full text-center text-gray-400 py-12">
                            No dogs found for "{search}"
                        </div>
                    ) : (
                        filteredDogs.map((dog, index) => (
                            <div
                                key={index}
                                className="relative group aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-gray-100 via-white to-blue-50 shadow-md hover:shadow-xl transition-all cursor-pointer border border-transparent hover:border-blue-300"
                                onClick={() => {
                                    playClick();
                                    setSelectedDog(dog);
                                }}
                                tabIndex={0}
                                role="button"
                                aria-label={`View details for ${dog.breed}`}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        playClick();
                                        setSelectedDog(dog);
                                    }
                                }}
                            >
                                <img
                                    src={dog.image}
                                    alt={dog.breed}
                                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-110 group-hover:brightness-105"
                                    loading="lazy"
                                />
                                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent px-3 py-2 flex items-end justify-center">
                                    <span className="text-white text-sm font-semibold drop-shadow-md tracking-wide text-center">
                                        {dog.breed}
                                    </span>
                                </div>
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full shadow">
                                        View
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {selectedDog && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-all p-4"
                    onClick={() => {
                        playClick();
                        setSelectedDog(null);
                    }}
                    aria-modal="true"
                    role="dialog"
                >
                    <div
                        className="relative bg-white rounded-3xl shadow-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto flex flex-col items-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition focus:outline-none focus:ring-2 focus:ring-blue-400 z-10"
                            onClick={() => {
                                playClick();
                                setSelectedDog(null);
                            }}
                            aria-label="Close"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                                className="w-5 h-5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                        
                        <img
                            src={selectedDog.image}
                            alt={selectedDog.breed}
                            className="rounded-2xl w-full max-h-[50vh] object-cover shadow-lg mb-4"
                        />
                        
                        <div className="w-full text-center mb-4">
                            <h3 className="text-2xl font-bold text-gray-800 mb-3">
                                {selectedDog.breed}
                            </h3>
                        </div>

                        <div className="w-full bg-gray-50 rounded-2xl p-4 space-y-3">
                            {selectedDog.age && (
                                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                                    <span className="font-semibold text-gray-700">Age:</span>
                                    <span className="text-gray-800">{selectedDog.age}</span>
                                </div>
                            )}
                            {selectedDog.description && (
                                <div>
                                    <h4 className="font-semibold text-gray-700 mb-2">Description:</h4>
                                    <p className="text-gray-800 leading-relaxed text-sm">
                                        {selectedDog.description}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </GameLayout>
    );
}
