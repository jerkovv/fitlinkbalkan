// Zaglavlje mejla kao tamna traka sa belim logom. Gmail aplikacija u tamnom rezimu karticu sama
// prebojava, a sliku logoa ne dira, pa je logo sa tamnim slovima bio supalj. Traka ima pozadinu i
// kao gradijent (Gmail je ne prebojava), pa je beli logo uvek na tamnom: u svetlom rezimu kao
// tamno zaglavlje, u tamnom se stapa sa karticom.
const LOGO = "https://fitlink.rs/slike/mejl-logo-tamna.png";
const TRAKA = "#1f2024";

export function logoPlocica(html: string): string {
  let h = html.replace(
    /(<tr><td class="pad" style=")padding:44px 44px (\d+)px 44px;([^"]*">)\s*<img class="logo-svetla"[^>]*>\s*(?:<!--\[if !mso\]><!-->)?<img class="logo-tamna"[^>]*>(?:<!--<!\[endif\]-->)?\s*<div style="height:22px[^>]*>&nbsp;<\/div>\s*<div class="hairline"[^>]*>&nbsp;<\/div>\s*<div style="height:30px[^>]*>&nbsp;<\/div>/,
    (_m, poc: string, dno: string, kraj: string) =>
      `<tr><td class="traka" bgcolor="${TRAKA}" style="padding:26px 44px; background-color:${TRAKA}; background-image:linear-gradient(${TRAKA},${TRAKA});">` +
      `<img src="${LOGO}" width="148" height="25" alt="FitLink" style="display:block; border:0; outline:none; width:148px; height:25px; margin-left:-2px;"></td></tr>\n` +
      `${poc}padding:36px 44px ${dno}px 44px;${kraj}`,
  );
  const bok = h.match(/\.pad \{ padding: \d+px (\d+)px/)?.[1] ?? "26";
  h = h.replace(/@media \(max-width: 620px\) \{/, `@media (max-width: 620px) {\n    .traka { padding-left: ${bok}px !important; padding-right: ${bok}px !important; }`)
    .replace(/@media \(prefers-color-scheme: dark\) \{/, "@media (prefers-color-scheme: dark) {\n    .traka { background-color: #1b1b22 !important; background-image: none !important; }");
  return h;
}
