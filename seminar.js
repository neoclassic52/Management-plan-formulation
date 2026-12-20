"use strict";

const stages = [
  {
    id: "swot",
    heading: "自社のSWOT分析をつくる",
    pose: "think",
    yunie: "ねえ、しばっち。うちの強みって、どうやって見つけるの？",
    shibata: "まずは<strong>お店の外</strong>を見よう。お客さんが今、何に困っているか、そこがヒントだよ。",
    instruction: "ChatGPTかGeminiの新しいチャットに貼り付け、質問に一つずつ答えましょう。",
    example: `<h3>常連さんのひと言から考える</h3>
      <p>漫画を多く扱う街の本屋さん。常連さんから「次に何を読もうか迷ってるんです。私の好みで、予算内で何冊か選んでくれませんか？」と相談されたとします。</p>
      <p><strong>機会（O）</strong>　好みや予算に合わせて本を選んでほしいという声がある。</p>
      <p><strong>脅威（T）</strong>　近隣のショッピングモールに大型書店が出店する予定だ。</p>
      <p><strong>強み（S）</strong>　店主は漫画に詳しく、ブログで紹介した作品に注文が入っている。</p>
      <p><strong>弱み（W）</strong>　ブログで受けた注文の処理に手間がかかり、納期が遅れることがある。</p>
      <p>皆さんのお店では、最近どんなお願いをされましたか？</p>`,
    when: "SWOT表を確認したら",
    next: "クロスSWOT分析へ"
  },
  {
    id: "cross",
    heading: "打ち手を考え、5案に絞る",
    pose: "point",
    yunie: "しばっち、いろいろ案が出たら、どれから始めたらいいの？",
    shibata: "明日できること、強みを活かせるチャンス、それに<strong>「絶対にやりたい！」</strong>という気持ちで選ぼう。",
    instruction: "SWOT表を作ったチャットに貼り付け、重複を整理してから、やりたい案を選びます。",
    example: `<h3>同じ本屋さんでも、掛け合わせで変わる</h3>
      <p><strong>強み × 機会</strong>　店主の漫画の知識を活かし、常連さんの好みと予算を聞いて本を選ぶ「漫画版一万円選書」を３組限定で試す。</p>
      <p><strong>弱み × 機会</strong>　選書の相談を受けられるよう、ブログに希望のジャンル・予算・受取日を記入する予約フォームを設ける。</p>
      <p><strong>強み × 脅威</strong>　大型店が開店する前に、店主の推薦コメントを添えた「次に読むならこの一冊」の棚をつくる。</p>
      <p><strong>弱み × 脅威</strong>　大型店にお客さんが流れるきっかけを減らすため、注文時に受け渡し日を確認し、遅れるときは先に連絡する。</p>
      <h3>もし店主が選書をやりたいなら</h3>
      <p>まず明日、常連さん一人に好きな漫画を３作聞いて、その方に合う作品を提案してみます。</p>`,
    when: "優先順位を決めたら",
    next: "アンゾフの成長ベクトルへ"
  },
  {
    id: "ansoff",
    heading: "事業の方向性を決める",
    pose: "wave",
    yunie: "SNSを見て、初めて来てくれたお客さんがいるよ。これって新市場開拓かな？",
    shibata: "今と同じ顧客層に、今ある商品を売るなら市場浸透だよ。<strong>誰に、何を届けるか</strong>で考えよう。",
    instruction: "優先順位を決めたチャットに貼り付けましょう。今の顧客層や商品について聞かれたら答えてください。",
    example: `<h3>「誰に」と「何を」で見分けよう</h3>
      <p>今は地元の漫画好きの方に、紙の漫画を販売しているとします。個別の選書サービスはこれから始めます。</p>
      <p><strong>市場浸透</strong>　いつものお客さんに、今ある漫画を店主のおすすめ棚で紹介する。</p>
      <p><strong>新商品・サービス開発</strong>　常連さん向けに、好みに合わせた「漫画版一万円選書」を始める。</p>
      <p><strong>新市場開拓</strong>　今扱っている漫画を、これまで取引のなかった海外の読者に販売する。</p>
      <p><strong>多角化</strong>　新たに海外の読者向けに、個別に漫画を選んで届けるサービスを始める。</p>
      <p>注文管理の改善は、こうした取り組みを支える仕事です。４つの枠のうち、１つに案が集まっても大丈夫です。</p>`,
    when: "事業の方向性を確認したら"
  }
];

const howTo = `<ol>
  <li><strong>最初に使うAIを一つ選びます。</strong> ステージ１の「プロンプトをコピー」を押し、ChatGPTかGeminiを開いてください。</li>
  <li>新しいチャットの入力欄に貼り付けて送信し、AIの質問に普段の言葉で答えましょう。スマホでは入力欄を長押しして「貼り付け」を選べます。</li>
  <li>SWOT表を確認したら、このページに戻ってステージ２へ。次のプロンプトをコピーして、<strong>先ほどと同じチャット</strong>に貼り付けます。</li>
  <li>優先順位が決まったら、ステージ３も同じチャットで進めてください。最後に、事業の方向性が一文にまとまります。</li>
  </ol><p>コピーがうまくいかないときは「プロンプトの全文を見る」を開き、文章を選択してコピーできます。</p>
  <p>AIへの回答では、個人名や取引先名などは伏せましょう。AIが示した数字や出典は、ご自身でも確かめてください。</p>`;

const wrapUp = `<img src="assets/yunie_joy.webp" alt="喜ぶユーニー">
  <h3>おつかれさまでした！</h3>
  <p>AIとまとめた方針を、今度はご自身の言葉で話してみてください。</p>
  <p><strong>「うちは、誰に、何を届けて、どう売上を伸ばすか。明日、まず何をするか」</strong></p>
  <p>本屋さんなら「漫画好きの常連さんに、好みに合わせた選書サービスで、まとめて本を買ってもらう。明日、常連さん一人に好きな漫画を３作聞いてみる」です。</p>
  <p>自社の方針と明日の一歩を、手元に書き留めておきましょう。</p>`;

const get = id => document.getElementById(id);
const tabs = [...document.querySelectorAll(".stages a")];
const dialog = document.querySelector("dialog");
const fullText = get("full-text");
const copyButtons = [...document.querySelectorAll(".copy")];
let active = 0;
let feedbackTimer;
let audioContext;
let soundOn = false;

function playTone(success = false) {
  if (!soundOn || !audioContext) return;
  if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
  const notes = success ? [523, 659, 784] : [659, 880];
  notes.forEach((note, index) => {
    const start = audioContext.currentTime + index * .07;
    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = note;
    volume.gain.setValueAtTime(.001, start);
    volume.gain.exponentialRampToValueAtTime(.09, start + .008);
    volume.gain.exponentialRampToValueAtTime(.001, start + .135);
    oscillator.connect(volume).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + .14);
  });
}

get("sound").addEventListener("click", () => {
  if (!audioContext) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) {
      get("sound").hidden = true;
      return;
    }
    audioContext = new Audio();
  }
  soundOn = !soundOn;
  get("sound").setAttribute("aria-pressed", String(soundOn));
  get("sound").querySelector("span").textContent = soundOn ? "ON" : "OFF";
  get("sound").querySelector("use").setAttribute("href", soundOn ? "#on" : "#off");
  playTone();
});

function setCopyFeedback(done) {
  clearTimeout(feedbackTimer);
  const label = done ? "コピーしました！" : "プロンプトをコピー";
  for (const button of copyButtons) {
    button.querySelector("span").textContent = label;
    button.querySelector("use").setAttribute("href", done ? "#ok" : "#copy");
    button.classList.toggle("done", done);
  }
  get("notice").textContent = done ? label : "";
  if (done) feedbackTimer = setTimeout(() => setCopyFeedback(false), 3000);
}

function showStage() {
  active = Math.max(0, stages.findIndex(s => "#" + s.id === location.hash));
  const stage = stages[active];
  setCopyFeedback(false);
  document.body.dataset.stage = active + 1;
  tabs.forEach((tab, i) => {
    if (i === active) tab.setAttribute("aria-current", "step");
    else tab.removeAttribute("aria-current");
  });
  get("number").textContent = "PROMPT 0" + (active + 1);
  get("heading").textContent = stage.heading;
  get("instruction").textContent = stage.instruction;
  get("yunie").src = "assets/yunie_" + stage.pose + ".webp";
  get("yunie-line").innerHTML = stage.yunie;
  get("shibata-line").innerHTML = stage.shibata;
  get("our-case").href = "neoclassic.html#" + stage.id;
  document.querySelector(".chat-links").hidden = active !== 0;
  get("return-note").hidden = active === 0;
  get("when").textContent = stage.when;
  get("back").hidden = active === 0;
  if (active > 0) get("back").href = "#" + stages[active - 1].id;
  get("next").hidden = !stage.next;
  get("finish").hidden = Boolean(stage.next);
  if (stage.next) {
    get("next").href = "#" + stages[active + 1].id;
    get("next").querySelector("span").textContent = stage.next;
  }
}

function focusStage() {
  tabs[active].focus({preventScroll: true});
  const nav = document.querySelector(".stages");
  if (nav.getBoundingClientRect().top < 0 || window.innerWidth < 736) {
    nav.scrollIntoView({block: "start"});
  }
}

window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  showStage();
  focusStage();
  playTone();
});
tabs.forEach((tab, i) => tab.addEventListener("click", event => {
  if (active === i) {
    event.preventDefault();
    focusStage();
  }
}));

function openDialog(title, html = "") {
  get("dialog-title").textContent = title;
  get("manual").hidden = true;
  fullText.hidden = Boolean(html);
  get("dialog-copy").hidden = Boolean(html);
  get("dismiss").hidden = !html;
  get("explanation").innerHTML = html;
  if (!html) {
    fullText.value = prompts[active];
    fullText.scrollTop = 0;
  }
  if (!dialog.open) dialog.showModal();
  document.querySelector(".dialog-body").scrollTop = 0;
}

function openPrompt() {
  openDialog(get("number").textContent + "　プロンプト全文");
}

function selectText() {
  fullText.focus();
  fullText.select();
  fullText.setSelectionRange(0, fullText.value.length);
}

async function copyPrompt() {
  const stageIndex = active;
  const text = prompts[stageIndex];
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (active !== stageIndex) return;
    const wasOpen = dialog.open;
    openPrompt();
    selectText();
    // Some in-app browsers permit user-triggered selection copying only.
    let copied = false;
    try { copied = document.execCommand("copy"); } catch {}
    if (!copied) {
      get("manual").hidden = false;
      get("dialog-copy").hidden = true;
      get("dismiss").hidden = false;
      selectText();
      document.querySelector(".dialog-body").scrollTop = 0;
      return;
    }
    if (!wasOpen) dialog.close();
  }
  if (active === stageIndex) {
    setCopyFeedback(true);
    playTone(true);
  }
}

copyButtons.forEach(button => button.addEventListener("click", copyPrompt));
get("how").addEventListener("click", () => openDialog("実習の進め方", howTo));
get("example").addEventListener("click", () => openDialog("本屋さんの例 ｜ STAGE 0" + (active + 1), stages[active].example));
get("view").addEventListener("click", openPrompt);
get("select").addEventListener("click", selectText);
get("finish").addEventListener("click", () => {
  openDialog("実習のまとめ", wrapUp);
  playTone(true);
});
get("close").addEventListener("click", () => dialog.close());
get("dismiss").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

showStage();
