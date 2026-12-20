// The effect's canvas lies between the tile's background and its content and fades out towards the value, so the text
// stays readable: from the left in the KPI and the compact gauge tile, from the middle in the normal gauge tile.
const mask = (...m) => `-webkit-mask-image: ${m.join(", ")}; mask-image: ${m.join(", ")};`;

export const MOTION_STYLE = `
ha-card.motion { position: relative; isolation: isolate; }
canvas.fx { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; pointer-events: none; opacity: 0; transition: opacity 1s;
  ${mask("linear-gradient(90deg, rgba(0,0,0,.22) 25%, #000 68%)")} }
canvas.fx.on { opacity: 1; }
canvas.fx[data-fx="flow"] { ${mask("linear-gradient(90deg, rgba(0,0,0,.06) 35%, #000 80%)")} }
canvas.fx[data-fx="cells"] { ${mask("linear-gradient(90deg, rgba(0,0,0,.1) 42%, #000 62%)")} }
ha-card.normal canvas.fx { ${mask("radial-gradient(closest-side, rgba(0,0,0,.2) 45%, #000 100%)")} }
ha-card canvas.fx[data-fx="level"], ha-card.normal canvas.fx[data-fx="sun"] { -webkit-mask-image: none; mask-image: none; }
/* above a trend line the effect ends before the line */
ha-card.trend canvas.fx:not([data-fx="level"]) { ${mask("linear-gradient(90deg, rgba(0,0,0,.15) 25%, #000 68%)", "linear-gradient(#000 45%, transparent 75%)")}
  -webkit-mask-composite: source-in; mask-composite: intersect; }
@media (prefers-reduced-motion: no-preference) {
  .glide .kb i { transition: width .9s cubic-bezier(.22,.8,.3,1), background-color .8s; }
  .glide .kb b { transition: left .9s cubic-bezier(.22,.8,.3,1); }
  .glide .arcsvg .fill { transition: stroke-dasharray .9s cubic-bezier(.22,.8,.3,1), stroke .8s; }
  .glide .kv, .glide .gv { transition: color .8s; }
}
@media (prefers-reduced-motion: reduce) { canvas.fx { display: none; } }
`;
