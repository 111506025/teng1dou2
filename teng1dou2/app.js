(() => {
  "use strict";
  const S = window.SITE;
  const C = window.COPY;

  // ── state ──────────────────────────────────────────────
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const state = {
    lang: store.get("lang") === "en" ? "en" : "zh",
    step: 0,
    hearIdx: 0,
    hearInput: S.hear.map(() => ""),
    hearShown: S.hear.map(() => false),
    toneOn: null,
    readShown: S.read.map(() => false),
    pairIdx: 0,
    pairPicked: S.pairs.map(() => null),
    pairOrder: S.pairs.map(() => (Math.random() < 0.5 ? ["a", "b"] : ["b", "a"]))
  };
  const STEPS = ["intro", "hear", "tones", "read", "pairs", "end"];
  const NUMBERED = 4; // steps 1–4 carry a number

  const t = () => C[state.lang];

  // ── tiny DOM helper ────────────────────────────────────
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) {
      if (k == null || k === false) continue;
      n.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return n;
  }
  // "nei5 hou2" → nei<sup>5</sup> hou<sup>2</sup>
  function jp(str, cls) {
    const span = el("span", { class: (cls || "") + " latin", lang: "yue-Latn" });
    str.split(/(\d)/).forEach(part => {
      if (/^\d$/.test(part)) span.append(el("sup", null, part));
      else if (part) span.append(part);
    });
    return span;
  }
  const gloss = g => g[state.lang];
  // in Chinese, skip a gloss that only repeats the characters
  const glossFor = (g, hanzi) => (state.lang === "zh" && g.zh === hanzi ? null : g[state.lang]);

  // ── audio ──────────────────────────────────────────────
  // For each id: "file" (recording exists), "tts" (fallback voice), "none".
  const availability = {};
  let current = null; // { stop(), btn }
  let hkVoice = null;

  function findVoice() {
    if (!("speechSynthesis" in window)) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find(v => /^(zh[-_]HK|yue)/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) {
    hkVoice = findVoice();
    speechSynthesis.addEventListener?.("voiceschanged", () => {
      const had = !!hkVoice;
      hkVoice = findVoice();
      if (!had && hkVoice) render();
    });
  }

  const url = id => `audio/${id}.${S.audioExt}`;

  function checkFile(id) {
    if (availability[id]) return Promise.resolve(availability[id]);
    return fetch(url(id), { method: "HEAD", cache: "no-store" })
      .then(r => (r.ok ? "file" : "missing"))
      .catch(() => "missing")
      .then(res => (availability[id] = res));
  }

  function stopCurrent() {
    if (!current) return;
    current.stop();
    current.btn?.classList.remove("is-playing");
    current = null;
  }

  async function play(id, ttsText, btn) {
    stopCurrent();
    const status = await checkFile(id);
    if (btn) btn.classList.add("is-playing");
    const done = () => { if (current && current.btn === btn) { btn?.classList.remove("is-playing"); current = null; } };

    if (status === "file") {
      const a = new Audio(url(id));
      current = { stop: () => { a.pause(); a.currentTime = 0; }, btn };
      a.addEventListener("ended", done);
      a.addEventListener("error", done);
      a.play().catch(done);
      return;
    }
    if (ttsText && hkVoice) {
      const u = new SpeechSynthesisUtterance(ttsText);
      u.voice = hkVoice; u.lang = hkVoice.lang; u.rate = 0.8;
      u.onend = done; u.onerror = done;
      current = { stop: () => speechSynthesis.cancel(), btn };
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      return;
    }
    done();
  }

  // A play button that knows whether a recording, machine voice, or nothing is available.
  function playButton(id, ttsText, opts = {}) {
    const label = el("span", null, opts.label || t().play);
    const btn = el("button", {
      type: "button", class: "play",
      "aria-label": opts.aria || t().play,
      onclick: () => play(id, ttsText, btn)
    }, el("span", { class: "icon", "aria-hidden": "true" }), label);
    const badge = el("span", { class: "badge" });
    checkFile(id).then(st => {
      if (st === "file") return;
      if (ttsText && hkVoice) badge.textContent = t().ttsBadge;
      else { badge.textContent = t().missing; btn.disabled = true; }
    });
    return opts.noBadge ? btn : el("span", null, btn, badge);
  }

  // ── steps ──────────────────────────────────────────────
  function stepHeader(n, title) {
    return [el("span", { class: "step-no", "aria-hidden": "true" }, n), el("h2", null, title)];
  }

  const views = {
    intro() {
      return [
        el("div", { class: "sign" },
          el("div", { class: "big", lang: "zh-Hant" }, "廣東話"),
          el("div", { class: "jp" }, jp("gwong2 dung1 waa2"))
        ),
        el("section", { class: "panel" },
          el("h1", null, t().introLead),
          el("p", null, t().introBody),
          el("p", { class: "muted" }, t().introNote)
        )
      ];
    },

    hear() {
      const i = state.hearIdx;
      const w = S.hear[i];
      const shown = state.hearShown[i];
      const field = el("input", {
        class: "field", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false",
        placeholder: t().hearPlaceholder, "aria-label": t().hearPlaceholder, value: state.hearInput[i],
        oninput: e => { state.hearInput[i] = e.target.value; },
        onkeydown: e => { if (e.key === "Enter") reveal(); }
      });
      function reveal() { state.hearShown[i] = true; render(); }

      const body = [
        ...stepHeader(1, t().hearTitle),
        el("p", null, t().hearBody),
        el("div", { class: "counter" }, t().wordOf(i + 1, S.hear.length)),
        playButton(w.id, w.hanzi),
        field
      ];

      if (!shown) {
        body.push(el("button", { type: "button", class: "btn ghost wide", onclick: reveal }, t().hearReveal));
      } else {
        const yours = state.hearInput[i].trim();
        const row = (label, val, cls) => el("tr", { class: cls }, el("th", { scope: "row" }, label), el("td", null, val));
        body.push(el("div", { class: "reveal" },
          el("table", { class: "compare" },
            el("tbody", null,
              row(gloss(w.gloss), el("span", { lang: "zh-Hant" }, w.hanzi), "hanzi-row"),
              row(t().hearYours, yours || t().hearEmpty, "yours"),
              row(t().sysJp, jp(w.jp)),
              row(t().sysYale, el("span", { class: "latin" }, w.yale)),
              row(t().sysZy, w.zy),
              row(t().sysXy, w.xy)
            )
          ),
          el("div", { class: "note" }, gloss(w.note)),
          i < S.hear.length - 1
            ? el("p", { style: "margin-top:1.25rem" },
                el("button", { type: "button", class: "btn solid wide", onclick: () => { state.hearIdx++; render(); } }, t().hearNextWord))
            : null
        ));
      }
      return [el("section", { class: "panel" }, body)];
    },

    tones() {
      const W = 360, H = 262, x0 = 26, colW = (W - x0 - 6) / 6;
      const y = p => 196 - (p - 1) * 34; // pitch 1–5 → 196…60
      const NS = "http://www.w3.org/2000/svg";
      const s = (tag, attrs, ...kids) => {
        const n = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
        kids.forEach(k => n.append(typeof k === "string" ? document.createTextNode(k) : k));
        return n;
      };
      const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "tone-chart", role: "group", "aria-label": t().toneTitle });
      for (let p = 1; p <= 5; p++) {
        svg.append(s("line", { class: "grid", x1: x0, x2: W - 4, y1: y(p), y2: y(p) }));
        svg.append(s("text", { class: "scale", x: 4, y: y(p) + 4 }, String(p)));
      }
      const glossLine = el("p", { class: "tone-gloss", "aria-live": "polite" },
        state.toneOn != null ? `${S.tones[state.toneOn].hanzi}　${gloss(S.tones[state.toneOn].gloss)}` : " ");

      S.tones.forEach((tn, k) => {
        const cx = x0 + colW * k;
        const g = s("g", {
          class: "tone-hit" + (state.toneOn === k ? " is-on" : ""),
          tabindex: "0", role: "button",
          "aria-label": `${tn.jp}, ${tn.hanzi}, ${gloss(tn.gloss)}`
        });
        g.append(
          s("rect", { class: "bgbox", x: cx + 2, y: 40, width: colW - 4, height: H - 42, rx: 6 }),
          s("line", { class: "contour", x1: cx + 12, x2: cx + colW - 12, y1: y(tn.from), y2: y(tn.to) }),
          s("text", { class: "char", x: cx + colW / 2, y: 236 }, tn.hanzi),
          s("text", { class: "num", x: cx + colW / 2, y: 256 }, tn.jp)
        );
        const go = () => {
          state.toneOn = k;
          svg.querySelectorAll(".tone-hit").forEach((n, j) => n.classList.toggle("is-on", j === k));
          glossLine.textContent = `${tn.hanzi}　${gloss(tn.gloss)}`;
          play(tn.id, tn.hanzi, null);
        };
        g.addEventListener("click", go);
        g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
        svg.append(g);
      });

      // status line: are these recordings or machine voice?
      const status = el("p", { class: "muted" });
      Promise.all(S.tones.map(x => checkFile(x.id))).then(r => {
        if (r.every(v => v === "file")) return;
        status.textContent = hkVoice ? t().ttsBadge : t().missing;
      });

      return [el("section", { class: "panel" },
        ...stepHeader(2, t().toneTitle),
        el("p", null, t().toneBody),
        svg, glossLine, status,
        el("div", { class: "note" }, t().toneNote)
      )];
    },

    read() {
      const rows = S.read.map((w, i) => {
        const shown = state.readShown[i];
        return el("div", { class: "read-row" },
          el("div", { class: "jp-big" }, jp(w.jp)),
          shown
            ? el("div", { class: "reveal" },
                playButton(w.id, w.hanzi),
                el("div", { class: "answer" },
                  el("span", { class: "h", lang: "zh-Hant" }, w.hanzi),
                  glossFor(w.gloss, w.hanzi) ? el("span", { class: "g" }, glossFor(w.gloss, w.hanzi)) : null))
            : el("button", {
                type: "button", class: "btn ghost",
                onclick: () => {
                  state.readShown[i] = true; render();
                  play(w.id, w.hanzi, null);
                }
              }, t().readTry)
        );
      });
      return [
        el("section", { class: "panel" }, ...stepHeader(3, t().readTitle), el("p", null, t().readBody), ...rows),
        el("section", { class: "panel quiet" }, el("p", null, t().readNote))
      ];
    },

    pairs() {
      const i = state.pairIdx;
      const p = S.pairs[i];
      const picked = state.pairPicked[i];
      const order = state.pairOrder[i];

      const opts = order.map((key, slot) => {
        const v = p[key];
        const letter = slot === 0 ? "A" : "B";
        const isStd = key === "a";
        return el("div", { class: "pair-opt" + (picked === key ? " is-picked" : "") },
          el("div", { class: "tag" }, picked ? jp(v.jp) : letter),
          picked ? el("div", { class: "std-label" }, isStd ? t().pairStd : t().pairLazy) : null,
          // standard forms may fall back to the machine voice; 懶音 forms need a real recording
          playButton(v.id, isStd ? p.hanzi : null, { noBadge: true, aria: `${t().play} ${letter}` }),
          picked ? null : el("button", {
            type: "button", class: "pick",
            onclick: () => { state.pairPicked[i] = key; render(); }
          }, t().pairPickA)
        );
      });

      const body = [
        ...stepHeader(4, t().pairTitle),
        el("p", null, t().pairBody),
        el("div", { class: "counter" }, t().wordOf(i + 1, S.pairs.length)),
        el("div", { class: "pair-hanzi", lang: "zh-Hant" }, p.hanzi),
        glossFor(p.gloss, p.hanzi) ? el("div", { class: "muted" }, glossFor(p.gloss, p.hanzi)) : null,
        el("div", { class: "pair-grid" }, opts)
      ];
      if (picked) {
        body.push(el("div", { class: "reveal" },
          el("div", { class: "note" },
            el("p", null, el("strong", null, t().pairReveal)),
            el("p", null, t().pairExplain(p.a.jp, p.b.jp))
          ),
          i < S.pairs.length - 1
            ? el("p", { style: "margin-top:1.25rem" },
                el("button", { type: "button", class: "btn solid wide", onclick: () => { state.pairIdx++; render(); } }, t().hearNextWord))
            : el("p", { class: "end-q", style: "margin-top:1.25rem;font-size:1.2em" }, t().pairQuestion)
        ));
      }
      // tell people when a pair can't be compared yet
      const missingNote = el("p", { class: "muted" });
      Promise.all([checkFile(p.a.id), checkFile(p.b.id)]).then(r => {
        if (r.includes("missing")) missingNote.textContent = t().missing;
      });
      body.push(missingNote);
      return [el("section", { class: "panel" }, body)];
    },

    end() {
      return [el("section", { class: "panel" },
        el("p", { class: "end-q" }, t().endTitle),
        el("p", null, t().endBody),
        el("p", null, el("strong", null, t().endPoster)),
        el("button", {
          type: "button", class: "btn ghost",
          onclick: () => {
            Object.assign(state, {
              step: 0, hearIdx: 0, pairIdx: 0, toneOn: null,
              hearInput: S.hear.map(() => ""), hearShown: S.hear.map(() => false),
              readShown: S.read.map(() => false), pairPicked: S.pairs.map(() => null)
            });
            render(true);
          }
        }, t().endRestart),
        el("p", { class: "credit" }, t().credit)
      )];
    }
  };

  // ── render ─────────────────────────────────────────────
  const stage = document.getElementById("stage");
  const backBtn = document.getElementById("backBtn");
  const nextBtn = document.getElementById("nextBtn");
  const langBtn = document.getElementById("langBtn");
  const stepLabel = document.getElementById("stepLabel");
  const fill = document.getElementById("progressFill");

  function render(moveFocus) {
    const L = t();
    document.documentElement.lang = state.lang === "zh" ? "zh-Hant-TW" : "en";
    document.title = L.title;
    document.querySelectorAll("[data-copy]").forEach(n => { n.textContent = L[n.dataset.copy]; });
    langBtn.textContent = L.langBtn;
    langBtn.setAttribute("aria-label", L.langLabel);

    const name = STEPS[state.step];
    stage.replaceChildren(...views[name]());

    const n = state.step;
    stepLabel.textContent = n >= 1 && n <= NUMBERED ? L.stepOf(n, NUMBERED) : "";
    fill.style.width = `${(n / (STEPS.length - 1)) * 100}%`;

    backBtn.textContent = L.back;
    backBtn.style.visibility = n === 0 ? "hidden" : "visible";
    nextBtn.textContent = n === 0 ? L.start : L.next;
    document.getElementById("pager").classList.toggle("hidden", name === "end");

    if (moveFocus) { stage.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  }

  function go(d) {
    stopCurrent();
    state.step = Math.max(0, Math.min(STEPS.length - 1, state.step + d));
    render(true);
  }
  backBtn.addEventListener("click", () => go(-1));
  nextBtn.addEventListener("click", () => go(1));
  langBtn.addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    store.set("lang", state.lang);
    render();
  });

  render();
})();
