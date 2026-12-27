// Called by the App Router after navigation guards, including on history traversal.
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent("portal:navigate", { detail: url }));
}
