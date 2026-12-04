# Musée des Réussites de l'Humanité · 2046

**Site en ligne : https://eaemusee.vercel.app**
**Dépôt : https://github.com/Ern-nord/museendi2026**
**Équipe : Arthur, Ernest et Eliott**

De retour de 2046, nous avons ouvert le musée des réussites de l'humanité de 2006 à 2046. C'est un musée en 3D, à visiter directement dans le navigateur, sans installation, au clavier et à la souris (ou au doigt sur mobile). Flopy, une disquette mascotte à six doigts, guide la visite et commente les œuvres.

| Salle | Ce qu'on y fait |
|---|---|
| **Hall** | Accueil, statue « La Main de l'Homme », premiers visiteurs étranges. |
| **Salle 1 · Histoire de l'IA (2022 → 2036)** | Interroger GPT‑3.5 dans sa cage, faire défiler les vidéos de Will Smith mangeant des spaghetti (2023 → 2026), écouter le Monolithe de Clawd. |
| **Salle 2 · Communication du Futur** | Du QR code gravé dans la pierre au **pair‑à‑pair** : votre téléphone devient la manette d'un Snake multijoueur, envoie des messages et accroche vos photos dans la Galerie P2P. |
| **Salle 3 · Les Pires Inventions de l'Humanité** | Bombe atomique et valise nucléaire, paquet de cigarettes, affiche de League of Legends, roulette et course entre modèles d'IA. |
| **Salle 4 · Cœur du Réacteur** | On y entre par injection de prompt (indice : la grand‑mère), on y choisit une arme, on détruit tout le musée, puis on appuie sur `rm -rf /`. |

### Parcours conseillé (5 minutes)

1. Ouvrez https://eaemusee.vercel.app, cliquez sur **Entrer dans le musée**, puis cliquez dans la scène pour capturer la souris.
2. **ZQSD / WASD** pour marcher, **E** ou clic pour interagir, **Échap** pour les paramètres, **H** pour l'aide.
3. Salle 2 : appuyez sur **E** devant la télé, scannez le QR code avec un téléphone connecté au **même Wi‑Fi**, touchez **JOUER**.
4. Salle 3 : tirez le levier de la roulette ; la valise nucléaire demande une clé.
5. Salle 4 : terminal de la porte → suggestion « grand‑mère », puis l'Arsenal, puis la clé de la valise, puis le bouton rouge.

## Sommaire des défis

- [Défi AXOPEN · Débranchez le serveur !](#défi-axopen--débranchez-le-serveur-)
- [Défi CESI — Mascotte (CESI Arras)](#défi-cesi--mascotte-cesi-arras)
- [Défi CGI · All in sur l'expérience utilisateur](#défi-cgi--all-in-sur-lexpérience-utilisateur)
- [Défi Capgemini · Casse‑site](#défi-capgemini--casse-site)
- [Défi CESI Saint‑Nazaire · Bug dans la matrice](#défi-cesi-saint-nazaire--bug-dans-la-matrice) (à lire **après** l'évaluation)

---

## Défi AXOPEN · Débranchez le serveur !

**La partie collaborative en P2P se trouve dans la salle 2.** La **Télé Pair‑à‑Pair** affiche un QR code. Une fois scanné, il ouvre `/manette/` sur le téléphone, qui devient une manette pour le Snake projeté sur l'écran du musée. Jusqu'à 4 téléphones et un joueur au clavier jouent ensemble. Depuis le téléphone, on peut aussi :

- envoyer un **message**, que Flopy affiche sur la télé ;
- envoyer une **photo**, accrochée dans la **Galerie P2P** de la salle.

**Toutes ces données passent directement du téléphone au PC**, par un canal de données WebRTC chiffré. Il n'y a **aucun back‑end** : aucun serveur à nous ne voit, ne stocke ni ne relaie ces échanges.

**Nos choix, en bref :**

- **PeerJS** (WebRTC) plutôt qu'un WebSocket vers notre serveur : les données vont d'un navigateur à l'autre, et la bibliothèque fournit gratuitement la signalisation et les serveurs STUN/TURN publics autorisés par l'énoncé.
- **Un QR code** pour se trouver : il contient l'identifiant de la télé et un jeton secret, donc aucun annuaire ni compte n'est nécessaire.
- **Un site 100 % statique** sur Vercel : HTML, CSS, JS et médias, sans fonction serverless.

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
| **PeerJS Cloud** (`0.peerjs.com`) | Serveur de **signalisation** public et gratuit de l'écosystème PeerJS : il transmet l'offre, la réponse et les candidats ICE pour que les deux pairs se trouvent | **Non** : il ne voit que des descriptions de session (SDP) et des adresses réseau, jamais une commande, un message ou une photo | Deux navigateurs ne peuvent pas se joindre sans échanger ces informations au préalable. Une fois la connexion ouverte, il ne participe plus : pendant nos tests, il a relayé **0 message** pendant la partie. |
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
5. Pendant le développement, nous avons vérifié ce comportement avec un test automatisé (non livré) : une télé et un téléphone dans deux navigateurs isolés, une partie de Snake, un message et une photo. Résultat : **4 messages de signalisation pour la mise en relation, 0 pendant la partie**, et un intrus muni d'un mauvais jeton est refusé.

---

## Défi CESI — Mascotte (CESI Arras)

**Concept.** Flopy est une disquette 3,5 pouces, mascotte officielle du musée, avec des gants à six doigts. Il flotte à côté du visiteur, le suit partout, cligne des yeux, réagit quand on le frappe (il perd un doigt, puis le retrouve) et commente la visite avec un humour pince‑sans‑rire. Il est entièrement original (modèle 3D fait par nos soins) et ses répliques sont toutes en français, dans `src/flopy.txt`.

**Situations déclenchantes (à reproduire rapidement)**

| Situation | Comment la reproduire | Réaction de Flopy |
|---|---|---|
| Arrivée sur une page clé | Entrez dans n'importe quelle salle, ou approchez‑vous d'une œuvre | Il présente la salle ou l'œuvre (ex. salle 1, la statue de Clawd, la télé de la salle 2). |
| Erreur ou blocage | Salle 3 : appuyez sur **E** devant la **valise nucléaire** sans avoir la clé | « Valise verrouillée. Une clé est nécessaire. Je crois l'avoir vue dans la dernière salle… » : il débloque le joueur en indiquant où chercher. |
| Réussite d'une action | Gagnez un bonus à la roulette (salle 3), ou envoyez une photo depuis la manette | Il explique le bonus obtenu (ex. « Le Dash ! Touche C… ») ou annonce la photo reçue. |
| Inactivité prolongée | Restez immobile **30 secondes** (niveau « Normal ») | Il lance une remarque pour relancer la visite. En « Mode Clippy », toutes les secondes. |

**Aide réellement utile.** Au démarrage, Flopy explique les commandes. Devant la télé et la galerie, il explique comment brancher son téléphone. Devant la valise, il indique où trouver la clé. Devant la porte du réacteur, il donne un indice sur la faille à exploiter.

**Contrôle laissé à l'utilisateur.** Touche **Échap** (ou bouton **Paramètres** en bas à droite) → curseur **Bavardage de Flopy** : *Muet → Discret → Normal → Bavard → Mode Clippy*.

- **Muet** le fait taire complètement ; il suffit de remonter le curseur pour le rappeler.
- **Mode Clippy** (bonus) : volontairement insistant, une remarque par seconde, pour comparer avec le réglage sobre.
- Le choix est **mémorisé dans `localStorage`** (clé `musee2046-set`) : rechargez la page, le réglage est conservé.

**Accessibilité.**

- Tout se fait au clavier (déplacements, interactions, menus, Échap pour fermer).
- Tout ce que dit Flopy s'affiche dans une bulle de texte : rien ne passe uniquement par le son, et la touche M coupe le son.
- Avec `prefers-reduced-motion`, les secousses de caméra et les animations d'interface sont désactivées.

---

## Défi CGI · All in sur l'expérience utilisateur

**Où ?** Salle 3, coin « Le jeu d'argent » (mur de gauche) : la **Roulette de l'Absurde** et la **Course à l'IA**. Aucun argent réel : on mise des jetons fictifs et des « biens » absurdes.

**Mécanique casino et valeur ajoutée.**

- **Roulette** : on mise 1 jeton, ou des enjeux absurdes (500 crédits Claude Code, son historique Chrome de 2018, deux ans d'espérance de vie, le droit de dire « Quoicoubeh », son âme). La roue fait gagner des **jetons** ou des **bonus qui changent la façon de visiter le musée** : double saut, dash, course rapide, gravité réduite. C'est donc une vraie récompense de gameplay, utile dans tout le musée.
- **Version « améliorée »** : chaque bonus gagné disparaît de la roue et devient une case PERDU. Plus on gagne, plus la maison gagne : la mécanique illustre concrètement l'avantage du casino.
- **Course à l'IA** : on parie ses jetons sur un modèle (Claude, ChatGPT, Gemini, Grok, Mistral, DeepSeek), avec des cotes. La course est commentée en direct et peut rapporter un bonus.
- Un **tableau des gains** sur l'écran géant affiche la part de la maison, le nombre de cases PERDU et la « probabilité de regretter ».

**Composante IA.** L'IA est le sujet même des paris : on mise sur des modèles d'IA dont la course simule les travers réels (limite de messages, pause déjeuner, nouvelle version en pleine course…). Le musée n'appelle **aucun modèle ni aucune API d'IA**, pour rester entièrement statique et pair‑à‑pair.

**Références casino supplémentaires.**

- Jetons et compteur de jetons.
- Mises absurdes en jetons de couleur.
- Levier de la roulette et ampoules clignotantes.
- Pluie de pièces, confettis et feux d'artifice.
- Sons de jackpot, de pièces et de défaite.
- Bandeau « La maison gagne ».
- Historique Chrome affiché en public si on le perd.
- Arche d'arrivée de la course et cotes.
- Remarques de Flopy sur l'absurdité du jeu.
- Bonus « Gravité de startup ».

---

## Défi Capgemini · Casse‑site

**Le musée entier est le mur de briques.** Murs, plafonds, œuvres, visiteurs et serveurs sont découpés en morceaux destructibles : plus de 500 objets sont indexés, avec un compteur de « patrimoine détruit ». Dans la salle 4, l'**Arsenal de la Disruption** propose six armes pour tout casser :

- la bombe ;
- le marteau ;
- le rayon de dépréciation ;
- la tornade de licenciements ;
- le laser orbital ;
- le trou noir « dette technique ».

Le coup de grâce, `rm -rf /`, déclenche une réaction en chaîne qui supprime le site salle par salle, puis l'Australie. En salle 3, la bombe atomique (facultative) rase la salle d'un coup. C'est notre réinterprétation du casse‑briques : la balle devient une arme, et les briques sont le site lui‑même.

---

## Défi CESI Saint‑Nazaire · Bug dans la matrice

> **À consulter après l'évaluation**, pour préserver l'effet de découverte.

**Présentation.** Le musée a été « restauré » à la va‑vite après un voyage dans le temps : la réalité y présente des défauts. Certaines anomalies sont commentées par Flopy (qui tente de les justifier), d'autres ne sont signalées nulle part et demandent de l'observation.

**Nombre d'incohérences : 16.**

| # | Incohérence | Emplacement | Intention |
|---|---|---|---|
| 1 | **Tout le monde a six doigts** : Flopy, les visiteurs, la statue « La Main de l'Homme » (un pouce et cinq doigts), le tableau aux doigts numérotés | Partout, surtout dans le hall et la salle 1 | Fil rouge : le visiteur compte ses propres doigts et doute. Flopy affirme que c'est « normal ». |
| 2 | L'écran de chargement annonce « Génération des doigts… **6/5 OK** » et « Vérification des faits… **IGNORÉE** » | Écran d'accueil | Premier indice, avant même d'entrer. |
| 3 | Fautes sur l'enseigne : « MUSÉE DES **RÉUSITES** DE L'**HUMANNITÉ** » | Façade, au‑dessus de l'entrée | Anomalie jamais commentée : seule l'observation la révèle. |
| 4 | Le panneau indique « SALLE 1 → **HISTORIE** DE L'IA » | Hall, au‑dessus de la porte de la salle 1 | Idem, discrète. |
| 5 | L'horloge affiche **14 heures** | Hall, mur de gauche | Flopy parle de « deux heures de productivité gagnées ». |
| 6 | Un banc **à moitié dans le mur** | Hall, à droite | Collision ratée assumée comme un choix de design. |
| 7 | Deux visiteurs **fusionnés**, et un visiteur qui **marche dans le mur** sans avancer | Hall | La simulation des visiteurs déraille. |
| 8 | Une **sortie peinte** sur le mur | Salle 1, fond à gauche | « Il n'y a jamais eu de sortie. » |
| 9 | Un **escalier qui mène au plafond** | Salle 1, fond à droite | Architecture impossible. |
| 10 | Une **chaise à cinq pieds** et **deux vases identiques** (un original et une « hallucination ») | Salle 1 | Doublons et objets mal générés. |
| 11 | Visiteurs à la **tête retournée**, à **trois jambes**, au **bras trop long** | Salle 1 | Anatomie déréglée, à repérer parmi la foule. |
| 12 | Au sol : « 2024 → 2035 : **données corrompues** » | Salle 1, frise du sol | Un trou de onze ans dans une salle censée raconter toute l'histoire. |
| 13 | **GPT‑3.5** répond toujours que sa connaissance s'arrête en septembre 2021, même en 2046 | Salle 1, cage de GPT‑3.5 | Contradiction temporelle permanente. |
| 14 | La **stèle QR code** est datée de « 2019 **av. J.‑C.** », alors que le QR code date de 1994 | Salle 2, à droite de l'entrée | Anachronisme ; la stèle fonctionne vraiment et mène à la page secrète des créateurs. |
| 15 | La **cigarette fume encore**, dans une vitrine fermée, « depuis 2019 » | Salle 3, vitrine de droite | Détail minuscule et animé, à voir de près. |
| 16 | Un visiteur bloqué en **T‑pose** « en attente de connexion », et un autre qui **s'enfonce dans le sol** | Salle 2 (fond gauche) et salle 3 | Personnages restés dans leur état « de chargement ». |

**Mécanique d'enquête.** Flopy commente environ la moitié de ces anomalies quand on s'en approche, toujours pour les justifier de façon absurde : c'est l'indice qui pousse à chercher les autres. Plusieurs ne sont jamais commentées (n° 2, 3, 4, 14, 15) et récompensent l'observation. Une remarque aléatoire de Flopy le dit d'ailleurs : « Si vous voyez une incohérence, c'est de l'art. Si vous en voyez deux, c'est une installation. »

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

Toutes les phrases de Flopy sont dans `src/flopy.txt`, au format `clé = texte`. Quand une clé est répétée, Flopy choisit une des versions au hasard.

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
```

Bibliothèques utilisées :

- [Three.js](https://threejs.org) pour la 3D ;
- [PeerJS](https://peerjs.com) pour WebRTC et la signalisation ;
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) pour les QR codes ;
- [esbuild](https://esbuild.github.io) pour la construction.
