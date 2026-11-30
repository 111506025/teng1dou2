// All words, recordings and copy live here, so the site can be edited without touching app.js.
// Audio: put a recording at audio/<id>.mp3 (or .m4a, set `ext` below). If a file is missing,
// standard items fall back to the phone's built-in Cantonese voice; 懶音 variants show "recording to come".

window.SITE = {
  audioExt: "mp3",

  // ── Step 1: hear it, write it down ─────────────────────────────
  // 諧音 entries are placeholders: replace them with real ones your students used.
  hear: [
    {
      id: "m4goi1", hanzi: "唔該", jp: "m4 goi1", yale: "m̀h gōi", zy: "ㄇ ㄍㄛㄧ", xy: "嗯該",
      gloss: { zh: "謝謝（請人幫忙時）", en: "thanks (for a favour)" },
      note: {
        zh: "第一個音節只有一個 m，沒有母音。注音和諧音都只能補一個母音上去，聽起來就變成另一個音。",
        en: "The first syllable is just an m, with no vowel. Zhuyin and soundalikes both have to add a vowel, which turns it into a different sound."
      }
    },
    {
      id: "sik6faan6", hanzi: "食飯", jp: "sik6 faan6", yale: "sihk faahn", zy: "ㄒㄧ ㄈㄢ", xy: "惜飯",
      gloss: { zh: "吃飯", en: "to eat (a meal)" },
      note: {
        zh: "sik 結尾的 k 不發出聲，只是把聲音突然收住。國語沒有這種「入聲」，所以注音和諧音都寫不出來。",
        en: "The k at the end of sik is not released; the sound just stops short. Mandarin has no such 'checked' syllables, so neither zhuyin nor a soundalike can write it."
      }
    },
    {
      id: "jyut6jyu5", hanzi: "粵語", jp: "jyut6 jyu5", yale: "yuht yúh", zy: "ㄩㄝ ㄩ", xy: "越雨",
      gloss: { zh: "粵語", en: "Cantonese" },
      note: {
        zh: "粵拼的 j 唸成國語的「ㄧ」，不是英文的 j。熟悉漢語拼音或英文的人，第一次看到幾乎一定會唸錯。",
        en: "Jyutping j sounds like English y, not English j. Anyone used to Hanyu Pinyin or English will almost certainly misread it the first time."
      }
    }
  ],

  // ── Step 2: six tones ───────────────────────────────────────────
  // Chao tone letters: start and end pitch on a 1–5 scale.
  tones: [
    { id: "si1", hanzi: "詩", jp: "si1", from: 5, to: 5, gloss: { zh: "詩歌", en: "poem" } },
    { id: "si2", hanzi: "史", jp: "si2", from: 3, to: 5, gloss: { zh: "歷史", en: "history" } },
    { id: "si3", hanzi: "試", jp: "si3", from: 3, to: 3, gloss: { zh: "嘗試", en: "to try" } },
    { id: "si4", hanzi: "時", jp: "si4", from: 2, to: 1, gloss: { zh: "時間", en: "time" } },
    { id: "si5", hanzi: "市", jp: "si5", from: 1, to: 3, gloss: { zh: "城市", en: "city" } },
    { id: "si6", hanzi: "事", jp: "si6", from: 2, to: 2, gloss: { zh: "事情", en: "matter" } }
  ],

  // ── Step 3: read it without zhuyin ─────────────────────────────
  read: [
    { id: "nei5hou2", hanzi: "你好", jp: "nei5 hou2", gloss: { zh: "你好", en: "hello" } },
    { id: "jat1cai4", hanzi: "一齊", jp: "jat1 cai4", gloss: { zh: "一起", en: "together" } },
    { id: "leng3", hanzi: "靚", jp: "leng3", gloss: { zh: "漂亮", en: "pretty, good-looking" } }
  ],

  // ── Step 4: can you hear the difference ────────────────────────
  // a = broadcast-standard form, b = the form often called 懶音 ("lazy sound").
  // Order is shuffled on screen so the standard one is not always first.
  pairs: [
    {
      hanzi: "我", gloss: { zh: "我", en: "I, me" },
      a: { id: "ngo5", jp: "ngo5" }, b: { id: "o5", jp: "o5" }
    },
    {
      hanzi: "你", gloss: { zh: "你", en: "you" },
      a: { id: "nei5", jp: "nei5" }, b: { id: "lei5", jp: "lei5" }
    },
    {
      hanzi: "廣", gloss: { zh: "廣（廣東話的廣）", en: "the 'Gwong' in Gwongdung (Canton)" },
      a: { id: "gwong2", jp: "gwong2" }, b: { id: "gong2", jp: "gong2" }
    }
  ]
};

// Interface copy. Keys are the same in both languages.
window.COPY = {
  zh: {
    title: "聽得到，寫不出",
    langBtn: "EN",
    langLabel: "Switch to English",
    stepOf: (n, t) => `第 ${n} 步，共 ${t} 步`,
    next: "下一步",
    back: "上一步",
    play: "播放",
    playing: "播放中",
    ttsBadge: "暫用機器語音",
    missing: "錄音待補",

    introLead: "完全不會廣東話？正好。",
    introBody: "這個網站讓你用幾分鐘試試看：一個你聽得到的聲音，用你熟悉的文字系統，到底寫不寫得出來。",
    introNote: "請開聲音或戴耳機。你的答案只會留在你的手機上，不會被傳送或記錄。",
    start: "開始",

    hearTitle: "聽完，寫下來",
    hearBody: "按播放，然後用任何方法把聽到的寫下來：注音、拼音、英文字母、同音字都可以。",
    hearPlaceholder: "寫下你聽到的",
    hearReveal: "看其他寫法",
    hearYours: "你寫的",
    hearEmpty: "（沒寫）",
    sysJp: "粵拼",
    sysYale: "耶魯拼音",
    sysZy: "注音近似",
    sysXy: "諧音",
    hearNextWord: "下一個詞",
    wordOf: (n, t) => `${n} / ${t}`,

    toneTitle: "六個聲調",
    toneBody: "同一個 si，換一個音高就是另一個字。國語有四個聲調，廣東話一般說有六個。按每一個聽聽看。",
    toneNote: "線條是每個聲調大約的音高走向：越高代表越高音。注音的聲調符號是為國語設計的，套在廣東話上就不夠用。",

    readTitle: "不靠注音讀讀看",
    readBody: "這裡只給粵拼。先試著自己唸出來，再按播放對照。",
    readTry: "唸完了，聽聽看",
    readNote: "香港的學生學中文，一般不用任何拼音或注音：字是一個一個看著、聽著學會的。大多數香港人其實也看不懂粵拼。",

    pairTitle: "聽得出分別嗎？",
    pairBody: "下面兩個錄音是同一個字。你覺得哪一個才是「正確」的？",
    pairPickA: "這個比較正確",
    pairStd: "廣播標準",
    pairLazy: "常被叫做懶音",
    pairReveal: "兩個都是廣東話。",
    pairExplain: (std, lazy) => `${std} 是電台、電視採用的「標準」讀法，${lazy} 常被批評為「懶音」。但很多以廣東話為母語的人日常就是這樣說，而且一聽就懂。`,
    pairQuestion: "你剛才沒辦法判斷，母語者其實也不一定分辨得出。那麼，是誰決定哪一個才算「對」的？",

    endTitle: "誰決定哪個音才算「對」？",
    endBody: "這個網站是一個研究的一部分：在台灣教粵語的人，怎麼處理「標準」、「懶音」、要不要教粗口這些問題，背後又有什麼樣的語言意識形態。",
    endPoster: "回到海報，看看研究的其他部分。",
    endRestart: "從頭再玩一次",
    credit: "陳巽熙，國立政治大學校學士「語言與社會文化意義專長」總整專題"
  },

  en: {
    title: "Heard it, can't write it",
    langBtn: "中",
    langLabel: "切換成中文",
    stepOf: (n, t) => `Step ${n} of ${t}`,
    next: "Next",
    back: "Back",
    play: "Play",
    playing: "Playing",
    ttsBadge: "Machine voice for now",
    missing: "Recording to come",

    introLead: "Don't speak any Cantonese? Perfect.",
    introBody: "This takes a few minutes. You'll hear sounds and try to write them with the writing systems you already know, and find out where those systems break.",
    introNote: "Turn your sound on or use headphones. Your answers stay on your phone. Nothing is sent or recorded.",
    start: "Start",

    hearTitle: "Hear it, write it down",
    hearBody: "Press play, then write what you hear any way you like: zhuyin, pinyin, English letters, or characters that sound similar.",
    hearPlaceholder: "Write what you hear",
    hearReveal: "Compare with other spellings",
    hearYours: "Yours",
    hearEmpty: "(left blank)",
    sysJp: "Jyutping",
    sysYale: "Yale",
    sysZy: "Zhuyin (approx.)",
    sysXy: "Soundalike",
    hearNextWord: "Next word",
    wordOf: (n, t) => `${n} / ${t}`,

    toneTitle: "Six tones",
    toneBody: "The same syllable si becomes a different word at a different pitch. Mandarin has four tones; Cantonese is usually counted as having six. Tap each one.",
    toneNote: "Each line shows roughly where the pitch starts and ends: higher on the chart means higher pitch. Zhuyin's tone marks were made for Mandarin, so they run out here.",

    readTitle: "Read it without zhuyin",
    readBody: "Only Jyutping is shown. Try saying it out loud first, then press play to check.",
    readTry: "Done, let me hear it",
    readNote: "Hong Kong students usually learn Chinese without any romanization or zhuyin: characters are learned one by one, by sight and sound. Most people in Hong Kong can't read Jyutping either.",

    pairTitle: "Can you hear the difference?",
    pairBody: "Both recordings below are the same word. Which one do you think is 'correct'?",
    pairPickA: "This one is more correct",
    pairStd: "Broadcast standard",
    pairLazy: "Often called 'lazy'",
    pairReveal: "Both are Cantonese.",
    pairExplain: (std, lazy) => `${std} is the 'standard' broadcast pronunciation; ${lazy} is often criticized as 'lazy sound'. But many native speakers say it this way every day, and everyone understands it.`,
    pairQuestion: "You couldn't tell, and native speakers often can't either. So who decides which one counts as 'right'?",

    endTitle: "Who decides which sound is 'right'?",
    endBody: "This site is part of a research project on people who teach Cantonese in Taiwan: how they handle 'standard' pronunciation, 'lazy sounds', and whether to teach swear words, and the language ideologies behind those choices.",
    endPoster: "Head back to the poster for the rest of the project.",
    endRestart: "Start over",
    credit: "Vera Chan, capstone project, Interdisciplinary Bachelor's Program (Language and Sociocultural Meanings), National Chengchi University"
  }
};
