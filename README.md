# Musée des Réussites de l'Humanité · 2046

Un musée 3D satirique, « entièrement généré par IA », à visiter dans le navigateur. On y trouve quatre salles :

- **Salle 1 · Histoire de l'IA** : la cage GPT‑3.5, l'autel Will Smith et le monolithe de Clawd.
- **Salle 2 · Communication du Futur** : du QR code en pierre (qui mène à la page des créateurs) au **pair‑à‑pair**. Votre téléphone y devient une manette de Snake.
- **Salle 3 · Les Pires Inventions de l'Humanité**, choisies par une IA qui ne comprend pas pourquoi on les a inventées :
  - la bombe atomique et sa valise nucléaire, fermée à clé (la clé est cachée dans le réacteur) ;
  - un paquet de cigarettes ;
  - une vieille affiche de League of Legends dont un coin se décolle ;
  - le jeu d'argent : une roulette, où chaque bonus gagné disparaît de la roue, et une course entre modèles d'IA.
- **Le Cœur du Réacteur** : on y entre par injection de prompt, on y détruit le musée, puis on appuie sur `rm -rf /`.

Flopy, la disquette mascotte à six doigts, vous suit partout et commente ce que vous voyez.

---

## Le défi pair‑à‑pair (Salle 2)

Dans la salle 2, la **Télé Pair‑à‑Pair** affiche un QR code. Une fois scanné, il ouvre `/manette/` sur le téléphone, qui devient alors une manette pour le Snake projeté sur l'écran du musée. Jusqu'à 4 téléphones peuvent jouer en même temps. Depuis le téléphone, on peut aussi :

- envoyer un **message**, que Flopy affiche sur la télé ;
- envoyer une **photo**, accrochée dans la **Galerie P2P** de la salle.

**Toutes ces données passent directement du téléphone au PC**, par un canal de données WebRTC chiffré. Aucun serveur ne les voit.

### Architecture

```mermaid
flowchart LR
  subgraph Vercel["Vercel · hébergement statique"]
    S["index.html, game.js,<br/>manette/, médias"]
  end
  subgraph PeerJS["PeerJS Cloud · signalisation"]
    SIG["0.peerjs.com<br/>(WebSocket)"]
  end
  STUN["STUN Google<br/>(découverte d'adresse)"]
  TURN["TURN PeerJS<br/>(secours, chiffré)"]

  PC["PC · Musée<br/>(hôte)"]
  TEL["Téléphone<br/>(manette)"]

  S -- "fichiers statiques (HTTPS)" --> PC
  S -- "fichiers statiques (HTTPS)" --> TEL
  PC -. "présentation : OFFER / ANSWER / CANDIDATE" .- SIG
  TEL -. "présentation : OFFER / ANSWER / CANDIDATE" .- SIG
  PC -. "« quelle est mon adresse ? »" .- STUN
  TEL -. "« quelle est mon adresse ? »" .- STUN
  PC <== "WebRTC DataChannel · DTLS<br/>directions, messages, photos, scores, pings" ==> TEL
  PC -. "seulement si la liaison directe échoue :<br/>paquets DTLS déjà chiffrés" .- TURN
  TURN -.- TEL
```

### Composants et justification

| Composant | Rôle | Voit les données de jeu ? | Pourquoi il est là |
|---|---|---|---|
| **Vercel** (hébergement statique) | Sert les fichiers HTML, CSS, JS et les médias | Non | C'est l'hébergement statique autorisé. Il n'y a **aucune fonction serverless** et **aucune API**. |
| **Back‑end** | — | — | **Il n'y en a pas.** Le projet n'a pas de serveur à nous : rien n'est stocké et rien n'est relayé par notre code. |
| **PeerJS Cloud** (`0.peerjs.com`) | Serveur de **signalisation** public et gratuit de l'écosystème PeerJS : il transmet l'offre, la réponse et les candidats ICE pour que les deux pairs se trouvent | **Non** : il ne voit que des descriptions de session (SDP) et des adresses réseau, jamais une commande, un message ou une photo | Deux navigateurs ne peuvent pas se joindre sans échanger ces informations au préalable. Une fois la connexion ouverte, il ne participe plus : dans le test automatisé, il relaie **0 message** pendant la partie. |
| **STUN Google** (`stun.l.google.com:19302`) | Indique à chaque appareil son adresse publique | Non | C'est la configuration par défaut de PeerJS. Elle est utile quand les deux appareils ne sont pas sur le même réseau. |
| **TURN PeerJS** (`eu-0` / `us-0.turn.peerjs.com`) | Relais de **secours**, utilisé seulement si aucune liaison directe n'est possible (pare‑feu strict, 4G derrière un CGNAT) | **Non** : il transporte des paquets **déjà chiffrés de bout en bout (DTLS)** et ne peut pas les lire | C'est un nœud public fourni par l'écosystème PeerJS. Sur le même Wi‑Fi, le cas prévu pour la démo, il n'est pas utilisé. La télé indique en direct le type de liaison : `direct · réseau local`, `direct · STUN` ou `relais chiffré`. |

**Cas limite à trancher par le jury.** Si la liaison passe par TURN, un serveur tiers transporte des octets. Il ne peut cependant ni les lire ni les modifier, puisque le chiffrement DTLS est négocié de pair à pair. Il ne sert pas non plus d'intermédiaire applicatif. Nous l'avons gardé comme filet de sécurité, comme l'autorise l'énoncé (« STUN/TURN, relais… fournis par l'écosystème de la bibliothèque »). La télé l'affiche clairement quand il est utilisé.

### Sécurité de la connexion

- **Chiffrement** : le canal de données WebRTC est obligatoirement chiffré en DTLS.
- **Jeton secret dans le QR code** : le QR code contient `…/manette/#id=<id-de-la-télé>&k=<jeton>`. Le jeton fait 144 bits aléatoires (`crypto.getRandomValues`).
  - Il est placé **après le `#`** : les navigateurs n'envoient jamais cette partie de l'adresse à un serveur, ni à Vercel ni à PeerJS.
  - La télé compare le jeton **à temps constant** et refuse toute manette qui ne le présente pas (« Jeton de sécurité invalide »).
- **Code de sécurité** : le téléphone et la télé affichent un code à 8 caractères, calculé à partir des **empreintes des certificats DTLS** des deux pairs (SHA‑256). Si les deux codes sont identiques, personne ne s'est glissé au milieu.
- **Nouveau QR code** : le bouton « Nouveau QR code » génère un nouveau jeton et déconnecte toutes les manettes.
- **Limites côté télé** :
  - 4 manettes maximum ;
  - un message toutes les 1,5 s, 140 caractères au plus, caractères de contrôle et `<` `>` retirés ;
  - une photo toutes les 4 s, 3 Mo au plus, JPEG, PNG ou WebP uniquement. La photo est réduite sur le téléphone avant l'envoi.
  - Tout le texte reçu est affiché via `textContent` ou dessiné sur un canvas, jamais injecté en HTML.
- **En‑têtes HTTP** (`vercel.json`) :
  - une politique de sécurité du contenu stricte : `script-src 'self'`, et connexions autorisées uniquement vers `0.peerjs.com` ;
  - `Referrer-Policy: no-referrer` et `X-Content-Type-Options: nosniff`.

### Ce qui circule, et par où

| Donnée | Chemin |
|---|---|
| Directions du serpent, bouton ▶ | Téléphone → PC, en P2P |
| Scores, état de la partie, vibrations | PC → téléphone, en P2P |
| Messages texte | Téléphone → PC, en P2P |
| Photos (`ArrayBuffer`, découpées par PeerJS) | Téléphone → PC, en P2P |
| Mesure de latence (ping / pong toutes les 2 s) | Dans les deux sens, en P2P |
| Offre, réponse et candidats ICE | Via PeerJS Cloud, **seulement** pendant l'établissement de la connexion |

### Vérifier soi‑même que c'est bien du P2P

1. Ouvrez la télé sur le PC, puis scannez le QR code avec le téléphone.
2. Sur le PC, ouvrez les outils de développement, onglet **Réseau**, filtre **WS**, puis la connexion `0.peerjs.com` :
   - pendant la mise en relation, seuls des messages `OFFER`, `ANSWER` et `CANDIDATE` passent ;
   - pendant la partie, seuls des `HEARTBEAT` passent, et aucune commande.
3. Ouvrez `chrome://webrtc-internals` : le canal de données est visible, ainsi que la paire de candidats choisie et ses octets échangés.
4. Le panneau de la télé affiche le type de liaison, la latence, les octets échangés en P2P et le code de sécurité de chaque manette.
5. Le test automatisé `test/p2p_test.py` fait tout cela sans intervention :
   - il lance une télé et un téléphone dans deux navigateurs isolés, avec une signalisation simulée ;
   - il joue au Snake, envoie un message et une photo ;
   - il vérifie qu'un intrus avec un mauvais jeton est refusé ;
   - il compte les messages passés par la signalisation : **4 pour la mise en relation, 0 pendant la partie**.

---

## Lancer le projet

```bash
npm install
npm run build          # produit dist/ (site statique)
npx serve dist         # ou n'importe quel serveur statique
```

Le téléphone doit pouvoir joindre la page, et WebRTC demande HTTPS hors de `localhost`. Pour tester avec un vrai téléphone, le plus simple est donc d'utiliser le déploiement Vercel.

### Déploiement sur Vercel

1. Importez le dépôt GitHub dans Vercel (*Add New → Project*).
2. Vercel lit `vercel.json` : `npm ci`, `npm run build`, puis il publie le dossier `dist/`. Aucun réglage ni variable d'environnement n'est nécessaire.
3. Ouvrez l'URL de production sur le PC, allez en salle 2, puis appuyez sur **E** face à la télé.

### Commandes du musée

| Touche | Action |
|---|---|
| ZQSD / WASD | Se déplacer |
| Souris | Regarder |
| E / clic | Interagir |
| Espace | Sauter (double saut une fois gagné à la roulette) |
| C | Dash (une fois gagné à la roulette) |
| Échap | Paramètres, dont la fréquence de parole de Flopy |
| H | Aide |

Sur la télé, les flèches du clavier permettent aussi de jouer sans téléphone.

### Modifier les répliques de Flopy

Toutes les phrases de Flopy sont dans `src/flopy.txt`, au format `clé = texte`. Quand une clé est répétée, Flopy choisit une des versions au hasard. Après une modification, reconstruisez et republiez le site.

### Page des créateurs

Le QR code de la stèle (salle 2) mène à `/createurs/`. La photo se place dans `public/createurs/photo.jpg` et les noms se changent dans `public/createurs/index.html`.

---

## Organisation du code

```
public/            fichiers statiques copiés tels quels (index.html, médias ;
                   l'affiche de la salle 3 se place dans public/media/poster-lol.jpg)
src/p1_core.js     moteur : rendu Three.js, sons, destruction, particules
src/p2_world.js    salles, murs, extérieur, personnages
src/p3_rooms.js    hall, salle 1, salle 3 (décor), réacteur
src/p4_game.js     joueur, Flopy, interactions, boucle de jeu
src/p5_casino.js   roulette, course à l'IA, bonus
src/p6_head.js     arsenal et armes
src/p6_fx.js       explosions, finale
src/p7_comm.js     salle 2 : télé P2P (hôte PeerJS), Snake, stands
src/p8_inventions.js salle 3 : bombe, valise et clé, cigarettes, affiche
src/manette/       page téléphone : manette, messages, photos (client PeerJS)
src/flopy.txt      répliques de Flopy
build.mjs          construction (esbuild) vers dist/
vercel.json        construction et en‑têtes de sécurité pour Vercel
test/              tests Playwright (visite du musée, test P2P de bout en bout)
```

Bibliothèques utilisées :

- [Three.js](https://threejs.org) pour la 3D ;
- [PeerJS](https://peerjs.com) pour WebRTC et la signalisation ;
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) pour les QR codes ;
- [esbuild](https://esbuild.github.io) pour la construction.

### Tests

```bash
pip install playwright && playwright install chromium
npm run build:test                 # version avec crochets de test
python3 test/p2p_test.py           # P2P de bout en bout (signalisation simulée)
python3 test/run.py s2             # visite de la salle 2, captures dans /tmp/shots
npm run build                      # reconstruire la version de production
```
