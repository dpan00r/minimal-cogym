// Dev build only: hands the current style.css to the page.
chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  if (message !== "cog-css") return;
  fetch("http://127.0.0.1:5173/style.css", { cache: "no-store" })
    .then((response) => response.text())
    .then(reply, () => reply(null));
  return true;
});
