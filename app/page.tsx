"use client";

import { useEffect, useMemo, useState } from "react";

type App = "home" | "messages" | "photos" | "calendar" | "notes" | "case";
type Thread = "mother" | "zhou" | null;
type Photo = "ticket" | "home" | "box";
type Clue = "return" | "hospital" | "box" | "date";
type CoastWord = "loma’" | "sasingaran" | "fawahan" | "fadahong";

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
  const [briefing, setBriefing] = useState(false);
  const [briefingStep, setBriefingStep] = useState(0);
  const [chapter2Recap, setChapter2Recap] = useState(true);
  const [recapStep, setRecapStep] = useState(0);
  const [active, setActive] = useState<App>("home");
  const [thread, setThread] = useState<Thread>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [clues, setClues] = useState<Clue[]>([]);
  const [hint, setHint] = useState(0);
  const [boardOpen, setBoardOpen] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const [toast, setToast] = useState("");
  const [toastTarget, setToastTarget] = useState("");
  const [chapter, setChapter] = useState(1);
  const [fragments, setFragments] = useState<string[]>([]);
  const [wordPick, setWordPick] = useState<CoastWord | null>(null);
  const [matches, setMatches] = useState<CoastWord[]>([]);
  const [languageHint, setLanguageHint] = useState(0);
  const [letterAnswer, setLetterAnswer] = useState<string | null>(null);
  const [roofFinds, setRoofFinds] = useState<string[]>([]);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [chapter3Hint, setChapter3Hint] = useState(0);
  const [chapter3Solved, setChapter3Solved] = useState(false);
  const [chapter3Recap, setChapter3Recap] = useState(true);
  const [chapter3RecapStep, setChapter3RecapStep] = useState(0);
  const [chapter4Recap, setChapter4Recap] = useState(true);
  const [chapter4RecapStep, setChapter4RecapStep] = useState(0);
  const [locationRecords, setLocationRecords] = useState<string[]>([]);
  const [chapter4Answer, setChapter4Answer] = useState<string | null>(null);
  const [chapter4Hint, setChapter4Hint] = useState(0);
  const [chapter4Solved, setChapter4Solved] = useState(false);
  const [chapter5Recap, setChapter5Recap] = useState(true);
  const [chapter5RecapStep, setChapter5RecapStep] = useState(0);
  const [videoClips, setVideoClips] = useState<string[]>([]);
  const [videoEvidence, setVideoEvidence] = useState<string[]>([]);
  const [activeVideoClip, setActiveVideoClip] = useState("purpose");
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [chapter5Hint, setChapter5Hint] = useState(0);
  const [chapter5Solved, setChapter5Solved] = useState(false);
  const [chapter6Recap, setChapter6Recap] = useState(true);
  const [chapter6RecapStep, setChapter6RecapStep] = useState(0);
  const [voiceParts, setVoiceParts] = useState<string[]>([]);
  const [passwordOrder, setPasswordOrder] = useState<string[]>([]);
  const [chapter6Hint, setChapter6Hint] = useState(0);
  const [chapter6Solved, setChapter6Solved] = useState(false);
  const [chapter7Recap, setChapter7Recap] = useState(true);
  const [chapter7RecapStep, setChapter7RecapStep] = useState(0);
  const [finalEvidence, setFinalEvidence] = useState<string[]>([]);
  const [finalChain, setFinalChain] = useState<string[]>([]);
  const [chapter7Hint, setChapter7Hint] = useState(0);
  const [chapter7Solved, setChapter7Solved] = useState(false);
  const [gameEnding, setGameEnding] = useState(false);
  const [endingStep, setEndingStep] = useState(0);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => { setToast(""); setToastTarget(""); }, 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToStep = (selector:string) => window.setTimeout(() => document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  const showStepToast = (message:string, selector = "") => { setToast(message); setToastTarget(selector); };
  const openToastTarget = () => { if (toastTarget === ".v2-mission") { setActive("home"); setPhoto(null); setThread(null); } if (toastTarget) scrollToStep(toastTarget); setToast(""); setToastTarget(""); };

  const ActionGuide = ({ title, detail, action, onAction, done = false }: { title: string; detail: string; action?: string; onAction?: () => void; done?: boolean }) => <section className={`action-guide ${done ? "done" : ""}`} role="status" aria-live="polite">
    <span className="action-guide-icon">{done ? "✓" : "💡"}</span>
    <div><small>{done ? "這一步完成了" : "調查提示・現在要做什麼？"}</small><b>{title}</b><p>{detail}</p><em>{done ? "可以繼續閱讀新證據。" : "依照提示操作；答錯不扣分，提示也不會重設進度。"}</em></div>
    {action && onAction ? <button onClick={onAction}>{action} →</button> : !done ? <button className="action-guide-scroll" onClick={() => window.scrollBy({ top: 460, behavior: "smooth" })}>帶我看下一步</button> : null}
  </section>;

  const ChapterPhone = ({ chapter, message }: { chapter:string; message:string }) => <aside className="chapter-phone" aria-label={`${chapter} 手機通知`}>
    <div className="chapter-phone-speaker"/><header><b>00:17</b><span>▰ 17%</span></header><section><small>Nacu 的手機・新通知</small><strong>{chapter}</strong><p>{message}</p><i>點擊頁面中的線索繼續調查</i></section><footer>━━</footer>
  </aside>;

  const addClue = (id: Clue) => {
    if (!clues.includes(id)) {
      setClues((old) => [...old, id]);
      showStepToast(`已加入線索：${clueNames[id]}。點擊回主畫面查看下一步`, ".v2-mission");
    } else setToast("這項線索已經記錄過了");
  };

  const ready = clues.length === 4;
  const hints = useMemo(() => [
    "先查看媽媽的聊天室，她提到了外婆的狀況。",
    "相簿照片可以放大；仔細查看車票與藍色鐵盒。",
    "最後一項日期在行事曆。蒐集四項線索後，打開推理板。",
  ], []);

  const coastWords: Record<CoastWord, string> = {
    "loma’": "家", sasingaran: "窗戶", fawahan: "門", fadahong: "屋頂",
  };

  const inspectFragment = (id: string) => setFragments((old) => { if(old.includes(id)) return old; const next=[...old,id]; if(next.length===3) showStepToast("上下文線索已讀完！點擊前往族語配對", ".c2-puzzle"); return next; });
  const tryMatch = (meaning: string) => {
    if (!wordPick) { setToast("請先點選左側的海岸阿美語詞。"); return; }
    if (coastWords[wordPick] === meaning) {
      setMatches((old) => old.includes(wordPick) ? old : [...old, wordPick]);
      showStepToast(matches.length===3?"配對完成！點擊前往信件問題":`連線成功：${wordPick}／${meaning}`, matches.length===3?".c2-reveal":".c2-puzzle");
    } else setToast("還差一點。回頭看信件上下文，答錯不扣分。 ");
    setWordPick(null);
  };

  const ChapterTwo = () => {
    const canPair = fragments.length === 3;
    const solved = matches.length === 4;
    const languageHints = [
      "先讀三張信紙碎片；插圖和前後文會暗示詞義。",
      "loma’ 是整封信反覆提到的地方；fawahan 是進出房屋的位置。",
      "答案依序是：家、窗戶、門、屋頂。配對後仍要完成最後推理。",
    ];
    const wordOrder = Object.keys(coastWords) as CoastWord[];
    const meaningOrder = ["門", "屋頂", "家", "窗戶"];
    if (chapter2Recap) {
      const recapCards = [
        { tag:"第一章回顧 · 1/3", title:"Nacu 回到了東岸部落", text:"外婆去世後，Nacu 從台北回台東處理海邊老家與土地。她原本並不反對開發。" },
        { tag:"第一章回顧 · 2/3", title:"一個不可能的簽名", text:"開發同意書簽署當天，外婆已住院且無法握筆；文件上的簽名很可能不是本人所簽。" },
        { tag:"第一章回顧 · 3/3", title:"藍色鐵盒裡的信", text:"周嶼提醒 Nacu 不要只相信掃描檔。鐵盒夾層裡，一封沒有寄出的信指向真正的文件。" },
      ];
      const card = recapCards[recapStep];
      return <main className="story-brief recap"><button className="story-skip" onClick={() => setChapter2Recap(false)}>跳過回顧</button><section><p>{card.tag}</p><h1>{card.title}</h1><div className="story-pixel-mark">{recapStep + 1}</div><p className="story-text">{card.text}</p><div className="story-dots">{recapCards.map((_,i)=><i className={i===recapStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={() => recapStep < 2 ? setRecapStep(recapStep + 1) : setChapter2Recap(false)}>{recapStep < 2 ? "下一段" : "開始第二章"}</button></section></main>;
    }
    return <main className="c2-shell">
      <header className="c2-header"><div><p>第二章</p><h1>外婆沒有寄出的信</h1></div><button onClick={() => setChapter(1)}>回看第一章</button></header>
      <ChapterPhone chapter="第二章・未寄出的信" message="備忘錄偵測到四個海岸阿美語詞彙，信件內容可能藏著地點。"/>
      <section className="c2-story"><div><b>新檔案已解鎖</b><p>藍色鐵盒的夾層裡，有三張被海風吹皺的信紙。外婆用中文寫信，卻把幾個最重要的地方留成海岸阿美語。</p></div><span>{fragments.length}/3 信紙已查看</span></section>
      <ActionGuide
        done={letterAnswer === "roof"}
        title={!canPair ? "先讀完三段破損信件" : !solved ? "連連看：配對族語與中文" : letterAnswer !== "roof" ? "回答外婆把正本藏在哪裡" : "已找到前往老家的方向"}
        detail={!canPair ? `點擊編號 01～03 的信件碎片，目前已讀 ${fragments.length}/3。` : !solved ? `先點左邊族語，再點右邊中文，目前完成 ${matches.length}/4。` : letterAnswer !== "roof" ? "請往下查看恢復後的信件，選出正確地點。" : "按下「進入第三章」，前往海邊老家搜索。"}
        action={letterAnswer === "roof" ? "進入第三章" : undefined}
        onAction={letterAnswer === "roof" ? () => setChapter(3) : undefined}
      />
      <div className="c2-layout">
        <section className="c2-fragments" aria-label="信紙碎片">
          <h2>先點擊以下1～3上下文線索</h2>
          <button className={fragments.includes("one") ? "seen" : ""} onClick={() => inspectFragment("one")}><i>01</i><p>「Nacu，妳回到 <em>loma’</em> 時，先別急著相信桌上的文件。」</p><small>{fragments.includes("one") ? "✓ 已理解：說的是她回去的地方" : "點擊查看"}</small></button>
          <button className={fragments.includes("two") ? "seen" : ""} onClick={() => inspectFragment("two")}><i>02</i><p>「早上的光會從 <em>sasingaran</em> 照進來，正對著藍色鐵盒。」</p><small>{fragments.includes("two") ? "✓ 已理解：光線進入房屋的位置" : "點擊查看"}</small></button>
          <button className={fragments.includes("three") ? "seen" : ""} onClick={() => inspectFragment("three")}><i>03</i><p>「不要走正面的 <em>fawahan</em>。真正的文件藏在 <em>fadahong</em> 下面。」</p><small>{fragments.includes("three") ? "✓ 已理解：一處是入口，一處在房屋上方" : "點擊查看"}</small></button>
        </section>
        <section className={`c2-puzzle ${canPair ? "ready" : "locked"}`}>
          <h2>族語詞義配對</h2>
          <p>{canPair ? "先點左側族語，再點右側中文；正確答案會自動連線。" : "查看全部信紙後開放"}</p>
          <div className="c2-pair-grid">
            <div>{wordOrder.map((word) => <button disabled={!canPair || matches.includes(word)} className={wordPick === word ? "selected" : ""} onClick={() => setWordPick(word)} key={word}>{matches.includes(word) ? "● " : "○ "}{word}</button>)}</div>
            <div className="c2-wire-area" aria-label={`${matches.length} 條配對連線`}>{matches.map((word) => { const from = wordOrder.indexOf(word); const to = meaningOrder.indexOf(coastWords[word]); const dy = (to - from) * 51; const length = Math.sqrt(70 * 70 + dy * dy); const angle = Math.atan2(dy, 70) * 180 / Math.PI; return <span key={word} style={{top:`${22 + from * 51}px`,width:`${length}px`,transform:`rotate(${angle}deg)`}}/>; })}</div>
            <div>{meaningOrder.map((meaning) => <button disabled={!canPair || Object.entries(coastWords).some(([w,m]) => m === meaning && matches.includes(w as CoastWord))} onClick={() => tryMatch(meaning)} key={meaning}>{Object.entries(coastWords).some(([w,m]) => m === meaning && matches.includes(w as CoastWord)) ? "● " : "○ "}{meaning}</button>)}</div>
          </div>
          <div className="c2-progress"><span style={{width:`${matches.length / 4 * 100}%`}}/><b>{matches.length}/4</b></div>
          <aside><b>需要提示嗎？</b><p>{languageHint ? languageHints[languageHint - 1] : "提示不扣分，也不會重設進度。"}</p><button onClick={() => setLanguageHint((n) => Math.min(3, n + 1))}>{languageHint < 3 ? `提示 ${languageHint + 1}` : "完整提示已顯示"}</button></aside>
        </section>
      </div>
      {solved && <section className="c2-reveal"><p>信件已恢復</p><h2>「不要走正面的門。真正的文件藏在屋頂下面。」</h2><h3>外婆希望 Nacu 去哪裡找正本？</h3>{[["door","老家正門後面"],["roof","海邊老家的屋頂下"],["window","窗戶外的鐵盒"]].map(([id,text]) => <button onClick={() => {setLetterAnswer(id);if(id==="roof"){showStepToast("答對了！點擊前往「進入第三章」",".c3-enter");scrollToStep(".c3-enter");}}} key={id}>{text}</button>)}{letterAnswer && letterAnswer !== "roof" && <p className="c2-error">再看一次外婆刻意保留的最後一個族語詞。</p>}{letterAnswer === "roof" && <div className="c2-success"><b>第二章線索成立</b><p>Nacu 找的不是鐵盒裡的影本，而是被藏在老家屋頂下的簽署正本。</p><small>族語筆記已新增 4 個海岸阿美語詞彙。</small><button className="c3-enter" onClick={() => setChapter(3)}>進入第三章</button></div>}</section>}
      {toast && <button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
      <footer className="c2-note">本章詞彙採用海岸阿美語；正式發行前仍須由海岸阿美語使用者進行語境與發音校閱。</footer>
    </main>;
  };

  const ChapterThree = () => {
    const find = (id:string) => setRoofFinds((old) => { if(old.includes(id)) return old; const next=[...old,id]; if(next.length===3) showStepToast("屋頂調查完成！點擊前往證據比對", ".c3-document"); return next; });
    const readyToCompare = roofFinds.length === 3;
    const toggleConflict = (id:string) => setConflicts((old) => old.includes(id) ? old.filter(x=>x!==id) : old.length < 2 ? [...old,id] : [old[1],id]);
    const checkConflict = () => {
      if (conflicts.includes("signature") && conflicts.includes("hospital")) { setChapter3Solved(true); showStepToast("推理成立！點擊前往「進入第四章」", "#chapter3-next"); scrollToStep("#chapter3-next"); }
      else { setToast("這兩項不能直接證明簽名有問題。請比較同一天能否由外婆本人完成簽署。"); setConflicts([]); }
    };
    const hints = ["先查看屋頂照片上的三個閃爍位置。", "找到正本後，選兩張彼此不可能同時成立的證據。", "請選『外婆親筆簽署』與『住院且右手無法握筆』。"]; 
    if (chapter3Recap) {
      const bridge = [
        { title: "外婆留下的方向", text: "破損信件恢復後，最後一句話指向海邊老家：真正的文件不在鐵盒，而在屋頂下面。" },
        { title: "Nacu 回到東岸部落", text: "她帶著住院紀錄與同意書影本回到老家。只要找到正本，就能確認簽名究竟出了什麼問題。" },
        { title: "你的任務", text: "檢查屋頂照片中三個閃爍位置，找到正本，再選出互相矛盾的兩項證據。" },
      ];
      const card = bridge[chapter3RecapStep];
      return <main className="story-brief recap c3-bridge"><button className="story-skip" onClick={() => setChapter3Recap(false)}>跳過前情</button><section><p>第二章 → 第三章 · {chapter3RecapStep + 1}/3</p><h1>{card.title}</h1><div className="story-pixel-mark">{chapter3RecapStep + 1}</div><p className="story-text">{card.text}</p><div className="story-dots">{bridge.map((_,i)=><i className={i===chapter3RecapStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={() => chapter3RecapStep < 2 ? setChapter3RecapStep(chapter3RecapStep + 1) : setChapter3Recap(false)}>{chapter3RecapStep < 2 ? "繼續" : "開始搜索屋頂"}</button></section></main>;
    }
    return <main className="c3-shell">
      <header className="c3-header"><div><p>第三章</p><h1>屋頂下的正本</h1></div><button onClick={() => setChapter(2)}>回到第二章</button></header>
      <ChapterPhone chapter="第三章・相簿通知" message="外婆老家的屋頂照片已同步，畫面上有三個可調查標記。"/>
      <section className="c3-mission"><b>目前任務</b><p>依外婆信件的指示，調查海邊老家屋頂，找出同意書正本。</p><span>{roofFinds.length}/3 檢查完成</span></section>
      <ActionGuide
        done={chapter3Solved}
        title={!readyToCompare ? "點擊照片上的閃爍標記" : !chapter3Solved ? "選出互相矛盾的兩項證據" : "證據矛盾已成立"}
        detail={!readyToCompare ? `還有 ${3 - roofFinds.length} 個位置尚未檢查；橘色圓點會持續閃爍。` : !chapter3Solved ? `在右側正本下方選兩項，再按「檢查矛盾」。目前已選 ${conflicts.length}/2。` : "閱讀下方陌生訊息，第三章便告一段落。"}
      />
      <div className="c3-layout">
        <section className="c3-scene"><h2>調查屋頂照片：</h2><p>點擊畫面中的三個標記1～3。</p><div className="c3-photo"><img src="/album-home.png" alt="海邊老家的屋頂"/><button className="spot beam" onClick={() => find("beam")}>{roofFinds.includes("beam") ? "✓" : "1"}<span>鬆動的橫樑</span></button><button className="spot cloth" onClick={() => find("cloth")}>{roofFinds.includes("cloth") ? "✓" : "2"}<span>褪色的布包</span></button><button className="spot mark" onClick={() => find("mark")}>{roofFinds.includes("mark") ? "✓" : "3"}<span>外婆的記號</span></button></div></section>
        <section className={`c3-document ${readyToCompare ? "open" : "locked"}`}><h2>{readyToCompare ? "找到：園區同意書正本" : "文件尚未找到"}</h2>{!readyToCompare ? <p>完成屋頂調查後才能查看。</p> : <><div className="paper"><p>東岸療癒文化園區</p><h3>土地使用同意書</h3><span>簽署日期：6 月 12 日</span><span>地主簽名：余阿美</span><b>附註：本人親筆簽署</b></div><h3>選出互相矛盾的兩項證據</h3><div className="c3-evidence">{[["signature","正本註明：外婆親筆簽署"],["hospital","病歷：6 月 12 日已住院，右手無法握筆"],["ticket","車票：Nacu 於 6 月 20 日抵達台東"],["photo","照片：老家靠近海邊"]].map(([id,text])=><button className={conflicts.includes(id)?"selected":""} onClick={()=>toggleConflict(id)} key={id}>{conflicts.includes(id)?"✓ ":"○ "}{text}</button>)}</div><button className="c3-check" disabled={conflicts.length===0} onClick={()=>conflicts.length===1?showStepToast("需要再選一個"):checkConflict()}>確認矛盾</button></>}</section>
      </div>
      <aside className="c3-hint"><b>提示</b><p>{chapter3Hint ? hints[chapter3Hint-1] : "提示不扣分。"}</p><button onClick={()=>setChapter3Hint(n=>Math.min(3,n+1))}>{chapter3Hint<3?`查看提示 ${chapter3Hint+1}`:"完整提示已顯示"}</button></aside>
      {chapter3Solved && <section className="c3-result"><p>推理成立</p><h2>正本證明「親筆簽署」，病歷卻證明外婆當天無法握筆。</h2><p>這不是行政疏失，而是有人刻意製造了一份能通過審查的同意書。</p><div className="c3-alert"><small>陌生號碼 · 00:46</small><b>妳找到屋頂裡的東西了，對吧？</b></div><button id="chapter3-next" onClick={()=>setChapter(4)}>進入第四章</button></section>}
      {toast && <button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
    </main>;
  };

  const ChapterFour = () => {
    const records = [
      { id: "draft", time: "23:41", icon: "✎", title: "未送出的草稿", text: "我拿到正本了。明早回 lomaʼ，再把事情說清楚。", note: "Nacu 當時仍打算回家，沒有計畫搭夜車北上。" },
      { id: "tower", time: "23:58", icon: "⌁", title: "東岸部落基地台紀錄", text: "手機最後一次由『東岸部落・外婆老家海岸』基地台傳送資料。", note: "定位點就在外婆老家附近，距離火車站約 34 分鐘車程。" },
      { id: "watch", time: "00:03", icon: "♥", title: "手環中斷紀錄", text: "Nacu 的手環與手機失去連線；最後同步地點是『東岸部落・外婆老家海岸』。", note: "手環留在 Nacu 身上；此後只有手機往火車站移動。" },
      { id: "train", time: "00:17", icon: "▣", title: "列車藍牙紀錄", text: "手機自動連上北上列車第 6 車廂的公共裝置。", note: "找到手機的位置，不一定就是 Nacu 的位置。" },
    ];
    const inspect = (id:string) => setLocationRecords(old => { if(old.includes(id)) return old; const next=[...old,id]; if(next.length===records.length) showStepToast("定位紀錄已讀完！點擊前往判斷題", ".c4-deduction"); return next; });
    const allRead = locationRecords.length === records.length;
    const submit = (id:string) => {
      setChapter4Answer(id);
      if (id === "planted") { setChapter4Solved(true); showStepToast("推理成立！點擊前往「進入第五章」", "#chapter4-next"); scrollToStep("#chapter4-next"); }
    };
    const hints = [
      "先依時間讀完四張紀錄卡；每張卡下方都有調查註記。",
      "比較 00:03 的手環中斷位置與 00:17 的手機位置。",
      "Nacu 與手機在東岸部落的外婆老家海岸分開；只有手機繼續前往北上列車。",
    ];
    if (chapter4Recap) {
      const bridge = [
        { title: "正本揭開造假", text: "屋頂下的文件與住院紀錄互相矛盾。有人冒用外婆的簽名，讓開發案取得部落同意。" },
        { title: "陌生人知道得太快", text: "你才剛找到正本，陌生訊息便問：『妳找到屋頂裡的東西了，對吧？』對方一直在監看 Nacu。" },
        { title: "手機不等於失蹤者", text: "警方只在北上列車找到手機。這一章要重新檢查失蹤前 36 分鐘，判斷 Nacu 是否真的上了車。" },
      ];
      const card = bridge[chapter4RecapStep];
      return <main className="story-brief c4-bridge"><button className="story-skip" onClick={() => setChapter4Recap(false)}>跳過前情</button><section><p>第三章 → 第四章 · {chapter4RecapStep + 1}/3</p><h1>{card.title}</h1><div className="story-pixel-mark">{chapter4RecapStep + 1}</div><p className="story-text">{card.text}</p><div className="story-dots">{bridge.map((_,i)=><i className={i===chapter4RecapStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={() => chapter4RecapStep < 2 ? setChapter4RecapStep(chapter4RecapStep + 1) : setChapter4Recap(false)}>{chapter4RecapStep < 2 ? "繼續" : "調查最後 36 分鐘"}</button></section></main>;
    }
    return <main className="c4-shell">
      <header className="c4-header"><div><p>第四章</p><h1>手機去了哪裡</h1></div><button onClick={() => setChapter(3)}>返回第三章</button></header>
      <ChapterPhone chapter="第四章・定位異常" message="手機與手環在 00:03 分開；北上列車可能只帶走了手機。"/>
      <ActionGuide
        done={chapter4Solved}
        title={!allRead ? "讀完四筆定位紀錄" : !chapter4Solved ? "判斷 Nacu 是否搭上北上列車" : "手機的移動路線已破解"}
        detail={!allRead ? `依時間點擊紀錄卡，目前已讀 ${locationRecords.length}/4。` : !chapter4Solved ? "比較手機與手環何時、在哪裡分開，再選擇最合理的結論。" : "往下閱讀復原的最後一段錄音。"}
      />
      <section className="c4-case"><b>調查問題</b><h2>手機在列車上，能證明 Nacu 也上車了嗎？</h2><p>把裝置紀錄當成兩條路線：一條屬於手機，一條屬於戴著手環的 Nacu。</p></section>
      <section className="c4-timeline" aria-label="失蹤前定位紀錄">
        {records.map((record, index) => <button className={locationRecords.includes(record.id) ? "read" : ""} onClick={() => inspect(record.id)} key={record.id}><time>{record.time}</time><i>{record.icon}</i><div><b>{record.title}</b><p>{record.text}</p>{locationRecords.includes(record.id) && <small>調查註記：{record.note}</small>}</div>{index < records.length - 1 && <span className="c4-line" />}</button>)}
      </section>
      <section className={`c4-deduction ${allRead ? "open" : "locked"}`}>
        <h2>{allRead ? "選擇最合理的推論" : "讀完四筆紀錄後解鎖推理"}</h2>
        {allRead && <div className="c4-choices">
          <button className={chapter4Answer === "voluntary" ? "picked" : ""} onClick={() => submit("voluntary")}><b>A</b>Nacu 自願搭上北上列車，手環只是沒電</button>
          <button className={chapter4Answer === "planted" ? "picked" : ""} onClick={() => submit("planted")}><b>B</b>手機在東岸部落外婆老家附近與 Nacu 分開，之後被人刻意帶上列車</button>
          <button className={chapter4Answer === "error" ? "picked" : ""} onClick={() => submit("error")}><b>C</b>所有定位紀錄都只是系統誤差，無法推論</button>
        </div>}
        {chapter4Answer && chapter4Answer !== "planted" && <p className="c4-wrong">再比對 00:03 與 00:17：兩件隨身裝置為什麼出現在不同地點？答錯不扣分，可以重選。</p>}
      </section>
      <aside className="c4-hint"><b>需要提示嗎？</b><p>{chapter4Hint ? hints[chapter4Hint - 1] : "提示會逐步變明確，不扣分。"}</p><button onClick={() => setChapter4Hint(n => Math.min(3,n+1))}>{chapter4Hint < 3 ? `查看提示 ${chapter4Hint + 1}` : "完整提示已顯示"}</button></aside>
      {chapter4Solved && <section className="c4-result"><p>推理成立</p><h2>北上列車是一條假路線。</h2><p>00:03，Nacu 與手機在「東岸部落・外婆老家海岸」分開；十四分鐘後，只有手機出現在列車上。有人利用手機製造「她已離開台東」的假象。</p><div className="c4-audio"><span>恢復的錄音 · 00:01</span><b>海浪聲……車門聲……「正本不是唯一一份。」</b><i>PLAY ▮▮▮▮▯</i></div><p className="c4-cliff">案件筆記更新：Nacu 最後仍在東岸部落外婆老家附近。另一份文件，可能藏在開發公司的說明會錄影裡。</p><button id="chapter4-next" onClick={() => setChapter(5)}>進入第五章</button></section>}
      {toast && <button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
    </main>;
  };

  const ChapterFive = () => {
    const clips = [
      { id: "purpose", time: "00:48", title: "主持人說明會議目的", frame: "主持人站在投影幕前", transcript: "今天只是介紹園區規劃、收集問題，不是表決，也不會在現場取得土地同意。", note: "原始錄影有這句話；公司公開版逐字稿沒有收錄。" },
      { id: "name", time: "08:12", title: "長者詢問名冊", frame: "鏡頭轉向第一排座位", transcript: "為什麼還沒說明，紙上就已經印好我們的名字？", note: "畫面右下角可見一張預先列印姓名的表格。" },
      { id: "sheet", time: "17:36", title: "工作人員收走表格", frame: "工作人員將紙張放進資料夾", transcript: "這只是出席確認，簽到後就可以領會議資料。", note: "表格頁首被資料夾遮住，無法確認文件名稱。" },
      { id: "summary", time: "24:05", title: "公司會後摘要", frame: "畫面切換成開發公司簡報", transcript: "本次會議完成部落諮詢，與會者一致同意園區開發。", note: "這句結論與 00:48 宣布的會議目的互相衝突。" },
    ];
    const activeClip = clips.find(clip => clip.id === activeVideoClip) || clips[0];
    const readClip = (id:string) => {
      setActiveVideoClip(id);
      setVideoPlaying(true);
      setVideoClips(old => { if(old.includes(id)) return old; const next=[...old,id]; if(next.length===clips.length) showStepToast("四段錄影已查看！點擊前往逐字稿比對", ".c5-compare"); return next; });
    };
    const allClips = videoClips.length === clips.length;
    const toggleEvidence = (id:string) => setVideoEvidence(old => old.includes(id) ? old.filter(x => x !== id) : old.length < 2 ? [...old,id] : [old[1],id]);
    const checkVideo = () => {
      if (videoEvidence.includes("purpose") && videoEvidence.includes("summary")) { setChapter5Solved(true); showStepToast("比對完成！點擊前往「進入第六章」", "#chapter5-next"); scrollToStep("#chapter5-next"); }
      else { setToast("這兩段還不能直接證明會議結論遭到改寫。請找內容彼此衝突的開場與結尾。"); setVideoEvidence([]); }
    };
    const hints = [
      "先點擊四個時間點，讀取原始錄影逐字內容與調查註記。",
      "比較主持人在會議開場說『不會做什麼』，以及公司結尾宣稱『已經完成什麼』。",
      "請選 00:48『不是表決』與 24:05『一致同意』。",
    ];
    if (chapter5Recap) {
      const bridge = [
        { title: "Nacu 沒有上火車", text: "手環停在東岸部落外婆老家附近，手機卻單獨出現在北上列車。那支手機是用來誤導調查的。" },
        { title: "錄音裡的第二份證據", text: "恢復的錄音中，有人說：『正本不是唯一一份。』Nacu 曾下載開發公司的部落說明會原始錄影。" },
        { title: "檢查被刪掉的內容", text: "公開逐字稿只有會後結論。你必須逐段查看原始錄影，找出哪兩段話不可能同時成立。" },
      ];
      const card = bridge[chapter5RecapStep];
      return <main className="story-brief recap c5-bridge"><button className="story-skip" onClick={() => setChapter5Recap(false)}>跳過前情</button><section><p>第四章 → 第五章 · {chapter5RecapStep + 1}/3</p><h1>{card.title}</h1><div className="story-pixel-mark">{chapter5RecapStep + 1}</div><p className="story-text">{card.text}</p><div className="story-dots">{bridge.map((_,i)=><i className={i===chapter5RecapStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={() => chapter5RecapStep < 2 ? setChapter5RecapStep(chapter5RecapStep + 1) : setChapter5Recap(false)}>{chapter5RecapStep < 2 ? "繼續" : "開啟原始錄影"}</button></section></main>;
    }
    return <main className="c5-shell">
      <header className="c5-header"><div><p>第五章</p><h1>被剪掉的同意</h1></div><button onClick={() => setChapter(4)}>返回第四章</button></header>
      <ChapterPhone chapter="第五章・影片備份" message="原始錄影有四個時間點。點擊紙本逐字稿，畫面人物也會同步播放。"/>
      <ActionGuide
        done={chapter5Solved}
        title={!allClips ? "逐一查看四個錄影時間點" : !chapter5Solved ? "選出互相衝突的兩段發言" : "會議紀錄遭改寫的證據已成立"}
        detail={!allClips ? `點擊時間軸上的片段，目前已查看 ${videoClips.length}/4。` : !chapter5Solved ? `選兩段發言後按下「比對逐字稿」，目前已選 ${videoEvidence.length}/2。` : "往下讀取 Nacu 藏在影片中的備註。"}
      />
      <section className="c5-video">
        <div className={`c5-screen scene-${activeClip.id} ${videoPlaying ? "playing" : "paused"}`}>
          <div className="c5-room"><div className="c5-projector"><span>療癒文化園區</span><b>{activeClip.time}</b></div><div className="c5-person speaker"><i/><i/><span>主持人</span></div><div className="c5-person elder"><i/><i/><span>長者</span></div><div className="c5-person staff"><i/><i/><span>工作人員</span><em>▤</em></div><div className="c5-audience"><i/><i/><i/><i/></div></div>
          <div className="c5-video-meta"><b>REC ●　{activeClip.time}</b><span>東岸部落活動中心・原始檔</span></div>
          <div className="c5-subtitle">{videoPlaying ? activeClip.transcript : "影片已暫停"}</div>
          <div className="c5-scan" />
        </div>
        <div className="c5-controls"><button onClick={() => setVideoPlaying(!videoPlaying)}>{videoPlaying ? "Ⅱ 暫停" : "▶ 播放"}</button><b>{activeClip.time}</b><span>{activeClip.title}</span></div>
        <div className="c5-progressbar"><span style={{width:activeClip.id === "purpose" ? "8%" : activeClip.id === "name" ? "34%" : activeClip.id === "sheet" ? "73%" : "96%"}} /></div>
        <p>任務：切換下方四個時間點播放像素錄影，找出公開逐字稿刪除的關鍵發言。</p>
      </section>
      <section className="c5-clips">
        {clips.map(clip => <button className={`${videoClips.includes(clip.id) ? "viewed" : ""} ${activeVideoClip === clip.id ? "active" : ""}`} onClick={() => readClip(clip.id)} key={clip.id}><time>{clip.time}</time><div><b>{clip.title}</b><span>{clip.frame}</span>{videoClips.includes(clip.id) && <><blockquote>「{clip.transcript}」</blockquote><small>Nacu 的註記：{clip.note}</small></>}</div></button>)}
      </section>
      <section className={`c5-compare ${allClips ? "open" : "locked"}`}><h2>{allClips ? "哪兩段發言互相衝突？" : "查看全部片段後解鎖逐字稿比對"}</h2>{allClips && <><div>{clips.map(clip => <button className={videoEvidence.includes(clip.id) ? "selected" : ""} onClick={() => toggleEvidence(clip.id)} key={clip.id}>{videoEvidence.includes(clip.id) ? "✓" : "○"} {clip.time}・{clip.title}</button>)}</div><button className="c5-check" disabled={videoEvidence.length===0} onClick={()=>videoEvidence.length===1?showStepToast("需要再選一個"):checkVideo()}>比對逐字稿</button></>}</section>
      <aside className="c5-hint"><b>需要提示嗎？</b><p>{chapter5Hint ? hints[chapter5Hint - 1] : "提示不扣分，也不會重設已查看的片段。"}</p><button onClick={() => setChapter5Hint(n => Math.min(3,n+1))}>{chapter5Hint < 3 ? `查看提示 ${chapter5Hint + 1}` : "完整提示已顯示"}</button></aside>
      {chapter5Solved && <section className="c5-result"><p>推理成立</p><h2>「說明會」被改寫成了「同意會議」。</h2><p>開場明確宣布不表決、不取得土地同意；公司會後卻聲稱與會者一致同意。簽到名冊很可能在會後被當成同意名單使用。</p><div className="c5-hidden"><small>影片檔案備註・Nacu</small><b>如果我沒有回 lomaʼ，把原始檔交給記者。備份密碼在外婆留給我的語音裡，檔名是我的族名。</b></div><p className="c5-cliff">新線索：聽懂語音裡四個海岸阿美語詞彙的順序，才能取得完整備份。</p><button id="chapter5-next" onClick={() => setChapter(6)}>進入第六章</button></section>}
      {toast && <button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
    </main>;
  };

  const ChapterSix = () => {
    const parts = [
      { id:"one", n:"01", text:"先從 lomaʼ 開始。", zh:"從『家』開始" },
      { id:"two", n:"02", text:"抬頭看 sasingaran。", zh:"抬頭看『窗戶』" },
      { id:"three", n:"03", text:"不要走 fawahan。", zh:"不要走『門』" },
      { id:"four", n:"04", text:"真正的文件在 fadahong。", zh:"真正的文件在『屋頂』" },
    ];
    const words = ["fadahong","fawahan","lomaʼ","sasingaran"];
    const meanings:Record<string,string> = {"lomaʼ":"家",sasingaran:"窗戶",fawahan:"門",fadahong:"屋頂"};
    const listened = voiceParts.length === 4;
    const addWord = (word:string) => {
      if (!listened || chapter6Solved) return;
      if (!passwordOrder.includes(word)) setPasswordOrder(old => [...old,word]);
    };
    const checkPassword = () => {
      if (passwordOrder.join("|") === "lomaʼ|sasingaran|fawahan|fadahong") { setChapter6Solved(true); showStepToast("備份解鎖！點擊前往「進入最終章」", "#chapter6-next"); scrollToStep("#chapter6-next"); }
      else { setToast("順序不對。請依 01～04 的語音內容排列；答錯不扣分。"); setPasswordOrder([]); }
    };
    const hints = ["先點擊 01～04，聽完四段語音並查看中文筆記。","密碼不是翻譯答案，而是語音中四個族語詞出現的先後順序。","依序點選 lomaʼ、sasingaran、fawahan、fadahong。"];
    if (chapter6Recap) {
      const bridge = [
        {title:"原始錄影證明遭到改寫",text:"主持人開場說明不表決，公司卻在結尾宣稱一致同意。Nacu 保存的檔案足以證明逐字稿並不完整。"},
        {title:"備份仍被密碼保護",text:"Nacu 把完整備份藏在加密資料夾，並留下以自己族名命名的外婆語音檔。"},
        {title:"聽懂順序，而不是猜意思",text:"依序播放四段語音，利用第二章學過的海岸阿美語詞彙，排出密碼。提示不扣分。"},
      ];
      const card=bridge[chapter6RecapStep];
      return <main className="story-brief c6-bridge"><button className="story-skip" onClick={()=>setChapter6Recap(false)}>跳過前情</button><section><p>第五章 → 第六章 · {chapter6RecapStep+1}/3</p><h1>{card.title}</h1><div className="story-pixel-mark">{chapter6RecapStep+1}</div><p className="story-text">{card.text}</p><div className="story-dots">{bridge.map((_,i)=><i className={i===chapter6RecapStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={()=>chapter6RecapStep<2?setChapter6RecapStep(chapter6RecapStep+1):setChapter6Recap(false)}>{chapter6RecapStep<2?"繼續":"查看外婆音檔"}</button></section></main>;
    }
    return <main className="c6-shell">
      <header className="c6-header"><div><p>第六章</p><h1>名字裡的語音</h1></div><button onClick={()=>setChapter(5)}>返回第五章</button></header>
      <ChapterPhone chapter="第六章・語音備忘" message="NACU.wav 含有四段音檔；族語詞出現順序就是備份密碼。"/>
      <ActionGuide done={chapter6Solved} title={!listened?"依序點擊音檔查看四段外婆語音。":!chapter6Solved?"按照語音順序輸入族語密碼":"完整備份已解鎖"} detail={!listened?`點擊 01～04，目前已查看 ${voiceParts.length}/4。`:!chapter6Solved?`點擊下方族語詞排列密碼，目前輸入 ${passwordOrder.length}/4。`:"往下讀取 Nacu 最後保存的錄音與定位線索。"}/>
      <section className="c6-player"><div className="c6-cassette"><b>NACU.wav</b><span>外婆的語音備忘</span><i>● REC</i></div><div className="c6-parts">{parts.map(part=><button className={voiceParts.includes(part.id)?"played":""} onClick={()=>setVoiceParts(old=>{if(old.includes(part.id))return old;const next=[...old,part.id];if(next.length===4)showStepToast("四段音檔已查看！點擊前往解鎖備份",".c6-password");return next;})} key={part.id}><b>▶ {part.n}</b><span>{voiceParts.includes(part.id)?part.text:"點擊查看音檔"}</span>{voiceParts.includes(part.id)&&<small>中文筆記：{part.zh}</small>}</button>)}</div></section>
      <section className={`c6-password ${listened?"open":"locked"}`}><h2>{listened?"依照語音出現順序輸入密碼":"聽完四段語音後解鎖"}</h2><div className="c6-slots">{[0,1,2,3].map(i=><span key={i}>{passwordOrder[i]||"----"}<small>{passwordOrder[i]?meanings[passwordOrder[i]]:`第 ${i+1} 格`}</small></span>)}</div><div className="c6-words">{words.map(word=><button disabled={!listened||passwordOrder.includes(word)} onClick={()=>addWord(word)} key={word}>{word}<small>{meanings[word]}</small></button>)}</div><div className="c6-actions"><button onClick={()=>setPasswordOrder([])}>清除重排</button><button disabled={passwordOrder.length!==4} onClick={checkPassword}>解鎖備份</button></div></section>
      <aside className="c6-hint"><b>需要提示嗎？</b><p>{chapter6Hint?hints[chapter6Hint-1]:"本章詞彙沿用第二章的海岸阿美語筆記；提示不扣分。"}</p><button onClick={()=>setChapter6Hint(n=>Math.min(3,n+1))}>{chapter6Hint<3?`查看提示 ${chapter6Hint+1}`:"完整提示已顯示"}</button></aside>
      {chapter6Solved&&<section className="c6-result"><p>備份解鎖</p><h2>Nacu 的最後錄音恢復了。</h2><div className="c6-transcript"><small>7 月 17 日・00:02・背景音：大型冷凍機</small><b>Nacu：「你們把簽到名冊改成同意書，我已經留了備份。」</b><b>陌生男子：「把手機交出來。沒有人會知道妳還在東岸部落。」</b><span>系統辨識：貨車倒車聲、冷凍機警報、鐵捲門。定位附件指向「園區工程辦公室後方・停用漁貨冷藏庫」。</span></div><p>手機在 00:03 與手環分開，正好接在這段錄音之後。手機被帶往火車站，Nacu 則可能被留在冷藏庫。</p><button id="chapter6-next" onClick={()=>setChapter(7)}>進入最終章</button></section>}
      {toast&&<button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
      <footer className="c6-note">族語內容為遊戲情境使用；正式發行前仍需由海岸阿美語使用者進行語境與發音校閱。</footer>
    </main>;
  };

  const ChapterSeven = () => {
    const evidence = [
      {id:"forgery",n:"01",title:"偽造土地同意",text:"正本聲稱外婆親筆簽署，但住院紀錄證明她當天無法握筆。",role:"犯罪起點"},
      {id:"meeting",n:"02",title:"改寫說明會紀錄",text:"開場明說不表決，會後摘要卻宣稱與會者一致同意。",role:"造假方法"},
      {id:"phone",n:"03",title:"製造北上假路線",text:"手環留在外婆老家海岸，只有手機出現在北上列車。",role:"掩飾失蹤"},
      {id:"location",n:"04",title:"冷藏庫定位附件",text:"錄音中的冷凍機與定位附件，共同指向園區辦公室後方冷藏庫。",role:"Nacu 下落"},
    ];
    const allEvidence=finalEvidence.length===4;
    const addChain=(id:string)=>{if(allEvidence&&!finalChain.includes(id)&&!chapter7Solved)setFinalChain(old=>[...old,id]);};
    const checkChain=()=>{if(finalChain.join("|")==="forgery|meeting|phone|location"){setChapter7Solved(true);showStepToast("證據鏈完成！點擊前往「同步送出證據」","#chapter7-next");scrollToStep("#chapter7-next");}else{setToast("證據鏈順序不完整：先說明犯罪起點，再接造假方法、掩飾手法與 Nacu 下落。");setFinalChain([]);}};
    const hints=["先逐一打開四張總結證據卡。","證據鏈應回答：為什麼犯案、怎麼造假、如何掩飾、Nacu 在哪裡。","正確順序：偽造同意 → 改寫會議 → 手機假路線 → 冷藏庫定位。"];
    if(chapter7Recap){const bridge=[{title:"完整備份已解鎖",text:"外婆語音中的族語順序打開了資料夾，Nacu 的最後錄音與定位附件都已恢復。"},{title:"四條線索終於連在一起",text:"偽造簽名、改寫說明會、手機假路線與冷藏庫定位，不再是彼此分離的事件。"},{title:"建立可以行動的證據鏈",text:"依照犯罪發生的邏輯排列四項證據，再同步交給警方、法律協助者與記者。"}];const card=bridge[chapter7RecapStep];return <main className="story-brief recap c7-bridge"><button className="story-skip" onClick={()=>setChapter7Recap(false)}>跳過前情</button><section><p>第六章 → 最終章 · {chapter7RecapStep+1}/3</p><h1>{card.title}</h1><div className="story-pixel-mark">{chapter7RecapStep+1}</div><p className="story-text">{card.text}</p><div className="story-dots">{bridge.map((_,i)=><i className={i===chapter7RecapStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={()=>chapter7RecapStep<2?setChapter7RecapStep(chapter7RecapStep+1):setChapter7Recap(false)}>{chapter7RecapStep<2?"繼續":"建立最終證據鏈"}</button></section></main>}
    return <main className="c7-shell">
      <header className="c7-header"><div><p>第七章・最終章</p><h1>名字留在海裡</h1></div><button onClick={()=>setChapter(6)}>返回第六章</button></header>
      <ChapterPhone chapter="最終章・緊急同步" message="四項證據已集中到手機；建立證據鏈後可同步送交三個收件人。"/>
      <ActionGuide done={chapter7Solved} title={!allEvidence?"檢查四項關鍵證據":!chapter7Solved?"依犯罪邏輯排列證據鏈":"證據鏈完整，可以採取行動"} detail={!allEvidence?`點擊四張證據卡，目前已檢查 ${finalEvidence.length}/4。`:!chapter7Solved?`依序點擊證據加入下方鏈條，目前排列 ${finalChain.length}/4。`:"按下『同步送出證據』進入結局。"} action={chapter7Solved?"同步送出證據":undefined} onAction={chapter7Solved?()=>setGameEnding(true):undefined}/>
      <section className="c7-board"><h2>案件總結（點擊以下案件）</h2><div>{evidence.map(item=><button className={finalEvidence.includes(item.id)?"checked":""} onClick={()=>{setFinalEvidence(old=>{if(old.includes(item.id))return old;const next=[...old,item.id];if(next.length===4)showStepToast("四項案件已檢查！點擊前往證據鏈",".c7-chain");return next;});addChain(item.id)}} key={item.id}><i>{item.n}</i><b>{item.title}</b><span>{item.text}</span>{finalEvidence.includes(item.id)&&<small>證據作用：{item.role}</small>}</button>)}</div></section>
      <section className={`c7-chain ${allEvidence?"open":"locked"}`}><h2>證據鏈</h2><p>{allEvidence?"依照『犯罪起點 → 造假方法 → 掩飾失蹤 → 找到下落』排列。":"先檢查全部證據卡。"}</p><div>{[0,1,2,3].map((i)=><span key={i}>{finalChain[i]?evidence.find(e=>e.id===finalChain[i])?.title:`步驟 ${i+1}`}{i<3&&<i>→</i>}</span>)}</div>{allEvidence&&<section className="c7-pool">{evidence.map(item=><button disabled={finalChain.includes(item.id)||chapter7Solved} onClick={()=>addChain(item.id)} key={item.id}>{item.n}・{item.title}</button>)}</section>}<footer><button onClick={()=>setFinalChain([])}>清除重排</button><button disabled={finalChain.length!==4} onClick={checkChain}>驗證證據鏈</button></footer></section>
      <aside className="c7-hint"><b>需要提示嗎？</b><p>{chapter7Hint?hints[chapter7Hint-1]:"答錯不扣分；提示會逐步說明證據鏈的邏輯。"}</p><button onClick={()=>setChapter7Hint(n=>Math.min(3,n+1))}>{chapter7Hint<3?`查看提示 ${chapter7Hint+1}`:"完整提示已顯示"}</button></aside>
      {chapter7Solved&&<section className="c7-ready"><p>最終推理成立</p><h2>這不是單一份錯誤文件，而是一條完整的犯罪行動。</h2><p>土地同意遭偽造，說明會紀錄被改寫；Nacu 發現後受到控制，手機則被放上北上列車製造離開台東的假象。定位附件指向工程辦公室後方冷藏庫。</p><button id="chapter7-next" onClick={()=>setGameEnding(true)}>同步送出證據</button></section>}
      {toast&&<button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
    </main>;
  };

  if (chapter === 2) return <ChapterTwo/>;
  if (chapter === 3) return <ChapterThree/>;
  if (chapter === 4) return <ChapterFour/>;
  if (chapter === 5) return <ChapterFive/>;
  if (chapter === 6) return <ChapterSix/>;
  if (chapter === 7) {
    if(gameEnding){const endings=[{tag:"00:31・證據送出",title:"三個收件人同時收到檔案",text:"警方取得冷藏庫定位；法律協助者保存土地文件；記者收到未剪輯的說明會錄影。任何一方都無法單獨讓證據消失。",image:"/ending-01-evidence.png",alt:"手機同步送出證據的夜間像素插圖"},{tag:"01:08・停用漁貨冷藏庫",title:"鐵捲門被打開",text:"Nacu 被發現困在內側辦公間，意識清楚但十分虛弱。救護人員將她送醫，警方封鎖現場並帶走相關人員調查。",image:"/ending-02-rescue.png",alt:"救援人員打開冷藏庫找到 Nacu 的像素插圖"},{tag:"三個月後・東岸部落",title:"土地審查暫停",text:"檢方調查偽造文書與妨害自由等事證；開發案停止審查。是否重新討論土地利用，由部落成員依正式程序共同決定。",image:"/ending-03-meeting.png",alt:"東岸部落成員共同討論土地利用的像素插圖"},{tag:"結局・名字留在海裡",title:"Nacu 回到外婆老家",text:"她第一次在公開場合同時說出自己的漢名與族名。名字沒有替她決定身分，卻成為外婆留下的一條路，讓她重新找到回家的方向。",image:"/ending-04-home.png",alt:"穿著便服的 Nacu 回到外婆海邊老家的像素插圖"}];const card=endings[endingStep];return <main className="game-ending"><button className="story-skip" onClick={()=>setEndingStep(3)}>跳至結局</button><section><p>{card.tag}</p><img src={card.image} alt={card.alt}/><h1>{card.title}</h1><p>{card.text}</p><div className="story-dots">{endings.map((_,i)=><i className={i===endingStep?"on":""} key={i}/>)}</div>{endingStep<3?<button onClick={()=>setEndingStep(endingStep+1)}>繼續</button>:<><div className="ending-story"><h2>完整故事</h2><article><img src="/album-home.png" alt="Nacu 返回東岸部落外婆老家的像素插圖"/><div><h3>返鄉與不可能的簽名</h3><p>住在台北的余錫娜 Nacu 平常只用漢名，也不太會說族語。外婆去世後，她回到虛構的東岸部落處理海邊老家，原本相信「療癒文化園區」能帶來工作。直到她發現開發同意書上有外婆的簽名，而簽署當天外婆已住院，甚至無法握筆。</p></div></article><article><img src="/ending-01-evidence.png" alt="手機送出土地文件與定位證據的像素插圖"/><div><h3>手機留下的反證</h3><p>Nacu 依外婆留下的海岸阿美語線索，從藍色箱子、家與屋頂之間找到同意書正本。正本、住院紀錄和威脅訊息證明簽名遭人偽造；她的手機雖出現在北上火車，醫療手環與定位紀錄卻留在外婆老家附近，揭穿了刻意製造的失蹤路線。</p></div></article><article><img src="/ending-02-rescue.png" alt="救援人員在停用冷藏庫找到 Nacu 的像素插圖"/><div><h3>被剪掉的反對聲音</h3><p>說明會原始錄影顯示主持人明說當天不表決，公司整理的紀錄卻寫成全體同意；出席名冊也被當成同意書使用。外婆的音檔與族語單字解開備份密碼，Nacu 最後的錄音則指出她被帶往停用的漁貨冷藏庫。</p></div></article><article><img src="/ending-03-meeting.png" alt="東岸部落居民重新討論土地利用的像素插圖"/><div><h3>名字留在海裡</h3><p>玩家將完整證據同時送交警方、法律協助者與記者，Nacu 因而獲救。開發案暫停，偽造文書與妨害自由進入司法調查，土地未來則回到正式的部落程序共同討論。三個月後，Nacu 在公開場合同時說出漢名與族名，重新走回外婆留下的家路。</p></div></article></div><blockquote>本作人物、部落、公司與案件皆為虛構。文化與土地議題不以單一結局代替真實社群的多元立場。</blockquote><button onClick={()=>{setGameEnding(false);setEndingStep(0);setChapter(1)}}>回到遊戲開頭</button></>}</section></main>}
    return <ChapterSeven/>;
  }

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
    <button className="v2-skip" onClick={() => {setOpening(false);setBriefing(true)}}>跳過動畫</button>
    <div className="v2-pixel-sun" />
    <img className="v2-memory" src="/family-memory.png" alt="Nacu 與外婆在海邊老家的回憶" />
    <img className="v2-person" src="/nacu-character.png" alt="穿著便服的 Nacu" />
    <div className="v2-found-phone">▣<small>17%</small></div>
    <div className="v2-opening-copy"><p>7 月 17 日 · 北上列車</p><h2>座位底下，有一支沒有人認領的手機。</h2><button onClick={() => {setOpening(false);setBriefing(true)}}>了解事件</button></div>
  </main>;

  if (briefing) {
    const cards = [
      {tag:"案件前情 · 1/4",title:"余錫娜 Nacu",text:"長期住在台北的 Amis 青年。她平常使用漢名、不太會說族語，也很少談起台東的家。"},
      {tag:"案件前情 · 2/4",title:"外婆留下的老家",text:"外婆去世後，Nacu 回到虛構的東岸部落，處理海邊老家與土地。開發公司正準備興建療癒文化園區。"},
      {tag:"案件前情 · 3/4",title:"同意書上的疑點",text:"公司宣稱已取得部落同意，但文件上出現外婆的簽名。簽署當天，外婆已住院且無法握筆。"},
      {tag:"案件前情 · 4/4",title:"手機出現在列車上",text:"三週後，Nacu 失蹤了。她的手機卻出現在北上的列車。請從手機裡找出她失蹤前正在調查什麼。"},
    ];
    const card = cards[briefingStep];
    return <main className="story-brief"><button className="story-skip" onClick={() => setBriefing(false)}>跳過前情</button><section><p>{card.tag}</p><h1>{card.title}</h1><div className="story-pixel-mark">{briefingStep + 1}</div><p className="story-text">{card.text}</p><div className="story-dots">{cards.map((_,i)=><i className={i===briefingStep?"on":""} key={i}/>)}</div><button className="story-next" onClick={() => briefingStep < 3 ? setBriefingStep(briefingStep + 1) : setBriefing(false)}>{briefingStep < 3 ? "下一段" : "開始調查手機"}</button></section></main>;
  }

  const go = (app: App) => { setActive(app); setThread(null); setToast(""); };

  const HomeScreen = () => {
    const next = !clues.includes("hospital")
      ? { title: "查看媽媽的聊天室", detail: "訊息裡提到外婆住院時的手部狀況。", app: "messages" as App }
      : !clues.includes("return")
      ? { title: "查看相簿中的車票", detail: "打開照片並把返鄉日期加入線索。", app: "photos" as App }
      : !clues.includes("box")
      ? { title: "查看相簿中的藍色鐵盒", detail: "打開照片並記錄鐵盒可能藏有文件。", app: "photos" as App }
      : !clues.includes("date")
      ? { title: "查看行事曆的簽署日期", detail: "把文件日期加入線索，完成時間矛盾。", app: "calendar" as App }
      : { title: "前往備忘錄進行推理", detail: "四項線索已齊全，可以回答第一章問題。", app: "notes" as App };
    return <>
    <div className="v2-lock"><small>7 月 17 日　00:17</small><b>Nacu 的手機</b><span>電量不足，但仍能操作。</span></div>
    <div className="v2-mission"><b>目前任務</b><span>找出 Nacu 為什麼回到東岸部落</span><i>{clues.length}/4 線索</i></div>
    <ActionGuide title={next.title} detail={next.detail} action="帶我前往" onAction={() => go(next.app)} />
    <div className="v2-apps">
      <button onClick={() => go("messages")}><i>●</i><b>訊息</b><span>2 個聊天室</span></button>
      <button onClick={() => go("photos")}><i>▧</i><b>相簿</b><span>3 張照片</span></button>
      <button onClick={() => go("calendar")}><i>20</i><b>行事曆</b><span>2 個事件</span></button>
      <button onClick={() => go("notes")}><i>?</i><b>推理板</b><span>{ready ? "可以推理" : "尚缺線索"}</span></button>
      <button onClick={() => go("case")}><i>i</i><b>案件筆記</b><span>前情與人物關係</span></button>
    </div>
    <div className="v2-hint"><b>卡住了嗎？</b><p>{hint ? hints[hint - 1] : "提示會逐步變明確，不會直接扣分。"}</p><button onClick={() => setHint((n) => Math.min(3, n + 1))}>{hint < 3 ? `查看提示 ${hint + 1}` : "已顯示完整提示"}</button></div>
  </>;
  };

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

  const CaseNotes = () => <section className="v2-page case-notes"><h2>案件筆記</h2><p className="v2-guide">不知道下一步時，可以回來確認人物與調查目標。</p><article><b>Nacu／余錫娜</b><p>住在台北的 Amis 青年，回台東處理外婆留下的海邊老家，三週後失蹤。</p></article><article><b>外婆</b><p>土地文件上的簽名人；簽署當天已住院且無法握筆。</p></article><article><b>周嶼</b><p>協助 Nacu 查找文件的人，提醒她藍色鐵盒可能藏有正本。</p></article><article className="objective"><b>第一章目標</b><p>找出 Nacu 為什麼返鄉，以及同意書上最關鍵的矛盾。</p></article><button onClick={() => {setBriefingStep(0);setBriefing(true)}}>重新觀看案件前情</button></section>;

  return <main className="v2-shell">
    <div className="v2-phone">
      <header><b>00:17</b><span>無 SIM　▰ 17%</span></header>
      <div className="v2-screen">{active !== "home" && <button className="v2-back" onClick={() => go("home")}>‹ 主畫面</button>}{active === "home" ? <HomeScreen/> : active === "messages" ? <Messages/> : active === "photos" ? <Photos/> : active === "calendar" ? <Calendar/> : active === "case" ? <CaseNotes/> : <Notes/>}</div>
      <footer><button onClick={() => go("home")} aria-label="回到主畫面" /></footer>
    </div>
    <aside className="v2-side"><p>第一章</p><h1>她為什麼回來？</h1><span>透過訊息、照片與日期，重建 Nacu 失蹤前的行動。</span><div><b>{clues.length}/4</b> 線索已找到</div><button onClick={() => go("notes")}>打開推理板</button></aside>
    {toast && <button className="v2-toast" onClick={openToastTarget}>{toast}<small>{toastTarget ? "點擊前往指定步驟" : "點擊關閉・5 秒後自動消失"}</small></button>}
    {photo && <div className="v2-overlay" onClick={() => setPhoto(null)}><section className="v2-photo-view" onClick={(e) => e.stopPropagation()}><button className="v2-x" onClick={() => setPhoto(null)}>×</button><img src={photos[photo].src} alt={photos[photo].title}/><div><span>{photos[photo].date}</span><h2>{photos[photo].title}</h2><p>{photos[photo].caption}</p>{photo === "ticket" && <button className="v2-clue" onClick={() => addClue("return")}>{clues.includes("return") ? "✓ 已記錄返鄉日期" : "+ 記錄車票日期"}</button>}{photo === "box" && <button className="v2-clue" onClick={() => addClue("box")}>{clues.includes("box") ? "✓ 已記錄鐵盒" : "+ 調查藍色鐵盒"}</button>}{photo === "home" && <p className="v2-flavour">照片背面寫著：「名字不能只留在海裡。」</p>}</div></section></div>}
    {boardOpen && <div className="v2-overlay"><section className="v2-deduction"><button className="v2-x" onClick={() => { setBoardOpen(false); setAnswer(null); }}>×</button><p>時間線推理</p><h2>哪一項最能證明同意書有問題？</h2><div className="v2-timeline"><span>6/12<br/>同意書簽署</span><i>→</i><span>6/18<br/>外婆無法握筆</span><i>→</i><span>6/20<br/>Nacu 返鄉</span></div>{[["A","Nacu 從台北回台東"],["B","簽署時外婆已住院且無法握筆"],["C","老家靠近海邊"]].map(([id, text]) => <button className="v2-choice" key={id} onClick={() => {setAnswer(id);if(id==="B"){showStepToast("答對了！點擊前往「查看新訊息」","#chapter1-next");scrollToStep("#chapter1-next");}}}><b>{id}</b>{text}</button>)}{answer && answer !== "B" && <p className="v2-wrong">這是真實線索，但無法直接證明簽名有問題。再比較簽署日期與外婆的身體狀況。</p>}{answer === "B" && <div className="v2-correct"><b>推理成立</b><p>6 月 12 日，外婆已住院且無法握筆；同意書上的簽名很可能不是她本人所簽。</p><button id="chapter1-next" onClick={() => setEnding(true)}>查看新訊息</button></div>}</section></div>}
    {ending && <div className="v2-ending"><button onClick={() => setEnding(false)}>跳過訊息</button><div className="v2-pulse">!</div><section><small>陌生號碼 · 剛剛</small><b>不要再查那份同意書。</b><p>手機震動了一下。訊息消失前，背景裡傳來很近的海浪聲。</p></section><button className="v2-continue" onClick={() => { setEnding(false); setBoardOpen(false); setChapter(2); }}>進入第二章</button></div>}
  </main>;
}
