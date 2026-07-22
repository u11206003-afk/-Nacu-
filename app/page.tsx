"use client";

import { useMemo, useState } from "react";

type App = "home" | "messages" | "photos" | "calendar" | "notes";
type Thread = "mother" | "zhou" | null;
type Photo = "ticket" | "home" | "box";
type Clue = "return" | "hospital" | "box" | "date";

const photos: Record<Photo, { src: string; title: string; date: string; caption: string }> = {
  ticket: { src: "/album-ticket.png", title: "返鄉車票", date: "6 月 20 日", caption: "台北 → 台東，09:40 抵達" },
  home: { src: "/album-home.png", title: "海邊老家", date: "6 月 21 日", caption: "屋子比記憶裡小，海還是一樣近。" },
  box: { src: "/album-box.png", title: "藍色鐵盒", date: "6 月 22 日", caption: "先分類，等阿姨回來。" },
};

const clueNames: Record<Clue, string> = {
  return: "Nacu 的返鄉日期",
  hospital: "外婆住院紀錄",
  box: "鐵盒裡的文件",
  date: "同意書簽署日期",
};

export default function Home() {
  const [started, setStarted] = useState(false);
  const [opening, setOpening] = useState(false);
  const [active, setActive] = useState<App>("home");
  const [thread, setThread] = useState<Thread>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [clues, setClues] = useState<Clue[]>([]);
  const [hint, setHint] = useState(0);
  const [boardOpen, setBoardOpen] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const [toast, setToast] = useState("");

  const addClue = (id: Clue) => {
    if (!clues.includes(id)) {
      setClues((old) => [...old, id]);
      setToast(`已加入線索：${clueNames[id]}`);
    } else setToast("這項線索已經記錄過了");
  };

  const ready = clues.length === 4;
  const hints = useMemo(() => [
    "先查看媽媽的聊天室，她提到了外婆的狀況。",
    "相簿照片可以放大；仔細查看車票與藍色鐵盒。",
    "最後一項日期在行事曆。蒐集四項線索後，打開推理板。",
  ], []);

  if (!started) return <main className="v2-cover">
    <img src="/nacu-character.png" alt="穿著便服的 Nacu" />
    <section>
      <p className="v2-kicker">互動推理遊戲 · 第一章</p>
      <h1>名字留在海裡</h1>
      <h2>Nacu 的手機</h2>
      <p>本遊戲的部落、人物與事件皆為虛構。文化背景取材自臺東海岸阿美族生活脈絡，不影射任何真實部落或個人。</p>
      <button className="v2-primary" onClick={() => { setStarted(true); setOpening(true); }}>拾起手機</button>
    </section>
  </main>;

  if (opening) return <main className="v2-opening">
    <button className="v2-skip" onClick={() => setOpening(false)}>跳過動畫</button>
    <div className="v2-pixel-sun" />
    <img className="v2-memory" src="/family-memory.png" alt="Nacu 與外婆在海邊老家的回憶" />
    <img className="v2-person" src="/nacu-character.png" alt="穿著便服的 Nacu" />
    <div className="v2-found-phone">▣<small>17%</small></div>
    <div className="v2-opening-copy"><p>7 月 17 日 · 北上列車</p><h2>座位底下，有一支沒有人認領的手機。</h2><button onClick={() => setOpening(false)}>查看手機</button></div>
  </main>;

  const go = (app: App) => { setActive(app); setThread(null); setToast(""); };

  const HomeScreen = () => <>
    <div className="v2-lock"><small>7 月 17 日　00:17</small><b>Nacu 的手機</b><span>電量不足，但仍能操作。</span></div>
    <div className="v2-mission"><b>目前任務</b><span>找出 Nacu 為什麼回到東岸部落</span><i>{clues.length}/4 線索</i></div>
    <div className="v2-apps">
      <button onClick={() => go("messages")}><i>●</i><b>訊息</b><span>2 個聊天室</span></button>
      <button onClick={() => go("photos")}><i>▧</i><b>相簿</b><span>3 張照片</span></button>
      <button onClick={() => go("calendar")}><i>20</i><b>行事曆</b><span>2 個事件</span></button>
      <button onClick={() => go("notes")}><i>?</i><b>推理板</b><span>{ready ? "可以推理" : "尚缺線索"}</span></button>
    </div>
    <div className="v2-hint"><b>卡住了嗎？</b><p>{hint ? hints[hint - 1] : "提示會逐步變明確，不會直接扣分。"}</p><button onClick={() => setHint((n) => Math.min(3, n + 1))}>{hint < 3 ? `查看提示 ${hint + 1}` : "已顯示完整提示"}</button></div>
  </>;

  const Messages = () => <section className="v2-page">
    <h2>{thread === "mother" ? "媽媽" : thread === "zhou" ? "周嶼" : "訊息"}</h2>
    {!thread && <div className="v2-threads">
      <button onClick={() => setThread("mother")}><span>媽</span><b>媽媽<small>外婆那邊，妳先別急著簽……</small></b><time>6/19</time></button>
      <button onClick={() => setThread("zhou")}><span>周</span><b>周嶼<small>文件日期真的對不上。</small></b><time>7/11</time></button>
    </div>}
    {thread && <button className="v2-backline" onClick={() => setThread(null)}>‹ 回到聊天室列表</button>}
    {thread === "mother" && <><div className="v2-chat"><time>6 月 18 日</time><p className="in">車票買好了嗎？</p><p className="out">明天整理完就回去。</p><p className="in">外婆住院後右手一直沒有力氣，連杯子都握不住。土地的文件先不要簽。</p><p className="out">我知道。我 20 號到台東。</p></div><button className="v2-clue" onClick={() => addClue("hospital")}>{clues.includes("hospital") ? "✓ 已記錄：外婆無法握筆" : "+ 記錄關鍵訊息"}</button></>}
    {thread === "zhou" && <div className="v2-chat"><time>7 月 11 日</time><p className="in">我查到同意書了。簽署日是 6 月 12 日。</p><p className="out">那天外婆已經住院。</p><p className="in">別只相信掃描檔。藍色鐵盒裡可能有正本。</p></div>}
  </section>;

  const Photos = () => <section className="v2-page"><h2>相簿</h2><p className="v2-guide">點開照片放大查看，照片裡藏有可記錄的線索。</p><div className="v2-gallery">{(Object.keys(photos) as Photo[]).map((id) => <button key={id} onClick={() => setPhoto(id)}><img src={photos[id].src} alt={photos[id].title}/><span>{photos[id].date}</span><b>{photos[id].title}</b></button>)}</div></section>;

  const Calendar = () => <section className="v2-page"><h2>行事曆</h2><article className="v2-event"><b>6 月 20 日 · 回東岸部落</b><p>09:40　台北 → 台東</p><button onClick={() => addClue("return")}>{clues.includes("return") ? "✓ 已加入時間線" : "+ 加入時間線"}</button></article><article className="v2-event danger"><b>6 月 12 日 · 園區同意書</b><p>檔案備註：部落代表與地主簽署完成。</p><button onClick={() => addClue("date")}>{clues.includes("date") ? "✓ 已記錄簽署日" : "+ 記錄可疑日期"}</button></article></section>;

  const Notes = () => <section className="v2-page"><h2>推理板</h2><p className="v2-guide">線索會自動整理，不必猜操作方式。</p><div className="v2-cluelist">{(Object.keys(clueNames) as Clue[]).map((id) => <div className={clues.includes(id) ? "found" : ""} key={id}><span>{clues.includes(id) ? "✓" : "?"}</span><b>{clues.includes(id) ? clueNames[id] : "尚未找到"}</b></div>)}</div><button className="v2-primary" disabled={!ready} onClick={() => setBoardOpen(true)}>{ready ? "開始整理時間線" : `還缺 ${4 - clues.length} 項線索`}</button></section>;

  return <main className="v2-shell">
    <div className="v2-phone">
      <header><b>00:17</b><span>無 SIM　▰ 17%</span></header>
      <div className="v2-screen">{active !== "home" && <button className="v2-back" onClick={() => go("home")}>‹ 主畫面</button>}{active === "home" ? <HomeScreen/> : active === "messages" ? <Messages/> : active === "photos" ? <Photos/> : active === "calendar" ? <Calendar/> : <Notes/>}</div>
      <footer><button onClick={() => go("home")} aria-label="回到主畫面" /></footer>
    </div>
    <aside className="v2-side"><p>第一章</p><h1>她為什麼回來？</h1><span>透過訊息、照片與日期，重建 Nacu 失蹤前的行動。</span><div><b>{clues.length}/4</b> 線索已找到</div><button onClick={() => go("notes")}>打開推理板</button></aside>
    {toast && <button className="v2-toast" onClick={() => setToast("")}>{toast}<small>點擊關閉</small></button>}
    {photo && <div className="v2-overlay" onClick={() => setPhoto(null)}><section className="v2-photo-view" onClick={(e) => e.stopPropagation()}><button className="v2-x" onClick={() => setPhoto(null)}>×</button><img src={photos[photo].src} alt={photos[photo].title}/><div><span>{photos[photo].date}</span><h2>{photos[photo].title}</h2><p>{photos[photo].caption}</p>{photo === "ticket" && <button className="v2-clue" onClick={() => addClue("return")}>{clues.includes("return") ? "✓ 已記錄返鄉日期" : "+ 記錄車票日期"}</button>}{photo === "box" && <button className="v2-clue" onClick={() => addClue("box")}>{clues.includes("box") ? "✓ 已記錄鐵盒" : "+ 調查藍色鐵盒"}</button>}{photo === "home" && <p className="v2-flavour">照片背面寫著：「名字不能只留在海裡。」</p>}</div></section></div>}
    {boardOpen && <div className="v2-overlay"><section className="v2-deduction"><button className="v2-x" onClick={() => { setBoardOpen(false); setAnswer(null); }}>×</button><p>時間線推理</p><h2>哪一項最能證明同意書有問題？</h2><div className="v2-timeline"><span>6/12<br/>同意書簽署</span><i>→</i><span>6/18<br/>外婆無法握筆</span><i>→</i><span>6/20<br/>Nacu 返鄉</span></div>{[["A","Nacu 從台北回台東"],["B","簽署時外婆已住院且無法握筆"],["C","老家靠近海邊"]].map(([id, text]) => <button className="v2-choice" key={id} onClick={() => setAnswer(id)}><b>{id}</b>{text}</button>)}{answer && answer !== "B" && <p className="v2-wrong">這是真實線索，但無法直接證明簽名有問題。再比較簽署日期與外婆的身體狀況。</p>}{answer === "B" && <div className="v2-correct"><b>推理成立</b><p>6 月 12 日，外婆已住院且無法握筆；同意書上的簽名很可能不是她本人所簽。</p><button onClick={() => setEnding(true)}>查看新訊息</button></div>}</section></div>}
    {ending && <div className="v2-ending"><button onClick={() => setEnding(false)}>跳過訊息</button><div className="v2-pulse">!</div><section><small>陌生號碼 · 剛剛</small><b>不要再查那份同意書。</b><p>手機震動了一下。訊息消失前，背景裡傳來很近的海浪聲。</p></section><button className="v2-continue" onClick={() => { setEnding(false); setBoardOpen(false); go("home"); }}>第一章完成</button></div>}
  </main>;
}
