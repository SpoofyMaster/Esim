# Rapport de l'agent build : mission SEO / GEO (documents 09 et 10)

Date : 8 décembre 2026. Tout est construit et vérifié en local. Rien n'est déployé : les verrous restent fermés (robots `Disallow: /` et `noindex` partout). Ils ne s'ouvrent que sur le feu vert écrit de PATRIS (T18).

Commandes de contrôle (depuis `apps/web`) :
- `npx vitest run` : 40 tests ;
- `npx tsx scripts/seo.ts check | links | stale | brand` ;
- `node scripts/build-static.mjs` pour le build statique Hostinger.

---

## Phase A

### T1 — Un seul domaine
**Fait :**
- `SITE_URL` (variable d'environnement, `https://bleusim.com` par défaut, fichier `lib/seo.ts`) est le seul endroit où l'adresse est écrite. Canonique, hreflang, sitemaps, JSON-LD, Open Graph et `.htaccess` en dérivent.
- Le `.htaccess` redirige tout autre nom d'hôte (www) vers `SITE_URL` en un seul 301.

**Critères :**
- ✅ Aucune adresse `www.bleusim` dans le site rendu (`grep -r www.bleusim out` ne trouve que la condition du `.htaccess`).
- ❌ Non vérifié en ligne : il faut déployer pour tester le saut unique http → https → apex.

**Fichiers :** `lib/seo.ts`, `deploy/hostinger/.htaccess`, `scripts/build-static.mjs`.

**Risques :** dans hPanel, le domaine principal est peut-être réglé sur www. Il faudra le basculer sur l'apex au moment du déploiement.

### T2 — Une seule forme d'adresse (barre finale)
**Fait :**
- `trailingSlash: true`, et tous les liens internes se terminent par `/`.
- 301 `.htaccess` vers la forme avec barre.
- Les adresses des pays utilisent désormais le nom recherché, avec un 301 depuis l'ancienne forme dans toutes les langues (`lib/slug-renames.json`) :
  - `/esim/turkey/` (et non `turkiye`), `/esim/china/` (et non `people-s-republic-of-china`), `/esim/macau/` ;
  - de même pour 11 autres pays : `laos`, `russia`, `tanzania`, `north-macedonia`, etc.

**Critères :**
- ✅ Test automatique : la canonique de chaque adresse des sitemaps est l'adresse elle-même (`tests/built-site.test.ts`).
- ❌ `curl -I` en ligne : seulement après déploiement.

**Fichiers :** `next.config.ts`, `lib/i18n/index.ts`, `lib/slug.ts`, `lib/slug-renames.json`, `.htaccess`.

**Risques :** aucun. Le site n'est pas indexé, donc changer les adresses ne coûte rien.

### T3 — Prix de la grille
**Fait :**
- Les prix viennent tous de `packages/catalog/src/price-list.json`, la grille « BleuSIM prix ».
- Plus aucune mention « sandbox » sur les pages publiques. Le libellé des données de développement est sorti des dictionnaires.
- Dans les articles, `<PlanPrice />` affiche le prix seulement s'il est « validé » dans la grille, sinon « See plans ».

**Critères :**
- ✅ Le 10 Go Turquie affiché égale celui de la grille et celui du JSON-LD (`$11.99`).
- ✅ `grep -i sandbox` sur les pages publiques ne renvoie rien. Il ne reste le mot que dans le code du paiement test, des commandes et de l'admin, pages non indexées.

**Risques :**
- 1 029 prix sont « calculés à valider » et 6 « nouveaux à valider », dont le Japon et la Chine. Ils sont affichés sur les pages de vente, comme demandé par Badr, mais pas dans les articles.
- À valider dans la grille par PATRIS.

### T4 — Langues indexables
**Fait :** le tableau `LANGUAGE_INDEX` (`lib/seo.ts`) pilote ensemble le robots meta, les sitemaps et le hreflang. Choix par défaut recommandé : anglais indexable ; les 6 autres langues restent en ligne mais en noindex, hors sitemap et hors hreflang.

**Critères :** ✅ Test : aucune page noindex dans un sitemap ni comme cible hreflang (`tests/indexing.test.ts`).

**Risques :** choix à confirmer par PATRIS. On peut ouvrir une langue entière, ou page par page via `REVIEWED_PAGES`.

### T5 — Données structurées
**Fait :**
- Organization et WebSite sur l'accueil.
- Product et une Offer par forfait sur chaque page de vente.
- Article, BreadcrumbList, FAQPage, CollectionPage et Dataset sur le magazine.
- Une liste « All plans » dans les détails techniques montre tous les prix présents dans le JSON-LD.

**Critères :**
- ✅ Test automatique : chaque prix du JSON-LD apparaît sur la page, pour les 185 pages pays.
- ❌ Validateur Google et schema.org : ils demandent une URL publique, donc à faire après déploiement.

### T6 — robots.txt
**Fait :**
- Fermé aujourd'hui : `Disallow: /`.
- La version ouverte est prête (`deploy/seo/robots.open.txt`) : chemins privés bloqués, moteurs autorisés. Elle s'active avec `SITE_INDEXABLE=true`.

**Critères :** ❌ Le testeur de la Search Console ne sera possible qu'après ouverture.

**Risques :** décision de PATRIS sur les robots d'entraînement des IA (GPTBot, Google-Extended, etc.).

### T7 — Sitemaps
**Fait :**
- Un index et 3 sitemaps : ventes (193 adresses), magazine, pages.
- On n'y trouve que des pages indexables, avec la barre finale.
- `lastmod` est la vraie date de modification : commit git de la grille ou du fichier source, ou `dateModified` de l'article. Ce n'est jamais la date du build.

**Critères :**
- ✅ Chaque adresse existe et a une canonique identique (test).
- ✅ `lastmod` reste stable d'un build à l'autre sans changement de contenu.

### T8 — Vitesse
**Fait :**
- Copies 640 px des images pour mobile.
- Compression étendue au XML et au JS ; Hostinger sert déjà en brotli (vérifié sur le site actuel).
- Magazine 100 % statique.

**Critères (Lighthouse mobile, build local compressé) :**
- ✅ Page de vente : performance 91.
- ✅ Accueil du magazine : performance 97.
- ✅ SEO : seul l'audit « page bloquée » échoue, à cause du verrou. Tous les autres audits SEO passent.
- ✅ Le HTML brut de l'article contient la réponse courte, le tableau de faits, la FAQ et les sources.
- ❌ Pas de mesure sur un pilier : aucun pilier n'existe encore.

### T9 — Mesure
**Fait :**
- Premier contact (`utm_*`, ou site d'origine avec les assistants IA nommés) gardé sur l'appareil et envoyé avec la commande.
- Question « How did you hear about us? » avec la réponse « ChatGPT / AI assistant ».
- Champs `heardFrom` et `attribution` ajoutés à la commande (migration Prisma).
- GA4 se charge seulement si `NEXT_PUBLIC_GA4_ID` est défini et que le visiteur accepte les cookies d'analyse. Événements `begin_checkout` et `purchase` (valeur, devise, pays).
- Script IndexNow prêt, pas lancé.

**Critères :**
- ✅ Une commande test avec `utm_source=test` est retrouvée en base avec sa source et la réponse « ai-assistant ».
- ❌ Achat visible dans GA4 : il n'y a pas encore d'identifiant GA4.
- ❌ IndexNow 200/202 : seulement après ouverture.

**Risques :**
- Search Console et Bing demandent une vérification DNS par Badr.
- Il n'y a pas de bannière cookies à la première visite : GA4 ne se chargera que pour les visiteurs qui l'activent dans « Cookies ». Une bannière est à décider.

## Phase B

### T10 — Modèle de contenu
**Fait :** schéma strict (zod) pour tous les champs du document 09. Un champ manquant fait échouer le build avec le nom du fichier et du champ.

**Critères :**
- ✅ Test pour 10 champs manquants.
- ✅ Un exemple par catégorie passe (3 fichiers de test, plus le vrai article « roaming »).

### T11 — Gabarits
**Fait :**
- Accueil du magazine, rubriques, piliers pays, articles et page de données.
- Chaque gabarit contient le fil d'Ariane, la réponse courte, les faits clés, le sommaire, le produit en contexte, la FAQ, les sources, l'auteur et les articles liés.

**Critères :**
- ✅ Rendu vérifié sur l'article test (capture).
- ✅ Tout est dans le HTML statique.

### T12 — Auteurs et charte
**Fait :**
- Pages À propos, charte éditoriale, méthode de test et résultats.
- Liens depuis le pied de page et depuis chaque article.
- Aucun auteur inventé : PATRIS et Badr sont dans `content/authors.yaml` avec `confirmed: false`.

**Critères :** ❌ La page auteur ne s'affiche que pour un profil confirmé.

**Risques :** PATRIS et Badr doivent écrire leur bio réelle et confirmer leur profil.

### T13 — Maillage
**Fait :**
- Liens automatiques : pilier vers articles, articles liés, « Travel tips » sur les pages de vente.
- Rapport `links` : orphelins, ancres répétées.

**Critères :** ✅ Un nouvel article sans lien entrant apparaît comme orphelin (test et article réel).

### T14 — Contrôle qualité au build
**Fait :** les règles d'erreur et d'avertissement du document 09 sont appliquées. Un article publié en erreur bloque le build.

**Critères :** ✅ Un cas cassé par règle déclenche l'erreur attendue (11 règles testées).

### T15 — Fraîcheur
**Critères :** ✅ `stale` liste les articles vieillis artificiellement (test).

### T16 — Marque et données originales
**Fait :**
- Phrase de marque unique, contrôlée par `check:brand`.
- Pages de données : coûts d'itinérance des opérateurs britanniques (8 lignes sourcées et vérifiées) et résultats de tests terrain (vide).
- `/llms.txt` construit à partir des mêmes sources.

**Critères :** ✅ Les deux pages existent. Elles restent hors index tant que PATRIS n'a pas mis `published: true`.

## Phase C

### T17 — Équipe de rédaction
**Fait :**
- Les 7 agents sont dans `.claude/agents/`, avec le modèle de brief et la liste des expressions interdites.
- Le brief test « What is data roaming? » a traversé les étapes 1 à 5 :
  1. Brief.
  2. Rédaction, avec des sources lues sur les pages officielles des opérateurs.
  3. Vérification des faits en 3 passes. La vérification a trouvé une phrase Google non sourcée et une limite de 45 £ abrogée en 2023. Les deux ont été retirées.
  4. Passage SEO.
  5. Relecture.
- L'article est en `status: review`, jamais publié.

**Critères :**
- ✅ Les 7 fichiers existent.
- ✅ L'article passe T14 : 0 erreur, 1 avertissement (moins de 3 liens entrants).
- ✅ La carte des mots-clés couvre 81 pages.

**Fichiers :**
- `content/briefs/`, `content/guides/roaming/what-is-data-roaming.md` ;
- `content/factchecks/`, `content/reviews/` ;
- `content/data/uk-roaming-costs.yaml`.

**Risques — à faire par PATRIS avant publication :**
1. Confirmer son profil auteur.
2. Choisir 3 pages qui pointent vers l'article. Le brief propose les pages de vente Turquie, Maroc et Égypte.
3. Trancher les 3 formulations signalées par la relecture.
4. Passer l'article en `published`.

## Phase D (T18, T19)
Non commencée : elle attend le feu vert écrit de PATRIS.

## Questions ouvertes
1. Clé eSIM Access.
2. Prix « à valider » (1 035), dont le Japon et la Chine.
3. Les forfaits bloqués à la sortie d'Israël.
4. Langues indexables (T4).
5. Robots d'entraînement des IA (T6).
6. Bios d'auteurs et e-mail du support.
7. GA4, Search Console et Bing (DNS).
8. Domaine principal dans hPanel.
9. Bannière cookies.
