// ==============================
// CONFIGURATION
// ==============================
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzX053you9icwHyz9Zji3mh0igh8mgrXWdw-6KWyGWsh1zugt8t_AxPSj0KFjJpekv_Ig/exec';
const PASSING_SCORE = 12; // 12 / 16 = 75%

// STATE
let studentName = '';
let studentClass = '';
let score = 0;
let answered = {};
let currentCertId = '';

// QUIZ DATA (16 questions total: 4 per week)
const quizData = {
  1: [
    {
      id: 'w1q1',
      q: '1. Complète : « Les ordinateurs ne pensent pas ; ils... »',
      opts: ['ressentent des émotions', 'exécutent des instructions et des données', 'rêvent la nuit', 'improvisent avec du bon sens'],
      ans: 1,
      hint: 'L’ordinateur suit strictement des entrées (Inputs), des règles et des données.'
    },
    {
      id: 'w1q2',
      q: '2. Quel est l’équivalent matériel (machine) de la vue humaine (yeux) ?',
      opts: ['Le microphone', 'La RAM / Disque Dur', 'La caméra / LiDAR (grille de pixels RVB)', 'Le haut-parleur'],
      ans: 2,
      hint: 'La caméra capture une grille de pixels [R, V, B] que la machine lit comme des chiffres.'
    },
    {
      id: 'w1q3',
      q: '3. Pourquoi le « Robot Bête » a-t-il échoué en voulant mettre le crayon dans la trousse ?',
      opts: ['Le crayon était trop lourd', 'La trousse était fermée et le robot n’a aucun sens commun', 'Il n’avait pas de batterie', 'Il a oublié la couleur du crayon'],
      ans: 1,
      hint: 'Sans instruction explicite pour ouvrir la trousse, l’exécution littérale provoque un crash.'
    },
    {
      id: 'w1q4',
      q: '4. Quelle logique permet à une machine aveugle de prendre une décision ?',
      opts: ['SI / ALORS / SINON (IF / THEN / ELSE)', 'Peut-être / Parfois', 'Au hasard total', 'L’intuition'],
      ans: 0,
      hint: 'Un arbre de décision évalue des conditions booléennes (OUI / NON) étape par étape.'
    }
  ],
  2: [
    {
      id: 'w2q1',
      q: '1. Quelles sont les 3 couches principales d’un réseau de neurones artificiels ?',
      opts: ['Début, Milieu, Fin', 'Entrée, Cachée, Sortie', 'Code, Image, Son', 'Pixels, Texte, Mémoire'],
      ans: 1,
      hint: 'L’information voyage : Couche d’Entrée (capteurs) → Cachée (combinateurs) → Sortie (décideurs).'
    },
    {
      id: 'w2q2',
      q: '2. Quelle est la « Règle d’Or » d’un nœud (neurone artificiel) ?',
      opts: ['Il analyse toute l’image en une fois', 'Il ne pose qu’une question simple et répond OUI ou NON', 'Il écrit du code Python', 'Il parle avec l’utilisateur'],
      ans: 1,
      hint: 'Chaque nœud vérifie une seule caractéristique précise (ex : oreilles pointues ?).'
    },
    {
      id: 'w2q3',
      q: '3. Comment appelle-t-on le fait de donner plus d’importance à un indice pour corriger une erreur ?',
      opts: ['Supprimer l’ordinateur', 'Ajuster les poids des connexions', 'Ajouter des pixels rouges', 'Redémarrer la caméra'],
      ans: 1,
      hint: 'Apprendre en Deep Learning = ajuster les poids (+1, +2, -1) sans réécrire le code.'
    },
    {
      id: 'w2q4',
      q: '4. Dans la couche Cachée, que font les nœuds ?',
      opts: ['Ils prennent une photo', 'Ils combinent plusieurs caractéristiques pour former un motif', 'Ils éteignent la machine', 'Ils affichent le score'],
      ans: 1,
      hint: 'Par exemple : Oreilles pointues + Moustaches = Profil Chat.'
    }
  ],
  3: [
    {
      id: 'w3q1',
      q: '1. Que signifie l’acronyme GIGO en Data Science ?',
      opts: ['Go In, Go Out', 'Garbage In, Garbage Out (données poubelles, résultats poubelles)', 'Good Input, Great Output', 'General Intelligence Global Order'],
      ans: 1,
      hint: 'Un modèle IA n’est jamais plus intelligent ou équitable que ses données d’entraînement.'
    },
    {
      id: 'w3q2',
      q: '2. L’extraterrestre qui ne photographie que Venise et échoue à Rabat illustre quel biais ?',
      opts: ['Biais d’échantillonnage', 'Erreur de batterie', 'Erreur de mot de passe', 'Hallucination visuelle'],
      ans: 0,
      hint: 'Il manque des catégories entières (des voitures avec des roues) dans son jeu d’entraînement.'
    },
    {
      id: 'w3q3',
      q: '3. Pourquoi l’IA de recrutement TechCorp a-t-elle rejeté un candidat expert en chemise verte ?',
      opts: ['Elle a confondu compétence et couleur de chemise (biais historique)', 'Son CV était trop long', 'Il n’avait pas de photo', 'Elle préférait le jaune'],
      ans: 0,
      hint: 'Les données passées ne contenaient que des embauches en chemise bleue.'
    },
    {
      id: 'w3q4',
      q: '4. Quel est le remède principal pour rendre une IA médicale plus juste ?',
      opts: ['Utiliser un ordinateur plus cher', 'Collecter un jeu de données diversifié et équilibré', 'Cacher les erreurs', 'Mettre un mot de passe'],
      ans: 1,
      hint: 'La diversité et l’équilibre des données (sports, genres, blessures) corrigent le biais.'
    }
  ],
  4: [
    {
      id: 'w4q1',
      q: '1. Comment fonctionne fondamentalement un LLM (Modèle de Langage) ?',
      opts: ['Il réfléchit comme un humain', 'C’est un moteur de prédiction statistique du mot suivant', 'Il lit dans les pensées', 'Il copie toujours la même phrase'],
      ans: 1,
      hint: 'Il calcule des probabilités (ex : "Le chat s’est assis sur le..." → tapis 85%).'
    },
    {
      id: 'w4q2',
      q: '2. Que signifient les 4 lettres du cadre R-T-C-C ?',
      opts: ['Règle, Texte, Code, Calcul', 'Rôle, Tâche, Contexte, Contraintes', 'Robot, Test, Caméra, Capteur', 'Rapide, Total, Clair, Court'],
      ans: 1,
      hint: 'Rôle (qui est l’IA), Tâche (quoi faire), Contexte (pour qui), Contraintes (limites).'
    },
    {
      id: 'w4q3',
      q: '3. Qu’est-ce qu’une « hallucination » chez une IA ?',
      opts: ['Un bug d’écran noir', 'Quand l’IA invente un fait avec certitude faute de contexte', 'Une mise à jour rapide', 'Un fichier supprimé'],
      ans: 1,
      hint: 'Un prompt flou force la machine à deviner statistiquement et à inventer des réponses.'
    },
    {
      id: 'w4q4',
      q: '4. Quel est le rôle d’un garde-fou système (System Guardrail) ?',
      opts: ['Accélérer le Wi-Fi', 'Bloquer les demandes interdites ou dangereuses avant la réponse', 'Traduire en anglais', 'Ajouter des émojis'],
      ans: 1,
      hint: 'Les garde-fous protègent l’IA au niveau système contre les détournements (ex : triche scolaire).'
    }
  ]
};

// BUILD QUESTIONS
function renderWeek(weekNum) {
  const container = document.getElementById(`questions-${weekNum}`);
  container.innerHTML = '';
  quizData[weekNum].forEach(item => {
    const block = document.createElement('div');
    block.className = 'q-block';
    block.innerHTML = `
      <div class="q-title">${item.q}</div>
      <div class="options" id="opts-${item.id}"></div>
      <div class="feedback" id="fb-${item.id}"></div>
    `;
    container.appendChild(block);

    const optsDiv = block.querySelector('.options');
    item.opts.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'opt-btn';
      btn.textContent = optText;
      btn.onclick = () => selectAnswer(item, idx, btn);
      optsDiv.appendChild(btn);
    });
  });
}

function selectAnswer(item, idx, btnEl) {
  if (answered[item.id]) return;
  answered[item.id] = true;

  const allBtns = document.querySelectorAll(`#opts-${item.id} .opt-btn`);
  allBtns.forEach(b => b.disabled = true);

  const fb = document.getElementById(`fb-${item.id}`);
  if (idx === item.ans) {
    btnEl.classList.add('correct');
    score++;
    document.getElementById('scoreDisplay').textContent = score;
    fb.className = 'feedback show ok';
    fb.textContent = 'Exact ! ' + item.hint;
  } else {
    btnEl.classList.add('wrong');
    allBtns[item.ans].classList.add('correct');
    fb.className = 'feedback show ko';
    fb.textContent = 'Pas tout à fait — ' + item.hint;
  }
}

// INTERACTIVE SIMULATOR (WEEK 2)
function updateSim() {
  const m = parseInt(document.getElementById('wMuseau').value, 10);
  const ms = parseInt(document.getElementById('wMoustaches').value, 10);
  document.getElementById('wMuseauVal').textContent = '+' + m;
  document.getElementById('wMoustachesVal').textContent = '+' + ms;
  const out = document.getElementById('simOutput');
  if (m > ms) {
    out.textContent = `Signal Renard/Chien (${m}) > Signal Chat (${ms}) → Décision : RENARD CORRIGÉ !`;
    out.style.color = '#2ecc71';
  } else if (ms > m) {
    out.textContent = `Signal Chat (${ms}) > Signal Renard/Chien (${m}) → Décision : CHAT (Ambiguïté !)`;
    out.style.color = '#f3d778';
  } else {
    out.textContent = `Égalité (${m} vs ${ms}) → ERREUR : Sortie Ambiguë !`;
    out.style.color = '#e74c3c';
  }
}

// NAVIGATION
function startQuiz() {
  studentName = document.getElementById('studentName').value.trim();
  studentClass = document.getElementById('studentClass').value.trim() || 'ANDROMEDERS AI LAB';
  if (!studentName) {
    alert('Merci d’entrer ton Nom & Prénom pour générer ton certificat.');
    return;
  }
  [1, 2, 3, 4].forEach(renderWeek);
  goStep(1);
}

function goStep(stepNum) {
  document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
  document.getElementById(`step-${stepNum}`).classList.add('active');
  const labels = [
    'Étape 0 / 5 — Bienvenue',
    'Étape 1 / 5 — Semaine 1 : Perception',
    'Étape 2 / 5 — Semaine 2 : Neurones',
    'Étape 3 / 5 — Semaine 3 : Audit GIGO',
    'Étape 4 / 5 — Semaine 4 : Prompts',
    'Étape 5 / 5 — Certification'
  ];
  document.getElementById('stepLabel').textContent = labels[stepNum];
  document.getElementById('progressBar').style.width = (stepNum * 20) + '%';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function generateCertId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return `ANDRO-M1-2026-${rand}`;
}

function finishQuiz() {
  goStep(5);
  const pct = Math.round((score / 16) * 100);
  const passed = score >= PASSING_SCORE;
  currentCertId = generateCertId();

  if (passed) {
    document.getElementById('resultBadge').textContent = 'Succès Déverrouillé • Certifié';
    document.getElementById('resultTitle').textContent = `Bravo ${studentName} ! Score : ${score}/16 (${pct}%)`;
    document.getElementById('resultDesc').textContent =
      `Tu as officiellement maîtrisé le Mois 1 de l’ANDROMEDERS AI LAB. Ton identifiant unique est : ${currentCertId}`;
    document.getElementById('certArea').style.display = 'block';
    drawCertificate(studentName, studentClass, score, pct, currentCertId);
    saveToGoogleSheets(currentCertId, studentName, studentClass, score, pct, true);
  } else {
    document.getElementById('resultBadge').textContent = 'En cours d’acquisition';
    document.getElementById('resultTitle').textContent = `Score : ${score}/16 (${pct}%) — Continue d’entraîner ton réseau !`;
    document.getElementById('resultDesc').textContent =
      `Il faut au moins ${PASSING_SCORE}/16 (75%) pour débloquer le Badge Penseur IA. Revois les indices et réessaie !`;
    document.getElementById('retryArea').style.display = 'flex';
  }
}

// CANVAS CERTIFICATE GENERATOR
function drawCertificate(name, cls, sc, pct, certId) {
  const canvas = document.getElementById('certCanvas');
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0c0c10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, canvas.width - 104, canvas.height - 104);

  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ANDROMEDERS AI LAB  •  ANDROMEDERS.COM', 600, 125);

  ctx.fillStyle = '#f4f4f6';
  ctx.font = 'bold 54px Segoe UI, sans-serif';
  ctx.fillText('CERTIFICAT PENSEUR IA', 600, 210);

  ctx.fillStyle = '#9a9aa8';
  ctx.font = '24px Segoe UI, sans-serif';
  ctx.fillText('Ce certificat est fièrement décerné à', 600, 285);

  ctx.fillStyle = '#f3d778';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(name, 600, 370);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(280, 395);
  ctx.lineTo(920, 395);
  ctx.stroke();

  ctx.fillStyle = '#d8d8e0';
  ctx.font = '24px Segoe UI, sans-serif';
  ctx.fillText(`Classe / Groupe : ${cls}`, 600, 445);
  ctx.fillText(`Pour avoir validé avec succès le Mois 1 (Perception, Réseaux de Neurones,`, 600, 500);
  ctx.fillText(`Audit GIGO & Ingénierie de Prompts) avec un score de ${sc}/16 (${pct}%).`, 600, 535);

  const dateStr = new Date().toLocaleDateString('fr-FR');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9a9aa8';
  ctx.font = '18px monospace';
  ctx.fillText(`ID Certificat : ${certId}`, 90, 675);
  ctx.fillText(`Date : ${dateStr}`, 90, 705);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f3d778';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('Noucair B.', 1110, 675);
  ctx.fillStyle = '#9a9aa8';
  ctx.font = '17px Segoe UI, sans-serif';
  ctx.fillText('Founder & AI Lab Lead — ANDROMEDERS', 1110, 705);
}

function downloadCert() {
  const canvas = document.getElementById('certCanvas');
  const link = document.createElement('a');
  link.download = `${currentCertId}_${studentName.replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// SEND TO GOOGLE SHEETS WEB APP
async function saveToGoogleSheets(certId, fullName, classGroup, sc, pct, passed) {
  const statusEl = document.getElementById('syncStatus');
  if (GOOGLE_SCRIPT_URL.includes('YOUR_SCRIPT_ID_HERE')) {
    statusEl.textContent = `ID généré : ${certId} (Configure GOOGLE_SCRIPT_URL pour activer l’archivage automatique dans Google Sheets).`;
    return;
  }
  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ certId, fullName, classGroup, score: sc, percentage: pct, passed })
    });
    statusEl.style.color = '#2ecc71';
    statusEl.textContent = `✓ Certificat ${certId} archivé dans la base ANDROMEDERS.`;
  } catch (e) {
    statusEl.style.color = '#e74c3c';
    statusEl.textContent = `Erreur réseau lors de l’archivage (ton certificat reste téléchargeable).`;
  }
}
