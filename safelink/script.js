const form = document.querySelector("#linkForm");
const input = document.querySelector("#urlInput");
const result = document.querySelector("#result");
const score = document.querySelector("#score");
const scoreRing = document.querySelector("#scoreRing");
const status = document.querySelector("#status");
const summary = document.querySelector("#summary");
const closeResult = document.querySelector("#closeResult");
const themeButton = document.querySelector("#themeButton");

function analyzeUrl(value) {
  let url;
  try {
    url = new URL(value.match(/^https?:\/\//i) ? value : `https://${value}`);
  } catch {
    return { score: 0, status: "Lien invalide", summary: "Ajoute une adresse complète, comme https://exemple.com.", tone: "bad" };
  }

  let risk = 0;
  const host = url.hostname.toLowerCase();
  const full = url.href.toLowerCase();
  const suspiciousWords = ["secure", "login", "verify", "account", "update", "wallet", "bonus", "urgent"];
  const suspiciousTlds = ["zip", "mov", "click", "top", "xyz", "tk", "ml", "ga", "cf"];
  const ipPattern = /^\d{1,3}(?:\.\d{1,3}){3}$/;

  if (url.protocol === "http:") risk += 22;
  if (ipPattern.test(host)) risk += 28;
  if (host.split(".").length > 4) risk += 12;
  if (suspiciousTlds.includes(host.split(".").pop())) risk += 20;
  if (suspiciousWords.some((word) => full.includes(word))) risk += 8;
  if (/(?:-|--|%|@)/.test(host)) risk += 8;
  if (host.includes("paypa1") || host.includes("micros0ft") || host.includes("facebo0k")) risk += 35;

  const safety = Math.max(0, 100 - risk);

  if (risk >= 45) {
    return { score: safety, status: "Lien fortement suspect", summary: "Plusieurs signaux d’alerte ont été détectés. Ne saisissez aucune donnée personnelle.", tone: "bad" };
  }
  if (risk >= 18) {
    return { score: safety, status: "Lien à surveiller", summary: "Ce lien présente quelques signaux inhabituels. Vérifiez l’expéditeur avant d’ouvrir.", tone: "warn" };
  }
  return { score: safety, status: "Aucun signal majeur", summary: "Aucun signe évident d’arnaque trouvé. Restez toutefois vigilant.", tone: "good" };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) {
    input.focus();
    return;
  }

  const analysis = analyzeUrl(value);
  result.hidden = false;
  score.textContent = analysis.score;
  status.textContent = analysis.status;
  summary.textContent = analysis.summary;
  scoreRing.style.setProperty("--score-angle", `${analysis.score * 3.6}deg`);

  const toneColor = analysis.tone === "bad" ? "#f87171" : analysis.tone === "warn" ? "#f6a24a" : "#2dd4a2";
  scoreRing.style.background = `conic-gradient(${toneColor} ${analysis.score * 3.6}deg, #2a2d32 0)`;
  status.style.color = toneColor;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

closeResult.addEventListener("click", () => {
  result.hidden = true;
});

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("light");
});
