// Mejlovi za trenere (proba, pretplata, povratak) su pisani za svetlu karticu, a tamne boje su
// birali samo klijenti koji razumeju prefers-color-scheme (iPhone Mail). uvekTamno prebaci gotov
// HTML u te tamne boje, pa mejl svuda izgleda kao u iPhone Mail-u u tamnom rezimu.
// Gmail aplikacija (iOS i Android) od septembra 2026 postuje <meta name="color-scheme"
// content="light only">: tada ne prebojava mejl u tamnom rezimu nego ga prikaze sa njegovim bojama.
// Zato nema trikova za Gmail; vazi za Gmail i Google Workspace naloge u Gmail aplikaciji.

const BOJE: [RegExp, string][] = [
  [/#ededf3/gi, "#0d0d12"],
  [/background-color:#ffffff;/gi, "background-color:#14141a;"],
  [/#16161f/gi, "#f3f3f7"],
  [/#4b4b57/gi, "#c2c2cd"],
  [/#8c8c99/gi, "#9a9aa6"],
  [/#abacb6/gi, "#74747f"],
  [/#f6f6fa/gi, "#1b1b22"],
  [/#(e8e8f0|ececf2|eeeef4|e6e6ee)/gi, "#292932"],
  [/#efe6fd/gi, "#2a2140"],
  [/#fff6ec/gi, "#2a2015"],
  [/#f6dcbc/gi, "#4a3620"],
  // Ljubicast tekst (ne pozadina dugmeta) postaje svetlija ljubicasta, kao u tamnom rezimu.
  [/(?<!background-)color:#8a36e8/gi, "color:#b58cff"],
];

export function uvekTamno(html: string): string {
  let h = html;
  for (const [od, u] of BOJE) h = h.replace(od, u);

  // Svetla verzija logoa uvek, tamna (za belu karticu) nikad.
  h = h.replace(/(<img class="logo-svetla"[^>]*style="display:)block;/, "$1none;")
    .replace(/(<img class="logo-tamna"[^>]*style="display:)none;/, "$1block;");

  // Tamne boje su sada osnovne: pravila za prefers-color-scheme vise ne trebaju, a "light only"
  // kaze Gmail aplikaciji i Apple Mail-u da mejl ne prebojavaju.
  h = h.replace(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\n  \}\n/, "")
    .replace(/<meta name="color-scheme" content="light dark">/, '<meta name="color-scheme" content="light only">')
    .replace(/<meta name="supported-color-schemes" content="light dark">/, '<meta name="supported-color-schemes" content="light only">')
    .replace(/color-scheme: light dark; supported-color-schemes: light dark;/, "color-scheme: light only; supported-color-schemes: light only;");

  // Kartica bez width="600": iPhone Mail tu sirinu uzme kao najmanju, pa mejl ode u stranu.
  h = h.replace(/(<table role="presentation" class="email-card") width="600"/, '<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0"><tr><td><![endif]-->\n$1 width="100%"');
  h = h.replace(/(<\/table>\n<\/td>\n<\/tr>\n<\/table>\n<\/body>)/, "</table>\n<!--[if mso]></td></tr></table><![endif]-->\n</td>\n</tr>\n</table>\n</body>");
  return h;
}
