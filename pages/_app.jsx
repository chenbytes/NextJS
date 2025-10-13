import React from "react";
import "../styles/globals.css";
import { BgMusicProvider } from "./BgMusicProvider";
import GameLayout from "../components/GameLayout";
import Head from "next/head";
import { UserProvider } from "../context/UserContext"; // ✅ import UserProvider
import UsernamePrompt from "./UsernamePrompt";

// Dog Head click effect
function showDogHead(x, y) {
    const div = document.createElement("div");
    div.style.position = "fixed";
    div.style.left = `${x - 12}px`;
    div.style.top = `${y - 12}px`;
    div.style.pointerEvents = "none";
    div.style.zIndex = "9999";
    div.style.transition = "opacity 0.8s";
    div.style.opacity = "1";
    div.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <ellipse cx="12" cy="14" rx="7" ry="7" fill="#3B82F6"/>
            <ellipse cx="5" cy="8" rx="3" ry="4" fill="#3B82F6" transform="rotate(-20 5 8)"/>
            <ellipse cx="19" cy="8" rx="3" ry="4" fill="#3B82F6" transform="rotate(20 19 8)"/>
            <circle cx="10" cy="14" r="1" fill="#fff"/>
            <circle cx="14" cy="14" r="1" fill="#fff"/>
            <ellipse cx="12" cy="17" rx="1.2" ry="0.8" fill="#222"/>
            <path d="M11 18 Q12 19 13 18" stroke="#222" stroke-width="0.7" fill="none"/>
        </svg>
    `;
    document.body.appendChild(div);
    setTimeout(() => {
        div.style.opacity = "0";
    }, 100);
    setTimeout(() => {
        div.remove();
    }, 900);
}

export default function App({ Component, pageProps }) {
    // Add click listener for dog heads
    React.useEffect(() => {
        const handleClick = (e) => {
            showDogHead(e.clientX, e.clientY);
        };
        document.addEventListener("click", handleClick);
        return () => document.removeEventListener("click", handleClick);
    }, []);

    // Use the layout defined at the page level, if available
    const getLayout = Component.getLayout || ((page) => page);

    return (
        <>
            <Head>
                <title>Jack, Fetch! - Dog Lover's Game</title>
            </Head>
            <BgMusicProvider>
                <UserProvider>   {/* ✅ Wrap all pages in UserProvider */}
                    <UsernamePrompt />
                    {getLayout(<Component {...pageProps} />)}
                </UserProvider>
            </BgMusicProvider>
        </>
    );
}
