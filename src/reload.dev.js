// Dev build only: swaps in style.css whenever it changes.
(() => {
  const root = document.documentElement;
  const style = document.createElement("style");
  const load = () => {
    if (document.hidden) return;
    chrome.runtime.sendMessage("cog-css", (css) => {
      if (typeof css !== "string" || css === style.textContent) return;
      style.textContent = css;
      if (!style.isConnected) root.append(style);
      window.dispatchEvent(new Event("resize"));
    });
  };
  load();
  setInterval(load, 700);
})();
