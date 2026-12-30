/** Reports console output and errors from the practice preview to the page around it. */
const bridge = `<script>(() => {
  const send = (kind, values) => parent.postMessage({ practice: true, kind, text: values.map((value) => {
    if (typeof value === "string") return value;
    try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
  }).join(" ").slice(0, 2000) }, "*");
  for (const kind of ["log", "info", "warn", "error"]) {
    const original = console[kind].bind(console);
    console[kind] = (...values) => { original(...values); send(kind === "error" ? "error" : "log", values); };
  }
  addEventListener("error", (event) => send("error", [event.message]));
  addEventListener("unhandledrejection", (event) => send("error", [String(event.reason)]));
})();</script>`;

export const toPreview = (code: string) => `<!doctype html><meta name="viewport" content="width=device-width">${bridge}${code}`;
