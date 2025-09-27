import React from "react";
import Head from "next/head";
import GameLayout from "../components/GameLayout";
import Image from "next/image";

export default function About() {
    return (
        <>
            <Head>
                <title>About - Jack, Fetch!</title>
                <meta name="description" content="Learn about Jack, Fetch! and our mission to bring joy to dog lovers everywhere." />
            </Head>
            <div className="flex flex-col md:flex-row items-center justify-center mt-5 md:mt-10 gap-4 md:gap-8 px-4 md:px-0">
                <div className="w-full md:max-w-6xl flex-[2.5] bg-white/90 rounded-2xl shadow-2xl p-5 md:p-10 text-center border-4 border-[#219cd9]/20">
                    <h2 className="text-2xl md:text-4xl font-extrabold mb-4 md:mb-6 text-[#219cd9] flex items-center justify-center gap-2">
                        About Jack, Fetch!
                    </h2>
                    <div className="mb-4 md:mb-6 flex flex-col items-center">
                        <Image
                            src="/images/jack.png"
                            alt="Dog Icon"
                            width={80}
                            height={80}
                            className="w-16 md:w-20 h-16 md:h-20 mb-3 md:mb-4"
                        />
                        <p className="text-sm md:text-lg text-gray-800 mb-2 font-medium">
                            Jack, Fetch! was inspired by Jack, our beloved dog,
                            a lovely, playful, and happy light brown pup who
                            always brings smiles to everyone around him. Jack’s
                            cheerful spirit became the heart of this project,
                            reminding us to keep things fun, friendly, and full
                            of joy. He never hurts people instead, he loves to
                            play and observe with curiosity.
                        </p>
                    </div>
                    <hr className="my-4 md:my-6 border-[#219cd9]/30" />
                    <div className="mb-4 md:mb-6">
                        <h3 className="text-lg md:text-2xl font-semibold text-[#219cd9] mb-3 flex items-center justify-center gap-2">
                            This site is made for dog lovers who want to learn,
                            play, and enjoy.
                        </h3>
                        <ul className="text-left text-sm md:text-lg text-gray-800 mx-auto max-w-md space-y-2 md:space-y-3 list-none pl-0">
                            <li className="flex items-center gap-3 before:content-[''] before:block before:w-3 before:h-3 before:rounded-full before:bg-[#219cd9] before:mr-2">
                                Discover different dog breeds
                            </li>
                            <li className="flex items-center gap-3 before:content-[''] before:block before:w-3 before:h-3 before:rounded-full before:bg-[#219cd9] before:mr-2">
                                Test your memory and knowledge through fun games
                            </li>
                            <li className="flex items-center gap-3 before:content-[''] before:block before:w-3 before:h-3 before:rounded-full before:bg-[#219cd9] before:mr-2">
                                Explore our Doggo Feed, an Instagram-style
                                gallery of adorable pups
                            </li>
                        </ul>
                    </div>
                    <div className="mb-4 md:mb-6">
                        <p className="text-sm md:text-lg text-gray-800 italic">
                            Just like Jack, who’s always wagging his tail with
                            excitement, Jack, Fetch! is here to guide you, cheer
                            you on, and keep your experience{" "}
                            <span className="font-bold text-[#219cd9]">
                                pawsitive
                            </span>
                            .
                        </p>
                    </div>
                    <hr className="my-4 md:my-6 border-[#219cd9]/30" />
                    <div className="mt-4 md:mt-6">
                        <p className="text-xs md:text-md text-gray-700 mb-1">
                            Created with love{" "}
                            <span role="img" aria-label="heart">
                                ❤️
                            </span>{" "}
                            by:
                        </p>
                        <p className="font-semibold text-xs md:text-lg text-[#219cd9] whitespace-nowrap overflow-hidden text-ellipsis">
                            Chyna E. Vivero & Francine Nicole P. De Veyra
                        </p>
                        <p className="text-xs md:text-md text-gray-700 mt-1">
                            For dog lovers everywhere
                        </p>
                    </div>
                </div>
                <Image
                    src="/images/about.png"
                    alt="About Jack, Fetch!"
                    width={512}
                    height={512}
                    className="w-full md:max-w-lg flex-1 h-auto object-contain rounded-2xl shadow-xl border-4 border-[#219cd9]/20 bg-white p-2 md:p-0"
                />
            </div>
        </>
    );
}

About.getLayout = function getLayout(page) {
    return <GameLayout>{page}</GameLayout>;
};
