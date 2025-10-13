import React, { useEffect, useState, useRef } from "react";
import GameLayout from "../components/GameLayout";
import GameResult from "../components/GameResult";
import axios from "axios";

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

export default function Quiz() {
    const [dog, setDog] = useState(null);
    const [choices, setChoices] = useState([]);
    const [selected, setSelected] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [score, setScore] = useState(0);
    const [question, setQuestion] = useState(1);
    const [finished, setFinished] = useState(false);
    const [pawIdx, setPawIdx] = useState(null);
    const [animating, setAnimating] = useState(false);
    const [timer, setTimer] = useState(15);
    const [mode, setMode] = useState("image-to-breed"); 
    const [totalQuestions, setTotalQuestions] = useState(10);
    const [quizStarted, setQuizStarted] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [completionTime, setCompletionTime] = useState(null);
    const [showInstructions, setShowInstructions] = useState(true);
    const timerRef = useRef();
    const correctAudio = useRef(null);
    const wrongAudio = useRef(null);

    const fetchQuiz = async () => {
        setLoading(true);
        setResult(null);
        setSelected(null);
        setPawIdx(null);
        setAnimating(false);
        setImageLoaded(false);

        try {
            const res = await axios.get('/api/dog/quiz');
            const data = res.data;
            
            setMode(data.mode);
            setDog(data.dog);
            setChoices(data.choices);
        } catch (error) {
            console.error("Error fetching quiz data:", error);
            // Enhanced fallback data with multiple breeds and sample images
            const fallbackBreeds = [
                'golden retriever', 'labrador', 'poodle', 'bulldog', 
                'german shepherd', 'border collie', 'husky', 'beagle',
                'french bulldog', 'rottweiler', 'dachshund', 'chihuahua'
            ];
            
            // Randomly select 4 breeds for choices
            const shuffledBreeds = shuffle([...fallbackBreeds]);
            const selectedBreeds = shuffledBreeds.slice(0, 4);
            const correctBreed = selectedBreeds[0];
            
            // Use placeholder images or local images if available
            setDog({ 
                image: `https://via.placeholder.com/300x300/FFB347/FFFFFF?text=${encodeURIComponent(correctBreed.replace(' ', '+'))}`, 
                breed: correctBreed 
            });
            setChoices(selectedBreeds);
            setMode("image-to-breed");
        }
        setLoading(false);
    };

    useEffect(() => {
        if (quizStarted) {
            fetchQuiz();
        }
    }, [quizStarted]);

    useEffect(() => {
        if (!loading && dog && !selected && !finished) {
            if (mode === "image-to-breed") {
                if (imageLoaded) {
                    setTimer(15);
                    clearInterval(timerRef.current);
                    timerRef.current = setInterval(() => {
                        setTimer((prev) => {
                            if (prev <= 1) {
                                clearInterval(timerRef.current);
                                if (!selected) {
                                    setSelected("__timeout__");
                                    setResult(
                                        `Time's up! Correct answer: ${dog.breed}`
                                    );
                                }
                                return 0;
                            }
                            return prev - 1;
                        });
                    }, 1000);
                }
            } else {

                if (choices.length > 0 && choices.every((c) => c.imageLoaded)) {
                    setTimer(15);
                    clearInterval(timerRef.current);
                    timerRef.current = setInterval(() => {
                        setTimer((prev) => {
                            if (prev <= 1) {
                                clearInterval(timerRef.current);
                                if (!selected) {
                                    setSelected("__timeout__");
                                    setResult(
                                        `Time's up! Correct answer: ${dog.breed}`
                                    );
                                }
                                return 0;
                            }
                            return prev - 1;
                        });
                    }, 1000);
                }
            }
        }
        return () => clearInterval(timerRef.current);
    }, [loading, dog, selected, finished, imageLoaded, choices, mode]);

    const handleChoice = (choice, idx) => {
        setSelected(choice);
        setPawIdx(idx);
        setAnimating(true);
        let isCorrect = false;
        if (mode === "image-to-breed") {
            if (choice === dog.breed) {
                setResult("Correct!");
                setScore((prev) => prev + 1);
                isCorrect = true;
            } else {
                setResult("Wrong!");
            }
        } else {
            if (choice.breed === dog.breed) {
                setResult("Correct!");
                setScore((prev) => prev + 1);
                isCorrect = true;
            } else {
                setResult("Wrong!");
            }
        }

        if (isCorrect && correctAudio.current) {
            correctAudio.current.currentTime = 0;
            correctAudio.current.play();
        }
        if (!isCorrect && wrongAudio.current) {
            wrongAudio.current.currentTime = 0;
            wrongAudio.current.play();
        }
        clearInterval(timerRef.current);
        setTimeout(() => setAnimating(false), 1200);
    };

    const handleNext = () => {
        if (question < totalQuestions) {

            setQuestion((q) => q + 1);
            fetchQuiz();
            setTimer(15);
            clearInterval(timerRef.current);
        } else {
            setFinished(true);
            setCompletionTime(startTime ? Date.now() - startTime : null);
            setTimer(15);
            clearInterval(timerRef.current);
        }
    };

    const handleRestart = () => {
        setScore(0);
        setQuestion(1);
        setFinished(false);
        setQuizStarted(false);
        fetchQuiz();
        setTimer(15);
        clearInterval(timerRef.current);
    };

    function getFunMessage(score) {
        const messages = {
            low: [
                "Uh-oh! 🐶 Looks like you’ve been chasing your own tail. Time to brush up on those breeds!",
                "You’re still a puppy in training. Don’t worry — every good doggo starts somewhere!",
            ],
            mid: [
                "Not bad! 🐕 You’ve got a good nose for breeds, but you still miss a few scents.",
                "You’re like a curious pup — learning fast, but still chewing on the wrong slipper sometimes!",
            ],
            high: [
                "Pawesome job! 🦴 You really know your doggos. You’re almost a breed expert!",
                "Your knowledge is barking up the right tree. Just a few more correct answers and you’ll be top dog!",
            ],
            top: [
                "Woof-tastic! 🐾 You’re the ultimate Dog Breed Champion!",
                "Bow-wow! 🎉 You’re top of the pack — every dog at the park respects your breed knowledge!",
            ],
        };
        if (score <= 2) return messages.low[Math.floor(Math.random() * 2)];
        if (score <= 5) return messages.mid[Math.floor(Math.random() * 2)];
        if (score <= 8) return messages.high[Math.floor(Math.random() * 2)];
        return messages.top[Math.floor(Math.random() * 2)];
    }

    return (
        <GameLayout>
            <audio
                ref={correctAudio}
                src="/audio/correct.mp3"
                preload="auto"
            />
            <audio ref={wrongAudio} src="/audio/wrong.mp3" preload="auto" />
            <div className="min-h-screen pt-2 pb-4 px-2 sm:px-4 flex flex-col items-center">
                <div className="flex items-center justify-center gap-3 mb-2 sm:mb-3">
                    <h2 className="text-xl sm:text-2xl md:text-4xl font-extrabold text-center text-gray-800 drop-shadow">
                        Guess the Breed
                    </h2>
                    <button
                        onClick={() => setShowInstructions(true)}
                        className="p-2 bg-blue-100 hover:bg-blue-200 rounded-full text-blue-600 hover:text-blue-800 transition-all duration-200"
                        title="Show instructions"
                    >
                        ❓
                    </button>
                </div>
                {!quizStarted ? (
                    <>
                        {/* Instructions Modal */}
                        {showInstructions && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-200 w-full max-w-md mx-auto relative max-h-[90vh] overflow-y-auto">
                                    <button
                                        onClick={() => setShowInstructions(false)}
                                        className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-all duration-200 text-lg font-medium"
                                    >
                                        ×
                                    </button>
                                    
                                    <div className="text-center mb-6">
                                        <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                                            🐕
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-800 mb-2">
                                            How to Play
                                        </h3>
                                        <p className="text-gray-600">
                                            Test your dog breed knowledge!
                                        </p>
                                    </div>

                                    <div className="space-y-4 mb-6">
                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <span className="text-blue-600 text-sm font-bold">1</span>
                                            </div>
                                            <div>
                                                <p className="text-gray-700 leading-relaxed">
                                                    You'll see either a <span className="font-semibold text-orange-600">dog photo</span> or a <span className="font-semibold text-orange-600">breed name</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <span className="text-green-600 text-sm font-bold">2</span>
                                            </div>
                                            <div>
                                                <p className="text-gray-700 leading-relaxed">
                                                    Choose the correct match from <span className="font-semibold text-green-600">four options</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <span className="text-purple-600 text-sm font-bold">3</span>
                                            </div>
                                            <div>
                                                <p className="text-gray-700 leading-relaxed">
                                                    You have <span className="font-semibold text-purple-600">15 seconds</span> per question
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl p-4 mb-6 border border-orange-200">
                                        <p className="text-center text-orange-700 font-medium">
                                            Ready to become the ultimate dog expert?
                                        </p>
                                    </div>

                                    <div className="flex justify-center">
                                        <button
                                            onClick={() => setShowInstructions(false)}
                                            className="px-8 py-3 bg-gradient-to-r from-orange-400 to-pink-400 text-white rounded-xl font-bold shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200"
                                        >
                                            Let's Play!
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* Quiz Setup Section */}
                        <div className="bg-gradient-to-br from-[#fbeee6] via-[#fdf6f0] to-white rounded-[20px] shadow-lg p-4 sm:p-8 md:p-12 border-2 border-orange-200 w-full max-w-lg mx-auto">
                            <div className="mb-6 sm:mb-8 text-xl sm:text-2xl md:text-3xl font-extrabold text-center text-orange-700">
                                How many questions can your inner pup handle?
                            </div>
                            <div className="mb-6 sm:mb-8 grid grid-cols-2 sm:flex sm:flex-row gap-3 sm:gap-6">
                                {[10, 15, 20, 30].map((num) => (
                                    <button
                                        key={num}
                                        className={`w-16 sm:w-20 h-12 sm:h-16 rounded-xl sm:rounded-2xl text-xl sm:text-2xl font-bold shadow-md border-2 transition-all duration-200
                      ${
                          totalQuestions === num
                              ? "bg-orange-100 text-orange-700 border-orange-300 ring-4 ring-orange-200 scale-105"
                              : "bg-white text-orange-700 border-orange-200 hover:bg-orange-50 hover:scale-105 hover:shadow-lg"
                      }`}
                                        onClick={() => setTotalQuestions(num)}
                                    >
                                        {num}
                                        {totalQuestions === num && (
                                            <span className="absolute -top-3 -right-3 bg-green-300 text-white text-xs px-2 py-1 rounded-full shadow font-semibold animate-bounce">
                                                ✓
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                            <button
                                className="mt-4 sm:mt-8 w-full px-6 sm:px-8 py-3 sm:py-4 bg-orange-400 text-white rounded-xl sm:rounded-2xl text-lg sm:text-xl font-bold shadow hover:scale-105 hover:bg-orange-500 transition-all duration-200"
                                onClick={() => {
                                    setScore(0);
                                    setQuestion(1);
                                    setFinished(false);
                                    setQuizStarted(true);
                                    setStartTime(Date.now());
                                }}
                            >
                                Start Quiz
                            </button>
                        </div>
                    </>
                ) : finished ? (
                    <div className="space-y-6">
                        <div className="flex flex-col items-center justify-center min-h-[220px] bg-gradient-to-br from-[#e6f7fb] via-white to-[#f0f7fd] rounded-[20px] shadow-lg p-4 sm:p-8 md:p-12 border-4 border-green-200 w-full max-w-lg mx-auto">
                            <div className="mb-6 text-2xl md:text-3xl font-bold text-green-600 text-center animate-fade-in">
                                🎉 Congratulations! 🎉
                            </div>
                            <div className="mb-4 text-xl md:text-2xl text-center text-green-700">
                                You scored {score} out of {totalQuestions}!
                            </div>
                            <div className="mb-6 text-base md:text-lg text-center text-gray-800 font-semibold">
                                {getFunMessage(score)}
                            </div>
                            <button
                                className="mt-8 px-7 py-3 bg-gradient-to-r from-green-400 to-blue-400 text-white rounded-xl text-lg md:text-xl font-bold shadow-lg hover:scale-105 hover:from-blue-400 hover:to-green-400 transition-all duration-200"
                                onClick={() => {
                                    setScore(0);
                                    setQuestion(1);
                                    setFinished(false);
                                    setQuizStarted(false);
                                    setStartTime(null);
                                    setCompletionTime(null);
                                    setShowInstructions(true);
                                }}
                            >
                                <span role="img" aria-label="restart">
                                    🔄
                                </span>{" "}
                                Restart Quiz
                            </button>
                        </div>
                        
                        {/* Score saving component */}
                        <GameResult
                            gameType="quiz"
                            score={score}
                            difficulty="normal"
                            timeCompleted={completionTime}
                            className="max-w-lg mx-auto"
                        />
                    </div>
                ) : (
                    <>
                        <div
                            className="w-full max-w-lg mx-auto mb-2"
                            style={{ position: "relative" }}
                        >
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden shadow w-full">
                                <div
                                    className="h-full bg-gradient-to-r from-orange-400 to-pink-400 transition-all duration-500"
                                    style={{
                                        width:
                                            totalQuestions === 1
                                                ? "100%"
                                                : `${Math.min(
                                                      ((question - 1) /
                                                          (totalQuestions -
                                                              1)) *
                                                          100,
                                                      100
                                                  )}%`,
                                    }}
                                />
                            </div>

                            <div
                                style={{
                                    position: "absolute",
                                    top: "-32px",
                                    left: `calc(${
                                        ((question - 1) / totalQuestions) *
                                        100
                                    }% - 18px)`,
                                    transition:
                                        "left 0.5s cubic-bezier(0.4,0,0.2,1)",
                                    fontSize: "2rem",
                                    pointerEvents: "none",
                                    zIndex: 2,
                                    width: "36px",
                                    height: "36px",
                                    transform: "scaleX(-1)",
                                }}
                                aria-label="dog"
                                role="img"
                            >
                                🐕
                            </div>
                            <div className="text-right text-xs text-gray-500 mt-1">
                                Question {question} of {totalQuestions}
                            </div>
                        </div>
                        {loading && (
                            <p className="text-base sm:text-lg md:text-xl text-center animate-pulse">
                                Loading...
                            </p>
                        )}
                        {!loading && dog && (
                            <div className="flex flex-col items-center justify-center w-full max-w-lg mx-auto rounded-[20px] shadow-lg p-4 sm:p-8 md:p-12">
                                <div className="flex w-full justify-between items-center mb-4 sm:mb-6">
                                    <div className="bg-green-200 rounded px-2 sm:px-3 py-1 text-sm sm:text-base font-semibold shadow text-gray-800">
                                        Score: {score}
                                    </div>
                                    <div className="bg-orange-200 rounded px-2 sm:px-3 py-1 text-sm sm:text-base font-bold shadow text-orange-600">
                                        {timer}s
                                    </div>
                                </div>
                                {mode === "image-to-breed" ? (
                                    <>
                                        <div className="mb-6 sm:mb-8 flex justify-center">
                                            <img
                                                src={dog.image}
                                                alt="Dog"
                                                className="w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 object-cover rounded-2xl sm:rounded-3xl shadow-2xl border-4 border-orange-200"
                                                onLoad={() =>
                                                    setImageLoaded(true)
                                                }
                                            />
                                            {!imageLoaded && (
                                                <div className="absolute flex items-center justify-center w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 bg-white bg-opacity-70 rounded-3xl">
                                                    <span className="text-orange-400 text-xl font-bold animate-pulse">
                                                        Loading image...
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-2 w-full relative">
                                            {choices.map((breed, idx) => (
                                                <div
                                                    className="relative flex justify-center items-center"
                                                    key={breed + idx}
                                                >
                                                    <button
                                                        className={`w-full max-w-xs h-12 sm:h-14 flex flex-col justify-center items-center px-2 sm:px-3 py-2 rounded-xl border-2 text-sm sm:text-base md:text-lg font-bold shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-400 hover:scale-105 bg-white
                                ${
                                    selected === breed
                                        ? breed === dog.breed
                                            ? "bg-green-200 border-green-600 scale-105 ring-4 ring-green-300"
                                            : "bg-red-200 border-red-600 scale-105 ring-4 ring-red-300"
                                        : "border-orange-200"
                                }
                                ${
                                    selected && selected !== breed
                                        ? "opacity-60"
                                        : ""
                                }
                                ${
                                    selected &&
                                    breed === dog.breed &&
                                    selected !== dog.breed
                                        ? "bg-green-200 border-green-600 ring-4 ring-green-300"
                                        : ""
                                }
                              `}
                                                        onClick={() =>
                                                            !selected &&
                                                            handleChoice(
                                                                breed,
                                                                idx
                                                            )
                                                        }
                                                        disabled={
                                                            !!selected
                                                        }
                                                    >
                                                        {breed}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="mb-6 sm:mb-8 text-lg sm:text-xl md:text-2xl font-bold text-center text-orange-700 underline">
                                            {dog.breed}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-2 w-full relative">
                                            {choices.map((choice, idx) => {
                                                const isSelected =
                                                    selected === choice;
                                                const isCorrect =
                                                    choice.breed === dog.breed;
                                                let highlightClass = "";
                                                if (
                                                    selected &&
                                                    isCorrect &&
                                                    (isSelected ||
                                                        selected.breed !==
                                                            dog.breed)
                                                ) {
                                                    highlightClass =
                                                        "border-8 border-green-600 bg-green-100 shadow-xl ring-4 ring-green-300";
                                                }
                                                return (
                                                    <div
                                                        className="relative flex justify-center items-center"
                                                        key={
                                                            choice.image +
                                                            idx
                                                        }
                                                    >
                                                        <button
                                                            className={`w-full max-w-xs h-36 md:h-44 flex flex-col justify-center items-center px-2 py-2 rounded-xl border-2 shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-400 hover:scale-105 bg-white
                                  ${
                                      isSelected
                                          ? isCorrect
                                              ? "bg-green-200 border-green-600 scale-105 ring-4 ring-green-300"
                                              : "bg-red-200 border-red-600 scale-105 ring-4 ring-red-300"
                                          : "border-orange-200"
                                  }
                                  ${
                                      selected && !isSelected
                                          ? "opacity-60"
                                          : ""
                                  } ${
                                                                    selected &&
                                                                    isCorrect &&
                                                                    (isSelected ||
                                                                        selected.breed !==
                                                                            dog.breed)
                                                                        ? "bg-green-200 border-green-600 ring-4 ring-green-300"
                                                                        : ""
                                                                }
                                  ${highlightClass}`}
                                                            onClick={() =>
                                                                !selected &&
                                                                handleChoice(
                                                                    choice,
                                                                    idx
                                                                )
                                                            }
                                                            disabled={
                                                                !!selected
                                                            }
                                                        >
                                                            <img
                                                                src={
                                                                    choice.image
                                                                }
                                                                alt={
                                                                    choice.breed
                                                                }
                                                                className="w-full h-full object-cover rounded-xl"
                                                                onLoad={() => {
                                                                    setChoices(
                                                                        (
                                                                            prev
                                                                        ) =>
                                                                            prev.map(
                                                                                (
                                                                                    c,
                                                                                    i
                                                                                ) =>
                                                                                    i ===
                                                                                    idx
                                                                                        ? {
                                                                                              ...c,
                                                                                              imageLoaded: true,
                                                                                          }
                                                                                        : c
                                                                            )
                                                                    );
                                                                }}
                                                            />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}

                                {result && mode === "image-to-breed" && (
                                    <div
                                        className={`mt-1 mb-2 text-lg md:text-xl font-bold text-center flex flex-col items-center animate-fade-in
                      ${
                          selected && selected === dog.breed
                              ? "text-green-600"
                              : "text-red-600"
                      }`}
                                    >
                                        {result === "Correct!"
                                            ? result
                                            : null}
                                        {selected &&
                                            selected !== dog.breed &&
                                            selected !== "__timeout__" && (
                                                <span>
                                                    Wrong!{" "}
                                                    <span className="text-gray-700 text-sm font-normal">
                                                        Correct Answer:{" "}
                                                        <span className="font-bold">
                                                            {dog.breed}
                                                        </span>
                                                    </span>
                                                </span>
                                            )}
                                        {selected === "__timeout__" && (
                                            <>
                                                <span>Time's up!</span>
                                                <span className="text-gray-700 text-sm font-normal mt-1">
                                                    Correct answer:{" "}
                                                    <span className="font-bold">
                                                        {dog.breed}
                                                    </span>
                                                </span>
                                            </>
                                        )}
                                        <button
                                            className="mt-2 px-5 py-2 bg-orange-500 text-white rounded-lg text-lg font-bold shadow hover:scale-105 hover:bg-orange-600 transition-all duration-200"
                                            onClick={handleNext}
                                            disabled={
                                                loading ||
                                                !selected ||
                                                animating
                                            }
                                        >
                                            {question < totalQuestions
                                                ? "Next"
                                                : "Finish"}
                                        </button>
                                    </div>
                                )}

                                {result &&
                                    mode === "breed-to-image" &&
                                    selected && (
                                        <div
                                            className={`mt-1 mb-2 text-lg md:text-xl font-bold text-center flex flex-col items-center animate-fade-in
                      ${
                          selected.breed === dog.breed
                              ? "text-green-600"
                              : "text-red-600"
                      }`}
                                        >
                                            {selected.breed === dog.breed
                                                ? "Correct!"
                                                : null}
                                            {selected.breed !== dog.breed &&
                                                selected !==
                                                    "__timeout__" && (
                                                    <span>Wrong!</span>
                                                )}
                                            {selected === "__timeout__" && (
                                                <span> Time's up!</span>
                                            )}
                                            <button
                                                className="mt-2 px-5 py-2 bg-orange-500 text-white rounded-lg text-lg font-bold shadow hover:scale-105 hover:bg-orange-600 transition-all duration-200"
                                                onClick={handleNext}
                                                disabled={
                                                    loading ||
                                                    !selected ||
                                                    animating
                                                }
                                            >
                                                {question < totalQuestions
                                                    ? "Next"
                                                    : "Finish"}
                                            </button>
                                        </div>
                                    )}
                            </div>
                        )}
                        {!loading && !dog && (
                            <p className="text-lg md:text-xl text-center text-red-600 animate-pulse">
                                Could not load quiz. Try again.
                            </p>
                        )}
                    </>
                )}
            </div>
        </GameLayout>
    );
}
