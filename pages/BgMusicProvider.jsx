import React from "react";
import { createPortal } from "react-dom";

const BgMusicContext = React.createContext();

export function useBgMusic() {
    return React.useContext(BgMusicContext);
}

export function BgMusicProvider({ children }) {
    const [isMuted, setIsMuted] = React.useState(false);
    const [volume, setVolume] = React.useState(0.5);
    const [showSettings, setShowSettings] = React.useState(false);
    const [clickSoundEnabled, setClickSoundEnabled] = React.useState(true);
    const [mounted, setMounted] = React.useState(false);
    const audioRef = React.useRef(null);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    React.useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = isMuted;
            audioRef.current.volume = volume;
        }
    }, [isMuted, volume]);

    React.useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.muted = isMuted;
            audio.volume = volume;

            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {});
            }
        }
    }, []);

    const handleMuteToggle = () => {
        setIsMuted((m) => {
            const newMuted = !m;
            if (audioRef.current) {
                audioRef.current.muted = newMuted;
                if (!newMuted) {
                    audioRef.current.play();
                }
            }
            return newMuted;
        });
    };
    const handleVolumeUp = () => setVolume((v) => Math.min(1, v + 0.1));
    const handleVolumeDown = () => setVolume((v) => Math.max(0, v - 0.1));

    const openSettings = () => setShowSettings(true);
    const closeSettings = () => setShowSettings(false);

    const modal =
        showSettings && mounted
            ? createPortal(
                  <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
                      <div className="bg-white rounded-xl shadow-2xl p-6 border border-blue-200 min-w-[300px] relative">
                          <button
                              onClick={closeSettings}
                              className="absolute top-2 right-2 text-gray-400 hover:text-blue-500 text-xl font-bold"
                              aria-label="Close settings"
                          >
                              ×
                          </button>
                          <h2 className="text-lg font-bold mb-4 text-[#219cd9]">
                              Music Settings
                          </h2>
                          <div className="flex justify-center mb-3">
                              <button
                                  onClick={handleMuteToggle}
                                  className="w-10 h-10 flex items-center justify-center rounded-full bg-[#219cd9] text-white hover:bg-blue-400 transition text-xl"
                                  aria-label={
                                      isMuted ? "Unmute music" : "Mute music"
                                  }
                              >
                                  {isMuted ? (
                                      <span role="img" aria-label="Unmute">
                                          🔈
                                      </span>
                                  ) : (
                                      <span role="img" aria-label="Mute">
                                          🔊
                                      </span>
                                  )}
                              </button>
                          </div>
                          <div className="flex flex-col items-center gap-2 mb-2 w-full">
                              <label
                                  htmlFor="volume-slider"
                                  className="text-xs text-gray-600 mb-1"
                              >
                                  Volume:{" "}
                                  <span className="font-bold">
                                      {Math.round(volume * 100)}
                                  </span>
                              </label>
                              <input
                                  id="volume-slider"
                                  type="range"
                                  min={0}
                                  max={1}
                                  step={0.01}
                                  value={volume}
                                  onChange={(e) =>
                                      setVolume(Number(e.target.value))
                                  }
                                  className="w-40 accent-[#219cd9]"
                              />
                          </div>
                          <div className="flex items-center gap-2 mt-4 mb-2">
                              <input
                                  id="click-sound-toggle"
                                  type="checkbox"
                                  checked={clickSoundEnabled}
                                  onChange={(e) =>
                                      setClickSoundEnabled(e.target.checked)
                                  }
                                  className="accent-[#219cd9] w-4 h-4"
                              />
                              <label
                                  htmlFor="click-sound-toggle"
                                  className="text-sm text-gray-700 select-none"
                              >
                                  Enable click sound
                              </label>
                          </div>
                          <div className="text-xs text-gray-500 mt-2">
                              Adjust background music volume or mute/unmute.
                              Toggle click sound.
                          </div>
                      </div>
                  </div>,
                  document.body
              )
            : null;

    return (
        <BgMusicContext.Provider
            value={{
                isMuted,
                setIsMuted,
                volume,
                setVolume,
                openSettings,
                closeSettings,
                clickSoundEnabled,
                setClickSoundEnabled,
            }}
        >
            <audio
                ref={audioRef}
                src="/audio/jackbg.mp3"
                autoPlay
                loop
                style={{ display: "none" }}
            />
            {modal}
            {children}
        </BgMusicContext.Provider>
    );
}
