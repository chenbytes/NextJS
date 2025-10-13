import React from "react";
import Link from "next/link";
import { useBgMusic } from "../pages/BgMusicProvider";
import UserProfileManager from "../pages/UserProfileManager";

const PawSVG = ({ className }) => (
    <svg
        className={className}
        viewBox="0 0 32 32"
        fill="#219cd9"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle cx="16" cy="24" r="8" />
        <circle cx="6" cy="12" r="4" />
        <circle cx="26" cy="12" r="4" />
        <circle cx="10" cy="6" r="3" />
        <circle cx="22" cy="6" r="3" />
    </svg>
);


const DogSVG = ({ className }) => (
    <svg
        className={className}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
    >
        <ellipse cx="32" cy="48" rx="20" ry="10" fill="#fff" opacity="0.2" />
        <circle
            cx="32"
            cy="32"
            r="16"
            fill="#fff"
            stroke="#219cd9"
            strokeWidth="2"
        />
        <ellipse cx="24" cy="28" rx="4" ry="6" fill="#219cd9" />
        <ellipse cx="40" cy="28" rx="4" ry="6" fill="#219cd9" />
        <ellipse cx="32" cy="40" rx="6" ry="3" fill="#219cd9" />
        <circle cx="28" cy="34" r="2" fill="#222" />
        <circle cx="36" cy="34" r="2" fill="#222" />
        <ellipse cx="32" cy="44" rx="2" ry="1" fill="#222" />
    </svg>
);

export default function GameLayout({ children }) {
    const { openSettings } = useBgMusic();
    return (
        <div className="relative min-h-screen flex flex-col bg-gradient-to-br from-white via-blue-50 to-blue-100 text-gray-900">
            {/* Background decorations */}
            <div className="pointer-events-none absolute inset-0 z-0">
                <PawSVG className="paw absolute left-4 top-16 animate-pawFloat opacity-20 w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12" />
                <PawSVG className="paw absolute right-8 top-1/3 animate-pawFloat3 opacity-15 w-8 h-8 sm:w-10 sm:h-10 md:w-10 md:h-10" />
                <PawSVG className="paw absolute left-1/4 bottom-20 animate-pawFloat4 opacity-20 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 hidden sm:block" />
                <PawSVG className="paw absolute right-1/4 bottom-16 animate-pawFloat5 opacity-15 w-12 h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 hidden md:block" />
                <PawSVG className="paw absolute left-12 top-1/2 animate-pawFloat2 opacity-18 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10" />
                <PawSVG className="paw absolute right-16 top-20 animate-pawFloat6 opacity-12 w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12" />
                <PawSVG className="paw absolute left-1/3 top-24 animate-pawFloat7 opacity-16 w-7 h-7 sm:w-9 sm:h-9 md:w-11 md:h-11" />
                <PawSVG className="paw absolute right-1/3 bottom-32 animate-pawFloat8 opacity-14 w-9 h-9 sm:w-11 sm:h-11 md:w-13 md:h-13 hidden sm:block" />
                <PawSVG className="paw absolute left-2/3 top-12 animate-pawFloat9 opacity-10 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10" />
                <PawSVG className="paw absolute right-2/3 bottom-8 animate-pawFloat opacity-17 w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 hidden sm:block" />
                <PawSVG className="paw absolute left-16 bottom-40 animate-pawFloat2 opacity-13 w-7 h-7 sm:w-9 sm:h-9 md:w-11 md:h-11" />
                <PawSVG className="paw absolute right-12 top-2/3 animate-pawFloat3 opacity-19 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10" />

                {/* Dog SVGs */}
                <DogSVG className="dog absolute left-4 bottom-4 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 animate-dogBounce opacity-60" />
                <DogSVG className="dog absolute right-6 top-1/2 w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 animate-dogBounce2 opacity-50 hidden sm:block" />
            </div>
            {/* Header */}
            <header className="sticky top-0 z-50 bg-[#219cd9] bg-opacity-95 shadow-lg flex items-center px-2 py-2 sm:px-4 sm:py-2 md:px-8 md:py-4">
                <img
                    src="/images/logo.png"
                    alt="Jack, Fetch! Logo"
                    className="h-8 w-8 sm:h-10 sm:w-10 md:h-14 md:w-14 mr-2 sm:mr-3 drop-shadow-lg"
                />
                <h1
                    className="text-lg sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white font-[cursive]"
                    style={{ fontFamily: "Fredoka, Figtree, sans-serif" }}
                >
                    Jack, Fetch!
                </h1>
                <div className="ml-auto flex gap-1 sm:gap-2 items-center relative">
                    <UserProfileManager className="mr-2 relative" />
                    <Link
                        href="/"
                        prefetch={true}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white font-bold shadow hover:bg-white/40 transition"
                    >
                        <span role="img" aria-label="Home" className="text-xl">
                            🏠
                        </span>
                        <span className="hidden md:inline">Home</span>
                    </Link>
                    <Link
                        href="/leaderboards"
                        prefetch={true}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white font-bold shadow hover:bg-white/40 transition"
                    >
                        <span role="img" aria-label="Leaderboards" className="text-xl">
                            🏆
                        </span>
                        <span className="hidden md:inline">Leaderboards</span>
                    </Link>
                    <Link
                        href="/about"
                        prefetch={true}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white font-bold shadow hover:bg-white/40 transition"
                    >
                        <span role="img" aria-label="About" className="text-xl">
                            ℹ️
                        </span>
                        <span className="hidden md:inline">About</span>
                    </Link>
                    <button
                        onClick={openSettings}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white font-bold shadow hover:bg-white/40 transition"
                        aria-label="Music Settings"
                    >
                        <span
                            role="img"
                            aria-label="Settings"
                            className="text-xl"
                        >
                            🎵
                        </span>
                        <span className="hidden md:inline">Music</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12 md:px-8 md:py-16 w-full max-w-6xl mx-auto">
                {children}
            </main>
            {/* Footer */}
            <footer className="relative z-10 bg-[#219cd9] bg-opacity-95 text-white text-xs sm:text-sm text-center py-3 sm:py-4 shadow-lg border-t border-blue-300/20">
                <span className="inline-block mr-2">
                    © 2025 Jack, Fetch!
                </span>
                <span className="inline-block align-middle px-3 py-1 rounded-full bg-white/20 text-white font-bold tracking-wide shadow hover:bg-white/30 transition">
                    🐾 Made with love for dog lovers
                </span>
            </footer>

            <style>{`
        @keyframes pawFloat {
          0% { transform: translateY(0) scale(1) rotate(0deg); }
          50% { transform: translateY(-30px) scale(1.05) rotate(8deg); }
          100% { transform: translateY(0) scale(1) rotate(0deg); }
        }
        @keyframes pawFloat2 {
          0% { transform: translateY(0) scale(1) rotate(-5deg); }
          50% { transform: translateY(-40px) scale(1.1) rotate(10deg); }
          100% { transform: translateY(0) scale(1) rotate(-5deg); }
        }
        @keyframes pawFloat3 {
          0% { transform: translateY(0) scale(1) rotate(5deg); }
          50% { transform: translateY(-20px) scale(1.08) rotate(-8deg); }
          100% { transform: translateY(0) scale(1) rotate(5deg); }
        }
        @keyframes pawFloat4 {
          0% { transform: translateY(0) scale(1) rotate(-10deg); }
          50% { transform: translateY(-25px) scale(1.04) rotate(12deg); }
          100% { transform: translateY(0) scale(1) rotate(-10deg); }
        }
        @keyframes pawFloat5 {
          0% { transform: translateY(0) scale(1) rotate(0deg); }
          50% { transform: translateY(-35px) scale(1.07) rotate(-6deg); }
          100% { transform: translateY(0) scale(1) rotate(0deg); }
        }
        @keyframes pawFloat6 {
          0% { transform: translateY(0) scale(1) rotate(3deg); }
          50% { transform: translateY(-50px) scale(1.12) rotate(-7deg); }
          100% { transform: translateY(0) scale(1) rotate(3deg); }
        }
        @keyframes pawFloat7 {
          0% { transform: translateY(0) scale(1) rotate(-2deg); }
          50% { transform: translateY(-15px) scale(1.04) rotate(6deg); }
          100% { transform: translateY(0) scale(1) rotate(-2deg); }
        }
        @keyframes pawFloat8 {
          0% { transform: translateY(0) scale(1) rotate(4deg); }
          50% { transform: translateY(-28px) scale(1.09) rotate(-9deg); }
          100% { transform: translateY(0) scale(1) rotate(4deg); }
        }
        @keyframes pawFloat9 {
          0% { transform: translateY(0) scale(1) rotate(0deg); }
          50% { transform: translateY(-22px) scale(1.06) rotate(7deg); }
          100% { transform: translateY(0) scale(1) rotate(0deg); }
        }
        .paw.animate-pawFloat { animation: pawFloat 12s ease-in-out infinite; }
        .paw.animate-pawFloat2 { animation: pawFloat2 16s ease-in-out infinite; }
        .paw.animate-pawFloat3 { animation: pawFloat3 14s ease-in-out infinite; }
        .paw.animate-pawFloat4 { animation: pawFloat4 18s ease-in-out infinite; }
        .paw.animate-pawFloat5 { animation: pawFloat5 20s ease-in-out infinite; }
        .paw.animate-pawFloat6 { animation: pawFloat6 22s ease-in-out infinite; }
        .paw.animate-pawFloat7 { animation: pawFloat7 17s ease-in-out infinite; }
        .paw.animate-pawFloat8 { animation: pawFloat8 19s ease-in-out infinite; }
        .paw.animate-pawFloat9 { animation: pawFloat9 15s ease-in-out infinite; }
        @keyframes dogBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.03); }
        }
        @keyframes dogBounce2 {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-6px) scale(1.02); }
        }
        @keyframes dogBounce3 {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-14px) scale(1.04); }
        }
        @keyframes dogBounce4 {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-8px) scale(1.02); }
        }
        .dog.animate-dogBounce { animation: dogBounce 5s cubic-bezier(.4,0,.2,1) infinite; }
        .dog.animate-dogBounce2 { animation: dogBounce2 7s cubic-bezier(.4,0,.2,1) infinite; }
        .dog.animate-dogBounce3 { animation: dogBounce3 6s cubic-bezier(.4,0,.2,1) infinite; }
        .dog.animate-dogBounce4 { animation: dogBounce4 8s cubic-bezier(.4,0,.2,1) infinite; }
      `}</style>
        </div>
    );
}
