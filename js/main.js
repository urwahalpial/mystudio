{
  const $ = (id) => document.getElementById(id),
    views = [...document.querySelectorAll("[data-view]")];
  document.documentElement.classList.add("js");

  // Each page opens by the link's #name
  const go = (first) => {
    const name = location.hash.slice(1);
    if (name === "contact") {
      $("contact").scrollIntoView();
      return;
    }
    const v = views.find((x) => x.dataset.view === name) || views[0];
    for (const x of views) x.classList.toggle("on", x === v);
    for (const a of document.querySelectorAll("[data-nav]"))
      a.dataset.nav === (v.dataset.tab || v.dataset.view) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    document.title = v.dataset.title;
    if (!first || name) {
      scrollTo(0, 0);
      if (!first) v.querySelector("h1").focus({ preventScroll: true });
    }
  };
  addEventListener("hashchange", () => {
    menu(false);
    go(false);
  });

  // Work tab opens a small menu
  const wb = $("workBtn"),
    wm = $("workMenu"),
    menu = (o) => {
      wm.hidden = !o;
      wb.setAttribute("aria-expanded", o);
    };
  wb.addEventListener("click", () => menu(wm.hidden));
  wm.addEventListener("click", (e) => {
    if (e.target.closest("a")) menu(false);
  });
  addEventListener("click", (e) => {
    if (!e.target.closest(".drop")) menu(false);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !wm.hidden) {
      menu(false);
      wb.focus();
    }
  });
  go(true);

  // Tap an image to see it larger
  const big = $("big");
  for (const b of document.querySelectorAll(".zoom,.zoomer,[data-zoom]"))
    b.addEventListener("click", () => {
      const i = b.dataset.zoom ? $(b.dataset.zoom) : b.querySelector("img");
      $("bigImg").src = i.src;
      $("bigImg").alt = i.alt;
      $("bigImg").style.cssText =
        "doc" in b.dataset
          ? "max-width:none;max-height:none;width:min(980px,calc(100vw - 32px));background:#fff"
          : b.dataset.w
            ? "max-width:none;max-height:none;width:" + (innerWidth < 700 ? "900px" : "min(1180px,100vw - 48px)")
            : i.naturalWidth / i.naturalHeight > 2.5
              ? "max-width:none;max-height:none;width:" + (innerWidth < 700 ? "1300px" : "min(1700px,100vw - 32px)")
              : "";
      big.showModal();
    });
  big.addEventListener("click", (e) => {
    if (e.target !== $("bigImg")) big.close();
  });

  // CarWise prototype walkthrough
  {
    const F = [...document.querySelectorAll("#walk .scr")],
      C = [...document.querySelectorAll("#walk .chs button")];
    let n = 0;
    const to = (k, move) => {
      n = (k + F.length) % F.length;
      const f = F[n],
        c = f.dataset.c;
      F.forEach((x) => x.classList.toggle("on", x === f));
      f.querySelector(".win").scrollTop = 0;
      for (const b of C) {
        b.dataset.c === c ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
      }
      const on = C[c],
        row = on.parentElement;
      if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - row.offsetLeft - 16, behavior: "auto" });
      $("wkN").textContent = `${n + 1} of ${F.length}`;
      $("wkT").textContent = f
        .querySelector(".win")
        .getAttribute("aria-label")
        .replace(/ screen$/, "");
      $("wkP").textContent = f.dataset.p;
      $("wkB").disabled = !n;
      $("wkX").textContent = n === F.length - 1 ? "Start over" : "Next";
      if (move) f.querySelector(".win").focus({ preventScroll: true });
    };
    for (const b of C) b.addEventListener("click", () => to(F.findIndex((f) => f.dataset.c === b.dataset.c)));
    F.forEach((f, k) => f.querySelector(".hot2")?.addEventListener("click", () => to(k + 1, 1)));
    $("wkB").addEventListener("click", () => to(n - 1));
    $("wkX").addEventListener("click", () => to(n + 1));
    $("wkZ").addEventListener("click", () => {
      const i = F[n].querySelector("img");
      $("bigImg").src = i.src;
      $("bigImg").alt = i.alt;
      $("bigImg").style.cssText = "max-width:none;max-height:none;width:" + (innerWidth < 700 ? "900px" : "min(1180px,100vw - 48px)");
      big.showModal();
    });
  }

  // walkthrough video: YouTube's player loads here, inside the page, when someone presses play
  {
    const v = $("vid"),
      b = $("vidB");
    const stop = () => {
      if (!v.contains(b)) v.replaceChildren(b);
    };
    b.addEventListener("click", () => {
      if (v.dataset.pv) {
        const p = document.createElement("p");
        p.tabIndex = -1;
        p.textContent = "YouTube can’t load inside this Claude preview. On urwah.studio, the video plays right here.";
        v.replaceChildren(p);
        p.focus();
        return;
      }
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/oHxQhPPV0MA?autoplay=1&playsinline=1&rel=0";
      f.title = "CarWise walkthrough video";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      v.replaceChildren(f);
      f.focus();
    });
    addEventListener("hashchange", stop);
  }

  // Finch concept: one set of screens draws the prototype, the wireframes and the final screens
  const dev = $("dev"),
    GOALS = [
      "Drink a glass of water",
      "Step outside for a minute",
      "Text someone back",
      "Stretch for two minutes",
      "Tidy one small thing",
      "Read two pages",
    ];
  const SIZE = [1, 3, 6],
    WORD = ["a little", "some", "plenty"],
    SKY = ["low", "mid", "high"],
    HEAD = ["One small thing", "Three for today", "Your full list"],
    SUB = ["That’s enough for today.", "Pick whichever feels easiest.", "You’ve got room for it."];
  // the sun hides behind its cloud on low-energy days
  const U = (id, x, y, w, h, more = "") => `<use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}" ${more}/>`,
    CL = 'fill="#fff"';
  const ART = {
    low: U("sunS", 86, 22, 128, 128) + U("cld", 60, 94, 180, 89, CL) + U("cld", -34, 20, 110, 54, CL + ' opacity=".55"'),
    mid: U("sunH", 82, 20, 136, 136) + U("cld", 150, 104, 124, 61, CL) + U("cld", -40, 40, 104, 51, CL + ' opacity=".6"'),
    done: U("sunH", 82, 18, 136, 136) + U("cld", 196, 132, 104, 51, CL) + U("cld", -30, 118, 92, 45, CL + ' opacity=".7"'),
    high: U("rays", 52, -8, 196, 196) + U("sunH", 84, 24, 132, 132) + U("cld", 232, 12, 70, 35, CL + ' opacity=".9"'),
    rest: U("sunS", 90, 16, 120, 120) + U("cld", 66, 84, 168, 83, CL) + U("cld", -30, 96, 120, 59, CL) + U("cld", 206, 92, 124, 61, CL),
    night:
      '<g fill="#a9d5ff"><circle cx="40" cy="44" r="2.500"/><circle cx="84" cy="24" r="2"/><circle cx="232" cy="30" r="2.500"/><circle cx="264" cy="70" r="2"/><circle cx="58" cy="92" r="2"/><circle cx="196" cy="52" r="1.800"/></g>' +
      U("sunS", 76, 66, 148, 148),
  };
  const sky = (s, h) =>
    `<div class="sc w-${s === "done" ? "mid" : s}" style="--h:${h}"><svg class="mo" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[s]}</svg><svg class="wm" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L300 200M300 0L0 200" stroke="#fff" stroke-width="1.500"/></svg></div>`;
  const tabs = (c) =>
    '<div class="tb">' +
    [
      ["day", "Today"],
      ["explore", "Explore"],
      ["me", "Me"],
    ]
      .map(([k, t]) => `<button type="button" data-v="${k}"${c === k ? ' aria-current="page"' : ""}>${t}</button>`)
      .join("") +
    "</div>";
  const sw = (k, t, s, on) =>
    `<button type="button" role="switch" aria-checked="${on}" data-t="${k}"><span>${t}<small>${s}</small></span><i class="sw2"></i></button>`;
  const tpl = (o) => {
    const d = o.d || new Set(),
      H = (t) => `<h3 tabindex="-1">${t}</h3>`,
      B = (top, x, t, c = "") => `${top}<div class="sh ${c}">${x}</div>${t ? tabs(t) : ""}`;
    if (o.v === "in")
      return B(
        sky("mid", 250),
        H("Good morning") +
          '<p>How much energy do you have today?</p><div class="en">' +
          ["A little", "Some", "Plenty"]
            .map(
              (t, i) =>
                `<button type="button" data-l="${i}"><svg viewBox="0 0 64 48" aria-hidden="true"><use href="#i${i}"/></svg>${t}</button>`,
            )
            .join("") +
          '</div><button type="button" class="txt" data-v="rest">I need a rest day</button>',
      );
    if (o.v === "rest")
      return B(
        sky("rest", 290),
        H("Rest day") +
          '<p>No goals today. Your streak is safe, and your sun is resting too.</p><div class="li"><button type="button" data-v="breathe"><span>Breathe with me<small>One minute, if it helps</small></span></button></div><button type="button" class="txt" data-v="in">I changed my mind</button>',
      );
    if (o.v === "explore")
      return B(
        "",
        H("Explore") +
          '<p>For whenever you feel like it.</p><div class="li"><button type="button" class="hot" data-v="breathe"><span>Breathe<small>One minute</small></span></button>' +
          [
            ["Journeys", "Longer plans, at your pace"],
            ["Friends", "Send some encouragement"],
            ["Shop", "Outfits and furniture"],
            ["Stories", "Where your sun has been"],
          ]
            .map(([a, b]) => `<div class="it"><span>${a}<small>${b}</small></span></div>`)
            .join("") +
          "</div>",
        "explore",
        "top",
      );
    if (o.v === "breathe")
      return B(
        `<div class="sc w-mid" style="--h:420"><div class="br${o.still ? " big" : ""}"><svg class="mo" viewBox="0 0 300 420" aria-hidden="true">${U("sunS", 70, 116, 160, 160)}</svg></div><svg class="wm" viewBox="0 0 300 420" aria-hidden="true"><circle cx="150" cy="196" r="76" fill="none" stroke="#fff" stroke-width="2"/></svg></div>`,
        `<h3 tabindex="-1" data-b>${o.out ? "Breathe out" : "Breathe in"}</h3><p>Follow the sun.</p><div class="li"></div><button type="button" class="hot mid" data-v="${o.from || "explore"}">I’m done</button>`,
      );
    if (o.v === "me")
      return B(
        sky("high", 150),
        H("Make it yours") +
          '<div class="li">' +
          sw("ask", "Ask about my energy", "Every morning", o.ask !== false) +
          sw("every", "Show my full list", "No matter what", !!o.every) +
          sw("one", "One message a day", "Never more than that", o.one !== false) +
          "</div>",
        "me",
      );
    if (o.v === "night")
      return B(
        sky("night", 240),
        H("Your day, together") +
          '<p>Everything from today, once.</p><div class="li">' +
          `<div class="it a"><span>${d.size ? `${d.size} goal${d.size > 1 ? "s" : ""} done` : "You showed up"}</span></div><div class="it"><span>Your sun got a little brighter</span></div><div class="it"><span>A friend sent a wave</span></div></div><button type="button" class="hot mid" data-v="reset">Good night</button>`,
        "",
        "nt",
      );
    const every = o.every || o.all,
      n = every ? 6 : SIZE[o.l],
      c = [...d].filter((i) => i < n).length;
    return B(
      sky(c && o.l < 2 ? "done" : SKY[o.l], n > 3 ? 132 : 176),
      H(c ? (c >= n ? "That’s everything" : "Nice. That counts.") : o.every ? HEAD[2] : HEAD[o.l]) +
        `<p>${c ? (c >= n ? "You can close the app now." : "No rush on anything else.") : o.every ? "Start anywhere you like." : SUB[o.l]}</p><button type="button" class="chip" data-v="in"><span>Energy: ${WORD[o.l]}. <u>Change</u></span></button><div class="li" style="margin-top:0">` +
        GOALS.slice(0, n)
          .map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${d.has(i)}"><i class="ck"></i>${g}</button>`)
          .join("") +
        "</div>" +
        (n < 6 ? `<button type="button" class="txt" data-v="all">Show my other ${6 - n} goals</button>` : ""),
      "day",
    );
  };
  let P, bt;
  const fresh = () => ({ v: "in", l: 0, all: false, d: new Set(), ask: true, every: false, one: true });
  P = fresh();
  const show = (focus) => {
    clearInterval(bt);
    dev.innerHTML = tpl(P);
    $("fxStage").dataset.w =
      { in: "mid", breathe: "mid", rest: "rest", night: "night" }[P.v] || (P.v === "day" && P.d.size && P.l < 1 ? "mid" : SKY[P.l]); // the weather follows the answer
    if (P.v === "breathe") {
      const c = dev.querySelector(".br"),
        h = dev.querySelector("[data-b]");
      let up = true;
      const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
      requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add("big")));
      bt = setInterval(() => {
        up = !up;
        if (!calm) c.classList.toggle("big", up);
        h.textContent = up ? "Breathe in" : "Breathe out";
      }, 4000);
    }
    if (focus) dev.querySelector("h3").focus({ preventScroll: true });
  };
  dev.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { l, g, v, t } = b.dataset;
    if (l) {
      P.l = +l;
      P.v = "day";
      P.all = false;
      show(1);
    } else if (g) {
      P.d.has(+g) ? P.d.delete(+g) : P.d.add(+g);
      const y = dev.querySelector(".li").scrollTop;
      show();
      dev.querySelector(".li").scrollTop = y;
      dev.querySelector(`[data-g="${g}"]`).focus({ preventScroll: true });
    } else if (t) {
      P[t] = !P[t];
      show();
      dev.querySelector(`[data-t="${t}"]`).focus({ preventScroll: true });
    } else if (v === "all") {
      P.all = true;
      show(1);
    } else if (v === "reset") {
      P.d = new Set();
      P.all = false;
      P.v = P.ask ? "in" : "day";
      show(1);
    } else if (v) {
      if (v === "breathe") P.from = P.v;
      P.v = v;
      show(1);
    }
  });
  const skin = (w) => {
    dev.classList.toggle("wf", w);
    $("skW").setAttribute("aria-pressed", w);
    $("skF").setAttribute("aria-pressed", !w);
  };
  $("skW").addEventListener("click", () => skin(true));
  $("skF").addEventListener("click", () => skin(false));
  $("toNight").addEventListener("click", () => {
    P.v = "night";
    show();
  });
  $("again").addEventListener("click", () => {
    P = fresh();
    show();
  });
  show();
  const S = (...a) => new Set(a),
    ST = {
      in: { v: "in" },
      little: { v: "day", l: 0 },
      some: { v: "day", l: 1, d: S(0) },
      done: { v: "day", l: 0, d: S(0) },
      plenty: { v: "day", l: 2, d: S(0, 2) },
      explore: { v: "explore" },
      breathe: { v: "breathe", still: 1 },
      night: { v: "night", l: 0, d: S(0) },
      rest: { v: "rest" },
      me: { v: "me" },
    };
  const still = (k, w) => `<div class="dev${w ? " wf" : ""}" inert>${tpl(ST[k])}</div>`;
  for (const c of document.querySelectorAll(".fx [data-s]")) c.innerHTML = still(c.dataset.s);
  for (const c of document.querySelectorAll(".fx [data-sky]")) c.innerHTML = sky(c.dataset.sky, 0);
  const pics = (list, w) =>
    list.map(([k, t, x]) => `<figure><div class="fr">${still(k, w)}</div><figcaption><b>${t}</b>${x}</figcaption></figure>`).join("");
  $("wires").innerHTML = pics(
    [
      ["in", "Check in", "One question, big answers, nothing else to look at."],
      ["little", "A little", "One goal. The rest is a link, not a list."],
      ["plenty", "Plenty", "The full list is still here for people who want it."],
      ["explore", "Explore", "Everything optional, in one place."],
      ["night", "Evening recap", "Rewards arrive together, one time."],
      ["me", "Me", "A way out for anyone who doesn’t want the question."],
    ],
    1,
  );
  $("finals").innerHTML = pics(
    [
      ["in", "Good morning", "How much energy do you have?"],
      ["little", "A little", "One goal, and that’s enough."],
      ["some", "Some", "Three goals, in any order."],
      ["plenty", "Plenty", "The full list, with two done."],
      ["explore", "Explore", "Shops, friends, and journeys wait here."],
      ["breathe", "Breathe", "One minute of slow breathing."],
      ["night", "Evening recap", "Everything you earned, once."],
      ["rest", "Rest day", "No goals, and the streak is safe."],
    ],
    0,
  );
  // the phone beside the day changes as each part scrolls past the middle of the screen
  const pin = [...document.querySelectorAll(".fx-pin .fr")],
    part = [...document.querySelectorAll(".fx-st")];
  const watch = new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting)
          pin.forEach((p, i) => {
            const on = i === part.indexOf(e.target);
            p.classList.toggle("on", on);
            if (on) p.parentElement.style.background = p.dataset.c;
          });
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  part.forEach((p) => watch.observe(p));
  // contrast is calculated, not typed in
  const lum = (h) => {
      const c = [1, 3, 5]
        .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    },
    ratio = (a, b) => {
      const x = lum(a),
        y = lum(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
  $("cols").innerHTML = [
    ["Next step", "#14264f", "#ffd23f"],
    ["Energy tiles", "#14264f", "#8fcbff"],
    ["Done", "#ffffff", "#2458d6"],
    ["Goals", "#14264f", "#e8f3ff"],
    ["Body text", "#465676", "#ffffff"],
    ["Evening", "#ffffff", "#1b3271"],
  ]
    .map(
      ([n, f, b]) =>
        `<i style="background:${b};color:${f}"><span>${n}</span><span><u>${b} </u>Contrast ${ratio(f, b).toFixed(1)} to 1</span></i>`,
    )
    .join("");
  for (const b of document.querySelectorAll("[data-j]"))
    b.addEventListener("click", () =>
      $(b.dataset.j).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }),
    );

  // Copy email
  let t;
  $("copy").addEventListener("click", async () => {
    let msg = "Email copied";
    try {
      await navigator.clipboard.writeText($("mail").textContent);
    } catch {
      msg = "Select the address to copy";
    }
    $("copy").textContent = msg;
    clearTimeout(t);
    t = setTimeout(() => ($("copy").textContent = "Copy email"), 2200);
  });
}
