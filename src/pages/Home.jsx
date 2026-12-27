import { useEffect, useState } from "react";
import { FaInstagram } from "react-icons/fa6"; // npm install react-icons

const INSTA_URL = "https://www.instagram.com/"; // put your profile or DM link here

const tips = [
    { icon: "🌙", title: "Sleep early", text: "Put your phone away and get to bed early. Your mind and body deserve proper, restful sleep." },
    { icon: "🚶‍♀️", title: "Take a walk", text: "Step outside for a short, peaceful walk. Fresh air and a change of scenery do wonders for a tired mind." },
    { icon: "🤗", title: "Spend time with family & friends", text: "Catch up with the people who make you laugh and feel at home. Good company is the best medicine." },
    { icon: "🍰", title: "Treat yourself", text: "Grab your favorite snack, buy something small you love, or just enjoy a cozy evening. You have earned it." },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;600;700&display=swap');
.hm{font-family:'Lexend',system-ui,sans-serif}

@keyframes hm-rise{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes hm-breathe{0%,100%{transform:scale(.7)}50%{transform:scale(1.1)}}
@keyframes hm-float{0%{transform:translateY(0) rotate(0);opacity:0}15%,80%{opacity:1}100%{transform:translateY(-110vh) rotate(360deg);opacity:0}}
@keyframes hm-beat{0%,40%,100%{transform:scale(1)}10%{transform:scale(1.18)}20%{transform:scale(1)}30%{transform:scale(1.12)}}
@keyframes hm-pop{to{transform:translate(var(--dx),-120px) scale(1.6);opacity:0}}
@keyframes hm-to-back{
  0%{transform:translate(0,0) rotate(0deg) scale(1);z-index:10;opacity:1}
  44%{transform:translate(62%,-12px) rotate(9deg) scale(.94);z-index:10;opacity:.95}
  50%{transform:translate(58%,10px) rotate(6deg) scale(.9);z-index:0;opacity:.8}
  100%{transform:translate(0,30px) rotate(-1deg) scale(.85);z-index:0;opacity:.58}
}

.hm-rise{animation:hm-rise .8s ease both}
.hm-breathe{animation:hm-breathe 8s ease-in-out infinite}
.hm-cross{position:absolute;bottom:-60px;animation:hm-float linear infinite}
.hm-beat{animation:hm-beat 1.4s ease-in-out infinite}
.hm-pop{position:absolute;pointer-events:none;animation:hm-pop 1s ease-out forwards}
.hm-card{position:absolute;inset:0;transition:transform .65s cubic-bezier(.22,.8,.25,1),opacity .65s ease,box-shadow .4s ease}
.hm-card-leave{animation:hm-to-back .65s cubic-bezier(.4,0,.2,1) forwards}

@media (prefers-reduced-motion:reduce){
  .hm *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}
}
`;

const PAUSE_MS = 2000;
const SLIDE_MS = 650;

export default function Home() {
    const [inhale, setInhale] = useState(true);
    const [hearts, setHearts] = useState([]);
    const [active, setActive] = useState(0);
    const [leaving, setLeaving] = useState(null);

    // Breathing text follows the 8s circle
    useEffect(() => {
        const id = setInterval(() => setInhale((v) => !v), 4000);
        return () => clearInterval(id);
    }, []);

    // Infinite card pile: pause 2s on front card, then tuck it behind the stack
    useEffect(() => {
        let slideId;
        const pauseId = setTimeout(() => {
            setLeaving(active);
            slideId = setTimeout(() => {
                setActive((i) => (i + 1) % tips.length);
                setLeaving(null);
            }, SLIDE_MS);
        }, PAUSE_MS);
        return () => {
            clearTimeout(pauseId);
            clearTimeout(slideId);
        };
    }, [active]);

    const burst = () => {
        const now = Date.now();
        setHearts((list) => [
            ...list,
            ...Array.from({ length: 7 }, (_, i) => ({ id: `${now}-${i}`, dx: `${(i - 3) * 22}px` })),
        ]);
    };

    const tilts = [0, -2, 2, -1];

    return (
        <main className="hm relative flex h-[100svh] flex-col overflow-hidden bg-white text-slate-800">
            <style>{css}</style>

            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {Array.from({ length: 10 }, (_, i) => (
                    <span
                        key={i}
                        className="hm-cross text-rose-200"
                        style={{
                            left: `${(i * 41) % 95}%`,
                            fontSize: 18 + ((i * 13) % 30),
                            animationDuration: `${10 + ((i * 7) % 9)}s`,
                            animationDelay: `-${(i * 11) % 13}s`,
                        }}
                    >
                        ✚
                    </span>
                ))}
            </div>

            <header className="relative shrink-0 rounded-b-[2rem] bg-gradient-to-br from-rose-600 to-red-700 px-5 py-5 text-center text-white sm:rounded-b-[2.5rem] sm:py-7">
                <h1 className="hm-rise text-2xl font-bold sm:text-4xl">Sneha, it's okay to rest.</h1>
                <p className="hm-rise mx-auto mt-2 max-w-xl text-sm font-light sm:text-base" style={{ animationDelay: ".2s" }}>
                    You look after others all day. Resting and chilling is how you look after you.
                </p>
                <div className="relative mx-auto mt-4 flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
                    <span className="hm-breathe absolute inset-0 rounded-full bg-white/20" />
                    <span className="hm-breathe absolute inset-3 rounded-full bg-white sm:inset-4" />
                    <span className="relative px-1 text-xs font-semibold text-rose-700 sm:text-sm">
                        {inhale ? "Breathe in" : "Breathe out"}
                    </span>
                </div>
            </header>

            <section className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-5 py-4" aria-label="Rest tips">
                <div className="relative h-48 w-full max-w-sm sm:h-52 sm:max-w-md">
                    {tips.map((tip, i) => {
                        const isLeaving = leaving === i;
                        const rawDepth = (i - active + tips.length) % tips.length;
                        // While the front card is sliding out, promote the remaining cards forward
                        const depth = leaving !== null && !isLeaving ? rawDepth - 1 : rawDepth;
                        const isFront = depth === 0 && !isLeaving;
                        const rotate = isFront ? 0 : tilts[depth % tilts.length];
                        const style = isLeaving
                            ? undefined
                            : {
                                zIndex: tips.length - depth,
                                transform: `translateY(${depth * 10}px) scale(${1 - depth * 0.05}) rotate(${rotate}deg)`,
                                opacity: isFront ? 1 : Math.max(0.55, 1 - depth * 0.14),
                            };

                        return (
                            <article
                                key={tip.title}
                                aria-hidden={!isFront}
                                style={style}
                                className={`hm-card flex flex-col items-center justify-center rounded-2xl border-t-4 border-rose-600 bg-white px-6 py-5 text-center shadow-xl shadow-rose-200/80 ${isLeaving ? "hm-card-leave" : ""}`}
                            >
                                <span className="text-4xl" aria-hidden="true">{tip.icon}</span>
                                <h2 className="mt-3 text-lg font-semibold text-rose-700 sm:text-xl">{tip.title}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{tip.text}</p>
                            </article>
                        );
                    })}
                </div>

                <div className="mt-10 flex items-center gap-2" aria-hidden="true">
                    {tips.map((tip, i) => {
                        const current = leaving !== null ? (active + 1) % tips.length : active;
                        const isActive = i === current;
                        return (
                            <span
                                key={tip.title}
                                className={`h-2 rounded-full transition-all duration-500 ${isActive ? "w-6 bg-rose-600" : "w-2 bg-rose-200"}`}
                            />
                        );
                    })}
                </div>
            </section>

            <footer className="relative shrink-0 px-5 pb-5 pt-1 text-center sm:pb-7">
                <p className="mx-auto max-w-sm text-sm font-semibold sm:text-base">
                    Don't watch reels alone, send them over here 👇
                </p>
                <div className="relative mt-3 inline-block">
                    <a
                        href={INSTA_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={burst}
                        aria-label="Send reels on Instagram"
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-2xl text-white shadow-lg shadow-rose-300 transition hover:scale-110 active:scale-95 sm:h-14 sm:w-14 sm:text-3xl"
                    >
                        <FaInstagram className="hm-beat" />
                    </a>
                    {hearts.map((h) => (
                        <span
                            key={h.id}
                            className="hm-pop left-1/2 top-0 text-rose-600"
                            style={{ "--dx": h.dx }}
                            onAnimationEnd={() => setHearts((l) => l.filter((x) => x.id !== h.id))}
                        >
                            ♥
                        </span>
                    ))}
                </div>
            </footer>
        </main>
    );
}