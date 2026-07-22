"use client";

import { useEffect, useMemo, useState } from "react";

type AppName = "home" | "contacts" | "messages" | "photos" | "calendar" | "tide";
type MessageThread = "mother" | "zhou" | null;
type PhotoId = "ticket" | "home" | "box" | "brochure";

const clueLabels: Record<string, string> = {
  identity: "手機主人的名片",
  mother: "與母親的對話",
  calendar: "6 月 20 日返鄉行程",
  ticket: "返鄉車票",
  chat: "與周嶼的舊對話",
  brochure: "園區簡報註記",
};

export default function Home() {
  const [accepted, setAccepted] = useState(false);
  const [active, setActive] = useState<AppName>("home");
  const [clues, setClues] = useState<string[]>([]);
  const [returnSolved, setReturnSolved] = useState(false);
  const [pair, setPair] = useState<string[]>([]);
  const [pairSolved, setPairSolved] = useState(false);
  const [documentOpen, setDocumentOpen] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [answerFeedback, setAnswerFeedback] = useState("");
  const [questionOpen, setQuestionOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [messageThread, setMessageThread] = useState<MessageThread>(null);
  const [messageCutscene, setMessageCutscene] = useState(false);
  const [openingCutscene, setOpeningCutscene] = useState(false);
  const [zhouRead, setZhouRead] = useState(false);
  const [openPhoto, setOpenPhoto] = useState<PhotoId | null>(null);

  const photoItems = [
    {id:"ticket" as PhotoId, src:"/album-ticket.png", date:"6/20", title:"返鄉車票", caption:"台北 → 台東・09:40", alt:"列車窗邊的返鄉車票"},
    {id:"home" as PhotoId, src:"/album-home.png", date:"6/21", title:"海邊老家", caption:"屋子比記憶裡小，海還是一樣近。", alt:"靠近海邊的老家"},
    {id:"box" as PhotoId, src:"/album-box.png", date:"6/22", title:"舊鐵盒", caption:"先分類，等阿姨回來。", alt:"裝有舊文件的鐵盒"},
    ...(returnSolved ? [{id:"brochure" as PhotoId, src:"/album-brochure.png", date:"6/23", title:"園區公開簡報", caption:"如果承諾做得到，可以談。", alt:"園區簡報與土地文件"}] : []),
  ];

  useEffect(() => {
    if (!messageCutscene) return;
    const timer = window.setTimeout(() => setMessageCutscene(false), 5200);
    return () => window.clearTimeout(timer);
  }, [messageCutscene]);

  useEffect(() => {
    if (!openingCutscene) return;
    const timer = window.setTimeout(() => setOpeningCutscene(false), 6500);
    return () => window.clearTimeout(timer);
  }, [openingCutscene]);

  const addClue = (id: string) => {
    setClues((old) => (old.includes(id) ? old : [...old, id]));
    if (!clues.includes(id) && (id === "identity" || id === "chat" || id === "brochure")) setHintLevel(0);
  };
  const hasReturnEvidence = clues.includes("identity") && ["mother", "calendar", "ticket"].filter((x) => clues.includes(x)).length >= 2;
  const progress = Math.min(3, (clues.includes("identity") ? 1 : 0) + (returnSolved ? 1 : 0) + (pairSolved ? 1 : 0));

  const hints = useMemo(() => {
    if (!clues.includes("identity")) return ["手機通常會保存使用者自己的聯絡資料。", "打開通訊錄，查看『我的名片』。", "手機主人是余錫娜 Nacu；把她的名片加入線索。"];
    if (!returnSolved) return ["先確認事件順序：外婆何時去世？Nacu 何時買票？", "比較母親 6 月 18 日的訊息、行事曆與車票。", "Nacu 因外婆去世返鄉，並處理後事、老家與土地文件。"];
    return ["找 Nacu 直接表達園區立場的內容。", "比較她與周嶼 6 月 9 日的聊天及園區簡報註記。", "配對『與周嶼的舊對話』和『園區簡報註記』。"];
  }, [clues, returnSolved]);

  if (!accepted) {
    return <main className="prologue">
      <img className="cover-character" src="/nacu-character.png" alt="穿著日常便服、手持手機的 Nacu" />
      <section className="disclaimer" aria-labelledby="game-title">
        <p className="eyebrow">互動推理遊戲</p>
        <h1 id="game-title">名字留在海裡</h1>
        <p className="subtitle">Nacu 的手機</p>
        <div className="rule" />
        <h2>本遊戲純屬虛構</h2>
        <p>故事中的東岸部落、人物、組織、開發計畫與犯罪事件皆為虛構，不影射任何特定部落、人物或真實事件。</p>
        <p>本作以台東 Amis 族人的部分當代處境為創作背景；各部落、家族及個人的語言與文化實踐皆有差異，本作不代表所有 Amis 族人或部落觀點。</p>
        <blockquote>有些資料被刪除，是為了隱瞞真相。<br />有些資料不該被打開，是因為它從來不屬於你。</blockquote>
        <button className="primary" onClick={() => {setAccepted(true);setOpeningCutscene(true)}}>我已了解，開始遊戲</button>
      </section>
    </main>;
  }

  if (openingCutscene) {
    return <main className="opening-cutscene" aria-label="遊戲開場動畫">
      <button className="skip-opening" onClick={() => setOpeningCutscene(false)}>跳過開場動畫</button>
      <div className="opening-sun" aria-hidden="true">☀</div>
      <div className="opening-train" aria-hidden="true"><span>▰</span><i>・ ・ ・</i></div>
      <img className="opening-character" src="/nacu-character.png" alt="Nacu 穿著便服站在海岸邊" />
      <figure className="opening-memory"><img src="/family-memory.png" alt="Nacu 與外婆在海邊老家整理家族照片"/><figcaption>她曾經有兩個名字，也曾經以為時間還很多。</figcaption></figure>
      <div className="opening-phone" aria-hidden="true"><span>17%</span><b>？</b></div>
      <div className="opening-copy"><p>7 月 17 日・北上列車</p><h2>座位旁，留下了一支手機。</h2><small>螢幕亮著。沒有人回來拿。</small></div>
    </main>;
  }

  const clueButton = (id: string) => <button className={clues.includes(id) ? "clue added" : "clue"} onClick={() => addClue(id)}>{clues.includes(id) ? "✓ 已加入線索" : "+ 加入線索"}</button>;

  const HomeScreen = () => <>
    <div className="lock-note"><span>北上列車</span><strong>Nacu 的手機</strong><small>這不是你的手機。請先確認它屬於誰。</small></div>
    <div className="apps" aria-label="手機 App">
      {[
        ["messages", "訊", "訊息", returnSolved && !zhouRead ? "1" : ""], ["photos", "相", "相簿", ""], ["calendar", "日", "行事曆", ""],
        ["contacts", "人", "通訊錄", clues.includes("identity") ? "" : "•"], ["tide", "潮", "潮聲", progress < 3 ? "•" : ""],
      ].map(([id, icon, label, badge]) => <button className="app-icon" key={id} onClick={() => {setActive(id as AppName);if(id === "messages") setMessageThread(null)}}><span className={`icon i-${id}`}>{icon}{badge && <b>{badge}</b>}</span><span>{label}</span></button>)}
      {['地圖','錄音','瀏覽器','備忘錄','檔案','銀行','雲端'].map((name) => <button className="app-icon locked" key={name} onClick={() => setAnswerFeedback("此 App 的資料尚未完成索引。推進調查後將逐步開放。") }><span className="icon">鎖</span><span>{name}</span></button>)}
    </div>
    {answerFeedback && <button className="toast" onClick={() => setAnswerFeedback("")}>{answerFeedback}</button>}
  </>;

  const Contacts = () => <section className="app-page"><h2>通訊錄</h2><article className="contact-card"><span className="avatar">N</span><div><h3>余錫娜 Nacu</h3><p>自由撰稿／影像田調</p><p>現居：台北</p><p>家鄉：台東・東岸部落</p></div></article>{clueButton("identity")}<div className="list"><p>媽</p><p>阿姨</p><p>表哥</p><p>周嶼｜工作</p><p>東岸診所</p></div></section>;

  const Messages = () => <section className="app-page messages-page">
    <div className="messages-heading">
      {messageThread && <button className="thread-back" onClick={() => setMessageThread(null)}>‹ 對話</button>}
      <h2>{messageThread === "mother" ? "媽媽" : messageThread === "zhou" ? "周嶼" : "訊息"}</h2>
    </div>
    {!messageThread && <div className="thread-list">
      <button className="thread-row" onClick={() => setMessageThread("mother")}><span className="thread-avatar mother-avatar">媽</span><span><b>媽媽</b><small>海邊那間房子的土地文件……</small></span><time>6/19</time></button>
      {returnSolved && <button className={`thread-row ${zhouRead ? "" : "unread"}`} onClick={() => {setMessageThread("zhou");setZhouRead(true)}}><span className="thread-avatar zhou-avatar">周</span><span><b>周嶼</b><small>園區那份資料，我有留一份。</small></span><time>剛剛{!zhouRead && <i>1</i>}</time></button>}
    </div>}
    {messageThread === "mother" && <><div className="chat"><time>6 月 18 日</time><p className="incoming">阿嬤凌晨走了。</p><p className="outgoing">我現在訂票。</p><p className="incoming">妳昨天才趕完工作，先睡一下。</p><p className="outgoing">我沒事。最晚後天回去。</p><p className="incoming">好。後事跟老家的事，回來再一起處理。</p><time>6 月 19 日</time><p className="outgoing">我訂到明天早上的票了。</p><p className="incoming">海邊那間房子的土地文件，阿姨說也要一起整理。</p></div>{clueButton("mother")}</>}
    {messageThread === "zhou" && returnSolved && <><div className="chat"><time>6 月 9 日</time><p className="incoming">東岸那個療癒文化園區，妳有看到簡報嗎？</p><p className="outgoing">看過新聞稿，內容還很空。</p><p className="incoming">妳支持？</p><p className="outgoing">如果工作真的留在地方，海岸也不是拿來蓋飯店，我不反對。先看完整資料再說。</p><time>剛剛</time><p className="incoming new-message">園區那份資料，我有留一份。</p></div>{clueButton("chat")}</>}
  </section>;

  const Calendar = () => <section className="app-page"><h2>行事曆</h2><article className="event"><b>6 月 20 日・回東岸部落</b><p>09:40　台北 → 台東</p><ul><li>陪家人處理阿嬤後事</li><li>整理老家</li><li>和阿姨確認土地文件</li></ul></article>{clueButton("calendar")}<article className="event"><b>6 月 24 日・園區資料</b><p>把說明會資料和老家文件放在一起比對。只是確認土地範圍，不先下結論。</p></article></section>;

  const Photos = () => <section className="app-page"><h2>相簿</h2><div className="photo-grid">
    {photoItems.map((item) => <button className={`photo ${item.id}`} key={item.id} onClick={() => setOpenPhoto(item.id)} aria-label={`查看照片：${item.title}`}><img src={item.src} alt={item.alt}/><span>{item.date}</span><b>{item.title}</b><small>{item.caption}</small></button>)}
  </div>{clueButton("ticket")}{returnSolved && clueButton("brochure")}{pairSolved && <button className="document-thumb" onClick={() => setDocumentOpen(true)}><b>新索引：土地關係人同意文件</b><span>拍攝於 6 月 24 日・點擊查看</span></button>}</section>;

  const Tide = () => <section className="app-page tide-page"><p className="eyebrow">第一章</p><h2>陌生人的手機</h2><div className="progress"><span style={{width:`${progress/3*100}%`}} /></div><p>{progress}/3 個目標完成</p><ol><li className={clues.includes("identity") ? "done" : ""}>確認手機主人</li><li className={returnSolved ? "done" : ""}>找出她返鄉的原因</li><li className={pairSolved ? "done" : ""}>了解她原本對園區的態度</li></ol>
    {!returnSolved && <button className="primary full" disabled={!hasReturnEvidence} onClick={() => {setQuestionOpen(true);setAnswerFeedback("")}}>{hasReturnEvidence ? "整理返鄉原因" : "還需要兩項返鄉證據"}</button>}
    {returnSolved && !pairSolved && clues.includes("chat") && clues.includes("brochure") && <Pairing />}
    {returnSolved && !pairSolved && !(clues.includes("chat") && clues.includes("brochure")) && <div className="success"><b>還缺少態度證據</b><p>請到訊息與相簿中，分別找出 Nacu 直接表達園區立場的資料，再加入線索。</p><div className="reply-row"><button onClick={()=>setActive("messages")}>前往訊息</button><button onClick={()=>setActive("photos")}>前往相簿</button></div></div>}
    {pairSolved && <div className="success"><b>本章推理完成</b><p>Nacu 並非帶著反對立場返鄉。她的調查，是從一個簽名開始的。</p><button className="primary full" onClick={() => {setActive("photos"); setDocumentOpen(true)}}>查看新發現的文件</button></div>}
    <div className="hint-box"><b>需要提示？</b><p>{hintLevel ? hints[hintLevel-1] : "使用提示不扣分，也不影響結局。"}</p><button onClick={() => setHintLevel((x) => Math.min(3, x+1))}>{hintLevel < 3 ? `顯示第 ${hintLevel+1} 層提示` : "已顯示直接提示"}</button></div>
    <h3>已收集線索</h3><div className="clue-list">{clues.length ? clues.map((id) => <span key={id}>✓ {clueLabels[id]}</span>) : <small>尚未加入線索</small>}</div>
  </section>;

  function Pairing() {
    const cards = [["chat","與周嶼的 6 月 9 日對話"],["ticket","6 月 20 日返鄉車票"],["brochure","園區簡報註記"],["mother","與母親的後事對話"]];
    const toggle = (id:string) => setPair((old) => old.includes(id) ? old.filter(x=>x!==id) : old.length < 2 ? [...old,id] : [old[1],id]);
    const check = () => { if(pair.includes("chat") && pair.includes("brochure")){setPairSolved(true);setAnswerFeedback("");} else setAnswerFeedback("這兩項資料沒有共同表達 Nacu 對園區的態度。試著用聊天與照片互相驗證。"); };
    return <div className="pairing"><h3>配對兩項獨立證據</h3><p>哪些資料能證明 Nacu 原本不反對園區？</p>{cards.map(([id,label]) => <button key={id} className={pair.includes(id) ? "selected" : ""} onClick={()=>toggle(id)}>{label}</button>)}<button className="primary full" disabled={pair.length!==2} onClick={check}>確認配對</button>{answerFeedback && <p className="feedback">{answerFeedback}</p>}</div>;
  }

  const render = () => active === "home" ? <HomeScreen/> : active === "contacts" ? <Contacts/> : active === "messages" ? <Messages/> : active === "photos" ? <Photos/> : active === "calendar" ? <Calendar/> : <Tide/>;

  return <main className="game-shell">
    <div className="phone" aria-label="Nacu 的手機">
      <header className="statusbar"><b>{pairSolved ? "00:32" : "00:17"}</b><span>無 SIM　▮▮▮　<strong>17%</strong></span></header>
      <div className="screen">
        {active !== "home" && <button className="back" onClick={() => {setActive("home");setMessageThread(null)}}>‹ 桌面</button>}
        {render()}
      </div>
      <footer><button aria-label="返回手機桌面" onClick={() => {setActive("home");setMessageThread(null)}} /></footer>
    </div>
    <aside className="chapter-rail"><p className="eyebrow">名字留在海裡</p><h1>Nacu 的手機</h1><p>7 月 17 日・北上列車</p><div className="rail-line"/><b>第一章　陌生人的手機</b><p>在別人的手機裡尋找答案，也要決定什麼不該被打開。</p><button onClick={() => setActive("tide")}>查看本章目標　{progress}/3</button></aside>

    {messageCutscene && <div className="message-cutscene" role="dialog" aria-modal="true" aria-label="收到新訊息">
      <button className="skip-cutscene" onClick={() => setMessageCutscene(false)}>跳過訊息動畫</button>
      <div className="cutscene-wave" aria-hidden="true"><span/><span/><span/></div>
      <div className="notification-card"><span className="thread-avatar zhou-avatar">周</span><div><small>訊息・現在</small><b>周嶼</b><p>園區那份資料，我有留一份。</p></div></div>
      <p className="cutscene-caption">一則不在原本時間線裡的訊息，突然亮了起來。</p>
    </div>}

    {questionOpen && <div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="return-question"><p className="eyebrow">整理目前資訊</p><h2 id="return-question">Nacu 最初為什麼回到東岸部落？</h2>{[
      ["A","為雜誌採訪療癒文化園區"],["B","為處理外婆後事及海邊老家的土地"],["C","為阻止園區施工"],["D","為調查表哥的金錢往來"]
    ].map(([id,text]) => <button key={id} onClick={() => { if(id==="B"){setReturnSolved(true);setQuestionOpen(false);setAnswerFeedback("");setActive("home");setHintLevel(0);setMessageCutscene(true)} else setAnswerFeedback(id === "A" ? "園區後來成為調查對象，但不是最初返鄉原因。" : id === "C" ? "資料沒有顯示她返鄉前便反對園區。" : "第一章尚未出現支持這個說法的資料。")}}><b>{id}</b>{text}</button>)}{answerFeedback && <p className="feedback">{answerFeedback}</p>}<button onClick={()=>{setQuestionOpen(false);setAnswerFeedback("")}}>返回調查</button></section></div>}

    {documentOpen && <div className="modal-backdrop"><section className="document"><button className="close" onClick={()=>setDocumentOpen(false)}>×</button><p>東岸療癒文化園區</p><h2>土地關係人同意文件</h2><div className="doc-rule"/><p>文件標示簽署日期：<b>6 月 12 日</b></p><p>土地關係人：<b>余玉英</b></p><div className="signature">余玉英</div><div className="annotation">6/12 她還在醫院。<br/>那時候她連筆都握不住。<br/>先問清楚這份文件從哪裡來。</div><div className="incoming-message"><b>周嶼｜工作　00:32</b><p>請問拿到這支手機的人看得到嗎？我是余錫娜的工作夥伴。她從 7 月 11 日開始失聯。</p>{!reply ? <div className="reply-row"><button onClick={()=>setReply("safe")}>手機很安全</button><button onClick={()=>setReply("verify")}>先確認你的身分</button><button onClick={()=>setReply("silent")}>暫不回覆</button></div> : <p className="reply-result">{reply === "verify" ? "當然，這樣比較安全。你可以先核對通訊錄裡的工作資料。" : reply === "safe" ? "謝謝。至少確定手機沒有遺失在外面。" : "如果你暫時不想回覆也沒關係。請先保留手機內容。"}</p>}</div><div className="chapter-summary"><h3>已確認</h3><ul><li>手機主人是余錫娜 Nacu。</li><li>她因外婆後事與老家土地返鄉。</li><li>她原本不反對療癒文化園區。</li><li>6 月 12 日文件上的外婆簽名存在疑點。</li></ul><h3>尚未解開</h3><ul><li>簽名如何產生、由誰處理？</li><li>Nacu 為什麼在 7 月 11 日失聯？</li><li>手機為什麼出現在北上列車？</li></ul></div><p className="chapter-end">第一章 完　｜　下一章：不可能的簽名</p></section></div>}
    {openPhoto && (() => { const index=photoItems.findIndex(x=>x.id===openPhoto); const item=photoItems[index]; return item ? <div className="photo-viewer-backdrop" onClick={() => setOpenPhoto(null)}><section className="photo-viewer" role="dialog" aria-modal="true" aria-labelledby="photo-viewer-title" onClick={(e)=>e.stopPropagation()}><button className="photo-viewer-close" onClick={()=>setOpenPhoto(null)} aria-label="關閉照片">×</button><img src={item.src} alt={item.alt}/><div className="photo-viewer-info"><span>{item.date}</span><h2 id="photo-viewer-title">{item.title}</h2><p>{item.caption}</p>{item.id==="brochure" && <button className="primary" onClick={()=>addClue("brochure")}>{clues.includes("brochure") ? "✓ 已加入線索" : "+ 加入線索"}</button>}</div><div className="photo-viewer-nav"><button disabled={index===0} onClick={()=>setOpenPhoto(photoItems[index-1].id)}>‹ 上一張</button><b>{index+1} / {photoItems.length}</b><button disabled={index===photoItems.length-1} onClick={()=>setOpenPhoto(photoItems[index+1].id)}>下一張 ›</button></div></section></div> : null; })()}
  </main>;
}
