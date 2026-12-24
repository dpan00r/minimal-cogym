// Never reads the site's form fields and sends nothing anywhere.
(() => {
  const root = document.documentElement;
  const path = location.pathname;
  const planPage = path.startsWith("/service/vtp");
  const redesigned = path === "/" || path.startsWith("/user/login") || planPage;
  if (!redesigned) return;

  const store = (key, value) =>
    value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);

  const button = (label, className, onClick) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = className;
    el.textContent = label;
    el.addEventListener("click", onClick);
    return el;
  };

  const onReady = (fn) =>
    document.readyState === "loading"
      ? document.addEventListener("DOMContentLoaded", fn, { once: true })
      : fn();

  const setOriginal = (on) => {
    store("cog-original", on ? "1" : null);
    location.reload();
  };

  if (localStorage.getItem("cog-original")) {
    onReady(() => {
      const back = button("minimal", "cog-back", () => setOriginal(false));
      back.style.cssText =
        "position:fixed;left:16px;bottom:16px;z-index:99999;padding:6px 12px;border:1px solid #ccc;border-radius:999px;background:#fff;color:#111;font:13px system-ui;cursor:pointer";
      document.body.append(back);
    });
    return;
  }

  root.classList.add("cog-min");
  // Bundled with the extension, so no font server is contacted.
  const font = document.createElement("style");
  font.textContent = `@font-face { font-family: "Cog Inter"; font-weight: 100 900; font-display: swap; src: url("${chrome.runtime.getURL("inter.woff2")}") format("woff2"); }`;
  root.append(font);
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const applyTheme = () => {
    root.dataset.cogTheme = localStorage.getItem("cog-theme") ?? (systemDark.matches ? "dark" : "light");
  };
  applyTheme();
  systemDark.addEventListener("change", applyTheme);

  // Switch off the site's own stylesheet as soon as the parser adds it.
  const muteSiteCss = () => {
    for (const link of document.querySelectorAll('link[href*="/default."][rel="stylesheet"]')) {
      link.media = "not all";
    }
  };
  const observer = new MutationObserver(muteSiteCss);
  observer.observe(root, { childList: true, subtree: true });
  muteSiteCss();

  const toggleTheme = () => {
    store("cog-theme", root.dataset.cogTheme === "dark" ? "light" : "dark");
    applyTheme();
  };

  const item = (child) => {
    const li = document.createElement("li");
    li.className = "cog-item";
    li.append(child);
    return li;
  };

  // One icon family: 18px box, 1.5 stroke, round caps.
  // Parsed into nodes, because add-on review flags assigning a built string to innerHTML.
  const icon = (className, body) =>
    new DOMParser().parseFromString(
      `<svg xmlns="http://www.w3.org/2000/svg" class="cog-icon ${className}" aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
      "image/svg+xml",
    ).documentElement;

  const rays = [
    "M9 3V1.5", "M13.243 4.757l1.06-1.06", "M15 9h1.5", "M13.243 13.243l1.06 1.06",
    "M9 15v1.5", "M4.757 13.243l-1.06 1.06", "M3 9H1.5", "M4.757 4.757l-1.06-1.06",
  ];

  // Sun to moon: a masked circle bites the disc into a crescent. Motion values from dhrv.pw.
  const themeIcon = icon(
    "cog-sun",
    `<mask id="cog-bite" maskUnits="userSpaceOnUse" x="-4" y="-4" width="26" height="26">
       <rect x="-4" y="-4" width="26" height="26" fill="white" stroke="none"/>
       <circle class="cog-sun-bite" cx="13" cy="5" r="7.9" fill="black" stroke="none"/>
     </mask>
     <g class="cog-sun-rays">${rays.map((d, i) => `<path class="cog-sun-ray" style="--ray:${i}" d="${d}"/>`).join("")}</g>
     <g class="cog-sun-body"><g mask="url(#cog-bite)">
       <circle class="cog-sun-disc" cx="9" cy="9" r="3.75" fill="currentColor" stroke="none"/>
     </g></g>`,
  );
  const searchIcon = icon("", '<circle cx="8" cy="8" r="5.25"/><path d="M12 12l3.5 3.5"/>');
  const userIcon = icon("", '<circle cx="9" cy="5.75" r="3"/><path d="M3.25 15.5c.8-2.7 3-4.25 5.75-4.25s4.95 1.55 5.75 4.25"/>');

  const search = () => {
    const form = document.createElement("form");
    form.className = "cog-search";
    form.action = "/suche/";
    form.setAttribute("role", "search");
    form.innerHTML = `<input type="search" name="s" required minlength="3" autocomplete="off"
      placeholder="Suchen …" aria-label="Suche">`;
    const input = form.querySelector("input");
    const toggle = button("", "cog-search-toggle", () => {});
    toggle.append(searchIcon);
    form.append(toggle);

    const setOpen = (open, instant) => {
      form.toggleAttribute("data-instant", instant);
      form.toggleAttribute("data-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Suche starten" : "Suche öffnen");
    };
    setOpen(false, true);

    toggle.addEventListener("click", (event) => {
      const keyboard = event.detail === 0;
      if (!form.hasAttribute("data-open")) {
        setOpen(true, keyboard);
        input.focus();
      } else if (input.value) {
        form.requestSubmit();
      } else {
        setOpen(false, keyboard);
      }
    });
    // Safari does not focus a clicked button, which would close the field before the click lands.
    toggle.addEventListener("pointerdown", (event) => event.preventDefault());
    form.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false, true);
      toggle.focus();
    });
    form.addEventListener("focusout", (event) => {
      if (!form.contains(event.relatedTarget)) setOpen(false, false);
    });
    return form;
  };

  const header = () => {
    const tools = document.querySelector("#header_tools ul");
    if (!tools) return;

    const themeButton = button("", "cog-theme", toggleTheme);
    themeButton.setAttribute("aria-label", "Hell oder dunkel");
    themeButton.append(themeIcon);
    tools.querySelector("#search")?.remove();
    tools.append(item(search()), item(themeButton));

    // The site's own script opens the login or user menu from this <i data-type>, so keep it.
    const account = tools.querySelector("#user");
    const glyph = account?.querySelector("i");
    if (glyph) {
      glyph.className = "";
      glyph.replaceChildren(userIcon);
      const link = account.querySelector("a");
      link.setAttribute("aria-label", "Benutzerkonto");
      // Enter on the link would otherwise miss the <i> the site's script listens on.
      link.addEventListener("click", (event) => {
        if (event.target === link) glyph.click();
      });
      tools.append(account);
    }
  };

  // "24.12.2026 - 10.01.2027" or "15.01.2027, 11:30 - 13:00 Uhr"
  const DATE = /^(\d\d)\.(\d\d)\.(\d{4})(?:\s*-\s*(\d\d\.\d\d\.)\d{4})?(?:,\s*(.+))?$/;
  const format = (date, options) => new Intl.DateTimeFormat("de-DE", options).format(date);
  const element = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  };

  const events = () => {
    const section = document.querySelector("#events");
    if (!section) return;

    let soon = null;
    let month = "";
    for (const node of [...section.children]) {
      if (node.tagName === "H3") {
        soon = node.textContent.trim() === "Bald" ? node : null;
        continue;
      }
      const stamp = node.tagName === "P" && node.querySelector("span.bold");
      const match = stamp && stamp.textContent.trim().match(DATE);
      if (!match) continue;

      const [, day, monthNumber, year, until, detail] = match;
      const date = new Date(year, monthNumber - 1, day);
      stamp.remove();
      const title = node.textContent.replace(/^\s*:/, "").trim();

      const badge = element("time", "cog-date", "");
      badge.dateTime = `${year}-${monthNumber}-${day}`;
      badge.append(
        element("span", "cog-day", String(date.getDate())),
        element("span", "cog-month", format(date, { month: "short" })),
      );
      const meta = [format(date, { weekday: "long" }), until && `bis ${until}`, detail].filter(Boolean);
      const body = element("div", "cog-event-body", "");
      body.append(element("span", "cog-event-title", title), element("span", "cog-event-meta", meta.join(" · ")));
      node.className = "cog-event";
      node.replaceChildren(badge, body);

      const label = format(date, { month: "long", year: "numeric" });
      if (soon && label !== month) {
        month = label;
        node.before(element("h3", "", label));
        soon.hidden = true;
      }
    }

    const all = section.querySelector("a button");
    if (all) all.textContent = all.textContent.trim();
  };

  // Every slide repeats "Alle News ansehen"; one link takes the place of the heading instead.
  const news = () => {
    const slides = document.querySelector("#content_wrapper .eight_boxes");
    const heading = slides?.parentElement.querySelector("h2");
    if (!heading) return;
    for (const link of slides.querySelectorAll('a[href="/news/"]')) {
      const paragraph = link.parentElement;
      if (link.previousElementSibling?.tagName === "BR") link.previousElementSibling.remove();
      link.remove();
      if (!paragraph.textContent.trim() && !paragraph.children.length) paragraph.remove();
    }
    const all = element("a", "", "Alle News ansehen");
    all.href = "/news/";
    heading.replaceChildren(all);
  };

  const cellText = (cell) => cell.textContent.replace(/\s+/g, " ").trim();

  const entry = ({ periods, title, meta, cancelled }) => {
    const [first, last] = [periods[0], periods.at(-1)];
    const badge = element("div", "cog-date", "");
    badge.append(
      element("span", "cog-day", first === last ? first : `${first}–${last}`),
      element("span", "cog-month", "Std."),
    );
    const body = element("div", "cog-event-body", "");
    body.append(element("span", "cog-event-title", title), element("span", "cog-event-meta", meta));
    const li = element("li", cancelled ? "cog-event cog-cancelled" : "cog-event", "");
    li.append(badge, body);
    return li;
  };

  // Table "k" is the pupils' plan (one group per class), "l" the teachers' (one per teacher).
  const lessons = (table) => {
    const list = element("div", "cog-groups", "");
    for (const group of table.tBodies) {
      const name = group.querySelector("th");
      if (!name || !group.querySelector("td")) continue; // the column titles
      const rows = [];
      for (const row of group.rows) {
        const cells = [...row.querySelectorAll("td")].map(cellText);
        let period, title, meta;
        let cancelled = false;
        if (table.classList.contains("k")) {
          const [teacher, hour, substitute, room, note] = cells;
          period = hour;
          cancelled = /entfällt/i.test(note);
          title = cancelled ? "Entfällt" : [substitute, room && `Raum ${room}`].filter(Boolean).join(" · ") || note;
          meta = [teacher && `${cancelled ? "bei" : "für"} ${teacher}`, !/^entfällt$/i.test(note) && note !== title && note];
        } else {
          const [hour, className, room, note] = cells;
          period = hour;
          cancelled = /entfällt/i.test(note);
          title = [className, room && `Raum ${room}`].filter(Boolean).join(" · ") || note;
          meta = [note !== title && note];
        }
        meta = meta.filter(Boolean).join(" · ");
        const previous = rows.at(-1);
        // Double lessons become one entry.
        if (previous && previous.title === title && previous.meta === meta && Number(period) === Number(previous.periods.at(-1)) + 1) {
          previous.periods.push(period);
        } else {
          rows.push({ periods: [period], title, meta, cancelled });
        }
      }
      const ul = element("ul", "cog-lessons", "");
      ul.append(...rows.map(entry));
      const section = element("section", "cog-group", "");
      section.append(element("h3", "", cellText(name)), ul);
      list.append(section);
    }
    return list;
  };

  // Every other table (absences, rooms, supervision, notes) is a plain list.
  const facts = (table) => {
    const ul = element("ul", "cog-facts", "");
    for (const row of table.rows) {
      const [first, ...rest] = [...row.cells].map(cellText);
      if (!first) continue;
      const li = element("li", "", "");
      li.append(element("span", "cog-fact-name", first), element("span", "cog-event-meta", rest.filter(Boolean).join(" · ")));
      ul.append(li);
    }
    return ul;
  };

  const plan = () => {
    const section = document.querySelector("#content_container > section");
    // "2. Pause<br>Aula" must not read as one word.
    for (const br of section?.querySelectorAll("th br, td br") ?? []) br.replaceWith(" ");
    const heading = [...(section?.querySelectorAll("h3") ?? [])].find((h) => /^Vertretungsplan für/.test(cellText(h)));
    if (!heading) return; // logged out: the login form stays as it is
    root.classList.add("cog-plan");

    // "Mittwoch, 23.12.2026 (aktualisiert: …)" is too long for a switch.
    for (const label of section.querySelectorAll(".selection label")) {
      const day = cellText(label).match(/^(\p{L}{2})\p{L}+, (\d+)\.(\d+)\./u);
      if (day) label.textContent = `${day[1]}, ${day[2]}.${day[3]}.`;
    }

    const posted = [...section.querySelectorAll("p.seite")].find((p) => /^Aushang/.test(cellText(p)));
    const title = element("header", "cog-plan-title", "");
    title.append(element("h1", "", cellText(heading).replace(/^Vertretungsplan für /, "")));
    if (posted) {
      title.append(element("p", "cog-event-meta", cellText(posted).replace("Aushang", "Stand")));
      posted.remove();
    }
    heading.remove();
    // The teachers' view opens with a table of contents for its single day.
    for (const node of section.querySelectorAll(':scope > h1, :scope > a[href^="#"]')) node.remove();
    section.prepend(title);

    for (const table of [...section.querySelectorAll("table")]) {
      if (table.matches(".k, .l")) table.replaceWith(lessons(table));
      else if (table.matches(".X")) {
        // Shortened lessons and the like matter most, so they go first.
        const notes = facts(table);
        notes.classList.add("cog-notes");
        const label = table.previousSibling;
        if (label?.nodeType === Node.TEXT_NODE && label.textContent.trim() === "Sonstiges") label.remove();
        table.remove();
        const details = element("details", "cog-notice", "");
        details.append(element("summary", "", notes.querySelector(".cog-fact-name")?.textContent ?? "Hinweise"), notes);
        notes.firstElementChild?.remove();
        ([...section.querySelectorAll(".selection")].at(-1) ?? title).after(details);
      } else if (table.textContent.trim()) table.replaceWith(facts(table));
      else table.remove();
    }
    // The parser moves loose table text out in front of the table.
    for (const node of [...section.childNodes, ...[...section.querySelectorAll("p")].flatMap((p) => [...p.childNodes])]) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() === "Sonstiges") node.remove();
    }
  };

  const floatingPlan = () => {
    if (planPage) return;
    const link = element("a", "cog-vtp", "Vertretungsplan");
    link.href = "/service/vtp/";
    // Sticky, not fixed: it floats while scrolling and comes to rest at the footer.
    const dock = element("div", "cog-dock", "");
    dock.append(link);
    const foot = document.querySelector("#footer");
    if (foot) foot.before(dock);
    else document.body.append(dock);
  };

  // The site's close buttons are bare divs: same icon everywhere, and reachable by keyboard.
  const closeButton = (close) => {
    close.replaceChildren(icon("", '<path d="M5 5l8 8M13 5l-8 8"/>'));
    close.tabIndex = 0;
    close.setAttribute("role", "button");
    close.setAttribute("aria-label", "Schließen");
    close.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      close.click();
    });
  };

  // The site's script owns the banner and what gets stored; this only adds the exit motion.
  const cookieBanner = () => {
    const banner = document.querySelector("#cookie_notification");
    const close = banner?.querySelector("#cookie_dismiss_button");
    if (!close) return;
    closeButton(close);
    for (const control of [close, banner.querySelector("#cookie_accept_button")]) {
      control?.addEventListener("click", () => banner.setAttribute("data-closing", ""));
    }
  };

  const edges = () => {
    for (const side of ["top", "bottom"]) {
      const edge = element("div", `cog-edge cog-edge-${side}`, "");
      edge.setAttribute("aria-hidden", "true");
      document.body.append(edge);
    }
  };

  const footer = () => {
    const list = document.querySelector('#footer a[href="/ueber/impressum/"]')?.closest("ul");
    list?.append(item(button("Original", "cog-original", () => setOriginal(true))));
  };

  onReady(() => {
    muteSiteCss();
    observer.disconnect();
    header();
    news();
    events();
    if (planPage) plan();
    floatingPlan();
    edges();
    footer();
    cookieBanner();
    document.querySelectorAll(".window_wrapper .window_close").forEach(closeButton);
    document.querySelector("#search_string")?.setAttribute("placeholder", "Suchen (mind. 3 Zeichen)");
  });
})();
