(() => {
  const themeSwitch = document.querySelector(".theme-switch");
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeSwitch.setAttribute("aria-label", dark ? "切换到浅色" : "切换到深色");
    themeSwitch
      .querySelector("use")
      .setAttribute("href", dark ? "#i-sun" : "#i-moon");
    document.querySelector('meta[name="theme-color"]').content = dark
      ? "#151111"
      : "#faf6f1";
  }
  setTheme(document.documentElement.dataset.theme);
  themeSwitch.hidden = false;
  themeSwitch.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("psivi-site-theme", next);
    } catch {}
  });

  const film = document.getElementById("feature-film");
  const coverPlay = document.querySelector(".cover-play");
  const screen = document.querySelector(".screen");

  film.controls = false;
  coverPlay.hidden = false;
  screen.classList.add("showing-poster");

  let pendingSeek;
  film.addEventListener("loadedmetadata", () => {
    if (pendingSeek !== undefined) {
      film.currentTime = pendingSeek;
      pendingSeek = undefined;
    }
  });

  function prepareFilm(startTime) {
    if (typeof startTime === "number") {
      if (film.readyState >= film.HAVE_METADATA) film.currentTime = startTime;
      else pendingSeek = startTime;
    }
    screen.classList.remove("showing-poster");
    coverPlay.hidden = true;
    film.controls = true;
  }

  function playFilm(startTime) {
    prepareFilm(startTime);
    const playback = film.play();
    if (playback)
      playback.catch(() => {
        film.controls = true;
      });
  }

  coverPlay.addEventListener("click", () => {
    playFilm();
    film.focus({ preventScroll: true });
  });
  film.addEventListener("click", () => {
    if (!film.controls) playFilm();
  });
  document
    .querySelector("[data-start-film]")
    .addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      playFilm();
    });

  const chapterBar = document.querySelector(".chapters");
  const chapters = Array.from(chapterBar.querySelectorAll("[data-seek]"));
  chapterBar.hidden = false;
  chapters.forEach((button) => {
    button.addEventListener("click", () =>
      playFilm(Number(button.dataset.seek)),
    );
  });

  function updateChapter() {
    const current = chapters.findLast(
      (button) => film.currentTime >= Number(button.dataset.seek),
    );
    chapters.forEach((button) => {
      if (button === current) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  film.addEventListener("timeupdate", updateChapter);
  film.addEventListener("seeked", updateChapter);

  // Chapter links play in place. Without scripting they reload the page at that chapter.
  document.querySelectorAll('a[href^="?chapter="]').forEach((link) => {
    const name = new URLSearchParams(link.search).get("chapter");
    const target = chapters.find((button) => button.dataset.chapter === name);
    if (!target) return;
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      screen.scrollIntoView({ block: "center" });
      playFilm(Number(target.dataset.seek));
    });
  });

  const requestedChapter = new URLSearchParams(location.search).get("chapter");
  const chapter = chapters.find(
    (button) => button.dataset.chapter === requestedChapter,
  );
  if (chapter) {
    film.preload = "metadata";
    prepareFilm(Number(chapter.dataset.seek));
    film.removeAttribute("poster");
  }

  const viewer = document.getElementById("viewer");
  const image = document.getElementById("viewer-image");
  const caption = document.getElementById("viewer-caption");
  if (typeof viewer.showModal === "function") {
    let trigger;
    document.querySelectorAll("[data-zoom]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        trigger = link;
        caption.textContent = link.dataset.caption;
        image.alt = link.querySelector("img")?.alt || link.dataset.caption;
        image.src = link.href;
        viewer.showModal();
      });
    });
    viewer
      .querySelector("button")
      .addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", (event) => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener("close", () =>
      trigger?.focus({ preventScroll: true }),
    );
  }

  async function resolveDownload() {
    const repo = "weiliang0121/psivi-releases";
    // The static links always lead to Latest, including when the public API is offline or rate-limited.
    try {
      const response = await fetch(
        "https://api.github.com/repos/" + repo + "/releases/latest",
        {
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: AbortSignal.timeout(4500),
        },
      );
      if (!response.ok) return;
      const release = await response.json();
      const tag = release.tag_name;
      if (release.draft || release.prerelease || !/^v\d+\.\d+\.\d+$/.test(tag))
        return;
      const filename = "Psivi-" + tag.slice(1) + "-arm64.dmg";
      const url =
        "https://github.com/" +
        repo +
        "/releases/download/" +
        tag +
        "/" +
        filename;
      if (
        !release.assets?.some(
          (asset) =>
            asset.name === filename && asset.browser_download_url === url,
        )
      )
        return;
      document.querySelectorAll("[data-download]").forEach((link) => {
        link.href = url;
      });
    } catch {
      // The release page lets the visitor select an installer directly.
    }
  }
  void resolveDownload();
})();
