import fs from "node:fs";

// Original, dependency-free vector artwork. Rebuild with node scripts/build-thankfulness-art.mjs.
const leaf = (x, y, scale = 1, color = "#77916a") =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 55Q-45 0-18-16Q15-8 0 55" fill="${color}"/><path d="M0 55Q42 3 19-10Q-9 0 0 55" fill="#a3b586"/><path d="M0 66V6" stroke="#627651" stroke-width="3" fill="none"/></g>`;
const person = (
  x,
  y,
  scale,
  shirt,
  skin,
  {
    hair = "#43353b",
    robe = false,
    glasses = false,
    beard = false,
    kneel = false,
  } = {},
) => `<g transform="translate(${x} ${y}) scale(${scale})">
  <ellipse cx="0" cy="141" rx="52" ry="10" fill="#594446" opacity=".10"/>
  ${robe ? `<path d="M-27 15Q0 0 27 15L43 ${kneel ? 122 : 136}H-42Z" fill="${shirt}"/>` : `<path d="M-24 77L-27 132M24 77L29 132" stroke="#5a5578" stroke-width="23" stroke-linecap="round"/><path d="M-29 15Q0 3 29 15L35 82Q0 93-35 82Z" fill="${shirt}"/>`}
  <path d="M-27 26Q-52 52-39 72M26 25Q48 43 61 26" fill="none" stroke="${skin}" stroke-width="14" stroke-linecap="round"/>
  <path d="M-29 22L-41 42M28 22L42 37" stroke="${shirt}" stroke-width="21" stroke-linecap="round"/>
  <path d="M-30 135H-12M19 135H37" stroke="#654f4e" stroke-width="10" stroke-linecap="round"/>
  <path d="M-7 9V-10H8V9" fill="${skin}"/>
  <ellipse cy="-35" rx="29" ry="35" fill="${hair}"/>
  <ellipse cy="-30" rx="25" ry="29" fill="${skin}"/>
  <path d="M-27-36Q-32-74 4-68Q34-68 29-32L17-49Q-4-34-18-49Z" fill="${hair}"/>
  ${beard ? `<path d="M-24-25Q0 2 24-25Q22 13 0 13Q-22 10-24-25" fill="${hair}"/>` : ""}
  <g fill="#3f323d"><circle cx="-9" cy="-29" r="2.2"/><circle cx="10" cy="-29" r="2.2"/></g>
  ${glasses ? '<g fill="none" stroke="#493e60" stroke-width="2.5"><circle cx="-10" cy="-29" r="8"/><circle cx="10" cy="-29" r="8"/><path d="M-2-29H2"/></g>' : ""}
  <path d="M-6-16Q0-10 7-17" stroke="${beard ? "#f3c399" : "#985849"}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="-16" cy="-21" rx="4" ry="2.5" fill="#d9796d" opacity=".35"/>
</g>`;
const sun = `<g fill="none" stroke="#e8b65a" stroke-width="4" stroke-linecap="round"><path d="M628 52V35M628 143V160M575 98H557M681 98H699M590 60L577 47M666 136L679 149M590 136L577 149M666 60L679 47"/></g><circle cx="628" cy="98" r="34" fill="#f4c96d"/>`;
function svg(title, description, scene) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 650" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">${description}</desc><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#fff0cf"/><stop offset="1" stop-color="#fff9ec"/></linearGradient><pattern id="grain" width="23" height="21" patternUnits="userSpaceOnUse"><circle cx="3" cy="5" r=".7" fill="#73516b" opacity=".055"/><circle cx="16" cy="17" r=".8" fill="#73516b" opacity=".045"/></pattern></defs><rect width="800" height="650" rx="32" fill="url(#sky)"/>${scene}<rect width="800" height="650" fill="url(#grain)" pointer-events="none"/></svg>\n`;
}
const garden = svg(
  "A garden of everyday gifts",
  "Four children care for plants, share a card and notice the good around them in a sunny garden.",
  `
  ${sun}<path d="M0 386Q156 309 325 365T800 352V650H0Z" fill="#e8edcd"/><path d="M0 498Q190 409 408 470T800 440V650H0Z" fill="#d1dcb0"/>
  <path d="M116 384Q99 256 121 168" stroke="#a17b5b" stroke-width="24" fill="none"/><path d="M120 267L74 215M120 229L176 190" stroke="#a17b5b" stroke-width="12" fill="none"/>
  <g fill="#91a879"><ellipse cx="95" cy="163" rx="95" ry="85"/><ellipse cx="179" cy="174" rx="63" ry="68"/><ellipse cx="58" cy="220" rx="63" ry="58"/></g><g fill="#c5cf9b"><ellipse cx="79" cy="135" rx="47" ry="39"/><ellipse cx="171" cy="153" rx="38" ry="36"/></g>
  <path d="M565 246Q622 209 703 244" fill="none" stroke="#ded4e6" stroke-width="9" stroke-linecap="round"/><path d="M573 265Q639 226 693 263" fill="none" stroke="#e9b7a6" stroke-width="8" stroke-linecap="round"/><path d="M585 280Q637 251 684 281" fill="none" stroke="#e8c975" stroke-width="7" stroke-linecap="round"/>
  ${person(273, 346, 1.04, "#e6ac46", "#bd805a")}${person(429, 350, 0.98, "#8c7caf", "#e1ad83", { glasses: true })}
  ${person(570, 403, 0.8, "#d98670", "#86583f", { hair: "#302d35" })}${person(151, 410, 0.78, "#71938c", "#e2b58e")}
  <g transform="translate(328 397) rotate(-12)"><rect width="62" height="47" rx="4" fill="#fffaf5" stroke="#d8b79d" stroke-width="2"/><path d="M31 34C2 18 22 4 31 17C42 3 60 20 31 34" fill="#c77e78"/></g>
  <path d="M94 519Q358 484 652 520L631 587Q354 620 113 581Z" fill="#b57b5c"/><path d="M102 521Q369 490 647 521L639 538Q358 513 106 540Z" fill="#865c48"/>
  ${leaf(184, 451, 1.2)}${leaf(334, 437, 1.4)}${leaf(490, 456, 1.0)}${leaf(580, 443, 1.2)}
  <g fill="#e9b053"><circle cx="350" cy="427" r="17"/><circle cx="334" cy="411" r="16"/><circle cx="316" cy="428" r="16"/><circle cx="332" cy="443" r="15"/></g><circle cx="333" cy="427" r="10" fill="#86604c"/>
  <path d="M671 492l35-8 9 47-36 8Z" fill="#819a96"/><path d="M706 492Q738 476 732 509L714 518M677 501L648 479" fill="none" stroke="#819a96" stroke-width="10" stroke-linecap="round"/>
  <g fill="#fff8ed"><path d="M54 561l4-11 4 11 11 4-11 4-4 11-4-11-11-4Z"/><path d="M723 386l4-11 4 11 11 4-11 4-4 11-4-11-11-4Z"/></g>`,
);
const everyday = svg(
  "Thanks for the everyday things",
  "Kai and Noah share a school lunch while a helper prepares the room. Small acts of care invite specific thanks.",
  `
  <rect x="69" y="78" width="662" height="439" rx="38" fill="#f5e5dc"/><rect x="114" y="111" width="220" height="180" rx="85" fill="#e3e9d1"/><path d="M224 112V291M114 209H334" stroke="#fff8eb" stroke-width="12"/>
  <circle cx="269" cy="155" r="24" fill="#f2c76a"/><path d="M119 270Q213 211 331 267V285H119Z" fill="#b8c79a"/>
  <path d="M494 159H669M501 168L522 231 561 168 601 231 641 168" stroke="#b8a1c7" stroke-width="4" fill="none"/><path d="M502 168H541L522 204Z" fill="#d9a3a0"/><path d="M542 168H581L561 204Z" fill="#e9c16d"/><path d="M582 168H621L601 204Z" fill="#96ad92"/>
  ${person(593, 293, 1.1, "#79958a", "#b9805d", { hair: "#554047" })}
  <path d="M551 326Q592 303 631 326L646 417H540Z" fill="#fff8ec"/><path d="M561 341H626V376H561Z" fill="#e0c7bd"/>
  <path d="M0 493Q400 452 800 485V650H0Z" fill="#e9cfb2"/>
  ${person(220, 359, 1.17, "#e6ac46", "#bd805a")}${person(412, 368, 1.09, "#8c7caf", "#e1ad83", { glasses: true })}
  <path d="M108 476H572L603 514H83Z" fill="#c99268"/><path d="M100 513H584V536H100Z" fill="#a97151"/><path d="M131 536V625M551 536V625" stroke="#a97151" stroke-width="23"/>
  <rect x="230" y="450" width="130" height="49" rx="12" fill="#93a68a"/><rect x="240" y="443" width="110" height="36" rx="9" fill="#f2ebd9"/><path d="M250 468l22-20 23 20Z" fill="#d5ae70"/><circle cx="327" cy="457" r="12" fill="#c87b64"/><path d="M327 445l7-8" stroke="#6c875d" stroke-width="4"/>
  <path d="M144 359Q138 321 177 322H286Q313 325 305 351Q299 372 278 371H196L174 388 179 371Q151 377 144 359Z" fill="#fffaf4"/>
  <path d="M226 355C202 341 218 331 226 340C235 329 251 342 226 355Z" fill="#bd6b62"/>
  ${leaf(684, 440, 1.2)}<path d="M649 507H721L710 567H662Z" fill="#bc8168"/>`,
);
const distant = Array.from({ length: 9 }, (_, i) =>
  person(
    465 + (i % 5) * 48,
    230 + Math.floor(i / 5) * 65,
    0.25,
    ["#bca0b8", "#9aa98c", "#bd9976"][i % 3],
    "#b38768",
    { robe: true },
  ),
).join("");
const bible = svg(
  "The one who returned",
  "An artistic interpretation of Luke 17: a healed man bows before Jesus in thanks while nine figures continue in the distance.",
  `
  ${sun}<path d="M0 284Q167 216 344 286T800 255V650H0Z" fill="#e8d6ae"/><path d="M0 372Q144 302 330 363T800 321V650H0Z" fill="#d7c99b"/>
  <path d="M586 255Q484 354 488 428Q463 515 324 650H657Q591 529 576 446Q528 352 643 255Z" fill="#f3e4c8"/>
  <path d="M89 392L99 192M96 269L49 219M95 243L148 199" stroke="#9b8160" stroke-width="16" fill="none"/><g fill="#9eae7b"><ellipse cx="68" cy="191" rx="67" ry="44"/><ellipse cx="139" cy="174" rx="61" ry="48"/><ellipse cx="92" cy="140" rx="67" ry="37"/></g>
  <g opacity=".78">${distant}</g>
  ${person(273, 363, 1.38, "#fff9eb", "#bb8867", { robe: true, beard: true })}
  <path d="M248 369L292 390L319 529L288 548Z" fill="#b77e70"/>
  <g transform="translate(443 474) rotate(-34)">${person(0, 0, 0.86, "#9276a1", "#b27c5d", { robe: true, beard: true, kneel: true })}</g>
  <path d="M445 566Q481 550 511 582" stroke="#795d81" stroke-width="30" stroke-linecap="round" fill="none"/>
  <g stroke="#c69c48" stroke-width="4" stroke-linecap="round"><path d="M351 335l10-17M369 347l18-5M334 327l-1-18"/></g>
  ${leaf(92, 489, 0.7)}${leaf(690, 501, 0.8)}<g fill="#bca875"><ellipse cx="163" cy="576" rx="18" ry="8"/><ellipse cx="616" cy="586" rx="24" ry="10"/></g>`,
);
for (const [name, data] of [
  ["gratitude-garden", garden],
  ["everyday-thanks", everyday],
  ["one-returned", bible],
]) {
  fs.writeFileSync(
    new URL(`../public/assets/${name}.svg`, import.meta.url),
    data.replace(/[\t ]+$/gm, ""),
  );
}
console.log("Built three original thankfulness illustrations.");
