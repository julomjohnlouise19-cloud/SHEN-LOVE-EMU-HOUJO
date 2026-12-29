const paths: Record<string, string> = {
  letters:
    '<path d="M4 4h11q2 0 2 2v6q0 2-2 2H9l-5 4v-4q-2 0-2-2V6q0-2 2-2Zm15 5h1q2 0 2 2v6q0 2-2 2v3l-4-3h-6"/>',
  cardMail:
    '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 8 7q1 1 2 0l8-7M3 18l6-6m12 6-6-6"/>',
  postcard:
    '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 16 5-6 5 6m1-8h5m-5 4h5m-3 4h3"/>',
  deliver: '<path d="m3 3 18 9-18 9 3-9-3-9Zm3 9h15"/>',
  logout:
    '<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m5-13 5 5-5 5m5-5H9"/>',
  returnArrow: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  options: '<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  resize: '<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  bullets:
    '<path d="M9 5h12M9 12h12M9 19h12"/><circle cx="4" cy="5" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="19" r="1"/>',
  numbered:
    '<path d="M10 6h11M10 12h11M10 18h11M3 5l2-1v5m-2 6c0-3 5-3 4 0l-4 4h4"/>',
  picture:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 5-6 4 5"/>',
  undo: '<path d="m9 5-6 6 6 6m-6-6h12q6 0 6 8"/>',
  redo: '<path d="m15 5 6 6-6 6m6-6H9q-6 0-6 8"/>',
  seedling:
    '<path d="M12 18v-6C12 5 6 4 3 4q0 10 9 9m0-2q0-9 9-9-1 9-9 9Z" fill="var(--lab-soft)"/><path d="m7 8 5 5 5-7M4 21q8-9 16 0Z" fill="var(--lab-peach)"/>',
  solution:
    '<path d="M8 3h8M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3" fill="var(--lab-blue)"/><path d="M8 13q3 2 8 0l4 6q1 2-2 2H6q-3 0-2-2Z" fill="var(--lab-yellow)"/><path d="M9 18h.2M14 16h.2M12 8h.2"/><circle cx="19.5" cy="7" r="1.5" fill="var(--lab-peach)"/>',
  magnet:
    '<g transform="rotate(32 12 12)"><path d="M4 5h5v8a3 3 0 0 0 6 0V5h5v8a8 8 0 0 1-16 0Z" fill="var(--lab-peach)"/><path d="M4 5h5v4H4zm11 0h5v4h-5z" fill="var(--lab-blue)"/></g><path d="m13 1-2 2h2l-2 2M4 6H1m4-2L3 2"/>',
  saturn:
    '<circle cx="12" cy="12" r="8" fill="var(--lab-yellow)"/><path d="M4 12c-8 7 1 7 9 3s14-11 6-9M6 9q4-1 7-4m-1 13q4-1 7-4M3 3h3M4.5 1.5v3M20 18v3m-1.5-1.5h3"/>',
  dailyGoal:
    '<circle cx="12" cy="12" r="9.5" fill="var(--lab-blue)"/><circle cx="12" cy="12" r="6" fill="var(--lab-surface)"/><path d="m9 12 2 2 4-4"/>',
  streak:
    '<path d="M13 2c2 6-4 8-1 11 2-1 3-3 3-5 3 2 5 5 4 9a7.5 7.5 0 0 1-14-1c-.7-3 0-6 2-8 0 2 .4 3 1 4C8 8 12 7 13 2Z" fill="var(--lab-peach)"/><path d="M12 15q-5 5 0 7 5-2 0-7Z" fill="var(--lab-yellow)"/>',
  camera:
    '<path d="M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/><path d="M18 9h1"/>',
  pencil: '<path d="m3 21 1-6L16 3q2-2 4 0t0 4L8 19Zm10-15 5 5M4 15l4 4"/>',
  microscope:
    '<path d="m10 2 6 3-5 10-6-3Zm-3 11-1 3 2 1 2-3m-6 4h10m-3 0v3M4 22h16m-5-14a7 7 0 0 1 1 13" fill="var(--lab-surface)"/><circle cx="14" cy="9" r="2" fill="var(--lab-yellow)"/>',

  labhome:
    '<path d="M2 10 12 2l10 8M4 9v10q0 2 2 2h12q2 0 2-2V9"/><path d="M10 9h4m-3 0v4l-3 5h8l-3-5V9" fill="var(--lab-yellow)"/>',
  coast:
    '<path d="M2 20q3-2 5 0t5 0 5 0 5 0M4 16q7-6 16 0Z" fill="var(--lab-yellow)"/><path d="M9 13q4-4 1-8M4 9q0-5 6-4 0-4-6-2m6 2q3-5 7-1-5 0-7 1 4 0 5 5"/><circle cx="19" cy="9" r="2" fill="var(--lab-peach)"/>',
  library:
    '<rect x="3" y="5" width="5" height="16" rx="1" fill="var(--lab-blue)"/><rect x="8" y="2" width="5" height="19" rx="1"/><path d="M14 6l4-1 4 15-4 1Z" fill="var(--lab-peach)"/><path d="M4 9h3m3 8h1m6-2 3-1"/>',
  classmates:
    '<circle cx="9" cy="7.5" r="4" fill="var(--lab-peach)"/><path d="M2 20q0-7 7-7t7 7Zm13-16a4 4 0 0 1 0 8m2 2q5 0 5 6h-3"/>',

  moonlight:
    '<path d="M20 14a8 8 0 0 1-10-10A9 9 0 1 0 20 14Z"/><path d="m18 2 .8 2.2L21 5l-2.2.8L18 8l-.8-2.2L15 5l2.2-.8Z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M12 14h2M7 18h2M12 18h2"/>',
  connections:
    '<rect x="2" y="3" width="7" height="7" rx="2"/><rect x="15" y="14" width="7" height="7" rx="2"/><path d="M9 6h4a5 5 0 0 1 5 5v3M6 10v3a5 5 0 0 0 5 5h4"/>',
  wordgrid:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18M6 6l12 12"/>',
  cards:
    '<rect x="7" y="6" width="14" height="16" rx="2"/><path d="M16 3H5a2 2 0 0 0-2 2v12M11 11h6M11 15h4"/>',
  bulb: '<path d="M9 18h6M9 21h6M8 14a7 7 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4Z"/>',
  volume:
    '<path d="M4 9h4l5-5v16l-5-5H4ZM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>',
  muted: '<path d="M4 9h4l5-5v16l-5-5H4ZM17 9l5 6M22 9l-5 6"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  island: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
  box: '<path d="M4 8h16v13H4zM3 3h18v5H3zM9 12h6"/>',
  notebook:
    '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12 8h5M12 12h4"/>',
  shop: '<path d="M3 9h18l-2-6H5zM4 9v12h16V9M9 21v-7h6v7M8 3v6M16 3v6"/>',
  spin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="m12 3 0 7m0 4v7M3 12h7m4 0h7M5.6 5.6l5 5m3 3 4.8 4.8M5.6 18.4l5-5m3-3 4.8-4.8"/>',
  trophy:
    '<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4M12 15v6M7 21h10"/>',
  flame:
    '<path d="M13 2c2 7-5 8-3 12 2 0 4-2 4-4 4 3 5 5 4 8a7 7 0 0 1-12-1c-2-6 5-7 7-15Z"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  arrowup: '<path d="M5 19 19 5M5 5h14v14"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  check: '<path d="m5 12 4 4L20 5"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z"/>',
  sparkles: '<path d="m12 2 2 7 7 3-7 2-2 8-3-8-7-2 7-3zM21 2v4m-2-2h4"/>',
  bell: '<path d="M5 10a7 7 0 0 1 14 0v6l2 2H3l2-2zM9 21h6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="m12 6 2 4 4 1-3 3 .5 4-3.5-2-3.5 2 .5-4-3-3 4-1z"/>',
  flask:
    '<path d="M8 3h8M10 3v7L4 19a1.4 1.4 0 0 0 1 2h14a1.4 1.4 0 0 0 1-2l-6-9V3M7 15h10"/><circle cx="11" cy="17" r=".5"/>',
  sprout:
    '<path d="M12 21v-9M12 14C4 14 3 8 4 4c6 0 9 4 8 10ZM12 11c0-5 3-8 8-8 1 5-2 9-8 9"/>',
  planet:
    '<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="12" ry="4" transform="rotate(-25 12 12)"/>',
  atom: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1"/>',
  cat: '<path d="M4 12 3 3l7 4h4l7-4-1 9c4 13-20 13-16 0Z"/><path d="M8 12v1m8-1v1m-5 3 1 1 1-1M3 15l4 1m10 0 4-1"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  lock: '<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v3"/>',
  haha: '<circle cx="12" cy="12" r="10"/><path d="m6 10 2-2 2 2m4 0 2-2 2 2M7 13h10a5 5 0 0 1-10 0Z"/>',
  wow: '<circle cx="12" cy="12" r="10"/><path d="M8 8v2m8-2v2"/><ellipse cx="12" cy="15.5" rx="2.5" ry="3"/>',
  like: '<path d="M3 10h4v11H3zM7 11c3-2 4-5 5-9 3 0 4 2 3 7h4a2 2 0 0 1 2 2l-2 8a2 2 0 0 1-2 2H7"/>',
  heart: '<path d="M12 21 3 12a6 6 0 0 1 9-8 6 6 0 0 1 9 8Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  settings:
    '<path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 3-1 3 1 4-2v-4l2-2-2-4-3-1-1-3z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  edit: '<path d="m15 3 6 6-11 11-7 1 1-7zM12 6l6 6"/>',
};
// Only static, source-controlled strings enter this helper. User text uses textContent via h().
function svg(markup: string, className: string, label?: string): SVGSVGElement {
  const template = document.createElement("template");
  template.innerHTML = markup;
  const el = template.content.firstElementChild as unknown as SVGSVGElement;
  el.setAttribute("class", className);
  if (label) {
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", label);
  } else {
    el.setAttribute("aria-hidden", "true");
  }
  return el;
}
// The reading library passes only diagrams generated from source-controlled shapes.
export function readingSvg(markup: string, label: string) {
  return themeScienceDrawing(svg(markup, "science-illustration", label));
}
function themeScienceDrawing(drawing: SVGSVGElement) {
  for (const shape of drawing.querySelectorAll<SVGElement>(
    "[fill], [stroke]",
  )) {
    if (shape.tagName.toLowerCase() === "text") continue;
    for (const attribute of ["fill", "stroke"]) {
      const value = shape.getAttribute(attribute);
      if (
        value &&
        !["none", "currentColor", "transparent"].includes(value) &&
        CSS.supports("color", value)
      ) {
        shape.style.setProperty(`--science-original-${attribute}`, value);
        shape.setAttribute(`data-science-${attribute}`, "");
      }
    }
  }
  return drawing;
}
export function icon(name: string, size = 20) {
  const el = svg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[name] ?? paths.flask}</svg>`,
    "icon",
  );
  el.dataset.icon = name;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  return el;
}
const face =
  '<circle cx="88" cy="105" r="4" fill="#465341"/><circle cx="113" cy="105" r="4" fill="#465341"/><path d="M96 114q5 5 10 0" fill="none" stroke="#465341" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="77" cy="112" rx="7" ry="4" fill="#efa899"/><ellipse cx="124" cy="112" rx="7" ry="4" fill="#efa899"/>';
const mascotArt: Record<string, string> = {
  apple: `<path d="M100 64C58 27 30 76 52 122q22 44 48 26 27 18 49-26 22-46-18-68-16-9-31 10Z" fill="#dfab99" stroke="#8b6b53" stroke-width="3"/><path d="M100 64q-1-25 12-37" fill="none" stroke="#8b6b53" stroke-width="5" stroke-linecap="round"/><path d="M105 42q-29 1-28-24 26-1 28 24Z" fill="#afc58b" stroke="#73825e" stroke-width="2"/>${face}<path d="m55 112-15 6m107-6 15 6M80 151l-6 11m46-11 6 11" stroke="#8b6b53" stroke-width="3" stroke-linecap="round"/>`,
  sprout: `<path d="M100 90V55" fill="none" stroke="#647f47" stroke-width="6"/><path d="M100 67Q56 74 55 32q40-5 45 35Z" fill="#8db770" stroke="#617e4b" stroke-width="3"/><path d="M101 60q-1-41 42-39 4 37-42 39Z" fill="#b1cd87" stroke="#617e4b" stroke-width="3"/><path d="M60 83q40-9 80 0l-10 59q-30 21-60 0Z" fill="#fcf8e8" stroke="#647354" stroke-width="3"/><path d="M60 83q40-12 80 0v13q-40 10-80 0Z" fill="#e4d3b4" stroke="#647354" stroke-width="3"/>${face}<path d="M54 109q-19-7-16 9m108-9q19-7 16 9M81 153l-6 11m43-11 6 11" stroke="#647354" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  flask: `<path d="M80 35h40M86 35v37l-36 65q-8 16 8 18h84q16-2 8-18l-36-65V35" stroke="#696b45" stroke-width="3.5" fill="#fffcdf" stroke-linecap="round"/><path d="m69 105-19 34q-4 13 11 13h78q15-1 10-13l-19-34q-30-9-61 0Z" fill="#e7be54"/><path d="M75 51h13m25 1h12" stroke="#696b45" stroke-width="2"/><circle cx="81" cy="26" r="5" fill="#f6d66e"/><circle cx="121" cy="12" r="7" fill="#ffebb0"/>${face}<path d="m53 119-17-4m111 4 17-4M77 157l-6 10m52-10 6 10" stroke="#696b45" stroke-width="3" stroke-linecap="round"/>`,
  atom: `<ellipse cx="100" cy="94" rx="78" ry="28" fill="none" stroke="#c3896f" stroke-width="3" transform="rotate(-30 100 94)"/><ellipse cx="100" cy="94" rx="78" ry="28" fill="none" stroke="#c3896f" stroke-width="3" transform="rotate(35 100 94)"/><path d="m99 40 17 32 36 6-26 28 4 37-31-17-33 17 7-38-27-25 36-7Z" fill="#ffe0b0" stroke="#9a6b53" stroke-width="3" stroke-linejoin="round"/>${face}<circle cx="31" cy="74" r="8" fill="#c57961" stroke="#9a6b53" stroke-width="2"/><circle cx="168" cy="65" r="7" fill="#f4b994" stroke="#9a6b53" stroke-width="2"/>`,
  planet: `<circle cx="100" cy="90" r="57" fill="#b5d8d6" stroke="#557d7b" stroke-width="3"/><path d="m69 49 19 9 5 17-14 13-7 18-20-4M121 39l-6 25 19 10 17 6M102 120l12 2 11 20" fill="#e3eac1" stroke="#72978a" stroke-width="2"/><path d="M45 72C-5 118 47 142 113 119s84-55 46-53" fill="none" stroke="#6e9691" stroke-width="10"/><path d="M45 72C-5 118 47 142 113 119s84-55 46-53" fill="none" stroke="#f4e4ad" stroke-width="6"/>${face}<path d="m150 21 3 7 7 1-5 5 1 7-6-3-7 3 2-7-5-5 7-1Z" fill="#e9cf70"/>`,
  cat: `<path d="m58 74-2-43 36 24h20l35-24-3 45q25 66-43 72-66-3-43-74Z" fill="#f7e1ba" stroke="#79644c" stroke-width="3" stroke-linejoin="round"/><path d="m64 45 18 15-16 6m71-21-18 15 16 6" fill="#e5ae99"/><path d="m91 58 4 17m12-17-3 17M59 100l13 3m60 0 13-3M60 116l13-3m59 0 13 3" fill="none" stroke="#bd966a" stroke-width="4" stroke-linecap="round"/>${face}<path d="M83 136q-25 33-28 9m62-5q25 24 33 0" fill="none" stroke="#79644c" stroke-width="3"/><path d="M75 78h52v19H75Z" fill="#d7e6d0" stroke="#647961" stroke-width="2" rx="8"/><path d="M100 79v17" stroke="#647961" stroke-width="2"/>`,
  pudding: `<path d="m63 75 13-32h49l15 32 9 62q-47 27-97 0Z" fill="#f5d776" stroke="#907849" stroke-width="3"/><path d="M63 75q17 9 24-1 15 14 25 0 14 8 28 1l-15-32H76Z" fill="#bf8d61" stroke="#907849" stroke-width="3"/><ellipse cx="100" cy="142" rx="62" ry="11" fill="#fdf9e9" stroke="#907849" stroke-width="3"/>${face}<path d="M100 40c-17-15-1-30 8-15 14-8 22 9 6 16" fill="#fff7e7" stroke="#907849" stroke-width="2"/><circle cx="102" cy="22" r="8" fill="#d88e77"/>`,
};
export function mascot(name: string, className = "", label?: string) {
  return svg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180">${mascotArt[name] ?? mascotArt.cat}</svg>`,
    `mascot ${className}`,
    label,
  );
}
const diagramArt: Record<string, string> = {
  // Animal cell model. Inner folds distinguish mitochondria from vesicles.
  cell: `
    <path d="M25 109C21 55 88 15 151 17c67 2 146 31 144 91-2 60-69 87-143 84-62-2-124-30-127-83Z" fill="#deebd2" stroke="#387660" stroke-width="4"/>
    <path d="M31 108C27 58 91 21 151 23c64 2 140 29 138 85-2 56-66 81-137 78-59-2-118-29-121-78Z" stroke="#589078" stroke-width="1.5"/>
    <ellipse cx="139" cy="99" rx="43" ry="39" fill="#d5c3e2" stroke="#725a88" stroke-width="3"/>
    <ellipse cx="139" cy="99" rx="38" ry="34" stroke="#977da9" stroke-width="1.5"/>
    <path d="M110 99q6-22 15-13t-5 22q-6 14 12 11t9-9M147 79q16-10 13 6t9 12m-6 9q-10 18-16 11" stroke="#9073a4"/>
    <circle cx="141" cy="94" r="12" fill="#9573b1" stroke="#725a88"/>
    <g fill="#f2bc82" stroke="#9c5833">
      <path d="M55 88c6-19 24-34 34-24 10 10-7 15-14 30s-26 13-20-6Z"/>
      <path d="M183 146c5-17 21 1 32-2 19-4 22 16 5 20s-41-4-37-18Z"/>
      <path d="M207 53c12-9 46 15 42 26-7 16-21-6-33-9-9-2-16-11-9-17Z"/>
      <path d="m60 96 9-5-6-9 12 1-1-12 10 3m106 71 4 10 8-8 6 12 9-11 5 10m-9-92 5-10 5 15 9-8 1 14 10-4" fill="none"/>
    </g>
    <path d="M178 65q21 14 12 43t-29 36m26-82q23 20 11 50t-33 40M112 142q-33-6-26-48m18 54q-26-6-25-33" stroke="#468b87" stroke-width="4"/>
    <path d="M220 98q9 26 33 22m-26-25q11 22 29 19m-22-20q9 15 26 13" stroke="#b88942" stroke-width="4"/>
    <g fill="#81b1ac" stroke="#427474"><circle cx="64" cy="121" r="9"/><circle cx="247" cy="137" r="6"/><circle cx="126" cy="161" r="8"/><circle cx="166" cy="44" r="6"/></g>
    <path d="M175 53h.5m9 0h.5m12 13h.5m9 11h.5m2 11h.5m-1 12h.5m-4 15h.5m-7 12h.5M85 143h.5m11 10h.5m45 16h.5m10-8h.5m-43-107h.5m7-6h.5m10 3h.5" stroke="#486b68" stroke-width="4"/>
  `,
  plant:
    '<rect x="37" y="22" width="246" height="156" rx="18" fill="#e0eac9"/><rect x="47" y="32" width="226" height="136" rx="13"/><ellipse cx="168" cy="100" rx="66" ry="49" fill="#f5f4db"/><circle cx="76" cy="80" r="20" fill="#d6c6df"/><ellipse cx="239" cy="67" rx="21" ry="12" fill="#a9c581"/><ellipse cx="77" cy="139" rx="21" ry="12" fill="#a9c581"/>',
  punnett:
    '<rect x="92" y="56" width="136" height="120" fill="#f2e8d1"/><path d="M160 56v120M92 116h136"/><text x="117" y="39">A</text><text x="187" y="39">a</text><text x="60" y="96">A</text><text x="60" y="153">a</text><text x="108" y="98">AA</text><text x="179" y="98">Aa</text><text x="108" y="154">Aa</text><text x="179" y="154">aa</text>',
  wave: '<path d="M30 105h260" stroke-dasharray="5 5"/><path d="M30 105q32-100 64 0t64 0 64 0 64 0" stroke-width="4"/><path d="M62 35h128m-128-5v10m128-10v10M208 55v50m-5-50h10m-10 50h10"/><text x="90" y="25" font-size="13">wavelength</text><text x="218" y="80" font-size="12">amplitude</text>',
  circuit:
    '<path d="M55 100V40h210v120H55v-40M35 100h40m-30 20h20M170 40h-35"/><rect x="130" y="27" width="65" height="26" fill="#f0db93"/><circle cx="265" cy="102" r="25" fill="#fff1b5"/><path d="m248 85 34 34m0-34-34 34"/>',
  parallel:
    '<path d="M40 90V25h240v150H40v-65M25 90h30m-20 20h10M95 25v150M215 25v150"/><rect x="80" y="65" width="30" height="65" fill="#f0db93"/><rect x="200" y="65" width="30" height="65" fill="#cddfb7"/>',
  distance:
    '<path d="M55 25v145h225"/><path d="m60 164 50-40 50-35 50-38 55-30" stroke-width="4" stroke="#8ca86a"/><text x="140" y="195" font-size="13">time (s)</text><text x="10" y="20" font-size="13">distance (m)</text><path d="M110 25v145m50-145v145m50-145v145M55 120h225M55 70h225" opacity=".15"/>',
  graph:
    '<path d="M55 25v145h225"/><path d="M85 170V120h35v50m25 0V70h35v100m25 0V40h35v130" fill="#cbdcb3"/><text x="80" y="192" font-size="14">A</text><text x="150" y="192" font-size="14">B</text><text x="210" y="192" font-size="14">C</text>',
  plates:
    '<path d="M30 100h115l15-24 15 24h115v65H30Z" fill="#dfc7a4"/><path d="m145 100-28 65m58-65 28 65"/><path d="M60 70h65m-15-10 15 10-15 10m150-10h-65m15-10-15 10 15 10"/><path d="M160 175v-50m-10 12 10-12 10 12" stroke="#c58465"/>',
  volcano:
    '<path d="m25 165 80-62 37-66h36l38 66 80 62Z" fill="#c7d8b0"/><path d="m117 81 25-44h36l25 44-23-10-21 10-20-10Z" fill="#f2ecdb"/><path d="M160 160V77m0 65-40-20m40 8 40-20" stroke="#d68b6c" stroke-width="9"/><ellipse cx="160" cy="167" rx="30" ry="14" fill="#d68b6c"/>',
  earth:
    '<circle cx="160" cy="100" r="80" fill="#bbd4cc"/><path d="M160 20a80 80 0 0 1 0 160Z" fill="#ddad83"/><path d="M160 38a62 62 0 0 1 0 124Z" fill="#edce92"/><path d="M160 67a33 33 0 0 1 0 66Z" fill="#f7eab9"/>',
  water:
    '<path d="M20 154q30-20 60 0t60 0 60 0 60 0 40 0v32H20Z" fill="#bddcd9"/><path d="m45 140 35-50 37 50m83 0 40-65 55 65" fill="#d2dfbb"/><path d="M91 55q-10-20 13-22 10-25 30-4 30-9 30 19Z" fill="#f7f6eb"/><path d="m165 45 55 20m-9-9 9 9-12 3M60 110V67m-8 12 8-12 8 12M145 74l-10 29m35-25-9 26"/>',
  solar:
    '<circle cx="160" cy="100" r="28" fill="#f2d47c"/><ellipse cx="160" cy="100" rx="62" ry="40"/><ellipse cx="160" cy="100" rx="100" ry="65"/><ellipse cx="160" cy="100" rx="140" ry="87"/><circle cx="98" cy="100" r="9" fill="#e1ad8e"/><circle cx="238" cy="140" r="13" fill="#b9d1bf"/><circle cx="144" cy="15" r="11" fill="#c8b9d6"/>',
  moon: '<circle cx="45" cy="100" r="25" fill="#6e796d"/><circle cx="122" cy="100" r="25" fill="#6e796d"/><path d="M122 75a25 25 0 0 1 0 50Z" fill="#f4e8ba"/><circle cx="200" cy="100" r="25" fill="#f4e8ba"/><circle cx="277" cy="100" r="25" fill="#6e796d"/><path d="M277 75a25 25 0 0 0 0 50Z" fill="#f4e8ba"/>',
  seasons:
    '<ellipse cx="160" cy="110" rx="136" ry="55"/><circle cx="160" cy="110" r="25" fill="#f2d47c"/><circle cx="40" cy="92" r="24" fill="#b9d8d0"/><circle cx="282" cy="128" r="24" fill="#b9d8d0"/><path d="m25 128 30-72m210 108 32-75"/><path d="M90 94h32m76 29h32" stroke-dasharray="5 4"/>',
  ph: '<rect x="20" y="75" width="56" height="32" fill="#e9a598"/><rect x="76" y="75" width="56" height="32" fill="#efd18b"/><rect x="132" y="75" width="56" height="32" fill="#c8d8ac"/><rect x="188" y="75" width="56" height="32" fill="#bdd9d7"/><rect x="244" y="75" width="56" height="32" fill="#c6b4d6"/><text x="23" y="139" font-size="17">0 · acidic</text><text x="145" y="139" font-size="17">7</text><text x="225" y="139" font-size="17">basic · 14</text>',
  atom: '<circle cx="160" cy="100" r="65"/><circle cx="160" cy="100" r="35"/><circle cx="152" cy="100" r="11" fill="#dba591"/><circle cx="170" cy="100" r="11" fill="#d8c889"/><circle cx="160" cy="65" r="6" fill="#8ba57d"/><circle cx="160" cy="135" r="6" fill="#8ba57d"/><circle cx="95" cy="100" r="6" fill="#8ba57d"/>',
  lens: '<path d="M20 100h280" stroke-dasharray="5 5"/><path d="M160 20q-35 80 0 160 35-80 0-160Z" fill="#d5e6df"/><path d="M25 50h135l130 100M25 150h135L290 50" stroke="#bd8c60"/>',
  forces:
    '<path d="M25 160h270M70 160l190-95v95" fill="#dfd6bd"/><path d="m135 128-16-31 33-17 16 31Z" fill="#b4c99d"/><path d="M144 98V45m-8 12 8-12 8 12M147 111l57-28m-15-1 15 1-7 12"/>',
  body: '<circle cx="160" cy="35" r="20" fill="#f0d9bd"/><path d="M140 57h40l25 59-23 8-8 59h-28l-8-59-23-8Z" fill="#f6ebd7"/><path d="M160 75v26m-1-3q-43-35-24 14m26-14q43-35 24 14" stroke="#d59b90" stroke-width="4"/><path d="M150 123q45 0 16 15t1 18" stroke="#a8b88a" stroke-width="5"/>',
  foodweb:
    '<circle cx="50" cy="147" r="22" fill="#c1d6a7"/><circle cx="160" cy="100" r="22" fill="#f3d58b"/><circle cx="270" cy="53" r="22" fill="#c9bad7"/><path d="m76 137 58-26m-15-2 15 2-6 12m62-22 56-28m-15-1 15 1-6 12"/><text x="23" y="188" font-size="13">plant</text><text x="134" y="145" font-size="13">insect</text><text x="250" y="100" font-size="13">bird</text>',
  beakers:
    '<path d="M40 35v125h85V35m-95 0h105M195 35v125h85V35m-95 0h105"/><path d="M42 90h81v68H42Z" fill="#d1dfb9"/><path d="M197 70h81v88h-81Z" fill="#edce92"/><circle cx="76" cy="126" r="5"/><circle cx="97" cy="114" r="5"/><circle cx="223" cy="94" r="5"/><circle cx="249" cy="132" r="5"/>',
  tree: `
    <path d="M160 78v26H77v29m83-29h83v29" stroke-width="4"/>
    <rect x="79" y="22" width="162" height="56" rx="16" fill="#f9e0b6"/>
    <rect x="10" y="133" width="134" height="56" rx="16" fill="#c1e0d7"/>
    <rect x="176" y="133" width="134" height="56" rx="16" fill="#f6c9ad"/>
    <g font-size="20" text-anchor="middle" stroke="none" fill="#294539">
      <text x="160" y="57">Mammals</text>
      <text x="77" y="168">Primates</text>
      <text x="243" y="168">Carnivorans</text>
    </g>`,
  molecule: `
    <path d="M76 148 160 83 244 148" stroke-width="14"/>
    <circle cx="160" cy="83" r="55" fill="#eea080"/>
    <circle cx="76" cy="148" r="32" fill="#fff9e8"/>
    <circle cx="244" cy="148" r="32" fill="#fff9e8"/>
    <g font-size="30" font-weight="bold" text-anchor="middle" stroke="none" fill="#294539">
      <text x="160" y="94">O</text><text x="76" y="159">H</text><text x="244" y="159">H</text>
    </g>`,
  reaction: `
    <g fill="#eca785">
      <circle cx="46" cy="60" r="23"/><circle cx="92" cy="60" r="23"/>
      <circle cx="226" cy="60" r="23"/><circle cx="226" cy="150" r="23"/>
    </g>
    <g fill="#9bcac1">
      <circle cx="46" cy="150" r="23"/><circle cx="92" cy="150" r="23"/>
      <circle cx="272" cy="60" r="23"/><circle cx="272" cy="150" r="23"/>
    </g>
    <path d="M69 94v22m-11-11h22m53 0h54m-15-15 15 15-15 15" stroke-width="5"/>`,
  gas: `
    <rect x="18" y="31" width="128" height="148" rx="16" fill="#f8efda"/>
    <rect x="174" y="31" width="128" height="148" rx="16" fill="#f8efda"/>
    <g fill="#78b6ad">
      <circle cx="52" cy="63" r="10"/><circle cx="118" cy="90" r="10"/>
      <circle cx="65" cy="123" r="10"/><circle cx="103" cy="152" r="10"/>
      <circle cx="198" cy="67" r="10"/><circle cx="246" cy="56" r="10"/>
      <circle cx="278" cy="84" r="10"/><circle cx="225" cy="99" r="10"/>
      <circle cx="200" cy="132" r="10"/><circle cx="238" cy="155" r="10"/>
      <circle cx="278" cy="144" r="10"/><circle cx="256" cy="117" r="10"/>
    </g>`,
  ramp: `
    <path d="M25 176h256V70Z" fill="#edc489"/>
    <path d="M261 176v-20h20"/>
    <circle cx="69" cy="127" r="28" fill="#8fbdb2"/>
    <circle cx="252" cy="51" r="28" stroke-dasharray="5 6"/>
    <path d="M117 107 201 72m-22-8 22 8-8 22" stroke-width="4"/>`,
  weather: `
    <circle cx="103" cy="74" r="34" fill="#f0c762"/>
    <path d="M103 13v12M42 74h12M59 30l9 9m79-9-9 9M59 118l9-9" stroke-width="4"/>
    <path d="M112 138a29 29 0 0 1-5-58 37 37 0 0 1 42-28 46 46 0 0 1 83 28 29 29 0 0 1 5 58Z" fill="#fffaf0"/>
    <path d="m119 155-10 19m48-19-16 31m55-31-10 19m48-19-16 31" stroke="#4f879a" stroke-width="8"/>`,
  lab: `
    <rect x="60" y="28" width="178" height="157" rx="16" fill="#fff9e7"/>
    <rect x="105" y="16" width="88" height="25" rx="8" fill="#b6d6cc"/>
    <path d="M88 76h16v16H88zm0 36h16v16H88zm0 36h16v16H88zM125 84h78m-78 36h59m-59 36h44"/>
    <path d="m87 78 9 10 16-23m-25 49 9 10 16-23" stroke="#38725a" stroke-width="5"/>
    <path d="m215 142 46-88 22 12-46 88-24 19Z" fill="#f2c475"/>
    <path d="m215 142 22 12-24 19Z" fill="#f1ddc4"/><path d="m261 54 7-13 22 12-7 13Z" fill="#e9a691"/>`,
  measure: `
    <rect x="14" y="80" width="292" height="90" rx="8" fill="#f5d492"/>
    <path d="M40 80v38M88 80v38m48-38v38m48-38v38m48-38v38m48-38v38M64 80v19m48-19v19m48-19v19m48-19v19m48-19v19"/>
    <g font-size="21" text-anchor="middle" stroke="none" fill="#294539">
      <text x="40" y="149">0</text><text x="88" y="149">1</text><text x="136" y="149">2</text>
      <text x="184" y="149">3</text><text x="232" y="149">4</text><text x="280" y="149">5</text>
      <text x="276" y="58">cm</text>
    </g><rect x="40" y="42" width="168" height="25" rx="4" fill="#94c2b8"/>`,
};
diagramArt.convergent =
  '<path d="M20 90h120l25 22 90 60H20Z" fill="#e0c4a1"/><path d="M300 75H175l-20 26 75 71h70Z" fill="#bdcda4"/><path d="m40 55 80 0m-12-9 12 9-12 9m170-24h-70m12-9-12 9 12 9M165 101l75 62"/><path d="m215 76 22-36 22 36" fill="#d3af8d"/>';
diagramArt.transform =
  '<path d="M25 45h125v120H25Z" fill="#cedcb7"/><path d="M165 45h125v120H165Z" fill="#e4cca5"/><path d="M155 25v155" stroke-dasharray="5 4"/><path d="M110 65v75m-10-12 10 12 10-12M205 145V70m-10 12 10-12 10 12"/><path d="M25 90h125m15 30h125" stroke="#b38567" stroke-width="5"/>';
diagramArt.velocity =
  '<path d="M55 25v145h225"/><path d="M60 145 260 45" stroke="#8da76e" stroke-width="4"/><text x="10" y="20" font-size="13">velocity (m/s)</text><text x="150" y="198" font-size="13">time (s)</text><path d="M60 145h200V45Z" fill="#d9e4c2" opacity=".3"/>';
diagramArt.digestive =
  '<circle cx="160" cy="25" r="18" fill="#efdbc2"/><path d="M140 46h40l20 95-20 39h-40l-20-39Z" fill="#f7eddc"/><path d="M160 39v45q40-8 28 23-9 16-30 6" stroke="#b89676" stroke-width="7"/><path d="M144 118q45 0 20 16t2 16-12 12" stroke="#a5b58b" stroke-width="7"/><path d="M138 119v45h45v-45" stroke="#c5a68c" stroke-width="5"/>';
diagramArt.circulatory =
  '<path d="M130 45q30-45 60 0l20 109-30 31h-40l-30-31Z" fill="#f5ebda"/><path d="M160 78q-25-25-28 0 2 17 28 32 25-15 28-32-3-25-28 0Z" fill="#d5a08d"/><path d="M150 109v55m20-55v55m-20-45-25 19m45-19 25 19M149 70V35m21 35V35" stroke="#b68c7e" stroke-width="4"/><path d="M139 103v58m42-58v58" stroke="#819eaa" stroke-width="4"/>';
diagramArt.stars =
  '<ellipse cx="160" cy="100" rx="125" ry="67" fill="#eee9f1"/><path d="M160 100q-70-55-90-10t80 50 70-55-65-30-30 45 65 10" stroke="#b9aac7" stroke-width="7"/><circle cx="160" cy="100" r="17" fill="#f3da96"/><circle cx="79" cy="80" r="3" fill="#b7a282"/><circle cx="117" cy="131" r="3" fill="#b7a282"/><circle cx="224" cy="99" r="3" fill="#b7a282"/><circle cx="201" cy="62" r="3" fill="#b7a282"/>';
diagramArt.specializedCells =
  '<ellipse cx="71" cy="91" rx="47" ry="30" fill="#d68f90" stroke="#985456"/><ellipse cx="71" cy="91" rx="22" ry="12" fill="#f3c8c2" stroke="#b67578"/><path d="M26 130q45 18 90 0" stroke="#985456"/><text x="22" y="163" font-size="15" fill="#354b42" stroke="none">Red blood cell</text><path d="m184 60-14-24m20 25 11-29m-15 41-28-6m28 14-29 17m37-12-8 28m18-35 28-18" stroke="#7974aa" stroke-width="4"/><path d="M185 63q16-10 21 4t-5 22q-15 8-23-5t7-21Z" fill="#d9d0ef" stroke="#7974aa"/><circle cx="192" cy="76" r="6" fill="#a995cf"/><path d="m207 77 52 34m-36-25 9-11m2 18 9-11m-1 16 9-10m8 23 22-9m-22 9 4 24m-4-24 25 10" stroke="#7974aa" stroke-width="4"/><text x="191" y="163" font-size="15" fill="#354b42" stroke="none">Nerve cell</text><text x="81" y="193" font-size="12" fill="#465e51" stroke="none">Simplified shapes · not to scale</text>';
export function diagram(name: string) {
  return themeScienceDrawing(
    svg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210" fill="none" stroke="#68765d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="sans-serif">${diagramArt[name] ?? diagramArt.cell}</svg>`,
      "science-diagram",
      diagramDescriptions[name] ??
        "Science model for this topic. Use the question text and data to answer.",
    ),
  );
}
const diagramDescriptions: Record<string, string> = {
  specializedCells:
    "Two specialized cells, not to scale: a red blood cell is a thin disc with a depressed centre; a nerve cell has branching extensions and a long axon.",
  cell: "Animal cell model: outer cell membrane, cytoplasm, a nucleus containing DNA, and bean-shaped mitochondria.",
  plant:
    "Plant cell model: a rigid cell wall, inner membrane, large central vacuole, nucleus and green chloroplasts.",
  punnett:
    "Punnett square for Aa crossed with Aa. Offspring combinations: AA, Aa, Aa, aa.",
  wave: "A repeating wave. Wavelength spans two crests. Amplitude is measured from the rest position to a crest.",
  circuit:
    "Closed single-loop series circuit with a cell, a resistor and a lamp.",
  parallel:
    "Two resistor branches share the same two connecting points in a parallel circuit.",
  distance:
    "Distance-time graph with a straight rising line, showing constant speed.",
  graph: "Bar chart with three categories A, B, C, rising in that order.",
  plates:
    "Two tectonic plates moving apart; material rises at their divergent boundary.",
  volcano:
    "Cross-section of a volcano showing magma beneath the surface and a central vent leading to the crater.",
  earth: "Earth cutaway showing thin crust, mantle, outer core and inner core.",
  water:
    "Water moves between surface water, clouds and land through evaporation, condensation, rainfall and runoff.",
  solar:
    "Simplified model of planets orbiting the Sun; distances and sizes are not to scale.",
  moon: "Four Moon phases in order: new Moon, first quarter, full Moon and last quarter. The lit part is sunlight, not Earth’s shadow.",
  seasons:
    "Earth at opposite parts of its orbit with its axis tilted in the same direction. Tilt changes direct sunlight and day length.",
  ph: "pH scale from zero, acidic, through seven, neutral, to fourteen, basic.",
  atom: "Simplified electron-shell model. Protons and neutrons are in the nucleus; electrons occupy energy levels, not planetary orbits.",
  lens: "Parallel rays refract through a convex lens toward a focus.",
  forces: "A box on an inclined plane with arrows representing forces.",
  body: "Simplified human body outline with lungs and digestive organs.",
  foodweb:
    "Food chain. Arrows go from plant to insect to bird, showing the direction of energy transfer.",
  beakers: "Two laboratory beakers containing different liquids and particles.",
};
const supplyArt: Record<string, string> = {
  pencils:
    '<path d="m60 140 55-95 18 10-55 95-20 15Z" fill="#edcd74"/><path d="m102 54 13-9 18 10-1 15" fill="#dfa99c"/><path d="m110 151 20-108 20 4-20 108-13 15Z" fill="#a9bc98"/><path d="m60 140-2 25 20-15m32 1 7 19 13-15" fill="#f2dfb7"/>',
  notebook:
    '<rect x="53" y="29" width="94" height="132" rx="7" fill="#a9c092"/><path d="M68 29v132M46 48h14m-14 25h14m-14 25h14m-14 25h14m-14 25h14"/><rect x="85" y="59" width="45" height="42" rx="4" fill="#f8f3df"/><path d="M96 74h23m-23 12h17"/>',
  ruler:
    '<path d="m35 139 112-99 23 27-112 99Z" fill="#e5cb8b"/><path d="m54 135 10 11m4-24 6 6m8-19 10 11m4-24 6 6m8-19 10 11m4-24 6 6m8-19 10 11"/>',
  markers:
    '<path d="M46 70h29v91H46Z" fill="#c2d4a5"/><path d="M48 36h25v34H48Z" fill="#a6bd88"/><path d="M86 53h29v108H86Z" fill="#e8b59f"/><path d="M88 26h25v29H88Z" fill="#cd977f"/><path d="M126 81h29v80h-29Z" fill="#d3c2e2"/><path d="M128 47h25v34h-25Z" fill="#b4a0c7"/>',
  goggles:
    '<path d="M35 79q65-40 130 0l-6 54q-24 17-45-10h-28q-21 27-45-10Z" fill="#e5eee4"/><path d="M32 86 16 68m152 18 16-18M40 77l20-15h80l20 15"/><path d="m54 90 28-7m35 0 28 7" stroke="#fff" stroke-width="6"/>',
  sticky:
    '<path d="M50 55h106v100H50Z" fill="#e5c7da"/><path d="M43 45h106v100H43Z" fill="#c5d9b2"/><path d="M36 35h106v100H36Z" fill="#f2df9c"/><path d="M53 60h68m-68 17h53m-53 17h61M142 109l-26 26v-26z" fill="#d9bd74"/>',
};
export const supply = (name: string) =>
  svg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190" stroke="#726b53" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${supplyArt[name] ?? supplyArt.notebook}</svg>`,
    "supply-art",
  );

Object.assign(diagramDescriptions, {
  convergent:
    "Oceanic plate converges with another plate and sinks below it at a subduction zone. A volcanic arc can form on the overriding plate.",
  transform:
    "Two plates move sideways in opposite directions along a transform boundary. Markers across the fault are offset.",
  velocity:
    "Velocity-time graph rises with a straight slope, showing constant positive acceleration. Signed area under the line represents displacement.",
  digestive:
    "Simplified digestive outline. Food moves from the mouth down the esophagus to the stomach and intestines.",
  circulatory:
    "Simplified circulatory model with the heart and blood vessels. Red and blue are diagram color codes; blood with less oxygen is dark red.",
  tree: "Two examples of orders within the class Mammalia are primates and carnivorans.",
  molecule:
    "A water molecule has two hydrogen atoms bonded to one oxygen atom in a bent shape.",
  reaction:
    "A model reaction. Two pairs of like atoms rearrange into two mixed pairs. The number of atoms of each kind stays the same.",
  gas: "Two equal containers hold the same gas. The first has four particles and the second has eight.",
  ramp: "A ball at the foot of a ramp. An arrow traces a path up the slope to the same ball’s outline near the top.",
  weather: "A cloud partly covers the Sun. Raindrops fall from its base.",
  stars: "A spiral galaxy with a bright central region and curved arms.",
  lab: "An observation checklist and a pencil. Two observations have been recorded.",
  measure:
    "The ends of a strip line up with zero and 3.5 centimetres on a ruler.",
});

// Original botanical drawing. Coordinates and art are fixed here. Progress
// only changes which flowers are open, never the markup passed to svg().
const propagationRack = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 324 140" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10 108Q14 19 93 25C145-5 205 7 220 28Q300 10 314 106Z" fill="var(--lab-surface)" opacity=".68"/>
  <circle cx="65" cy="33" r="17" fill="#f8cc73"/>
  <path stroke="#cc9741" stroke-width="2" d="m44 17-4-4m25-4V3m21 15 5-4M39 33h-7m15 17-4 5"/>
  <path d="M3 111Q66 21 173 84Q253 14 321 105L318 120H10Z" fill="var(--lab-brand)" opacity=".12"/>
  <path stroke="var(--lab-brand)" stroke-width="2" d="M174 19v13m-6-6h12m64 7v9m-4-5h8m-123-7v8m-4-4h8" />
  <ellipse cx="162" cy="134" rx="158" ry="6" fill="#452a12" opacity=".18"/>
  <g stroke="#79542f" stroke-width="2">
    <rect x="10" y="78" width="304" height="18" rx="4" fill="#b5804b"/>
    <path d="M14 92v38h12V92m272 0v38h12V92" fill="#ddb475"/>
  </g>
  ${[42, 27, 32, 18, 33, 25, 39, 28]
    .map(
      (height, i) => `
    <g transform="translate(${36 + i * 36} 69)">
      <path d="M-10 2v41a10 10 0 0 0 20 0V2" fill="#f7fffc" stroke="#34685a" stroke-width="2"/>
      <path d="M-8 24q4-4 8-2t8-1v22a8 8 0 0 1-16 0Z" fill="#7fcbbb"/>
      <path d="M-8 24q4-4 8-2t8-1" stroke="#357968" opacity=".65"/>
      <path d="M6 26v16q0 4-4 6" stroke="#317669" stroke-width="3" opacity=".32"/>
      <path d="M-6 5v35m0 4 1 2" stroke="white" stroke-width="2"/>
      <rect x="-13" y="-3" width="26" height="7" rx="3" fill="#d6f0e2" stroke="#34685a" stroke-width="2"/>
      <path d="M0 9q-6 12-1 19t-1 17m0-18 5 6m-4 3-4 4" stroke="#9e7640" stroke-width="1.5"/>
      <path d="M0 11V-14" stroke="#427444" stroke-width="3"/>
      <path d="M0-11q-14 2-15-14Q-2-25 0-11Z" fill="#93bc5b" stroke="#417438" stroke-width="1.6"/>
      <path d="M0-7Q1-22 16-21Q14-6 0-7Z" fill="#619354" stroke="#386540" stroke-width="1.6"/>
      <path d="M-1-12l-10-9m12 13 10-9" stroke="#fff7b7" opacity=".72" stroke-width="1.3"/>
      <g class="flower">
        <path d="M0-10Q4-19 0-${height}" stroke="#386540" stroke-width="3"/>
        <g transform="translate(0 -${height})" stroke="#975929" stroke-width="1.5">
          <path d="M0-6C3-17 15-11 7-3C18-4 15 9 6 5C12 15-3 16 0 7C-8 15-16 5-7 2C-19-3-10-14 0-6Z" fill="${["#ffdb73", "#ff9882", "#fff5cf"][i % 3]}"/>
          <circle r="4" fill="#f8ae3a"/>
        </g>
      </g>
    </g>`,
    )
    .join("")}
  <g stroke="#80542e" stroke-width="2">
    <rect x="7" y="81" width="310" height="13" rx="4" fill="#dfa16a"/>
    <rect x="3" y="128" width="318" height="9" rx="4" fill="#bc8051"/>
    <path d="M16 86h44m88 0h84m16 0h57" stroke="#fff1c0"/>
  </g>
</svg>`;

export function gardenRack(answers: number) {
  const rack = svg(propagationRack, "garden-rack");
  rack.querySelectorAll(".flower").forEach((flower, i) => {
    flower.classList.toggle("in-bloom", i < answers);
  });
  return rack;
}

// JERRY, a tiny axolotl in lab goggles. The gills sit behind the face.
export function jerry() {
  return svg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 88" fill="none" stroke="#273f39" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
 <g fill="#f59477" class="jerry-frills">
  <path d="M27 26Q17 5 10 11Q4 16 18 30Q-1 21 3 34Q4 39 17 40Q1 46 8 53Q12 57 24 49Z"/>
  <path d="M77 26Q87 5 94 11Q100 16 86 30Q105 21 101 34Q100 39 87 40Q103 46 96 53Q92 57 80 49Z"/>
 </g>
 <path d="M25 79Q24 52 52 48Q80 51 79 79Q51 88 25 79Z" fill="#fffbed"/>
 <path d="m38 60-4 9 11 2 7 11 6-11 12-2-3-9" fill="#92d3bf"/>
 <path d="M16 40Q15 13 53 12Q89 12 88 41Q86 65 52 65Q16 65 16 40Z" fill="#ffdbbc"/>
 <path d="M23 46Q21 29 34 28Q49 26 49 39Q49 51 36 52Q27 53 23 46ZM81 46Q83 29 70 28Q55 26 55 39Q55 51 68 52Q77 53 81 46ZM49 37Q52 35 55 37M17 35l6 1m58 0 6-1" fill="#fffdf3"/>
 <g fill="#273f39" stroke="none" class="jerry-eyes"><ellipse cx="37" cy="40" rx="5" ry="6"/><ellipse cx="67" cy="40" rx="5" ry="6"/><g fill="white"><circle cx="38" cy="38" r="1.6"/><circle cx="68" cy="38" r="1.6"/></g></g>
 <path d="M47 52q5 6 10 0" stroke-width="2.6"/><path d="M29 54h6m34 0h6" stroke="#ee9375" stroke-width="4"/>
 <path d="M50 13Q32-1 37 13Q41 18 50 13ZM51 13Q54-2 67 3Q65 16 51 13Z" fill="#96c97e"/>
 <path d="M23 77q0-14 12-10 8 3 4 12-11 6-16-2ZM81 77q0-14-12-10-8 3-4 12 11 6 16-2Z" fill="#ffdbbc"/>
 </svg>`,
    "jerry",
  );
}

// A little red panda delivering a letter. Decorative and independent of the controls.
export function letterCompanion() {
  return svg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 60" stroke="#543329" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
 <path fill="#dc7541" d="M14 25C6 18 8 4 11 4q6-1 15 8a39 39 0 0 1 21 0Q57 1 62 4q4 6-2 20l4 7q1 13-25 16Q14 47 8 34Z"/>
 <path fill="#fff1d3" stroke="none" d="M15 18q-3-4-2-10 4 0 9 6ZM51 14q5-6 8-6l-2 10ZM10 32q6-1 16-9 3 8 10 6 7 0 10-6 5 5 16 9-9 15-26 13-22 1-26-13Z"/>
 <path fill="#7c4229" stroke="none" d="M15 35q0-15 12-10l2 8-6 6Zm40 0q0-15-12-10l-2 8 6 6Z"/>
 <path d="M19 20l5-2m22 0 5 2" stroke-width="4" stroke="#fff1d3"/>
 <g fill="#332920" stroke="none"><circle cx="23" cy="28" r="2.7"/><circle cx="47" cy="28" r="2.7"/><path d="M31 31q4-3 8 0-3 7-8 0Z"/></g>
 <path fill="#fff5dd" d="M13 36h45v21H13z"/><path fill="none" stroke="#ba8250" d="m14 37 21 13 22-13M14 56l14-10m29 10L43 46"/>
 <path fill="#4c9477" d="M36 51q-11-6-4-9 3-1 4 2 2-4 5-2 5 4-5 9Z"/>
 <path fill="#754633" d="M10 37q9-5 10 2t-10 3q-3-3 0-5Zm51 0q-9-5-10 2t10 3q3-3 0-5Z"/>
 <path d="M68 16v9m-4-5h8M4 24v5m-2-3h4" stroke="#cb9347" stroke-width="2.5"/></svg>`,
    "letter-companion",
  );
}
