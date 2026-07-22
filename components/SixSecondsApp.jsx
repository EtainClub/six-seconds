"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const LABEL = { CALM: "차분", INTENSE: "강렬" };
const STIMULI = {
  "s-01": { src: "/stimuli/s-01.webp", alt: "안개 낀 호수와 멀리 놓인 작은 배" },
  "s-02": { src: "/stimuli/s-02.webp", alt: "부드러운 빛이 드는 고요한 방" },
  "s-03": { src: "/stimuli/s-03.webp", alt: "먼 바다 위로 번개가 치는 장면" },
  "s-04": { src: "/stimuli/s-04.webp", alt: "색색의 리본이 날리는 활기찬 축제" },
  "s-05": { src: "/stimuli/s-05.webp", alt: "이끼와 돌이 어우러진 고요한 정원" },
  "s-06": { src: "/stimuli/s-06.webp", alt: "잔잔한 물결이 닿는 한적한 해변" },
  "s-07": { src: "/stimuli/s-07.webp", alt: "따뜻한 빛이 비치는 오래된 도서관" },
  "s-08": { src: "/stimuli/s-08.webp", alt: "부드러운 햇빛 아래 자작나무 숲길" },
  "s-09": { src: "/stimuli/s-09.webp", alt: "차분한 색감의 도자기와 식물 정물" },
  "s-10": { src: "/stimuli/s-10.webp", alt: "눈 덮인 들판에 홀로 선 나무" },
  "s-11": { src: "/stimuli/s-11.webp", alt: "빗방울이 맺힌 창밖의 흐린 풍경" },
  "s-12": { src: "/stimuli/s-12.webp", alt: "해 뜨는 시간의 잔잔한 구름 바다" },
  "s-13": { src: "/stimuli/s-13.webp", alt: "거세게 떨어지는 거대한 폭포" },
  "s-14": { src: "/stimuli/s-14.webp", alt: "높은 선로를 질주하는 롤러코스터" },
  "s-15": { src: "/stimuli/s-15.webp", alt: "날개를 펼치고 빠르게 하강하는 독수리" },
  "s-16": { src: "/stimuli/s-16.webp", alt: "거친 급류를 헤쳐 나가는 카약" },
  "s-17": { src: "/stimuli/s-17.webp", alt: "설산의 경사면을 도약하는 스키 선수" },
  "s-18": { src: "/stimuli/s-18.webp", alt: "일제히 출발하는 마라톤 참가자들" },
  "s-19": { src: "/stimuli/s-19.webp", alt: "밤하늘을 가득 채운 화려한 불꽃놀이" },
  "s-20": { src: "/stimuli/s-20.webp", alt: "높은 무대 위 공중 실크 공연" },
  "s-21": { src: "/stimuli/s-21.webp", alt: "등대를 덮칠 듯 솟구치는 거대한 파도" },
  "s-22": { src: "/stimuli/s-22.webp", alt: "넓은 평원을 가로지르는 거대한 토네이도" },
  "s-23": { src: "/stimuli/s-23.webp", alt: "붉은 용암을 분출하는 화산" },
  "s-24": { src: "/stimuli/s-24.webp", alt: "산비탈을 거세게 쏟아지는 눈사태" },
  "s-25": { src: "/stimuli/s-25.webp", alt: "절벽 사이를 빠르게 비행하는 윙슈트 선수" },
  "s-26": { src: "/stimuli/s-26.webp", alt: "바닷속에서 입을 벌리고 다가오는 백상아리" },
  "s-27": { src: "/stimuli/s-27.webp", alt: "초록 식물이 가득한 평화로운 온실" },
};
const TAGS = ["명상 직후", "운동 직후", "수면 부족", "카페인 섭취", "식사 직후", "스트레스 사건 이후"];

function Icon({ name, size = 22, strokeWidth = 1.8 }) {
  const paths = {
    spark: <><path d="M12 2.8c.6 4.6 2.6 6.6 7.2 7.2-4.6.6-6.6 2.6-7.2 7.2-.6-4.6-2.6-6.6-7.2-7.2 4.6-.6 6.6-2.6 7.2-7.2Z"/><path d="M19 16.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5Z"/></>,
    chart: <><path d="M4 19V9"/><path d="M10 19V5"/><path d="M16 19v-7"/><path d="M22 19H2"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5a2.5 2.5 0 0 1 2.5 2.5Z"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    back: <path d="m15 18-6-6 6-6"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    plus: <><path d="M12 5v14"/><path d="M5 12h14"/></>,
    gear: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    shield: <path d="M12 3 5 6v5c0 4.6 2.9 8.4 7 10 4.1-1.6 7-5.4 7-10V6Z"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    arrow: <><path d="M5 12h14"/><path d="m14 7 5 5-5 5"/></>,
    x: <><path d="m6 6 12 12"/><path d="M18 6 6 18"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function TopBar({ title = "6초전", onBack, onSettings, onExit, step }) {
  return (
    <header className="topbar">
      <div className="topbar-side">{onBack && <button className="icon-button" onClick={onBack} aria-label="뒤로"><Icon name="back" /></button>}</div>
      <div className="topbar-title">{step ?? title}</div>
      <div className="topbar-side topbar-right">{onSettings ? <button className="icon-button" onClick={onSettings} aria-label="설정"><Icon name="gear" size={20}/></button> : onExit ? <button className="trial-exit-text" onClick={onExit}>중단</button> : null}</div>
    </header>
  );
}

function BottomNav({ screen, setScreen }) {
  const items = [
    ["home", "spark", "실험"],
    ["records", "chart", "기록"],
    ["story", "book", "이야기"],
  ];
  return <nav className="bottom-nav" aria-label="주요 메뉴">{items.map(([id, icon, label]) => (
    <button key={id} className={screen === id ? "active" : ""} aria-current={screen === id ? "page" : undefined} onClick={() => { setScreen(id); window.scrollTo({ top: 0, behavior: "instant" }); }}>
      <Icon name={icon} size={21}/><span>{label}</span>
    </button>
  ))}</nav>;
}

function PrimaryButton({ children, disabled, onClick, tone = "blue", icon }) {
  return <button className={`primary-button ${tone}`} disabled={disabled} onClick={onClick}>{children}{icon && <Icon name={icon} size={20}/>}</button>;
}

function ScalePicker({ label, low, high, value, onChange }) {
  return <fieldset className="scale-block">
    <legend>{label}</legend>
    <div className="scale-points">{[1,2,3,4,5].map(n => <button key={n} type="button" aria-label={`${label} ${n}점`} aria-pressed={value === n} className={value === n ? "selected" : ""} onClick={() => onChange(n)}>{value === n ? <Icon name="check" size={16} strokeWidth={2.4}/> : n}</button>)}</div>
    <div className="scale-labels"><span>{low}</span><span>{high}</span></div>
  </fieldset>;
}

function AppSheet({ children, onClose, title }) {
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const priorOverflow = document.body.style.overflow;
    const onKeyDown = event => { if (event.key === "Escape") onCloseRef.current(); };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => { document.body.style.overflow = priorOverflow; document.removeEventListener("keydown", onKeyDown); previous?.focus?.(); };
  }, []);
  return <div className="sheet-layer" role="presentation" onPointerDown={onClose}>
    <section className="sheet" role="dialog" aria-modal="true" aria-label={title} onPointerDown={e => e.stopPropagation()}>
      <div className="grabber"/><div className="sheet-heading"><h2>{title}</h2><button ref={closeRef} className="icon-button" onClick={onClose} aria-label="닫기"><Icon name="x" size={19}/></button></div>{children}
    </section>
  </div>;
}

function LogoMark() {
  return <div className="logo-mark" aria-hidden="true"><i/><i/><i/></div>;
}

export default function SixSecondsApp() {
  const [screen, setScreen] = useState("home");
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [anonymousUserId, setAnonymousUserId] = useState(null);
  const [safetyChecked, setSafetyChecked] = useState(false);
  const [preState, setPreState] = useState({ mood: null, body: null, clarity: null, tags: [] });
  const [tagSheet, setTagSheet] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [settings, setSettings] = useState({ intensityLevel: 2, reducedMotion: false });
  const [sessionId, setSessionId] = useState(null);
  const [isPractice, setIsPractice] = useState(false);
  const [sequence, setSequence] = useState(1);
  const [trials, setTrials] = useState([]);
  const [trialInfo, setTrialInfo] = useState(null);
  const [choice, setChoice] = useState(null);
  const [remaining, setRemaining] = useState(6);
  const [stimulus, setStimulus] = useState(null);
  const [recoveryRemaining, setRecoveryRemaining] = useState(10);
  const [error, setError] = useState("");
  const [interrupted, setInterrupted] = useState(false);
  const [history, setHistory] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [resultSaved, setResultSaved] = useState(false);
  const drawCalled = useRef(false);
  const choiceLockRef = useRef(false);
  const activeSessionRef = useRef(null);
  const exitRequestedRef = useRef(false);

  useEffect(() => {
    setHasOnboarded(localStorage.getItem("six-seconds:onboarded") === "true");
    let anonymousId = localStorage.getItem("six-seconds:anonymous-id");
    if (!anonymousId) { anonymousId = crypto.randomUUID(); localStorage.setItem("six-seconds:anonymous-id", anonymousId); }
    setAnonymousUserId(anonymousId);
    try { setHistory(JSON.parse(localStorage.getItem("six-seconds:history") || "[]")); } catch {}
    try {
      const saved = JSON.parse(localStorage.getItem("six-seconds:settings") || "{}");
      setSettings({
        intensityLevel: Math.max(1, Math.min(3, Number(saved.intensityLevel) || (saved.gentle ? 1 : 2))),
        reducedMotion: Boolean(saved.reducedMotion),
      });
    } catch {}
    Object.values(STIMULI).forEach(item => { const img = new window.Image(); img.src = item.src; });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("force-reduced-motion", settings.reducedMotion);
    localStorage.setItem("six-seconds:settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !exitOpen && ["anticipation", "stimulus"].includes(screen)) {
        if (trialInfo?.trialId) navigator.sendBeacon("/api/trial/invalidate", new Blob([JSON.stringify({ trialId: trialInfo.trialId })], { type: "application/json" }));
        setInterrupted(true);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [screen, trialInfo, exitOpen]);

  const begin = () => {
    const nextSessionId = crypto.randomUUID();
    activeSessionRef.current = nextSessionId; exitRequestedRef.current = false; setSessionId(nextSessionId); setTrials([]); setSequence(1); setResultSaved(false); setPreState({ mood: null, body: null, clarity: null, tags: [] });
    setScreen(hasOnboarded ? "state" : "intro");
  };

  const stateComplete = Boolean(preState.mood && preState.body && preState.clarity);

  const startReady = async () => {
    const requestedSessionId = sessionId;
    setError(""); setChoice(null); setStimulus(null); setRemaining(6); drawCalled.current = false; choiceLockRef.current = false;
    try {
      const response = await fetch("/api/trial/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, sequence, isPractice, anonymousUserId, intensityLevel: settings.intensityLevel }) });
      if (!response.ok) throw new Error();
      if (activeSessionRef.current !== requestedSessionId || exitRequestedRef.current) return;
      setTrialInfo(await response.json());
      setScreen("anticipation");
    } catch { if (activeSessionRef.current === requestedSessionId && !exitRequestedRef.current) setError("연결이 불안정합니다. 잠시 후 다시 시도해주세요."); }
  };

  const choose = useCallback(async (nextChoice) => {
    if (choiceLockRef.current || choice || !trialInfo || performance.now() === 0) return;
    choiceLockRef.current = true;
    setChoice(nextChoice);
    try {
      const response = await fetch("/api/trial/choice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trialId: trialInfo.trialId, choice: nextChoice }) });
      if (!response.ok) throw new Error();
    } catch { choiceLockRef.current = false; setChoice(null); setError("선택을 기록하지 못했습니다. 이미지는 예정대로 공개됩니다."); }
  }, [choice, trialInfo]);

  const requestDraw = useCallback(async () => {
    if (!trialInfo || activeSessionRef.current !== sessionId || exitRequestedRef.current) return;
    const requestedSessionId = sessionId;
    try {
      const response = await fetch("/api/trial/draw", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trialId: trialInfo.trialId }) });
      const data = await response.json();
      if (activeSessionRef.current !== requestedSessionId || exitRequestedRef.current) return;
      if (response.status === 425) {
        setTimeout(requestDraw, Math.max(50, data.retryAfterMs + 30)); return;
      }
      if (!response.ok) throw new Error();
      const record = { ...data, sequence, displayedAt: Date.now(), isMatch: data.choice ? data.choice === data.outcome : null, isValid: Boolean(data.choice) };
      setStimulus(record);
      if (!isPractice) setTrials(prev => [...prev, record]);
      setScreen("stimulus");
    } catch { if (activeSessionRef.current === requestedSessionId && !exitRequestedRef.current) { setError("이미지를 불러오지 못했습니다. 이번 시행을 다시 진행해주세요."); setScreen("ready"); } }
  }, [trialInfo, sequence, isPractice, sessionId]);

  useEffect(() => {
    if (screen !== "anticipation" || !trialInfo) return;
    let frame;
    const tick = () => {
      const left = Math.max(0, (trialInfo.deadlineAt - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0 && !drawCalled.current) { drawCalled.current = true; requestDraw(); return; }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [screen, trialInfo, requestDraw]);

  useEffect(() => {
    if (screen !== "stimulus" || exitOpen) return;
    const timer = setTimeout(() => { setRecoveryRemaining(10); setScreen("recovery"); }, 3000);
    return () => clearTimeout(timer);
  }, [screen, exitOpen]);

  useEffect(() => {
    if (screen !== "recovery" || exitOpen) return;
    const duration = recoveryRemaining;
    const started = performance.now(); let frame;
    const tick = now => { const left = Math.max(0, duration - (now - started) / 1000); setRecoveryRemaining(left); if (left > 0) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [screen, exitOpen]);

  const afterRecovery = () => {
    if (isPractice) {
      setIsPractice(false); localStorage.setItem("six-seconds:onboarded", "true"); setHasOnboarded(true); setSequence(1); setScreen("practice-done"); return;
    }
    if (sequence >= 10) setScreen("complete"); else { setSequence(v => v + 1); setScreen("ready"); }
  };

  const validTrials = useMemo(() => trials.filter(t => t.isValid), [trials]);
  const matches = validTrials.filter(t => t.isMatch).length;
  const rate = validTrials.length ? Math.round(matches / validTrials.length * 100) : 0;
  const randomChance = { 0:100, 1:99.9, 2:98.9, 3:94.5, 4:82.8, 5:62.3, 6:37.7, 7:17.2, 8:5.5, 9:1.1, 10:0.1 }[matches];

  const showResults = () => {
    if (!resultSaved) {
      const record = { id: sessionId, completedAt: Date.now(), preState, trials, matches, validCount: validTrials.length, rate };
      const next = [record, ...history]; setHistory(next); localStorage.setItem("six-seconds:history", JSON.stringify(next)); setResultSaved(true);
    }
    setScreen("result");
  };

  const resetHistory = () => { localStorage.removeItem("six-seconds:history"); setHistory([]); setSettingsOpen(false); };
  const openExitConfirmation = () => {
    exitRequestedRef.current = true;
    if (screen === "anticipation" && trialInfo?.trialId) {
      navigator.sendBeacon("/api/trial/invalidate", new Blob([JSON.stringify({ trialId: trialInfo.trialId, reason: "USER_EXIT_PROMPT" })], { type: "application/json" }));
      drawCalled.current = false; choiceLockRef.current = false;
      setTrialInfo(null); setChoice(null); setStimulus(null); setRemaining(6); setScreen("ready");
    }
    setExitOpen(true);
  };
  const continueExperiment = () => { exitRequestedRef.current = false; setExitOpen(false); };
  const exitExperiment = () => {
    if (trialInfo?.trialId && ["anticipation", "stimulus", "recovery"].includes(screen)) {
      navigator.sendBeacon("/api/trial/invalidate", new Blob([JSON.stringify({ trialId: trialInfo.trialId, reason: "USER_EXITED" })], { type: "application/json" }));
    }
    activeSessionRef.current = null; exitRequestedRef.current = true;
    drawCalled.current = false; choiceLockRef.current = false;
    setExitOpen(false); setInterrupted(false); setSessionId(null); setTrialInfo(null); setStimulus(null); setChoice(null); setTrials([]); setSequence(1); setIsPractice(false); setError(""); setScreen("home");
  };
  const isLight = ["result", "detail", "history-detail", "records", "story"].includes(screen);
  const inExperiment = ["intro","safety","state","practice","ready","anticipation","stimulus","recovery","practice-done","complete","result","detail","history-detail"].includes(screen);

  useEffect(() => {
    const color = isLight ? "#F5F5F7" : "#08090C";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    document.documentElement.style.backgroundColor = color;
  }, [isLight]);

  return <main className={`app-shell ${isLight ? "light-theme" : "dark-theme"}`}>
    <div className="orientation-lock"><LogoMark/><p>정확한 진행을 위해<br/>화면을 세로로 돌려주세요.</p></div>
    <div className="app-frame">
      {screen === "home" && <>
        <TopBar onSettings={() => setSettingsOpen(true)}/>
        <section className="home-screen content-pad">
          <div className="hero-glow"/>
          <div className="home-copy"><LogoMark/><p className="eyebrow">PERSONAL ANTICIPATION STUDY</p><h1>6초 뒤의 이미지를,<br/><span>지금 느낄 수 있을까?</span></h1><p className="home-sub">생각하지 말고 가장 먼저 도착한 느낌을 선택하세요.</p></div>
          <div className="home-actions"><div className="session-meta"><span><Icon name="clock" size={17}/>10회</span><i/><span>약 4분</span></div><PrimaryButton onClick={begin} icon="arrow">실험 시작</PrimaryButton><button className="text-button" onClick={() => setScreen("story")}>왜 6초인가?</button><p className="privacy-note"><Icon name="shield" size={15}/>로그인 없이 시작할 수 있습니다</p></div>
          {history[0] && <button className="recent-card" onClick={() => setScreen("records")}><span><small>최근 실험</small><strong>{history[0].matches} / {history[0].validCount}</strong></span><span>{history[0].rate}%<Icon name="chevron" size={18}/></span></button>}
        </section>
      </>}

      {screen === "intro" && <><TopBar onBack={() => setScreen("home")} step="안내 1 / 2"/><section className="flow-screen content-pad"><div><p className="eyebrow blue">실험 소개</p><h1>아직 결정되지 않은 이미지를<br/>먼저 느껴보세요.</h1><div className="intro-cards">
        <article><span>01</span><div><h3>선택</h3><p>6초 안에 ‘차분’ 또는 ‘강렬’을 선택합니다.</p></div></article>
        <article><span>02</span><div><h3>미래 추첨</h3><p>이미지는 선택이 끝난 뒤 무작위로 결정됩니다.</p></div></article>
        <article><span>03</span><div><h3>결과</h3><p>10회가 끝나면 전체 패턴을 보여드립니다.</p></div></article>
      </div></div><div className="sticky-actions"><PrimaryButton onClick={() => setScreen("safety")}>계속</PrimaryButton><button className="text-button" onClick={() => { setScreen("story"); window.scrollTo({ top: 0, behavior: "instant" }); }}>실험 원리 자세히 보기</button></div></section></>}

      {screen === "safety" && <><TopBar onBack={() => setScreen("intro")} step="안내 2 / 2"/><section className="flow-screen content-pad"><div><div className="safety-icon"><Icon name="shield" size={27}/></div><p className="eyebrow blue">이미지 안전 안내</p><h1>불편함보다 호기심에<br/>집중할 수 있도록.</h1><p className="body-copy">강렬한 이미지는 긴장감 있는 자연, 표정, 높이, 속도 등의 장면을 포함합니다.</p><div className="safe-list"><span><Icon name="check" size={16}/>유혈 및 신체 훼손 없음</span><span><Icon name="check" size={16}/>성적 이미지 없음</span><span><Icon name="check" size={16}/>실제 재난 피해 장면 없음</span></div></div><div className="sticky-actions"><label className="check-row"><input type="checkbox" checked={safetyChecked} onChange={e => setSafetyChecked(e.target.checked)}/><i><Icon name="check" size={15}/></i><span>내용을 확인했습니다.</span></label><PrimaryButton disabled={!safetyChecked} onClick={() => setScreen("state")}>다음</PrimaryButton></div></section></>}

      {screen === "state" && <><TopBar onBack={() => setScreen(hasOnboarded ? "home" : "safety")} title="현재 상태"/><section className="flow-screen content-pad"><div><p className="eyebrow blue">시작 전 기록</p><h1>지금의 상태는<br/>어떤가요?</h1><p className="body-copy compact">정답은 없습니다. 지금 느껴지는 그대로 기록해주세요.</p><div className="scales"><ScalePicker label="기분" low="불편함" high="편안함" value={preState.mood} onChange={v => setPreState(s => ({...s,mood:v}))}/><ScalePicker label="몸의 상태" low="긴장됨" high="이완됨" value={preState.body} onChange={v => setPreState(s => ({...s,body:v}))}/><ScalePicker label="정신의 선명함" low="흐림" high="선명함" value={preState.clarity} onChange={v => setPreState(s => ({...s,clarity:v}))}/></div><button className="tag-add" onClick={() => setTagSheet(true)}><Icon name="plus" size={18}/>현재 상태 추가 <span>선택</span></button>{preState.tags.length > 0 && <div className="chosen-tags">{preState.tags.map(t => <button key={t} onClick={() => setPreState(s => ({...s,tags:s.tags.filter(x => x !== t)}))}>{t}<Icon name="x" size={13}/></button>)}</div>}</div><div className="sticky-actions"><PrimaryButton disabled={!stateComplete} onClick={() => { if (hasOnboarded) { setIsPractice(false); setScreen("ready"); } else setScreen("practice"); }}>상태 기록 완료</PrimaryButton><p className="microcopy">상태 기록은 점수 계산에 영향을 주지 않습니다.</p></div></section></>}

      {screen === "practice" && <><TopBar onBack={() => setScreen("state")} onExit={openExitConfirmation} title="연습"/><section className="center-screen content-pad"><div className="instruction-visual"><div className="sense-ring"><span/></div></div><div><p className="eyebrow blue">한 번의 연습</p><h1>생각하지 말고 먼저 도착하는 느낌을 선택하세요.</h1><ul className="instruction-list"><li><span>1</span>6초 안에 한 번만 선택</li><li><span>2</span>선택 후 변경할 수 없음</li><li><span>3</span>각 시행의 점수는 마지막에 확인</li></ul></div><div className="sticky-actions"><PrimaryButton onClick={() => { setIsPractice(true); setScreen("ready"); }}>연습해보기</PrimaryButton></div></section></>}

      {screen === "ready" && <><TopBar onExit={openExitConfirmation} step={isPractice ? "연습" : `${sequence} / 10`}/><div className="trial-progress"><i style={{width: `${isPractice ? 0 : (sequence - 1) * 10}%`}}/></div><section className="trial-center content-pad"><div className="ready-orbit"><span/><button onClick={startReady}>준비됐어요</button></div><div className="ready-copy"><h1>{isPractice ? "연습을 시작할까요?" : "마음이 준비되었을 때\n눌러주세요."}</h1><p>누르는 순간 6초가 시작됩니다.</p>{error && <p className="error-message">{error}</p>}</div></section></>}

      {screen === "anticipation" && <><TopBar onExit={openExitConfirmation} step={isPractice ? "연습" : `${sequence} / 10`}/><div className="trial-progress"><i style={{width: `${isPractice ? 0 : (sequence - 1) * 10}%`}}/></div><section className="anticipation-screen content-pad"><div className="timer-zone"><svg className="timer-ring" viewBox="0 0 260 260"><circle cx="130" cy="130" r="123"/><circle className="timer-value" cx="130" cy="130" r="123" pathLength="100" style={{strokeDashoffset: 100 - remaining / 6 * 100}}/></svg><div><span>{Math.max(0, Math.ceil(remaining))}</span><small>SEC</small></div></div><div className="choice-area"><h1>먼저 도착한 느낌은?</h1><div className="choice-grid">{["CALM","INTENSE"].map(item => <button key={item} disabled={Boolean(choice)} aria-pressed={choice === item} onPointerDown={() => choose(item)} onClick={() => choose(item)}><span>{LABEL[item]}</span>{choice === item && <small><Icon name="check" size={14}/>선택됨</small>}</button>)}</div>{error && <p className="error-message">{error}</p>}<p>선택하지 않아도 이미지는 공개됩니다.</p></div></section></>}

      {screen === "stimulus" && stimulus && <section className="stimulus-screen content-pad"><button className="stimulus-exit" onClick={openExitConfirmation} aria-label="실험 중단"><Icon name="x" size={18}/></button><p className="stimulus-step">{isPractice ? "연습" : `${sequence} / 10`}</p><div className="image-reveal"><Image src={STIMULI[stimulus.stimulusId].src} alt={STIMULI[stimulus.stimulusId].alt} fill priority unoptimized sizes="(max-width: 480px) 90vw, 420px"/></div><div className="stimulus-label"><span>{stimulus.outcome === "INTENSE" ? `강렬한 이미지 · 강도 ${stimulus.intensityLevel}` : "차분한 이미지"}</span><i/></div></section>}

      {screen === "recovery" && <><TopBar onExit={openExitConfirmation} step={isPractice ? "연습" : `${sequence} / 10`}/><section className="recovery-screen content-pad"><div className="still-point"><span/></div><div><h1>잠시 감각을<br/>가라앉혀보세요.</h1><p>직전 이미지의 느낌이 자연스럽게 지나가도록 기다립니다.</p></div><div className="recovery-bottom"><div className="recovery-line"><i style={{width:`${(10-recoveryRemaining)*10}%`}}/></div>{recoveryRemaining > 0 ? <span>{Math.ceil(recoveryRemaining)}초</span> : <PrimaryButton onClick={afterRecovery}>{isPractice ? "연습 마치기" : sequence === 10 ? "마무리" : "다음 이미지 준비"}</PrimaryButton>}</div></section></>}

      {screen === "practice-done" && <><TopBar onExit={openExitConfirmation} title="연습 완료"/><section className="center-screen content-pad"><div className="complete-symbol"><Icon name="check" size={34}/></div><div><p className="eyebrow blue">연습 완료</p><h1>이제 10번의 느낌을<br/>기록해볼게요.</h1><p className="body-copy">각 시행의 결과는 마지막까지 공개하지 않습니다.</p></div><div className="sticky-actions"><PrimaryButton onClick={() => setScreen("ready")}>본 실험 시작</PrimaryButton></div></section></>}

      {screen === "complete" && <><TopBar title="세션 완료"/><section className="center-screen content-pad"><div className="complete-symbol"><Icon name="check" size={34}/></div><div><p className="eyebrow blue">기록 완료</p><h1>10번의 느낌이<br/>모두 기록되었습니다.</h1><p className="body-copy">결과는 지금 처음 계산되어 공개됩니다.</p></div><div className="sticky-actions"><PrimaryButton onClick={showResults}>결과 보기</PrimaryButton></div></section></>}

      {screen === "result" && <><TopBar title="이번 결과"/><section className="result-screen content-pad"><div className="result-hero"><p>이번 감응률</p><div><strong>{matches}</strong><span>/ {validTrials.length}</span></div><h1>{rate}%</h1><p>{validTrials.length}회 중 {matches}회가 미래 이미지와 일치했습니다.</p></div><article className="chance-card"><div><span className="chance-dot"/><p><strong>무작위 기준</strong><br/>무작위 선택만으로 {matches}회 이상 일치할 확률</p></div><strong>약 {randomChance}%</strong></article><div className="result-note"><Icon name="spark" size={19}/><p><strong>{matches >= 8 ? "비교적 드문 결과" : matches === 7 ? "관찰할 만한 결과" : "흔히 나타날 수 있는 범위"}</strong><br/>한 번의 높은 점수보다 반복해서 나타나는 패턴이 중요합니다.</p></div><div className="result-actions"><PrimaryButton onClick={() => setScreen("detail")} tone="dark">자세히 보기</PrimaryButton><button onClick={() => setScreen("records")}>완료</button></div></section></>}

      {screen === "detail" && <><TopBar title="세부 결과" onBack={() => setScreen("result")}/><section className="detail-screen content-pad"><h1>선택과 실제 이미지</h1><Matrix trials={validTrials}/><h2>선택 시간</h2><ReactionStats trials={validTrials}/><h2>시작 상태</h2><div className="state-summary"><span>기분<strong>{preState.mood} / 5</strong></span><span>몸의 이완<strong>{preState.body} / 5</strong></span><span>정신 선명<strong>{preState.clarity} / 5</strong></span>{preState.tags.length > 0 && <span>태그<strong>{preState.tags.join(", ")}</strong></span>}</div><p className="disclaimer">한 번의 세션으로 능력을 판단할 수 없습니다. 반복 결과와 현재 상태의 관계를 관찰해보세요.</p></section></>}

      {screen === "records" && <Records history={history} onSettings={() => setSettingsOpen(true)} onOpenSession={session => { setSelectedHistory(session); setScreen("history-detail"); window.scrollTo({ top: 0, behavior: "instant" }); }}/>} 
      {screen === "history-detail" && selectedHistory && <HistoryDetail session={selectedHistory} onBack={() => setScreen("records")}/>} 
      {screen === "story" && <Story onSettings={() => setSettingsOpen(true)}/>} 

      {!inExperiment && <BottomNav screen={screen} setScreen={setScreen}/>} 
      {tagSheet && <AppSheet title="현재 상태 추가" onClose={() => setTagSheet(false)}><p className="sheet-description">이번 세션에 해당하는 항목을 모두 선택하세요.</p><div className="tag-list">{TAGS.map(tag => <button key={tag} aria-pressed={preState.tags.includes(tag)} onClick={() => setPreState(s => ({...s,tags:s.tags.includes(tag)?s.tags.filter(t=>t!==tag):[...s.tags,tag]}))}><span>{tag}</span>{preState.tags.includes(tag) && <Icon name="check" size={19}/>}</button>)}</div><PrimaryButton onClick={() => setTagSheet(false)}>선택 완료</PrimaryButton></AppSheet>}
      {settingsOpen && <AppSheet title="설정" onClose={() => setSettingsOpen(false)}><div className="settings-list"><div className="intensity-setting"><span><strong>강렬 이미지 강도</strong><small>강렬 이미지가 나올 때의 최대 자극 수준</small></span><div className="intensity-control" role="radiogroup" aria-label="강렬 이미지 최대 강도">{[[1,"기본"],[2,"강함"],[3,"매우 강함"]].map(([level,label]) => <button key={level} type="button" role="radio" aria-checked={settings.intensityLevel === level} onClick={() => setSettings(s=>({...s,intensityLevel:level}))}><b>{level}</b><small>{label}</small></button>)}</div><p>{settings.intensityLevel === 1 ? "속도와 높이 중심의 기본 강도입니다." : settings.intensityLevel === 2 ? "거대한 파도와 폭풍 같은 강한 장면이 포함됩니다." : "화산, 눈사태, 상어 등 가장 강한 장면까지 포함됩니다."}</p></div><label><span><strong>모션 줄이기</strong><small>이동 효과를 짧은 전환으로 대체</small></span><input type="checkbox" checked={settings.reducedMotion} onChange={e=>setSettings(s=>({...s,reducedMotion:e.target.checked}))}/><i/></label></div>{history.length > 0 && <button className="danger-button" onClick={() => { if(confirm("누적 패턴과 상태별 분석이 모두 삭제됩니다. 기록을 초기화할까요?")) resetHistory(); }}>전체 기록 초기화</button>}<p className="sheet-footnote">강도 설정은 추첨 확률에 영향을 주지 않습니다. 기록은 이 기기에 익명으로 저장됩니다.</p></AppSheet>}
      {exitOpen && <AppSheet title="실험을 중단할까요?" onClose={continueExperiment}><p className="sheet-description">현재 진행 중인 세션은 저장되지 않습니다. 홈으로 돌아가면 처음부터 다시 시작할 수 있습니다.</p><div className="exit-actions"><button className="danger-button" onClick={exitExperiment}>중단하고 홈으로</button><button className="text-button" onClick={continueExperiment}>계속 진행</button></div></AppSheet>}
      {interrupted && <AppSheet title="시행이 중단되었습니다" onClose={() => { setInterrupted(false); setScreen("ready"); }}><p className="sheet-description">화면이 다른 곳으로 이동해 이번 시행을 무효 처리했습니다. 준비가 되면 같은 순번을 다시 시작해주세요.</p><PrimaryButton onClick={() => { setInterrupted(false); setScreen("ready"); }}>다시 준비하기</PrimaryButton></AppSheet>}
    </div>
  </main>;
}

function Matrix({ trials }) {
  const count = (choice, outcome) => trials.filter(t => t.choice === choice && t.outcome === outcome).length;
  return <div className="matrix"><div/><div>실제 차분</div><div>실제 강렬</div><div>차분 선택</div><strong>{count("CALM","CALM")}</strong><strong>{count("CALM","INTENSE")}</strong><div>강렬 선택</div><strong>{count("INTENSE","CALM")}</strong><strong>{count("INTENSE","INTENSE")}</strong></div>;
}

function ReactionStats({ trials }) {
  const ranges = [
    ["2초 이내", trials.filter(t => t.reactionTimeMs <= 2000)],
    ["2–4초", trials.filter(t => t.reactionTimeMs > 2000 && t.reactionTimeMs <= 4000)],
    ["4초 이후", trials.filter(t => t.reactionTimeMs > 4000)],
  ];
  return <div className="reaction-list">{ranges.map(([label, list]) => { const matched = list.filter(t=>t.isMatch).length; const value = list.length ? Math.round(matched/list.length*100) : 0; return <div key={label}><span>{label}<small>{list.length}회 선택</small></span><div><i style={{width:`${value}%`}}/></div><strong>{list.length ? `${value}%` : "—"}</strong></div>;})}</div>;
}

function Records({ history, onSettings, onOpenSession }) {
  const all = history.flatMap(s => s.trials).filter(t => t.isValid);
  const totalMatches = all.filter(t => t.isMatch).length;
  const index = Math.round(100 * (totalMatches + 10) / (all.length + 20));
  const stage = all.length < 30 ? "탐색" : all.length < 100 ? "초기 패턴" : all.length < 300 ? "형성" : "안정 구간";
  const clarityHigh = history.filter(s => s.preState?.clarity >= 4).flatMap(s => s.trials).filter(t => t.isValid);
  const clarityLow = history.filter(s => s.preState?.clarity <= 2).flatMap(s => s.trials).filter(t => t.isValid);
  const stateReady = clarityHigh.length >= 30 && clarityLow.length >= 30;
  const groupRate = list => Math.round(list.filter(t => t.isMatch).length / list.length * 100);
  return <><TopBar title="기록" onSettings={onSettings}/><section className="records-screen content-pad"><div className="page-heading"><p className="eyebrow blue">LONG-TERM PATTERN</p><h1>나의 6초전 기록</h1></div>{all.length === 0 ? <div className="empty-records"><div className="empty-orbit"><span>6</span></div><h2>아직 쌓인 기록이 없어요.</h2><p>첫 번째 10회 실험을 완료하면<br/>누적 패턴이 여기에 나타납니다.</p></div> : <><article className="index-card"><div><span>6초전 지수</span><strong>{index}</strong></div><div className="stage-pill">{stage}</div><p>총 {all.length}회 측정 · {totalMatches}회 일치</p><MiniChart sessions={history}/></article><div className="section-heading"><h2>상태별 비교</h2><span>정신 선명도</span></div>{stateReady ? <article className="state-compare"><div><span>선명함 4–5</span><strong>{groupRate(clarityHigh)}%</strong><small>{clarityHigh.length}회</small></div><div><span>흐림 1–2</span><strong>{groupRate(clarityLow)}%</strong><small>{clarityLow.length}회</small></div><p>개인 기록에서 관찰된 관계이며 인과관계를 의미하지 않습니다.</p></article> : <article className="data-wait"><Icon name="chart" size={22}/><div><strong>상태별 패턴을 찾는 중입니다.</strong><p>각 조건에서 최소 30회의 기록이 필요합니다.</p></div></article>}<div className="section-heading"><h2>세션 기록</h2><span>{history.length}개</span></div><div className="session-list">{history.map(session => <button key={session.id} onClick={() => onOpenSession(session)} aria-label={`${new Date(session.completedAt).toLocaleDateString("ko-KR")} 결과 ${session.matches}/${session.validCount}`}><div><small>{new Date(session.completedAt).toLocaleDateString("ko-KR", {month:"long",day:"numeric",weekday:"short"})}</small><strong>{session.matches} / {session.validCount}</strong></div><span>{session.rate}%<Icon name="chevron" size={17}/></span></button>)}</div></>}</section></>;
}

function HistoryDetail({ session, onBack }) {
  const valid = session.trials.filter(t => t.isValid);
  const label = new Date(session.completedAt).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
  return <><TopBar title="세션 결과" onBack={onBack}/><section className="detail-screen content-pad"><div className="history-result-head"><p>{label}</p><div><strong>{session.matches}</strong><span>/ {session.validCount}</span></div><small>감응률 {session.rate}%</small></div><h1>선택과 실제 이미지</h1><Matrix trials={valid}/><h2>선택 시간</h2><ReactionStats trials={valid}/><h2>시작 상태</h2><div className="state-summary"><span>기분<strong>{session.preState?.mood ?? "—"} / 5</strong></span><span>몸의 이완<strong>{session.preState?.body ?? "—"} / 5</strong></span><span>정신 선명<strong>{session.preState?.clarity ?? "—"} / 5</strong></span>{session.preState?.tags?.length > 0 && <span>태그<strong>{session.preState.tags.join(", ")}</strong></span>}</div><p className="disclaimer">개별 세션보다 여러 번 반복해 나타나는 누적 패턴을 중심으로 살펴보세요.</p></section></>;
}

function MiniChart({ sessions }) {
  const ordered = [...sessions].reverse(); let matched=0,total=0;
  const pts = ordered.map((s,i) => { matched+=s.matches; total+=s.validCount; const v=100*(matched+10)/(total+20); const x=8+(i/(Math.max(ordered.length-1,1)))*284; const y=74-(v-40)*1.8; return `${x},${Math.max(12,Math.min(82,y))}`; }).join(" ");
  return <div className="mini-chart"><span>60</span><span>50</span><span>40</span><svg viewBox="0 0 300 96" preserveAspectRatio="none"><line x1="0" y1="74" x2="300" y2="74"/><line className="baseline" x1="0" y1="56" x2="300" y2="56"/><line x1="0" y1="38" x2="300" y2="38"/><polyline points={pts}/>{pts && <circle cx={pts.split(" ").at(-1).split(",")[0]} cy={pts.split(" ").at(-1).split(",")[1]} r="4"/>}</svg></div>;
}

function Story({ onSettings }) {
  const [open, setOpen] = useState(0);
  const chapters = [
    { n:"01", title:"왜 6초인가", tag:"실험 구조", body:<><p>6초는 미래 이미지가 아직 결정되지 않은 채, 사용자의 첫 느낌만 기록하는 대기 구간입니다.</p><div className="story-flow"><span>선택</span><i/><span>6초 종료</span><i/><span>미래 추첨</span></div><p className="source-note"><strong>연구에서 관찰된 내용과의 차이</strong>이 앱은 ECG·EEG·피부전도를 측정하지 않으며 HeartMath 연구를 직접 재현하지 않습니다. 의식적인 사전 선택을 기록하는 모바일 실험입니다.</p></>},
    { n:"02", title:"몸은 미래를 먼저 아는가", tag:"연구에서 관찰된 내용", body:<><p>HeartMath 연구는 차분한 이미지와 정서적으로 강한 이미지를 보여주며 자극 이전의 심장·뇌 신호 차이를 관찰했습니다.</p><p className="source-note"><strong>연구진의 해석</strong>신체가 미래 정서 자극을 선행 처리했을 가능성으로 해석했지만, 정보의 출처나 전달 기전을 직접 규명한 것은 아닙니다.</p></>},
    { n:"03", title:"의식은 어디에 존재하는가", tag:"저자의 관점", body:<p>의식이 두뇌에만 국한되는지, 두뇌가 더 넓은 정보의 수신기처럼 작동할 수 있는지는 철학적 가설입니다. 흥미로운 관점이지만 실험 결과와 구분해 읽어야 합니다.</p>},
    { n:"04", title:"정보체와 직관체", tag:"저자의 관점", body:<p>직관이 분석보다 먼저 도착한다는 설명에는 다양한 철학적 모델이 있습니다. 이 앱은 어느 하나를 사실로 확정하지 않고 개인 기록을 관찰하는 도구로 남습니다.</p>},
    { n:"05", title:"명상과 감응", tag:"탐색 제안", body:<p>명상 직후처럼 분석적 사고가 잦아든 상태를 태그로 남겨보세요. 충분한 기록이 쌓이면 평소 상태와의 관계를 비교할 수 있습니다.</p>},
    { n:"06", title:"다른 설명 가능성", tag:"다른 설명 가능성", body:<p>우연, 선택 편향, 직전 이미지의 잔여 효과, 무의식적 기대, 통계적 착시도 함께 고려해야 합니다. 그래서 한 번의 점수보다 반복 재현이 중요합니다.</p>},
  ];
  return <><TopBar title="이야기" onSettings={onSettings}/><section className="story-screen content-pad"><div className="story-hero"><p className="eyebrow blue">THE QUESTION</p><h1>생각하기 전에<br/>먼저 아는 것이 있을까?</h1><p>연구에서 관찰된 것과 해석, 개인적 관점을 구분해 천천히 살펴보세요.</p></div><div className="chapters">{chapters.map((c,i)=><article key={c.n} className={open===i?"open":""}><button onClick={()=>setOpen(open===i?-1:i)}><span>{c.n}</span><div><small>{c.tag}</small><h2>{c.title}</h2></div><i><Icon name="plus" size={19}/></i></button>{open===i&&<div className="chapter-body">{c.body}</div>}</article>)}</div><p className="story-disclaimer">이 콘텐츠는 의료·심리 진단이나 초능력 판정을 제공하지 않습니다.</p></section></>;
}
