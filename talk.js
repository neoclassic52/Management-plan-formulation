"use strict";

const el = id => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const chapters = all(".chapters a");
const speech = window.speechSynthesis;
const rows = pairs => '<ul>' + pairs.map(([key, text]) => '<li><b>' + key + '</b>' + text + '</li>').join("") + '</ul>';
const group = (title, content) => '<div><h4>' + title + '</h4>' + content + '</div>';
const grid = (...items) => '<div class="grid">' + items.join("") + '</div>';
const boards = {
  outside: ["当時の候補と柴田が選んだ番号", grid(
    group("機会（O）", rows(opportunities.map((v,i) => ["O"+(i+1), i ? v : v+"（選択外）"]))),
    group("脅威（T）", rows(threats.map((v,i) => ["T"+(i+1),v])))
  ), "当時の調査から考えた影響の候補です。自社への影響は仮説として扱います。"],
  swot: ["株式会社ネオクラシックのSWOT分析", grid(
    group("機会（O）", "高付加価値化、生成AIの活用、専門家派遣、事業計画や販路開拓の支援ニーズ。"),
    group("脅威（T）", "小規模事業者の減少、同業者や無料相談との競争、AIによる業務の代替、顧客の経費削減。"),
    group("強み（S）", "マーケティングとブランディング、年間50者以上の支援、AI制作、独自の発想、話しやすさと説明力、成果物への評価。"),
    group("弱み（W）", "組織論の支援、専門家とのつながり、納期管理、多忙に見えて依頼をためらわれること。")
  )],
  ideas: ["4つの組み合わせから出た打ち手", grid(
    group("強み × 機会", rows(ideas.slice(0,3))),
    group("弱み × 機会", rows(ideas.slice(3,5))),
    group("強み × 脅威", rows(ideas.slice(5,8))),
    group("弱み × 脅威", rows(ideas.slice(8)))
  )],
  merge: ["何をまとめて、何を残す？", grid(
    group("まとめた案　ST-1＋ST-2","営業の相手と目的が同じ。実績紹介ページで支援前後の変化と柴田流の提案を一緒に見せる。"),
    group("残した案　WT-1 → WO-2","社内の納期管理と、依頼元への案内は目的が違う。まず案件を一覧にし、空き状況が分かってから依頼元に知らせる。")
  )],
  choices: ["重複を整理した9案", rows([...ideas.slice(0,5),combined,...ideas.slice(7)]), "このときの回答は「特になし」。自分でやりたい案があれば、番号や名前で伝えましょう。"],
  five: ["選んだ5案と最初の一歩", '<ol>'+topFive.map(([[id,name],action],i)=>'<li><b>'+(i+1)+'位</b><div><strong>'+name+'</strong> <small>'+id+'</small><p>'+action+'</p></div></li>').join("")+'</ol>', "5位の空き状況の案内は、3位の業務管理を整えてから進めます。"],
  matrix: ["アンゾフの成長ベクトル", '<table><thead><tr><td></td><th scope="col">既存の顧客層</th><th scope="col">新規の顧客層</th></tr></thead><tbody><tr><th scope="row">既存の<br>商品・サービス</th><td class="hit"><strong>市場浸透</strong>1位　AIセミナー<br>2位　ブランド支援<br>4位　実績の発信<br>5位　空き状況の案内</td><td><strong>新市場開拓</strong>該当なし</td></tr><tr><th scope="row">新規の<br>商品・サービス</th><td><strong>新商品・サービス開発</strong>該当なし</td><td><strong>多角化</strong>該当なし</td></tr></tbody></table>', "3位の業務管理は、成長を支える取り組みです。ブランド支援は、今も提供している内容をまとめて紹介する前提で分類しました。"],
  goal: ["まず何から始める？", grid(
    group("ネオクラシックの最初の一歩","既存のAI活用事例を整理し、商工会に提案するセミナー企画書を作る。"),
    group("今度は、あなたの会社で","誰に、何を届けて、どう売上を伸ばしますか？　明日取り組むことを一つ、自分の言葉で書いてみましょう。")
  )]
};

let chapter = 0, step = 0, automatic = false, spoken = false;
let timer, safetyTimer, generation = 0, utterance;
const current = () => talks[chapter].scenes[step];
const isLast = () => step === talks[chapter].scenes.length - 1;
const atEnd = () => isLast() && chapter === talks.length - 1;

function updateControls() {
  el("auto").setAttribute("aria-pressed", String(automatic));
  el("auto").querySelector("use").setAttribute("href",automatic ? "#pause" : "#play");
  el("auto").querySelector("span").textContent = automatic ? "一時停止" : "自動送り";
  el("speak").setAttribute("aria-pressed",String(spoken));
  el("speak").querySelector("use").setAttribute("href",spoken ? "#voice" : "#muted");
  el("speak").querySelector("span").textContent = spoken ? "音声停止" : "読み上げ";
  el("auto").disabled = atEnd();
}

function halt() {
  generation++;
  clearTimeout(timer);
  clearTimeout(safetyTimer);
  if (utterance) {
    utterance.onend = utterance.onerror = null;
    speech.cancel();
    utterance = null;
  }
  all(".speaking").forEach(item => item.classList.remove("speaking"));
}

function schedule(ms) {
  if (automatic && !atEnd()) timer = setTimeout(() => move(1, true), ms);
}

function fallback() {
  halt();
  spoken = false;
  updateControls();
  el("speech-note").hidden = false;
  el("speech-note").textContent = "この端末では日本語の音声を使えません。吹き出しでお楽しみください。";
  schedule(delay());
}

const delay = () => current().lines.reduce((n,line)=>n+line[1].length*105, 2200) + (current().board ? 5400 : 0);
function playback() {
  halt();
  updateControls();
  if(!spoken) { schedule(delay()); return; }
  const session = generation;
  const lines = current().lines;
  const bubbles = all(".bubble");
  function read(i) {
    if (session !== generation) return;
    if (i === lines.length) {
      utterance = null;
      if (!automatic) { spoken = false; updateControls(); }
      schedule(current().board ? 6500 : 1500);
      return;
    }
    const [role, text] = lines[i];
    const script = text.replace(/SWOT/g,"スウォット").replace(/O(\d)/g,"オー$1").replace(/T(\d)/g,"ティー$1").replace(/AI/g,"エーアイ");
    try {
      utterance = new SpeechSynthesisUtterance(script);
      const voices = speech.getVoices().filter(voice=>/^ja/i.test(voice.lang));
      utterance.lang = "ja-JP";
      if (voices.length) utterance.voice = voices[role === "s" && voices.length > 1 ? 1 : 0];
      utterance.pitch = role === "y" ? 1.22 : .92;
      utterance.rate = role === "y" ? 1.02 : .96;
      bubbles[i].classList.add("speaking");
      utterance.onend = () => {
        if(session !== generation) return;
        clearTimeout(safetyTimer);
        bubbles[i].classList.remove("speaking");
        timer = setTimeout(() => read(i+1), 270);
      };
      utterance.onerror = () => { if (session === generation) fallback(); };
      safetyTimer = setTimeout(fallback, Math.max(18000,script.length*390));
      speech.speak(utterance);
    } catch { fallback(); }
  }
  read(0);
}

function render(scroll = false) {
  const block = talks[chapter], item = current();
  document.body.dataset.stage = chapter + 1;
  chapters.forEach((a,i) => {
    if (chapter === i) a.setAttribute("aria-current","step");
    else a.removeAttribute("aria-current");
  });
  all(".return").forEach(link => link.href = "index.html#" + block.id);
  el("practice").textContent = "自社の" + block.label + "に戻る";
  el("version").textContent = block.note;
  el("scene-name").textContent = item.title;
  el("count").textContent = (step+1) + " / " + block.scenes.length;
  el("scene-list").replaceChildren(...block.scenes.map((s,i)=>new Option((i+1)+"　"+s.title,i)));
  el("scene-list").value = String(step);
  document.querySelector(".progress div").style.width = (step+1)*100/block.scenes.length+"%";
  el("pose").src = "assets/yunie_"+item.pose+".webp";
  const bubbles = item.lines.map(([role,text,label],index) => {
    const y = role === "y";
    const name = y ? "ユーニー" : "柴田";
    const avatar = y ? "yunie_"+item.pose+".webp" : "shibata_face.jpg";
    return '<div class="line '+role+'" style="--order:'+index+'"><div class="mini"><img alt="" src="assets/'+avatar+'">'+name+'</div><div class="bubble">'+(label ? '<small>'+label+'</small>' : '')+'<p>'+text+'</p></div></div>';
  });
  document.querySelector(".lines").innerHTML = bubbles.join("");
  el("previous").disabled = !chapter && !step;
  el("advance").querySelector("span").textContent = atEnd() ? "実習へ" : isLast() ? "次の章へ" : "次へ";
  el("board").hidden = !item.board;
  if(item.board) {
    const [title,body,note] = boards[item.board];
    el("board").innerHTML = "<h3>"+title+"</h3>"+body+(note ? '<p>'+note+'</p>' : "");
  } else el("board").replaceChildren();
  if (atEnd()) automatic = false;
  if (scroll) {
    const nav = document.querySelector(".chapters");
    const stage = document.querySelector(".theater");
    if (nav.getBoundingClientRect().top < 0 || stage.getBoundingClientRect().bottom > innerHeight) {
      const target = stage.getBoundingClientRect().bottom - nav.getBoundingClientRect().top > innerHeight ? stage : nav;
      target.scrollIntoView({block:"start"});
    }
  }
  playback();
}

function setScene(c,s,keepPlaying=false) {
  if (!keepPlaying) automatic = false;
  chapter = c;
  step = s;
  if(location.hash !== "#"+talks[chapter].id) history.replaceState(null,"","#"+talks[chapter].id);
  render(true);
}

function move(dir,keep=false) {
  if (dir>0 && atEnd()) {
    if (!keep) location.href = document.querySelector(".return").href;
    return;
  }
  if (dir>0 && isLast()) setScene(chapter+1,0,keep);
  else if (dir<0 && step===0) {
    if (chapter) setScene(chapter-1,talks[chapter-1].scenes.length-1);
  } else setScene(chapter,step+dir,keep);
}
chapters.forEach((link,i) => link.addEventListener("click",event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey) return;
  event.preventDefault();
  setScene(i,0);
}));
el("previous").addEventListener("click",()=>move(-1));
el("advance").addEventListener("click",()=>move(1));
el("scene-list").addEventListener("change", event=>setScene(chapter,Number(event.target.value)));
el("auto").addEventListener("click",()=>{
  automatic = !automatic;
  if(!automatic) spoken = false;
  playback();
});
el("speak").hidden = !(speech && window.SpeechSynthesisUtterance);
el("speak").addEventListener("click",()=>{
  el("speech-note").hidden = true;
  spoken = !spoken;
  playback();
});
function pause() { automatic = false; spoken = false; halt(); updateControls(); }
document.addEventListener("visibilitychange",()=>{if(document.hidden) pause();});
window.addEventListener("pagehide",pause);
window.addEventListener("keydown",event=>{
  if (event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.tagName==="SELECT") return;
  if(event.key==="ArrowLeft") move(-1);
  if(event.key==="ArrowRight"&&!atEnd()) move(1);
  if(event.key==="Escape") pause();
});
function start() {
  chapter = Math.max(0,talks.findIndex(t=>location.hash==="#"+t.id));
  step = 0;
  automatic = spoken = false;
  render();
}
window.addEventListener("hashchange",start);
start();
