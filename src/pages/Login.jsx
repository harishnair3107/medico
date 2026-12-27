import { useEffect, useRef, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa6";

const GREETING = "Good to see you, Doctor.";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;600;700&display=swap');
.dl-root{font-family:'Lexend',system-ui,sans-serif}

@keyframes dl-rise{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:none}}
@keyframes dl-beat{0%,40%,100%{transform:scale(1)}10%{transform:scale(1.18)}20%{transform:scale(1)}30%{transform:scale(1.12)}}
@keyframes dl-ring{from{transform:scale(1);opacity:.7}to{transform:scale(2.4);opacity:0}}
@keyframes dl-float{0%{transform:translateY(0) rotate(0);opacity:0}15%,80%{opacity:1}100%{transform:translateY(-110vh) rotate(360deg);opacity:0}}
@keyframes dl-orbit{to{transform:rotate(360deg)}}
@keyframes dl-caret{50%{opacity:0}}
@keyframes dl-sheen{0%{left:-60%}60%,100%{left:130%}}
@keyframes dl-ripple{to{transform:scale(28);opacity:0}}
@keyframes dl-spin{to{transform:rotate(360deg)}}
@keyframes dl-draw{to{stroke-dashoffset:0}}
@keyframes dl-wipe{from{clip-path:circle(0% at 50% 80%)}to{clip-path:circle(150% at 50% 80%)}}

.dl-rise{animation:dl-rise .9s cubic-bezier(.2,.9,.25,1.2) both}
.dl-item{animation:dl-rise .7s cubic-bezier(.2,.8,.2,1) both}
.dl-tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s ease-out}
.dl-beat{animation:dl-beat 1.4s ease-in-out infinite}
.dl-ring{animation:dl-ring 1.4s ease-out infinite}
.dl-cross{position:absolute;bottom:-60px;animation:dl-float linear infinite}
.dl-orbit{animation:dl-orbit 6s linear infinite}
.dl-caret{animation:dl-caret .8s step-end infinite}

.dl-line{position:absolute;left:0;bottom:0;height:2px;width:100%;background:#e11d48;transform:scaleX(0);transition:transform .45s cubic-bezier(.7,0,.2,1)}
.dl-input:focus~.dl-line{transform:scaleX(1)}
.dl-label{position:absolute;left:0;top:22px;color:#64748b;pointer-events:none;transition:all .25s ease}
.dl-input:focus~.dl-label,.dl-input:not(:placeholder-shown)~.dl-label{top:0;font-size:12px;color:#be123c}

.dl-btn::after{content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);animation:dl-sheen 3s ease-in-out infinite}
.dl-ripple{position:absolute;width:16px;height:16px;margin:-8px;border-radius:99px;background:rgba(255,255,255,.5);animation:dl-ripple .7s ease-out forwards}
.dl-spin{animation:dl-spin .7s linear infinite}
.dl-wipe{animation:dl-wipe .7s ease-in-out both}
.dl-draw{stroke-dasharray:100;stroke-dashoffset:100;animation:dl-draw .7s .5s ease forwards}

@media (prefers-reduced-motion:reduce){
  .dl-root *,.dl-root *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition:none!important}
}
`;

// One heartbeat, t goes from 0 to 1
function beat(t) {
  const bump = (c, w, h) => h * Math.exp(-(((t - c) / w) ** 2));
  return (
    bump(0.18, 0.035, 0.14) - bump(0.36, 0.012, 0.18) + bump(0.4, 0.014, 1) -
    bump(0.44, 0.014, 0.35) + bump(0.66, 0.06, 0.26)
  );
}

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success
  const [error, setError] = useState("");
  const [ripples, setRipples] = useState([]);

  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const shakeRef = useRef(null);
  const energy = useRef(0); // rises with each keystroke
  const timer = useRef(null);

  // Typewriter greeting
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      setTyped(GREETING.slice(0, ++i));
      if (i >= GREETING.length) clearInterval(id);
    }, 70);
    return () => {
      clearInterval(id);
      clearTimeout(timer.current);
    };
  }, []);

  // Live ECG monitor
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame, w, h, points, x = 0, phase = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = Array.from({ length: Math.ceil(w) }, (_, i) =>
        still ? beat((i % 140) / 140) : 0
      );
      x = 0;
      if (still) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      for (let i = 1; i < points.length; i++) {
        const age = (x - i + points.length) % points.length;
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - age / (w * 0.9))})`;
        ctx.beginPath();
        ctx.moveTo(i - 1, h * 0.7 - points[i - 1] * h * 0.6);
        ctx.lineTo(i, h * 0.7 - points[i] * h * 0.6);
        ctx.stroke();
      }
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#fff";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(x, h * 0.7 - (points[x] || 0) * h * 0.6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    let last = performance.now(), carry = 0;
    const loop = (now) => {
      carry += Math.min(now - last, 50) * 0.16; // pixels to advance
      last = now;
      while (carry >= 1) {
        phase = (phase + (1 + energy.current) / 140) % 1;
        x = (x + 1) % points.length;
        points[x] = beat(phase);
        carry -= 1;
      }
      energy.current *= 0.985;
      draw();
      frame = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!still) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const type = (setter) => (e) => {
    setter(e.target.value);
    setError("");
    energy.current = Math.min(energy.current + 0.35, 1.8);
  };

  // 3D tilt that follows the mouse
  const tilt = (e) => {
    const el = cardRef.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
    el.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
  };
  const untilt = () => {
    cardRef.current.style.setProperty("--rx", "0deg");
    cardRef.current.style.setProperty("--ry", "0deg");
  };

  const ripple = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fromKeyboard = e.detail === 0;
    setRipples((list) => [
      ...list,
      {
        id: Date.now(),
        x: fromKeyboard ? r.width / 2 : e.clientX - r.left,
        y: fromKeyboard ? r.height / 2 : e.clientY - r.top,
      },
    ]);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status !== "idle") return;
    const fail = (message) => {
      setStatus("idle");
      setError(message);
      shakeRef.current.animate(
        [0, -14, 12, -8, 6, 0].map((v) => ({ transform: `translateX(${v}px)` })),
        { duration: 450 }
      );
    };
    if (!username.trim() || !password) return fail("Enter your username and password.");

    setStatus("loading");
    await new Promise((done) => (timer.current = setTimeout(done, 600)));

    const validUsername = import.meta.env.VITE_LOGIN_USERNAME;
    const validPassword = import.meta.env.VITE_LOGIN_PASSWORD;

    if (!validUsername || !validPassword) {
      return fail("Login credentials are not configured in .env.");
    }

    if (username.trim() !== validUsername || password !== validPassword) {
      return fail("Invalid username or password.");
    }

    setStatus("success");
    timer.current = setTimeout(() => {
      if (onLogin) onLogin(username.trim());
    }, 1800);
  };

  const fields = [
    { id: "username", label: "Username", type: "text", value: username, set: setUsername, auto: "username" },
    { id: "password", label: "Password", type: showPassword ? "text" : "password", value: password, set: setPassword, auto: "current-password" },
  ];

  return (
    <main className="dl-root relative min-h-[100svh] overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-white">
      <style>{css}</style>

      {/* Floating medical crosses */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="dl-cross text-rose-300"
            style={{
              left: `${(i * 37) % 100}%`,
              fontSize: 18 + ((i * 13) % 34),
              animationDuration: `${9 + ((i * 7) % 10)}s`,
              animationDelay: `-${(i * 11) % 13}s`,
            }}
          >
            ✚
          </span>
        ))}
      </div>

      <div ref={shakeRef} className="relative w-full max-w-sm sm:max-w-md">
        <div className="dl-rise" onMouseMove={tilt} onMouseLeave={untilt}>
          <div ref={cardRef} className="dl-tilt relative overflow-hidden rounded-3xl bg-white shadow-2xl shadow-rose-300/60">
            <header className="relative bg-gradient-to-br from-rose-600 to-red-700 px-5 pt-7 text-center text-white sm:px-8 sm:pt-8">
              <div className="relative mx-auto h-16 w-16 sm:h-20 sm:w-20">
                <span className="dl-ring absolute inset-0 rounded-full bg-white/50" />
                <span className="dl-orbit absolute -inset-2 rounded-full border-2 border-transparent border-t-white" />
                <div className="relative flex h-full w-full items-center justify-center rounded-full bg-white">
                  <svg viewBox="0 0 24 24" className="dl-beat h-8 w-8 fill-rose-600 sm:h-10 sm:w-10" aria-hidden="true">
                    <path d="M12 21S3 15.5 3 9a4.8 4.8 0 0 1 9-2.6A4.8 4.8 0 0 1 21 9c0 6.500-9 12-9 12z" />
                  </svg>
                </div>
              </div>
              <h1 className="mt-4 min-h-[2rem] text-lg font-semibold leading-snug text-white sm:mt-5 sm:text-xl" aria-label={GREETING}>
                {typed}
                <span className="dl-caret">|</span>
              </h1>
              <canvas ref={canvasRef} aria-hidden="true" className="block h-16 w-full sm:h-20" />
            </header>

            <form onSubmit={submit} noValidate className="px-6 pb-7 pt-4 sm:px-8 sm:pb-8 sm:pt-5">
              {fields.map((f, i) => (
                <div key={f.id} className="dl-item relative mt-4" style={{ animationDelay: `${0.35 + i * 0.15}s` }}>
                  <input
                    id={f.id}
                    name={f.id}
                    type={f.type}
                    autoComplete={f.auto}
                    placeholder=" "
                    value={f.value}
                    onChange={type(f.set)}
                    className={`dl-input w-full border-b border-slate-300 bg-transparent pb-2 pt-5 text-base text-slate-900 outline-none ${f.id === "password" ? "pr-10" : ""}`}
                  />
                  <label htmlFor={f.id} className="dl-label text-base">{f.label}</label>
                  {f.id === "password" && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute bottom-1 right-0 flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:text-rose-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-600"
                    >
                      {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                    </button>
                  )}
                  <span className="dl-line" />
                </div>
              ))}

              <p role="alert" className="mt-3 min-h-[1.25rem] text-left text-sm text-red-700">{error}</p>

              <div className="dl-item" style={{ animationDelay: ".65s" }}>
                <button
                  type="submit"
                  onClick={ripple}
                  disabled={status !== "idle"}
                  className="dl-btn relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-rose-600 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose-300 transition hover:-translate-y-0.5 hover:bg-rose-700 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-700"
                >
                  {status === "loading" && (
                    <span className="dl-spin h-5 w-5 rounded-full border-2 border-white/40 border-t-white" />
                  )}
                  {status === "loading" ? "Signing in" : "Sign in"}
                  {ripples.map((r) => (
                    <span
                      key={r.id}
                      className="dl-ripple"
                      style={{ left: r.x, top: r.y }}
                      onAnimationEnd={() => setRipples((l) => l.filter((p) => p.id !== r.id))}
                    />
                  ))}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {status === "success" && (
        <div role="status" className="dl-wipe fixed inset-0 z-50 flex flex-col items-center justify-center bg-rose-600 px-6 text-center text-white">
          <svg viewBox="0 0 52 52" className="h-24 w-24 fill-none stroke-white sm:h-28 sm:w-28" strokeWidth="3" strokeLinecap="round">
            <circle cx="26" cy="26" r="23" pathLength="100" className="dl-draw" />
            <path d="M15 27l8 8 15-17" pathLength="100" className="dl-draw" />
          </svg>
          <p className="dl-item mt-6 max-w-full break-words text-xl font-semibold sm:text-2xl" style={{ animationDelay: ".9s" }}>
            Signed in. Welcome, {username.trim()}.
          </p>
        </div>
      )}
    </main>
  );
}