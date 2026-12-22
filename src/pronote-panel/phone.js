// ── Phones: the header ──
// Home Assistant keeps a panel clear of the screen's edges (the status bar, a camera or a status capsule at the side) by
// padding around it. The header, the tabs and the folded bar are drawn up to the edges all the same, their content
// staying clear: the padding is measured on the element around the panel and handed to the styles as `--ph-t`, `--ph-r`
// and `--ph-l` (0 where there is none). With `phone_header: tall`, a panel under 600 px gets a 118 px header, the scene
// under the title and the buttons (`ph-tall` on the panel).
export const pronotePanelPhone = (host, choice) => {
  const around = host.parentElement;
  const style = around && typeof getComputedStyle === "function" ? getComputedStyle(around) : null;
  const px = (side) => Math.max(0, Math.round(Number.parseFloat(style?.[`padding${side}`]) || 0));
  // Not laid out yet (its first render): the page's width, until the next measure
  const width = host.clientWidth || globalThis.innerWidth || 0;
  for (const [name, side] of [["t", "Top"], ["r", "Right"], ["l", "Left"]]) host.style?.setProperty?.(`--ph-${name}`, `${px(side)}px`);
  host.toggleAttribute?.("ph-tall", choice === "tall" && width > 0 && width < 600);
};

/** Keeps the header measured: when the panel comes in, when the window changes, and on `_phone()` after a new setting. */
export const pronotePanelPhoneWatch = (Panel, choice) => {
  const { connectedCallback, disconnectedCallback } = Panel.prototype;
  Panel.prototype._phone = function () {
    pronotePanelPhone(this, choice(this));
  };
  Panel.prototype.connectedCallback = function (...args) {
    this._onPhone ??= () => this._phone();
    globalThis.addEventListener?.("resize", this._onPhone);
    this._phone();
    return connectedCallback?.apply(this, args);
  };
  Panel.prototype.disconnectedCallback = function (...args) {
    globalThis.removeEventListener?.("resize", this._onPhone);
    return disconnectedCallback?.apply(this, args);
  };
};

export const PRONOTE_PHONE_CSS = `
  .pbar { margin:calc(-1 * var(--ph-t,0px)) calc(-1 * var(--ph-r,0px)) 0 calc(-1 * var(--ph-l,0px)); }
  /* A see-through border at the sides: the row's background runs under it, no tab does. */
  .tabs.sections, .pf-fold { margin-inline:calc(-1 * var(--ph-l,0px)) calc(-1 * var(--ph-r,0px)); border-inline:0 solid transparent;
    border-left-width:var(--ph-l,0px); border-right-width:var(--ph-r,0px); }
  .pf-fold { padding-top:var(--ph-t,0px); }
  .pbar.banner { height: calc(90px + var(--ph-t,0px)); }
  .pbar .htext { top: var(--ph-t,0px); left: calc(4px + var(--ph-l,0px)); }
  .pbar .rbtns { top: calc(8px + var(--ph-t,0px)); right: calc(8px + var(--ph-r,0px)); }
  :host([ph-tall]) .pbar.banner { height: calc(118px + var(--ph-t,0px)); }
  :host([ph-tall]) .pbar .htext { bottom: 60px; right: calc(48px + var(--ph-r,0px)); }
  :host([ph-tall]) .pbar .rbtns { top: calc(12px + var(--ph-t,0px)); }
  /* The whole scene under the title and the buttons. */
  :host([ph-tall]) .pbar .hd-win { display: block; right: calc(8px + var(--ph-r,0px)); left: calc(8px + var(--ph-l,0px)); width: auto; height: 54px; overflow: visible; -webkit-mask-image: none; mask-image: none; }
  :host([ph-tall]) .pbar .hd-scene { left: 0; width: 100%; height: 100%; }
  :host([ph-tall]) .pbar .hrow { flex-direction: row; align-items: center; gap: 8px; }
  :host([ph-tall]) .pbar .hrow .sub { display: block; }
  :host([ph-tall]) .pbar .hrow .sub.closed { display: flex; }
`;
