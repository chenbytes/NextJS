import{r as s,j as e,a as G}from"./app-DJOEqNrp.js";import{G as M}from"./GameLayout-HdemgvYP.js";const b=[{level:1,rows:3,cols:4,pairs:6,flipBack:1e3},{level:2,rows:4,cols:4,pairs:8,flipBack:1e3},{level:3,rows:5,cols:4,pairs:10,flipBack:1e3},{level:4,rows:6,cols:4,pairs:12,flipBack:600}];function C(a){return a.sort(()=>Math.random()-.5)}function F(a){let c=[];return a.forEach((r,o)=>{c.push({...r,id:`${r.image}-a-${o}`}),c.push({...r,id:`${r.image}-b-${o}`})}),C(c)}function I(){const[a,c]=s.useState(1),[r,o]=s.useState([]),[x,d]=s.useState([]),[m,f]=s.useState([]),[y,N]=s.useState(180),[n,w]=s.useState("playing"),[v,u]=s.useState(!0),[$,j]=s.useState(!1),[E,k]=s.useState(!1),p=s.useRef();s.useEffect(()=>{async function t(){u(!0),d([]),f([]);const l=b[a-1];try{const i=await G.get(`/dogs/multiple/${l.pairs}`);o(F(i.data))}catch{o([])}u(!1)}t()},[a]),s.useEffect(()=>{if(!(n!=="playing"||v))return p.current=setInterval(()=>{N(t=>t<=1?(clearInterval(p.current),w("lost"),0):t-1)},1e3),()=>clearInterval(p.current)},[n,v]),s.useEffect(()=>{m.length===r.length&&r.length>0&&n==="playing"&&(a<b.length?(k(!0),setTimeout(()=>{k(!1),c(t=>t+1),d([]),f([]),u(!0)},1500)):(clearInterval(p.current),w("won")))},[m,r,n,a]);function L(t){const l=b[a-1];if($||x.includes(t)||m.includes(t)||x.length===2||n!=="playing")return;const i=[...x,t];if(d(i),i.length===2){j(!0);const[g,S]=i;r[g].image===r[S].image?setTimeout(()=>{f(B=>[...B,g,S]),d([]),j(!1)},500):setTimeout(()=>{d([]),j(!1)},l.flipBack)}}function T(){c(1),N(180),w("playing"),o([]),d([]),f([]),u(!0)}const h=b[a-1];return e.jsxs(M,{children:[e.jsx("h2",{className:"text-2xl font-extrabold text-blue-700 mb-2 tracking-tight text-center drop-shadow",children:"🐾 Memory Game"}),e.jsxs("div",{className:"flex flex-col md:flex-row justify-center items-center gap-4 mb-4 w-full px-2 md:px-0",children:[e.jsxs("span",{className:"inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-lg shadow",children:["Level:"," ",e.jsx("span",{className:"ml-2 text-blue-600 text-xl",children:a})]}),e.jsxs("span",{className:"inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-bold text-lg shadow",children:["⏰ Time:"," ",e.jsxs("span",{className:"ml-2 text-blue-600 text-xl",children:[Math.floor(y/60),":",String(y%60).padStart(2,"0")]})]})]}),E&&e.jsx("div",{className:"fixed inset-0 flex items-center justify-center z-50 bg-black/40",children:e.jsxs("div",{className:"bg-white rounded-2xl shadow-xl px-8 py-8 text-center animate-bounce-in",children:[e.jsx("div",{className:"text-4xl mb-2",children:"🎉"}),e.jsxs("div",{className:"text-2xl font-bold text-blue-700 mb-1",children:["Level ",a+1]}),e.jsx("div",{className:"text-lg text-gray-700",children:"Get ready for the next challenge!"})]})}),v?e.jsxs("div",{className:"flex flex-col items-center justify-center mt-12",children:[e.jsx("div",{className:"animate-spin rounded-full h-16 w-16 border-t-4 border-blue-400 border-solid mb-4"}),e.jsx("div",{className:"text-blue-700 font-bold text-lg",children:"Loading doggos..."})]}):e.jsx("div",{className:`grid gap-2 sm:gap-3 md:gap-4 mt-2 justify-center w-full px-1 sm:px-0 md:max-w-[${h.cols*7.5}rem] md:overflow-x-visible md:w-auto md:mx-auto`,style:{gridTemplateColumns:`repeat(${h.cols}, minmax(0, 1fr))`,gridTemplateRows:`repeat(${h.rows}, minmax(0, 1fr))`,maxWidth:`min(100vw, ${h.cols*7.5}rem)`},children:r.map((t,l)=>{const i=x.includes(l)||m.includes(l),g=m.includes(l);return e.jsx("div",{className:`w-20 h-28 sm:w-24 sm:h-32 md:w-28 md:h-36 cursor-pointer relative transition-transform duration-300 ${g?"scale-110 ring-4 ring-green-400":""}`,style:{perspective:"600px"},onClick:()=>L(l),children:e.jsxs("div",{className:`card-flip w-full h-full relative ${i?"flipped":""}`,children:[e.jsx("div",{className:"card-face flex items-center justify-center bg-[#BEE3F8] rounded-xl border-2 border-[#3182CE] card-front-3d",children:e.jsx("span",{className:"text-3xl sm:text-4xl",children:"🐶"})}),e.jsx("div",{className:"card-face card-back flex items-center justify-center bg-gray-200 rounded-lg border-2 border-green-500",children:e.jsx("img",{src:t.image,alt:"dog",className:"w-full h-full object-cover rounded-lg"})})]})},t.id)})}),n!=="playing"&&e.jsxs("div",{className:"mt-6 text-center",children:[e.jsx("button",{className:"px-4 py-2 bg-blue-500 text-white rounded",onClick:T,children:"Restart"}),n==="won"?e.jsx("div",{className:"text-green-600 font-bold text-lg mt-2",children:"🎉 You matched all pairs!"}):e.jsx("div",{className:"text-red-600 font-bold text-lg mt-2",children:"⏰ Time’s up! Game Over."})]}),e.jsx("p",{className:"mt-4 text-center text-sm text-gray-700",children:"Match the dog images by flipping the cards!"}),e.jsx("style",{children:`
        @media (max-width: 640px) {
          .w-24, .sm\\:w-24 { width: 5.5rem !important; }
          .h-32, .sm\\:h-32 { height: 7.5rem !important; }
        }
        @media (max-width: 480px) {
          .w-24, .sm\\:w-24, .w-20 { width: 4.5rem !important; }
          .h-32, .sm\\:h-32, .h-28 { height: 6rem !important; }
        }
        @keyframes bounce-in {
          0% { transform: scale(0.7); opacity: 0; }
          60% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.7s cubic-bezier(.68,-0.55,.27,1.55);
        }
        .card-flip {
          transition: transform 0.6s;
          transform-style: preserve-3d;
        }
        .card-flip.flipped {
          transform: rotateY(180deg);
        }
        .card-face {
          backface-visibility: hidden;
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
        }
        .card-back {
          transform: rotateY(180deg);
        }
        .card-front-3d {
          box-shadow: 0 8px 24px rgba(49, 130, 206, 0.25),
            0 1.5px 6px rgba(0, 0, 0, 0.1);
          background: linear-gradient(135deg, #bee3f8 60%, #90cdf4 100%);
          transition: box-shadow 0.3s, transform 0.3s;
        }
        .w-24:hover .card-front-3d {
          box-shadow: 0 16px 32px rgba(49, 130, 206, 0.35),
            0 3px 12px rgba(0, 0, 0, 0.15);
          transform: translateY(-4px) scale(1.04);
        }
      `})]})}export{I as default};
