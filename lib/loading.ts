// Each foreground operation owns one release function. Never clear other callers' work.
let pending = 0;
let frame = 0;
let visible = false;
let render: ((busy: boolean) => void) | undefined;

export function connectLoading(listener: (busy: boolean) => void) {
  render = listener;
  listener(visible);
  return () => { if (render === listener) render = undefined; };
}

export function beginLoading() {
  pending++;
  cancelAnimationFrame(frame);
  if (!visible) {
    visible = true;
    render?.(true);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--pending) return;
    // Allow the result to commit and destination effects to start their requests.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (pending) return;
        visible = false;
        render?.(false);
      });
    });
  };
}

let transition: { release: () => void; timer: number } | undefined;
let committed = "";

function finishNavigation() {
  if (!transition) return;
  clearTimeout(transition.timer);
  transition.release();
  transition = undefined;
}

function routeKey(url: URL) {
  return url.pathname + "?" + url.searchParams.toString();
}

export function navigationStarted(href: string) {
  const target = new URL(href, location.href);
  finishNavigation();
  if (target.origin !== location.origin || routeKey(target) === committed) return;
  transition = {
    release: beginLoading(),
    // A cancelled navigation may never commit. This is a safety limit only.
    timer: window.setTimeout(finishNavigation, 45000),
  };
}

export function navigationCommitted(path: string, search: string) {
  committed = path + "?" + search;
  finishNavigation();
}

export function replaceDocument(href: string) {
  navigationStarted(href);
  window.location.replace(href);
}

export function restoreDocument() {
  committed = routeKey(new URL(location.href));
  finishNavigation();
}
