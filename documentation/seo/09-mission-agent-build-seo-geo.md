# 09 — Mission de l'agent Build : SEO, GEO et magazine « BleuSIM Travel Guides »

Rédigé le 4 décembre 2026. Destinataire : l'agent Claude qui construit bleusim.com (session de l'associé).
Mode d'emploi : copier ce document dans le dépôt du site (par exemple `docs/mission-seo-geo.md`) et le donner à l'agent au début de chaque session de travail, avec la consigne « Exécute la tâche Tx de docs/mission-seo-geo.md ».

---

## 0. Règles qui s'appliquent à toutes les tâches

**Sources de vérité, dans cet ordre :**
1. `valisim/00-referentiel-valisim.md` (décisions et chiffres validés)
2. Ce document (ce qu'il faut construire)
3. Le Plan SEO : https://claude.ai/artifact/7jRjJTdNNEBFyJaPayrVjV (audit, 72 titres, maillage)
4. La passation SEO : `valisim/08-passation-seo-redaction.md`
5. **La carte éditoriale : `valisim/10-carte-editoriale-articles.md`** : chaque article, son adresse, son mot-clé, son contenu et ses liens. C'est la liste de travail des rédacteurs (T17) et la base de `content/keyword-map.csv`.

**Règles de travail :**
- **Une tâche à la fois, dans l'ordre.** Pour chaque tâche : lire le code concerné → proposer un plan court → implémenter → vérifier chaque critère d'acceptation → rendre un rapport (format en 0.2).
- **Ne rien inventer.** Aucun prix, aucune caractéristique d'opérateur, aucune donnée de test n'est écrit en dur. Les prix viennent toujours du catalogue (la grille validée, document 07). Si une information manque, l'agent s'arrête et la demande.
- **Les deux verrous restent fermés** (`Disallow: /` dans robots.txt et `noindex`) jusqu'au feu vert écrit de PATRIS (tâche T18). Si Google indexe des prix de test, il lui faudra des semaines pour les oublier.
- **Une seule valeur de configuration pour l'URL du site** (`SITE_URL`). Aucune URL absolue écrite à la main ailleurs.
- **Signaler, ne pas trancher**, sur tout ce qui touche aux prix, aux fournisseurs, au choix des pays ou au texte marketing.

### 0.1 Pourquoi cet ordre

Le contenu ne sert à rien tant que les robots ne peuvent pas lire le site proprement (phase A). Le magazine a besoin de ses gabarits et de ses contrôles automatiques avant le premier article (phase B). La rédaction démarre ensuite (phase C). On n'ouvre le site aux moteurs qu'une fois tout cela prêt et vérifié (phase D).

### 0.2 Format du rapport de fin de tâche

```
Tâche : Tx — titre
Fait : 3 à 6 lignes
Critères d'acceptation : liste avec ✅ ou ❌, et la preuve (commande, URL testée, capture)
Fichiers modifiés : liste
Risques ou questions pour PATRIS : liste, ou « aucun »
```

---

## 1. Vue d'ensemble

| # | Tâche | Pourquoi | Dépend de | Semaine |
|---|---|---|---|---|
| **Phase A — Fondations techniques** |||||
| T1 | Un seul domaine | Google voit aujourd'hui deux sites qui se concurrencent | — | 7–13/12 |
| T2 | Une seule forme d'URL | Pour la même raison, page par page | T1 | 7–13/12 |
| T3 | Vrais prix et source unique des prix | Ne jamais faire indexer de prix faux | — | 7–13/12 |
| T4 | Règle d'indexation des 7 langues | Des traductions mécaniques indexées font baisser la qualité perçue du site entier | Décision de PATRIS | 7–13/12 |
| T5 | Données structurées | Les moteurs et les IA comprennent ce qu'est chaque page | T3 | 7–13/12 |
| T6 | robots.txt prêt à l'ouverture | Laisser entrer les bons robots le jour J | — | 7–13/12 |
| T7 | Sitemaps par section | Faire découvrir vite les nouvelles pages | T1, T2, T4 | 7–13/12 |
| T8 | Vitesse et rendu | La vitesse fait partie des critères de classement et de la conversion | — | 7–13/12 |
| T9 | Mesure | Savoir quelles pages et quels canaux vendent, IA comprises | — | 7–13/12 |
| **Phase B — Magazine Travel Guides** |||||
| T10 | Modèle de contenu | Chaque article porte les mêmes champs : rien ne s'oublie | — | 7–13/12 |
| T11 | Gabarits des pages | Le plan d'article lisible par Google et les IA est imposé par le code | T10 | 7–13/12 |
| T12 | Pages auteurs et charte éditoriale | La confiance (E-E-A-T) : qui écrit, comment on vérifie | T10 | 7–13/12 |
| T13 | Maillage interne automatique | Construire l'autorité par pays, et zéro page orpheline | T11 | 14–20/12 |
| T14 | Contrôle qualité au build | Bloquer automatiquement un article incomplet ou risqué | T10 | 14–20/12 |
| T15 | Fraîcheur des contenus | Les moteurs et les IA privilégient les pages à jour | T10 | 14–20/12 |
| T16 | Spécificités GEO (moteurs d'IA) | Être cité par ChatGPT, Perplexity, le mode IA de Google | T11 | 14–20/12 |
| **Phase C — Équipe de rédaction** |||||
| T17 | Rédacteurs spécialisés et chaîne de production | Écrire vite sans perdre la justesse des faits | T10, T14 | 14–20/12 |
| **Phase D — Ouverture et routine** |||||
| T18 | Contrôle avant ouverture, puis ouverture | Ouvrir une seule fois, proprement | Tout le reste | Feu vert de PATRIS |
| T19 | Routine après chaque publication | Faire indexer et relier chaque nouvel article | T18 | Chaque article |

---

## Phase A — Fondations techniques

### T1 — Un seul domaine : bleusim.com sans www

**Constat (audit du 4/12) :** le site répond sur www.bleusim.com, mais les canoniques, le hreflang, le sitemap et le fil d'Ariane pointent vers bleusim.com.
**Pourquoi :** Google doit savoir quelle version garder. Des signaux contradictoires répartissent l'autorité entre les deux versions et ralentissent l'indexation.
**À faire :**
- Servir le site sur `https://bleusim.com` ; rediriger `www` vers cette adresse en **301**, en gardant le chemin et les paramètres.
- Définir `SITE_URL=https://bleusim.com` ; générer à partir de cette valeur canoniques, hreflang, sitemap, fil d'Ariane, données structurées et balises Open Graph.
- Une seule redirection (pas de chaîne http → www → sans www).

**Critères d'acceptation :**
- `curl -I https://www.bleusim.com/esim/turkey/` → `301` vers `https://bleusim.com/esim/turkey/`
- `curl -I http://bleusim.com/` → un seul saut vers `https://bleusim.com/`
- Aucune occurrence de `www.bleusim.com` dans le HTML rendu ni dans le sitemap (`grep` sur 10 pages).

### T2 — Une seule forme d'URL (barre finale)

**Constat :** canonique `/esim/morocco/`, mais sitemap et liens internes en `/esim/morocco` ; hreflang `/fr/` dans la page, `/fr` dans le sitemap.
**Pourquoi :** pour Google, `/esim/morocco` et `/esim/morocco/` sont deux pages. L'incohérence crée des doublons et gaspille l'exploration.
**À faire :** adopter la **barre finale partout** (cohérent avec `/travel-guides/turkey/`), rediriger l'autre forme en 301, mettre à jour liens internes, canoniques, hreflang et sitemap. Si le site tourne sous Next.js : `trailingSlash: true`.
**Critères d'acceptation :** `curl -I /esim/morocco` → 301 vers `/esim/morocco/` ; un contrôle automatique sur tout le sitemap confirme que chaque URL répond `200` et que la canonique est identique à l'URL elle-même.

### T3 — Vrais prix, et une source unique pour tous les prix

**Constat :** « Sandbox catalog » affiché ; 10 Go Maroc à 16,85 $ au lieu de 18,99 $.
**Pourquoi :** un prix faux indexé reste visible des semaines, et le prix affiché doit être identique au prix des données structurées, sinon Google peut ignorer ces données.
**À faire :**
- Charger la grille validée (document 07, et les mises à jour validées dans le référentiel) ; retirer toute mention « sandbox » ou « test ».
- Une seule fonction fournit le prix d'un forfait ; la page de vente, l'encadré produit des articles et les données `Offer` l'utilisent.
- **Aucun prix écrit dans le texte d'un article** : les articles appellent un composant `<PlanPrice country="turkey" plan="10gb" />`.
- Pays dont le prix n'est pas encore validé (Japon, Chine, à confirmer dans le référentiel) : le composant affiche « See plans » au lieu d'un prix.

**Critères d'acceptation :** le prix de 10 Go affiché sur /esim/turkey/ égale celui de la grille ; le même chiffre se retrouve dans le JSON-LD `Offer` ; une recherche `grep -i sandbox` sur le site rendu ne renvoie rien.

### T4 — Règle d'indexation des 7 langues

**Constat :** 574 URL dans 7 langues ; les traductions sont mécaniques (« eSIM pour Maroc », `/fr/esim/morocco`).
**Pourquoi :** Google évalue la qualité du site dans son ensemble. Des centaines de pages traduites mécaniquement, une fois indexées, peuvent tirer vers le bas les pages anglaises, qui sont la priorité du pilote [PROBABLE].
**Décision à faire valider par PATRIS avant d'implémenter. Défaut recommandé :**
- **Anglais : indexable.**
- **Autres langues : `noindex, follow`**, retirées du sitemap, et **absentes du hreflang** tant qu'un locuteur natif ne les a pas relues. Les pages restent en ligne pour les visiteurs.
- Une langue repasse en indexable pays par pays, après relecture (par exemple : français, Turquie relue → `/fr/esim/turkey/` indexable).
- Le magazine Travel Guides est **en anglais uniquement** au lancement : aucun hreflang sur ses pages.

**Critères d'acceptation :** un tableau de configuration (langue × indexable) pilote à la fois le `robots meta`, le sitemap et le hreflang ; un test vérifie qu'aucune page `noindex` n'apparaît dans le sitemap ni comme cible de hreflang.

### T5 — Données structurées (JSON-LD)

**Pourquoi :** les données structurées décrivent sans ambiguïté ce qu'est une page (un produit et son prix, un article et son auteur, une organisation). Google s'en sert pour certains affichages enrichis ; les IA s'appuient sur un contenu clair et cohérent. Elles doivent toujours refléter ce qui est visible sur la page.
**À faire :**

| Page | Types | Champs obligatoires |
|---|---|---|
| Accueil | `Organization`, `WebSite` | nom « BleuSIM », URL, logo, `sameAs` (réseaux sociaux, quand ils existent), `contactPoint` (support) |
| Page de vente pays | `Product` + `Offer` (un par forfait), `BreadcrumbList`, `FAQPage` | nom, description, `price`, `priceCurrency`, `availability`, `url` ; prix issus de T3 |
| Article | `Article` (ou `BlogPosting`), `BreadcrumbList`, `FAQPage` si la FAQ est visible | `headline`, `author` (`Person` avec `url` vers sa page auteur), `datePublished`, `dateModified`, `publisher` (Organization), `image` |
| Pilier pays et accueil du magazine | `CollectionPage`, `BreadcrumbList` | — |
| Page auteur | `ProfilePage` + `Person` | nom, rôle, `sameAs` |

À savoir : depuis 2023, Google n'affiche plus les FAQ enrichies que pour quelques sites officiels (administrations, santé) [CONFIRMÉ]. Le balisage `FAQPage` reste utile pour structurer la page, mais il ne faut pas en attendre d'affichage enrichi.

**Critères d'acceptation :** zéro erreur au test des résultats enrichis de Google et au validateur schema.org sur une page de chaque type ; un test automatique compare le prix du JSON-LD au prix affiché.

### T6 — robots.txt prêt pour l'ouverture (préparé, pas encore mis en ligne)

**Pourquoi :** le jour J, on veut laisser entrer les moteurs de recherche et les robots qui alimentent les réponses des IA, et garder fermées les pages privées.
**Fichier à préparer (`robots.open.txt`), activé seulement à la tâche T18 :**

```
User-agent: *
Allow: /
Disallow: /account/
Disallow: /checkout/
Disallow: /api/

# Moteurs de recherche et robots de recherche des IA : autorisés explicitement
User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Claude-SearchBot
Allow: /

Sitemap: https://bleusim.com/sitemap.xml
```

**Décision à faire prendre par PATRIS :** les robots d'entraînement (`GPTBot`, `ClaudeBot`, `Google-Extended`) ne servent pas à la recherche ; ils servent à entraîner les modèles. Les autoriser peut faire connaître la marque aux modèles futurs, sans gain mesurable à court terme [HYPOTHÈSE]. Recommandation : les autoriser, le site ne contient rien de confidentiel.
**Critères d'acceptation :** le fichier passe le testeur robots.txt de la Search Console ; les chemins privés sont bloqués et les pages publiques autorisées.

### T7 — Sitemaps par section

**Pourquoi :** des sitemaps séparés montrent dans la Search Console quelle section est indexée ou non, et accélèrent la découverte des nouveaux articles.
**À faire :** un index `sitemap.xml` qui renvoie vers `sitemap-esim.xml` (pages de vente indexables), `sitemap-guides.xml` (magazine), `sitemap-pages.xml` (accueil, aide, à propos, charte). Seules les pages indexables y figurent (T4). `lastmod` = la vraie date de dernière modification du contenu, jamais la date du build.
**Critères d'acceptation :** chaque URL des sitemaps répond `200`, est indexable et a une canonique identique à elle-même ; `lastmod` ne change pas quand on relance un build sans modifier le contenu.

### T8 — Vitesse et rendu

**Pourquoi :** les Core Web Vitals font partie des signaux de classement, et la vitesse sur mobile pèse directement sur la conversion. Les robots des IA lisent mal les contenus qui n'apparaissent qu'après l'exécution de JavaScript [PROBABLE].
**À faire :** pages du magazine générées à l'avance (statique ou rendu côté serveur) : tout le texte, les tableaux et la FAQ sont présents dans le HTML initial ; images en WebP ou AVIF, avec `width`, `height` et un `alt` descriptif ; chargement différé sous la ligne de flottaison ; aucun script tiers bloquant.
**Objectifs sur mobile :** LCP < 2,5 s · INP < 200 ms · CLS < 0,1.
**Critères d'acceptation :** score Lighthouse mobile ≥ 90 en performance et en SEO sur une page de vente, un pilier et un article ; `curl` d'un article (sans JavaScript) contient le texte de la réponse courte, le tableau de faits et la FAQ.

### T9 — Mesure

**Pourquoi :** sans mesure, on ne sait pas quel article ni quel canal vend ; or chaque action doit coûter moins que la marge d'une vente (document 04).
**À faire :**
- Google Search Console (propriété de domaine, vérification par DNS) et Bing Webmaster Tools (import depuis la Search Console). Bing alimente aussi une partie des réponses de ChatGPT et de Copilot [PROBABLE].
- **IndexNow** : notification automatique à chaque publication ou modification (Bing et d'autres moteurs ; Google ne l'utilise pas).
- GA4 : événement `purchase` avec la valeur et le pays du forfait ; paramètres UTM conservés jusqu'au paiement.
- Au paiement, la question « How did you hear about us? », avec une réponse « ChatGPT / AI assistant ».
- Segment GA4 « Trafic IA » : visites venant de chatgpt.com, perplexity.ai, copilot.microsoft.com, gemini.google.com, claude.ai.

**Critères d'acceptation :** un achat test apparaît dans GA4 avec sa source et sa valeur ; une visite test depuis un lien `?utm_source=test` est retrouvée à l'achat ; l'appel IndexNow renvoie `200` ou `202`.

---

## Phase B — Le magazine « BleuSIM Travel Guides »

Arborescence (Plan SEO, section « Organisation du magazine ») :

```
/travel-guides/                               accueil du magazine
/travel-guides/<pays>/                        pilier pays
/travel-guides/<pays>/<sujet>/                article pays
/travel-guides/esim/<sujet>/                  guides eSIM universels
/travel-guides/roaming/<sujet>/               itinérance et opérateurs
/travel-guides/tips/<sujet>/                  conseils transversaux
/esim/<pays>/                                 page de vente (existe déjà)
/about/  /about/authors/<nom>/  /editorial-policy/  /how-we-test/
```

Règle d'adresse : **pas d'année dans l'adresse** (`/best-esim-for-turkey/`, et non `/best-esim-for-turkey-2027/`). L'année peut figurer dans le titre ; l'adresse, elle, reste stable et garde son ancienneté.

### T10 — Modèle de contenu

**Pourquoi :** si chaque article porte les mêmes champs, aucun élément utile au référencement ne peut être oublié, et les contrôles automatiques (T14) peuvent les vérifier.
**À faire :** articles en fichiers Markdown/MDX dans le dépôt (ou dans un CMS équivalent), avec un en-tête validé par un schéma (par exemple zod). Champs :

```yaml
---
title: "Best eSIM for Turkey (2027): plans compared"     # = la question ou la promesse ; ≤ 60 caractères conseillé
metaDescription: "..."                                     # 140–155 caractères
slug: best-esim-for-turkey
category: destinations            # destinations | esim | roaming | tips
country: turkey                   # vide pour les guides universels
market: uk                        # uk | us | both : opérateurs, devises et visas à citer
primaryKeyword: best esim for turkey                       # unique sur tout le site
secondaryKeywords: [does esim work in turkey, turkey imei registration]
intent: commercial                # informational | commercial | transactional
answer: >-                        # réponse courte affichée en tête (40 à 70 mots, avec un chiffre)
  ...
keyFacts:                         # tableau de faits ; chaque ligne a sa source
  - { label: "Main carriers", value: "Turkcell, Vodafone TR, Türk Telekom", source: 1 }
factsVerifiedAt: 2026-12-14
fieldTest: { done: false }        # { done: true, date, place, downloadMbps, notes }
author: patris                    # une vraie personne, avec sa page auteur
reviewedBy: patris
datePublished: 2026-12-15
dateModified: 2026-12-15
sources:
  - { id: 1, title: "...", url: "https://...", accessed: 2026-12-14 }
faq:
  - { q: "...", a: "..." }
product: { country: turkey, highlightPlan: 10gb }
relatedSlugs: [turkey-travel-tips, istanbulkart]
status: draft                     # draft | factcheck | seo | review | published
---
```

**Critères d'acceptation :** un article auquel il manque un champ obligatoire fait échouer le build avec un message clair ; trois articles d'exemple (un par catégorie principale) passent la validation.

### T11 — Gabarits des pages

**Pourquoi :** Google et les IA reprennent en priorité une réponse courte, datée, appuyée sur un fait vérifiable, dans une page bien structurée. Si le gabarit impose cette structure, chaque article l'aura, quel que soit le rédacteur.

**Gabarit « article », dans cet ordre :**
1. Fil d'Ariane : Home › Travel Guides › Turkey › Best eSIM for Turkey
2. H1 = `title`
3. Ligne auteur : nom (lien vers sa page) · « Updated <dateModified> » · « Facts checked <factsVerifiedAt> »
4. **Encadré « Quick answer »** = `answer`
5. **Tableau de faits** (`keyFacts`), avec « Verified on <date> » et les numéros de source
6. Sommaire (si l'article dépasse 1 200 mots)
7. Corps : sous-titres H2/H3 formulés en questions
8. **Encadré produit en contexte** : forfait mis en avant, prix venant de T3, lien vers `/esim/<pays>/`. Jamais une bannière publicitaire.
9. Si `fieldTest.done` : bloc « Our field test », avec date, lieu et débit mesuré
10. FAQ (3 à 6 questions) et son JSON-LD
11. Sources (liste numérotée, avec la date de consultation)
12. Encadré auteur (photo, rôle, lien)
13. Articles liés (T13)

**Gabarit « pilier pays »** : réponse courte sur la connexion dans le pays, tableau de faits du pays (opérateurs, réseaux, prix d'une carte SIM locale, coût de l'itinérance des opérateurs britanniques et américains), liste de tous les articles du pays groupés par thème, encadré produit, FAQ.
**Gabarit « page de vente » (existante)** : ajouter le bloc « Before you buy » avec l'**opérateur local et le pays de sortie des données** (notre différence face aux concurrents, absente aujourd'hui), et le bloc « Travel tips for <pays> » avec 3 articles.
**Gabarit « rubrique »** (esim, roaming, tips) et **accueil du magazine** : liste des articles, les plus récents d'abord, avec un court texte d'introduction unique.

**HTML sémantique (utile aux IA) :** tableaux en `<table>` (jamais en image), listes en `<ul>`/`<ol>`, un seul H1, hiérarchie H2/H3 respectée, contenu des accordéons présent dans le HTML.

**Critères d'acceptation :** les 4 gabarits rendent correctement un article d'exemple de chaque catégorie ; le HTML brut (sans JavaScript) contient la réponse courte, le tableau, la FAQ et les sources.

### T12 — Pages auteurs, « À propos » et charte éditoriale

**Pourquoi :** Google évalue l'expérience, l'expertise, l'autorité et la fiabilité (E-E-A-T), surtout pour les sujets de voyage qui touchent à l'argent et à la sécurité. Les IA citent plus volontiers une source dont on voit qui l'écrit et comment elle vérifie [PROBABLE].
**À faire :**
- `/about/authors/<nom>/` pour chaque **vraie personne** qui signe ou relit (PATRIS, l'associé) : nom, rôle, expérience de voyage réelle, liens vers ses profils publics. **Aucun auteur inventé, aucun faux profil** : c'est trompeur pour le lecteur et risqué pour le site.
- `/about/` : qui exploite BleuSIM (Vibe Digital LLC), contact, support.
- `/editorial-policy/` : comment on choisit les sujets, comment on vérifie les faits (sources officielles, date de vérification), le rythme des mises à jour, la **rédaction assistée par IA avec relecture humaine**, la neutralité des comparatifs (concurrents inclus, et on dit quand le forfait du lecteur suffit).
- `/how-we-test/` : méthode des tests de terrain (appareil, application de mesure de débit, lieux, dates).

**Critères d'acceptation :** chaque article renvoie vers une page auteur existante ; les pages charte et méthode sont liées depuis le pied de page et depuis chaque article.

### T13 — Maillage interne automatique

**Pourquoi :** Google et les IA font confiance à un site qui couvre un sujet en profondeur. Les liens internes signalent quels contenus forment un ensemble (un pays) et répartissent l'autorité vers les pages de vente.
**Les 8 règles du Plan SEO, traduites en composants :**

| Règle | Implémentation |
|---|---|
| Article → pilier dans les 150 premiers mots | Contrôlée par T14 (lien écrit par le rédacteur) |
| Article → page de vente | Encadré produit (T11), automatique |
| Article → 2 ou 3 articles du même pays | `relatedSlugs`, sinon complété automatiquement par les articles P1 du pays |
| Pilier → tous ses articles et la page de vente | Liste générée automatiquement |
| Page de vente → pilier + 3 articles | Bloc « Travel tips for <pays> », généré à partir des articles P1 |
| Guides universels là où la question se pose | Lien automatique vers « Is my phone eSIM compatible? » et « How to activate an eSIM » dans l'encadré produit ; vers « What is data roaming? » depuis chaque pilier |
| Articles opérateurs ↔ pays concerné | Champ `country` sur les articles roaming → lien croisé automatique |
| Pas de liens entre pays sans raison | Aucun bloc automatique qui mélange les pays |

**Outils à ajouter :** un rapport `npm run links` qui liste, pour chaque page, ses liens entrants et sortants, et signale les pages publiées qui ont **moins de 3 liens entrants** (pages orphelines) et les ancres répétées à l'identique plus de 3 fois.
**Critères d'acceptation :** le rapport tourne sur le site d'exemple ; un nouvel article sans liens entrants y apparaît comme orphelin.

### T14 — Contrôle qualité automatique au build

**Pourquoi :** avec plusieurs rédacteurs (T17) et 72 articles prévus, le seul moyen de garantir chaque règle est de la faire vérifier par la machine avant publication. Le build échoue sur une erreur ; un avertissement s'affiche dans le rapport.

| Contrôle | Niveau |
|---|---|
| Champ obligatoire manquant (T10) | Erreur |
| `answer` hors de 40–70 mots, ou sans aucun chiffre | Erreur |
| Moins de 2 sources, ou source sans date de consultation | Erreur |
| `factsVerifiedAt` vide ou de plus de 120 jours | Erreur |
| Repères `[VERIFY` ou `TODO` restés dans le texte | Erreur |
| Prix écrit en dur dans le texte (motifs `$12`, `£5`, `€9`… hors citations de tarifs d'opérateurs sourcés) | Erreur |
| Le mot « tested » dans le titre alors que `fieldTest.done` est faux | Erreur |
| Expressions interdites (liste en T17, par exemple « bypass censorship », « unblock », « guaranteed ») | Erreur |
| `primaryKeyword` déjà utilisé par une autre page, page de vente comprise (cannibalisation) | Erreur |
| Pas de lien vers le pilier dans les 150 premiers mots (articles pays) | Erreur |
| FAQ de moins de 3 ou de plus de 6 questions | Avertissement |
| Titre > 60 caractères ou meta description hors 140–155 | Avertissement |
| Plus de 3 liens entrants manquants (T13) | Avertissement |

**Critères d'acceptation :** un jeu d'articles de test, chacun cassé d'une façon différente, déclenche chaque erreur attendue.

### T15 — Fraîcheur des contenus

**Pourquoi :** tarifs, visas et règles changent. Une page datée et à jour inspire confiance au lecteur, à Google et aux IA ; une page fausse fait perdre des clients.
**À faire :** afficher `dateModified` ; un script `npm run stale` qui liste les articles dont `dateModified` dépasse 90 jours ou dont `factsVerifiedAt` dépasse 120 jours ; ne modifier `dateModified` que pour un changement réel du contenu (jamais pour une simple correction de style).
**Critères d'acceptation :** le script liste correctement les articles d'exemple vieillis artificiellement.

### T16 — Spécificités GEO (visibilité dans les moteurs d'IA)

**Pourquoi :** les assistants d'IA lisent les pages via la recherche (Bing, Google, leurs propres robots), découpent le texte en passages, puis citent les passages qui répondent directement, avec des faits datés et une source claire [PROBABLE]. Les règles ci-dessous sont des bonnes pratiques raisonnables, pas des garanties : personne ne contrôle ce que cite une IA.
**À faire :**
- **Cohérence de l'entité :** toujours écrire « BleuSIM » de la même façon ; une phrase de description identique sur l'accueil, la page À propos, les réseaux sociaux et les comparateurs (par exemple « BleuSIM is a travel eSIM brand that shows the local carrier and data routing country for every destination ») ; `Organization.sameAs` vers tous les profils officiels.
- **Passages autonomes :** chaque section H2 commence par une phrase qui répond à sa question sans dépendre du reste de l'article (un passage cité seul doit rester juste).
- **Données originales citables, avec adresse stable :** `/travel-guides/roaming/uk-roaming-costs/` (tableau des tarifs d'itinérance des opérateurs britanniques par pays, daté) et `/how-we-test/results/` (débits mesurés lors des tests de terrain). Ce sont les pages que d'autres sites et les IA ont une raison de citer.
- **Comparatifs équilibrés :** tableau BleuSIM contre concurrents, avec les prix des concurrents relevés à la source et datés. Dire quand un concurrent est meilleur sur un point.
- **llms.txt :** facultatif, en dernier. Aucune preuve qu'un grand moteur l'utilise aujourd'hui [HYPOTHÈSE]. Ne pas y passer plus de 30 minutes.

**Critères d'acceptation :** la phrase de description est identique partout (contrôle par `grep`) ; les deux pages de données originales existent avec leur gabarit, même vides de données au départ.

---

## Phase C — L'équipe de rédaction : rédacteurs spécialisés

### Analyse de la proposition de PATRIS

L'idée d'avoir des rédacteurs spécialisés est bonne, à trois conditions :

1. **Spécialiser par catégorie et par type de sources, pas par pays.** Un rédacteur « Turquie », un rédacteur « Maroc », etc. ne tiendrait pas à 240 pays et n'apporterait rien : la connaissance d'un pays vient de la recherche faite pour chaque brief. En revanche, écrire sur les tarifs d'opérateurs, sur l'installation d'une eSIM ou sur les visas demande des règles et des sources différentes. Les 4 rubriques du magazine donnent donc les 4 rédacteurs.
2. **Ajouter des rôles transversaux indépendants.** Le vrai risque n'est pas un texte mal écrit, c'est **un fait faux** (un tarif, une règle de visa) et **deux articles qui visent le même mot-clé**. Il faut un vérificateur qui n'a pas écrit le texte (un agent ne doit pas noter son propre travail) et un éditeur SEO unique, seul responsable des mots-clés et des liens.
3. **Les rédacteurs sont des outils internes, pas des auteurs publics.** L'article est signé par la vraie personne qui l'a relu et validé (T12). Pas de faux journalistes.

### T17 — Créer l'équipe dans `.claude/agents/` et la chaîne de production

**Pourquoi :** chaque agent a ses règles et ses sources dans un fichier ; la qualité ne dépend plus de la mémoire de la session. La chaîne impose qu'aucun article ne soit publié sans vérification des faits et sans relecture humaine.

**Les 7 rôles :**

| Agent | Écrit | Sources autorisées | Règles propres |
|---|---|---|---|
| `editeur-seo` | Les briefs ; meta, liens internes, champs SEO | Exports Semrush fournis par PATRIS, Plan SEO | Seul à attribuer un `primaryKeyword` ; tient la carte des mots-clés (`content/keyword-map.csv`) ; refuse un brief qui cannibalise une page existante |
| `redacteur-destinations` | Piliers pays et articles pays | Offices du tourisme, sites officiels, opérateurs locaux, données de test BleuSIM | Adapte opérateurs, devises et visas au `market` ; chaque fait reçoit un repère `[VERIFY: source]` |
| `redacteur-esim` | Guides eSIM universels | Pages d'aide officielles d'Apple, Samsung, Google et des opérateurs | Étapes numérotées ; nom exact des menus selon la version du système ; jamais d'étape non vérifiée |
| `redacteur-roaming` | Itinérance et opérateurs | Pages tarifaires officielles des opérateurs, datées | Chaque tarif cité avec sa date et son lien ; dit clairement quand le forfait du lecteur couvre déjà la destination |
| `redacteur-tips` | Conseils transversaux, sécurité, visas | Sources gouvernementales (FCDO au Royaume-Uni, travel.state.gov aux États-Unis) | Sujets sensibles (sécurité, santé) : ton neutre, renvoi aux avis officiels, aucun conseil médical |
| `verificateur-faits` | Un tableau de vérification, jamais le texte | Les sources citées, plus une recherche indépendante | N'a pas écrit l'article ; vérifie chaque chiffre, nom et règle ; statut ✅ / ❌ / ⚠️ par fait ; bloque si un ❌ reste |
| `relecteur-final` | Un rapport de relecture | Ce document, la charte éditoriale | Contrôle la conformité au gabarit, la neutralité, les expressions interdites et l'apport propre à BleuSIM ; prépare la validation de PATRIS |

**Chaîne de production d'un article (champ `status`) :**

```
1. brief       editeur-seo        → content/briefs/<slug>.md (modèle ci-dessous)
2. draft       redacteur-<rubrique> → content/guides/.../<slug>.mdx, status: draft
3. factcheck   verificateur-faits → content/factchecks/<slug>.md, status: factcheck
4. seo         editeur-seo        → liens internes, meta, FAQ, status: seo
5. review      relecteur-final    → rapport, status: review
6. validation  PATRIS (humain)    → ajoute les données de terrain, valide → status: published
7. après       routine T19
```

Aucun agent ne passe un article en `published`. Seul PATRIS le fait.

**Modèle de brief (rempli par `editeur-seo` pour chacun des 72 titres) :**

```markdown
# Brief — <titre>
- Rubrique / pays / marché : destinations / turkey / uk
- Mot-clé principal (volume, KD, base, date) : best esim for turkey (2 400, 24, UK, 04/12/2026)
- Mots-clés secondaires : ...
- Intention : commerciale — le lecteur compare avant d'acheter
- Ce que le lecteur doit savoir en 10 secondes (réponse courte visée) : ...
- Questions à traiter (Google « Autres questions », Semrush, Reddit) : ...
- Entités à nommer : opérateurs, lieux, applications, organismes
- Faits à vérifier, avec la source officielle attendue : ...
- Données de terrain nécessaires (oui/non, lesquelles) : ...
- Apport BleuSIM (ce que les concurrents n'ont pas) : ...
- Liens sortants obligatoires : pilier, page de vente, 2–3 articles frères, guides universels
- Pages existantes qui doivent recevoir un lien vers cet article (3 minimum) : ...
- Pièges : cannibalisation avec <page>, sujet sensible, formulation interdite
```

**Expressions interdites (contrôlées par T14) :** « bypass censorship », « unblock », « get around the Great Firewall » (écrire « data is routed via Singapore / Hong Kong ») ; « guaranteed coverage », « works everywhere », « unlimited » sans ses règles d'usage ; tout superlatif non prouvé (« the cheapest », « the fastest »).

**Fichier d'agent : exemple à reproduire pour les 7 rôles**

```markdown
---
name: redacteur-roaming
description: Rédige les articles de la rubrique Roaming & carriers (/travel-guides/roaming/) — frais d'itinérance des opérateurs britanniques et américains. À utiliser pour tout brief de catégorie roaming.
tools: Read, Write, Edit, Grep, Glob, WebSearch, WebFetch
---
Tu es le rédacteur spécialisé « itinérance et opérateurs » de BleuSIM Travel Guides.

Avant d'écrire : lis docs/mission-seo-geo.md (T10, T11, T17), la charte /editorial-policy/ et le brief fourni.

Règles :
- Tu écris en anglais, pour le marché indiqué dans le brief (uk : £, EE, O2, Vodafone, Three, Sky ; us : $, Verizon, AT&T, T-Mobile).
- Chaque tarif vient de la page officielle de l'opérateur ; tu indiques le lien et la date de consultation.
- Si l'opérateur du lecteur inclut déjà la destination à un coût raisonnable, tu le dis clairement.
- Tu n'écris aucun prix BleuSIM : tu places le composant <PlanPrice />.
- Chaque fait non vérifié porte un repère [VERIFY: source attendue].
- Tu respectes le gabarit et la liste des expressions interdites.
- Tu ne passes jamais un article au-delà de status: draft.

À la fin : la liste des faits à vérifier et des données de terrain manquantes.
```

**Critères d'acceptation :** les 7 fichiers existent dans `.claude/agents/` ; un brief de test (« What is data roaming? ») traverse les étapes 1 à 5 et produit un article qui passe T14 ; la carte des mots-clés (`content/keyword-map.csv`) reprend toutes les pages de la carte éditoriale (document 10), avec leur code, leur adresse, leur `primaryKeyword` et leurs liens obligatoires.

---

## Phase D — Ouverture et routine

### T18 — Contrôle avant ouverture, puis ouverture (sur feu vert écrit de PATRIS)

**Pourquoi :** on n'ouvre qu'une fois. Une première exploration de Google sur un site propre vaut mieux que des semaines de corrections.
**Liste de contrôle :**
- [ ] T1 à T9 terminées, critères ✅
- [ ] Vrais prix en ligne, aucune mention « sandbox »
- [ ] Décision T4 appliquée (langues indexables)
- [ ] Pages À propos, charte, méthode de test et pages auteurs en ligne
- [ ] Contenu prêt : les 3 guides universels P1 et le groupe Turquie (pilier + articles P1), validés par PATRIS
- [ ] Search Console et Bing Webmaster Tools vérifiés
- [ ] Mentions légales, confidentialité et conditions de vente en ligne

**Ouverture :** activer `robots.open.txt` → retirer le `noindex` des pages indexables → envoyer les sitemaps dans la Search Console et Bing → notifier IndexNow → demander l'indexation de l'accueil, des 3 guides et du pilier Turquie.
**Critères d'acceptation :** la Search Console affiche le sitemap lu sans erreur sous 48 h ; l'inspection d'URL d'une page de vente dit « L'URL peut être indexée ».

### T19 — Routine après chaque publication

1. Ajouter au moins 3 liens vers le nouvel article depuis des pages déjà publiées (rapport T13).
2. Notification IndexNow (automatique) ; demande d'indexation dans la Search Console pour les articles P1.
3. Après 14 jours : vérifier l'indexation et les premières impressions dans la Search Console.
4. Une fois par mois : poser 20 questions types à ChatGPT, Perplexity et Google (mode IA) et noter si BleuSIM est cité. Ces questions sont fixées une fois pour toutes, pour que la mesure soit comparable d'un mois à l'autre.

---

## Annexe — Corrections à apporter aux 72 titres du Plan SEO

| Problème | Titres concernés | Correction | Pourquoi |
|---|---|---|---|
| « tested in… » sans test réalisé | Best eSIM for Turkey, Morocco, Egypt, Japan, China | Titre de repli « …: plans compared » tant que `fieldTest.done` est faux ; « tested in » seulement après un vrai test | Annoncer un test qui n'a pas eu lieu est trompeur et détruit la confiance (lecteurs, Google, IA) |
| Cannibalisation article / page de vente | Japon, Chine, Turquie : « best esim for X » contre « esim X » | La page de vente vise « esim X » (achat) ; l'article vise « best esim for X » (comparaison) ; chacun renvoie à l'autre | Deux pages sur la même intention se font concurrence |
| Prix non validés dans les articles | Japon (10 Go à 14,99 $), Chine | Composant `<PlanPrice />` seulement ; prix à valider dans le référentiel | La grille validée ne couvre pas encore ces pays |
| Sujets sensibles (santé, sécurité) | Hair transplant / dental trip ; « Is X safe to travel » | Logistique seulement, renvoi aux avis officiels, relecture renforcée | Google applique des exigences plus fortes sur la santé et la sécurité |
| Année dans l'adresse | Tous les titres « (2027) » | Année dans le titre seulement, jamais dans l'adresse | L'adresse garde son ancienneté d'une année à l'autre |
| Volume inconnu | Visit Japan Web (chiffre coupé sur la capture) | Relever le volume avant d'écrire le brief | Un titre = une vraie recherche |
