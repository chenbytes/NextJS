import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Head from "next/head";
import { useBgMusic } from "./BgMusicProvider";
import GameLayout from "../components/GameLayout";
import { useUser } from "../context/UserContext";

export default function Home() {
    const { clickSoundEnabled } = useBgMusic();
    const { username, isInitialized } = useUser();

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

    const jackMessages = [
        {
            text: "Hi, I'm Jack 🐾, You can call me Jack or Jackieboy!",
        },
        {
            text: "Welcome to Jack, Fetch! Stay pawsitive today!",
        },
        {
            text: (
                <>
                    Need a hint?{" "}
                    <b>
                        Check the{" "}
                        <Link
                            href="/feed"
                            className="underline text-[#219cd9]"
                            onClick={playClick}
                        >
                            Doggo Feed
                        </Link>
                    </b>{" "}
                    to memorize breeds before playing!
                </>
            ),
        },
        {
            text: (
                <>
                    Try <b>Guess the Breed</b> or <b>Memory Game</b> to test
                    your dog knowledge!{" "}
                    <span role="img" aria-label="dog">
                        🐕
                    </span>
                </>
            ),
        },
        {
            text: (
                <>
                    Click{" "}
                    <span className="inline-block bg-[#219cd9]/20 px-2 rounded">
                        Home
                    </span>{" "}
                    anytime to return here!
                </>
            ),
        },
        {
            text: (
                <>
                    Have fun and stay pawsitive!{" "}
                    <span role="img" aria-label="paw">
                        🐾
                    </span>
                </>
            ),
        },
    ];

    const [msgIdx, setMsgIdx] = React.useState(0);
    const [displayText, setDisplayText] = useState("");
    const [isTyping, setIsTyping] = useState(true);
    const currentTextRef = useRef("");
    const typingSpeedRef = useRef(30); // ms per character

    // Function to convert React elements to string for typing animation
    const convertToPlainText = (element) => {
        if (typeof element === "string") return element;
        if (Array.isArray(element))
            return element.map(convertToPlainText).join("");
        if (React.isValidElement(element)) {
            if (element.props.children) {
                return convertToPlainText(element.props.children);
            }
            return "";
        }
        return "";
    };

    useEffect(() => {
        let messageInterval;

        const setupNextMessage = () => {
            setIsTyping(true);
            setDisplayText("");

            // Get current message and convert to plain text if needed
            const currentMessage = jackMessages[msgIdx].text;
            currentTextRef.current =
                typeof currentMessage === "string"
                    ? currentMessage
                    : convertToPlainText(currentMessage);

            let charIndex = 0;
            const typingInterval = setInterval(() => {
                if (charIndex < currentTextRef.current.length) {
                    setDisplayText(
                        currentTextRef.current.substring(0, charIndex + 1)
                    );
                    charIndex++;
                } else {
                    clearInterval(typingInterval);
                    setIsTyping(false);

                    // Set timer for next message
                    messageInterval = setTimeout(() => {
                        setMsgIdx((i) => (i + 1) % jackMessages.length);
                    }, 3000); // Wait 3 seconds after finishing typing before changing message
                }
            }, typingSpeedRef.current);

            return () => {
                clearInterval(typingInterval);
                clearTimeout(messageInterval);
            };
        };

        const cleanup = setupNextMessage();
        return cleanup;
    }, [msgIdx, jackMessages.length]);

    // Render the actual message (with HTML elements) but apply typing animation
    const renderMessageWithTyping = () => {
        if (typeof jackMessages[msgIdx].text === "string") {
            return (
                <>
                    {displayText}
                    {isTyping && <span className="typing-cursor">|</span>}
                </>
            );
        } else {
            // For JSX elements, we need to show the whole element once we reach its position
            const fullMessage = jackMessages[msgIdx].text;
            const plainText = convertToPlainText(fullMessage);

            // If still typing, show the React element with partial content
            if (isTyping) {
                return React.cloneElement(
                    fullMessage,
                    {},
                    displayText,
                    <span className="typing-cursor">|</span>
                );
            }

            // If typing complete, show the full React element
            return fullMessage;
        }
    };

    return (
        <GameLayout>
            <Head>
                <title>Jack, Fetch! - Dog Lover's Game</title>
                <meta name="description" content="A fun interactive game for dog lovers!" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.png" />
            </Head>
            <section className="flex flex-col items-center justify-center w-full px-2 sm:px-4 md:px-8">
                {/* Welcome Section - Only show when user is initialized and has username */}
                {isInitialized && username && (
                    <div className="w-full max-w-md mx-auto mb-6 sm:mb-8">
                        <div className="bg-gradient-to-r from-[#219cd9]/10 to-blue-100/50 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-blue-200 text-center">
                            <h3 className="text-xl sm:text-2xl font-bold text-[#219cd9] mb-2">
                                Welcome back, {username}! 
                            </h3>
                            <p className="text-gray-600">
                                Ready to have some pawsome fun?
                            </p>
                        </div>
                    </div>
                )}

                {/* Loading state when initializing */}
                {!isInitialized && (
                    <div className="w-full max-w-md mx-auto mb-6 sm:mb-8">
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-blue-100 text-center">
                            <div className="flex items-center justify-center space-x-2">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#219cd9]"></div>
                                <span className="text-gray-600">Loading your profile...</span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="w-full max-w-2xl text-center mb-4 sm:mb-6 md:mb-10 relative pt-16 sm:pt-0">
                    {/* Bubble for mobile */}
                    <div className="block sm:hidden absolute left-[60%] -translate-x-1/2 -top-4 z-50 w-[90%] max-w-[400px]">
                        {/* ↑↑ changed max-w-[300px] to max-w-[400px] */}
                        <div className="jack-bubble select-none px-3 py-2 rounded-2xl bg-white/90 shadow-xl border border-blue-100 text-gray-800 text-sm font-medium animate-jackBubbleInMobile mb-4">
                            <span>{renderMessageWithTyping()}</span>
                        </div>
                    </div>

                    {/* Bubble for desktop */}
                    <div
                        className="hidden sm:block absolute left-[65%] -translate-x-1/2 -top-8 z-20"
                        style={{ pointerEvents: "none" }}
                    >
                        <div
                            className="jack-bubble select-none px-5 py-3 rounded-[2rem] bg-white/90 shadow-xl border border-blue-100 text-gray-800 text-base md:text-lg font-medium flex items-center gap-2 animate-jackBubbleIn"
                            style={{
                                minWidth: "320px", // ↑↑ changed from 220px
                                maxWidth: "400px", // ↑↑ changed from 320px
                                transform: "translate(80%, 40%)",
                                pointerEvents: "auto",
                            }}
                        >
                            <span className="mr-2 text-2xl align-middle">
                                🐶
                            </span>
                            <span>{renderMessageWithTyping()}</span>
                        </div>
                    </div>
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-32 h-32 bg-gradient-to-tr from-[#219cd9] via-blue-200 to-white rounded-full blur-2xl opacity-40 animate-pulse" />
                    <img
                        src="/images/jack.png"
                        alt="Jack the dog sitting"
                        className="mx-auto h-24 sm:h-32 md:h-40 lg:h-48 w-auto z-10 relative drop-shadow-2xl mb-[-1rem] sm:mb-[-1.5rem] animate-jackIn"
                        style={{ transform: "rotate(-8deg)" }}
                    />
                    <h2
                        className="text-2xl sm:text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#219cd9] via-blue-400 to-[#219cd9] mb-2 sm:mb-4 drop-shadow-xl tracking-tight animate-headlineIn whitespace-nowrap px-2"
                        style={{
                            fontFamily: "Fredoka, Figtree, sans-serif",
                            position: "relative",
                            zIndex: 1,
                        }}
                    >
                        Welcome to{" "}
                        <span className="bg-[#219cd9]/10 px-1 sm:px-3 py-1 rounded-xl sm:rounded-2xl shadow-lg">
                            Jack, Fetch!
                        </span>
                    </h2>
                    <p className="text-lg sm:text-xl md:text-2xl text-gray-700 mb-4 sm:mb-6 font-medium animate-fadeIn delay-200">
                        Play games, and enjoy adorable dogs!
                    </p>
                </div>

                <div className="game-grid w-full max-w-6xl mx-auto px-6 sm:px-8 md:px-12">
                    <Link
                        href="/quiz"
                        onClick={playClick}
                        className="group bg-white/70 border border-blue-100 rounded-[2rem] shadow-[0_8px_32px_0_rgba(33,156,217,0.18)] p-3 sm:p-4 md:p-6 flex flex-col items-center justify-center transition-all duration-500 hover:bg-gradient-to-br hover:from-white hover:to-[#219cd9]/20 hover:scale-105 hover:shadow-[0_16px_48px_0_rgba(33,156,217,0.22)] hover:border-[#219cd9]/30 backdrop-blur-lg animate-cardIn card-hover aspect-square min-h-[160px] sm:min-h-[170px] md:min-h-[180px]"
                        style={{ animationDelay: "0.1s" }}
                    >
                        <span className="mb-2 sm:mb-4 text-4xl sm:text-5xl md:text-6xl transition-all duration-300 group-hover:scale-125 group_hover:-rotate-6 group-hover:drop-shadow-xl">
                            🐶
                        </span>
                        <span className="text-lg sm:text-xl font-bold text-[#219cd9] mb-1 sm:mb-2 tracking-wide group-hover:text-[#0f87c5] transition-all text-center">
                            Guess the Breed
                        </span>
                        <span className="text-xs sm:text-sm text-gray-500 transition-all group-hover:text-gray-700 text-center leading-tight">
                            Test your dog breed knowledge!
                        </span>
                    </Link>
                    <Link
                        href="/memory"
                        onClick={playClick}
                        className="group bg-white/70 border border-blue-100 rounded-[2rem] shadow-[0_8px_32px_0_rgba(33,156,217,0.18)] p-3 sm:p-4 md:p-6 flex flex-col items-center justify-center transition-all duration-500 hover:bg-gradient-to-br hover:from-white hover:to-[#219cd9]/20 hover:scale-105 hover:shadow-[0_16px_48px_0_rgba(33,156,217,0.22)] hover:border-[#219cd9]/30 backdrop-blur-lg animate-cardIn card-hover aspect-square min-h-[160px] sm:min-h-[170px] md:min-h-[180px]"
                        style={{ animationDelay: "0.2s" }}
                    >
                        <span className="mb-2 sm:mb-4 text-4xl sm:text-5xl md:text-6xl transition-all duration-300 group-hover:scale-125 group_hover:rotate-6 group-hover:drop-shadow-xl">
                            🦴
                        </span>
                        <span className="text-lg sm:text-xl font-bold text-[#219cd9] mb-1 sm:mb-2 tracking-wide group-hover:text-[#0f87c5] transition-all text-center">
                            Memory Game
                        </span>
                        <span className="text-xs sm:text-sm text-gray-500 transition-all group-hover:text-gray-700 text-center leading-tight">
                            Match the pups and win!
                        </span>
                    </Link>
                    <Link
                        href="/feed"
                        onClick={playClick}
                        className="group bg-white/70 border border-blue-100 rounded-[2rem] shadow-[0_8px_32px_0_rgba(33,156,217,0.18)] p-3 sm:p-4 md:p-6 flex flex-col items-center justify-center transition-all duration-500 hover:bg-gradient-to-br hover:from-white hover:to-[#219cd9]/20 hover:scale-105 hover:shadow-[0_16px_48px_0_rgba(33,156,217,0.22)] hover:border-[#219cd9]/30 backdrop-blur-lg animate-cardIn card-hover aspect-square min-h-[160px] sm:min-h-[170px] md:min-h-[180px]"
                        style={{ animationDelay: "0.3s" }}
                    >
                        <span className="mb-2 sm:mb-4 text-4xl sm:text-5xl md:text-6xl transition-all duration-300 group_hover:-rotate-6 group-hover:drop-shadow-xl">
                            📸
                        </span>
                        <span className="text-lg sm:text-xl font-bold text-[#219cd9] mb-1 sm:mb-2 tracking-wide group-hover:text-[#0f87c5] transition-all text-center">
                            Doggo Feed
                        </span>
                        <span className="text-xs sm:text-sm text-gray-500 transition-all group-hover:text-gray-700 text-center leading-tight">
                            Instagram-style dog photos with breed captions!
                        </span>
                    </Link>
                    <div className="bottom-row">
                        <Link
                            href="/puzzle"
                            onClick={playClick}
                            className="group bg-white/70 border border-blue-100 rounded-[2rem] shadow-[0_8px_32px_0_rgba(33,156,217,0.18)] p-3 sm:p-4 md:p-6 flex flex-col items-center justify-center transition-all duration-500 hover:bg-gradient-to-br hover:from-white hover:to-[#219cd9]/20 hover:scale-105 hover:shadow-[0_16px_48px_0_rgba(33,156,217,0.22)] hover:border-[#219cd9]/30 backdrop-blur-lg animate-cardIn card-hover aspect-square min-h-[160px] sm:min-h-[170px] md:min-h-[180px]"
                            style={{ animationDelay: "0.4s" }}
                        >
                            <span className="mb-2 sm:mb-4 text-4xl sm:text-5xl md:text-6xl transition-all duration-300 group_hover:rotate-6 group-hover:drop-shadow-xl">
                                🧩
                            </span>
                            <span className="text-lg sm:text-xl font-bold text-[#219cd9] mb-1 sm:mb-2 tracking-wide group-hover:text-[#0f87c5] transition-all text-center">
                                Dog Puzzle
                            </span>
                            <span className="text-xs sm:text-sm text-gray-500 transition-all group-hover:text-gray-700 text-center leading-tight">
                                Arrange the pieces to solve the dog photo!
                            </span>
                        </Link>
                        <Link
                            href="/impostor"
                            onClick={playClick}
                            className="group bg-white/70 border border-blue-100 rounded-[2rem] shadow-[0_8px_32px_0_rgba(33,156,217,0.18)] p-3 sm:p-4 md:p-6 flex flex-col items-center justify-center transition-all duration-500 hover:bg-gradient-to-br hover:from-white hover:to-[#219cd9]/20 hover:scale-105 hover:shadow-[0_16px_48px_0_rgba(33,156,217,0.22)] hover:border-[#219cd9]/30 backdrop-blur-lg animate-cardIn card-hover aspect-square min-h-[160px] sm:min-h-[170px] md:min-h-[180px]"
                            style={{ animationDelay: "0.5s" }}
                        >
                            <span className="mb-2 sm:mb-4 text-4xl sm:text-5xl md:text-6xl transition-all duration-300 group_hover:-rotate-6 group-hover:drop-shadow-xl">
                                🕵️‍♂️
                            </span>
                            <span className="text-lg sm:text-xl font-bold text-[#219cd9] mb-1 sm:mb-2 tracking-wide group-hover:text-[#0f87c5] transition-all text-center">
                                Spot the Impostor
                            </span>
                            <span className="text-xs sm:text-sm text-gray-500 transition-all group-hover:text-gray-700 text-center leading-tight">
                                Find the dog that doesn't match the breed!
                            </span>
                        </Link>
                    </div>
                </div>
            </section>
            <style>{`
            @keyframes cardIn {
                0% { opacity: 0; transform: translateY(20px) scale(0.8); }
                60% { opacity: 1; transform: translateY(-4px) scale(1.04); }
                100% { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes jackBubbleIn {
                0% { opacity: 0; transform: translate(50%, 0%) scale(0.8); }
                60% { opacity: 1; transform: translate(50%, 30%) scale(1.04); }
                100% { opacity: 1; transform: translate(50%, 40%) scale(1); }
            }
            @keyframes jackBubbleInMobile {
                0% { opacity: 0; transform: translateY(-20px) scale(0.8); }
                60% { opacity: 1; transform: translateY(4px) scale(1.04); }
                100% { opacity: 1; transform: translateY(0) scale(1); }
            }
            .animate-cardIn { animation: cardIn 1.2s cubic-bezier(.4,0,.2,1) both; }
            @keyframes fadeIn {
                0% { opacity: 0; transform: translateY(20px); }
                100% { opacity: 1; transform: translateY(0); }
            }
            .animate-fadeIn { animation: fadeIn 1.2s cubic-bezier(.4,0,.2,1) both; }
            .delay-200 { animation-delay: 0.2s; }
            @keyframes pulse {
                0%, 100% { opacity: 0.4; }
                50% { opacity: 0.7; }
            }
            .animate-pulse { animation: pulse 3s ease-in-out infinite; }
            @keyframes jackIn {
                0% { opacity: 0; transform: translateY(-40px) scale(0.8) rotate(-16deg); }
                60% { opacity: 1; transform: translateY(8px) scale(1.08) rotate(-8deg); }
                100% { opacity: 1; transform: translateY(0) scale(1) rotate(-8deg); }
            }
            .animate-jackIn { animation: jackIn 1.2s cubic-bezier(.4,0,.2,1) both; }
            @keyframes headlineIn {
                0% { opacity: 0; transform: translateY(40px) scale(0.8); }
                60% { opacity: 1; transform: translateY(-8px) scale(1.08); }
                100% { opacity: 1; transform: translateY(0) scale(1); }
            }
            .animate-headlineIn { animation: headlineIn 1.2s cubic-bezier(.4,0,.2,1) both; }
            .animate-jackBubbleIn { animation: jackBubbleIn 1.2s cubic-bezier(.4,0,.2,1) both; }
            .animate-jackBubbleInMobile { animation: jackBubbleInMobile 1.2s cubic-bezier(.4,0,.2,1) both; }

            @keyframes blink {
                0%, 100% { opacity: 1; }
                50% { opacity: 0; }
            }
            .typing-cursor {
                display: inline-block;
                width: 3px;
                height: 1em;
                background-color: #219cd9;
                margin-left: 2px;
                animation: blink 0.7s infinite;
                vertical-align: middle;
            }

            /* 3D Card Hover Effects */
            .card-hover {
                transform-style: preserve-3d;
                perspective: 1000px;
                will-change: transform;
                transition: transform 0.5s cubic-bezier(0.23, 1, 0.32, 1);
                position: relative;
            }

            .card-hover::after {
                content: "";
                position: absolute;
                inset: 0;
                background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 80%);
                border-radius: inherit;
                opacity: 0;
                transition: opacity 0.5s cubic-bezier(0.23, 1, 0.32, 1);
                pointer-events: none;
                z-index: 2;
            }

            .card-hover:hover::after {
                opacity: 1;
            }

            .card-hover:hover {
                transform: translateY(-10px) perspective(1000px) rotateX(5deg);
            }

            @media (pointer: fine) {
                .card-hover:hover {
                    transform: translateY(-10px) perspective(1000px) rotateX(10deg);
                }
            }

            .game-grid {
                display: grid;
                grid-template-columns: repeat(1, 1fr);
                gap: 16px;
                justify-items: center;
            }
            
            .game-grid > * {
                width: 100%;
                max-width: 250px;
            }
            
            @media (min-width: 640px) {
                .game-grid {
                    grid-template-columns: repeat(2, 1fr);
                    gap: 20px;
                }
                .game-grid > * {
                    width: 250px;
                }
            }
            
            @media (min-width: 768px) {
                .game-grid {
                    grid-template-columns: repeat(3, 1fr);
                    gap: 24px;
                }
            }
            
            .bottom-row {
                grid-column: 1 / -1;
                display: flex;
                justify-content: center;
                align-items: flex-start;
                gap: 24px;
                flex-wrap: nowrap;
                margin-top: 8px;
            }
            
            .bottom-row > * {
                flex: 0 0 auto;
                width: 100%;
                max-width: 250px;
            }
            
            @media (min-width: 640px) {
                .bottom-row {
                    gap: 32px;
                    flex-wrap: nowrap;
                }
                .bottom-row > * {
                    width: 250px;
                    max-width: 250px;
                    flex: 0 0 250px;
                }
            }
            
            @media (min-width: 768px) {
                .bottom-row {
                    gap: 40px;
                    margin-top: 16px;
                    flex-wrap: nowrap;
                }
                .bottom-row > * {
                    width: 250px;
                    flex: 0 0 250px;
                }
            }
        `}</style>
        </GameLayout>
    );
}

