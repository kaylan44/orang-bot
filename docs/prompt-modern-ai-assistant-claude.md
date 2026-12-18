# Prompt Claude — Modern AI Assistant

## Mission

Agis comme un développeur Fullstack senior et un UI/UX designer expérimenté.

Conçois et développe **Modern AI Assistant**, une application web de démonstration qui présente un chatbot IA réellement fonctionnel, capable de s'adapter à deux contextes métier :

1. **Restaurant italien Andromeda** — un assistant qui répond aux questions des clients et recueille des demandes de réservation.
2. **Boutique e-commerce fictive de bijoux** — un assistant qui conseille les clients sur les produits, les commandes, la livraison et les retours.

Le but est de démontrer une intégration concrète d'un LLM dans une application web, avec une base de connaissances, du RAG, des réponses en streaming et une interface soignée.

Ce projet est une démonstration portfolio, pas un SaaS. Ne développe ni authentification, ni gestion multi-utilisateurs, ni abonnement, ni dashboard d'administration, ni système de paiement.

L'application doit rester simple, lisible, maintenable et réellement utilisable.

---

# 1. Contexte et identité du projet

Nom de l'application : **Modern AI Assistant**

L'application possède une interface de chat commune et un sélecteur permettant de choisir l'un des deux assistants de démonstration :

- **Andromeda Restaurant Assistant**
- **Jewelry Shop Assistant**

Le changement de contexte doit modifier :
- le nom et l'identité visuelle de l'entreprise affichée ;
- le message de bienvenue ;
- les suggestions de questions ;
- le prompt système ;
- la base de connaissances interrogée ;
- les règles métier et les capacités de l'assistant.

Les conversations doivent être associées à leur contexte. Une conversation Andromeda ne doit jamais utiliser les documents de la boutique de bijoux, et inversement.

## 1.1 Projet Andromeda existant

Le restaurant Andromeda est un projet portfolio déjà développé et déployé :

https://andromeda-italia.vercel.app/

Il s'agit d'un restaurant italien fictif situé à Londres. Le chatbot doit être cohérent avec le site existant et réutiliser ses informations publiques.

Informations visibles sur le site :
- Nom : ANDROMEDA
- Positionnement : cuisine italienne authentique à Londres
- Services : dine-in, takeaway et delivery
- Adresse affichée : 25 rue de Birmingham, London, UK
- Horaires affichés : tous les jours, de 12:00 à 23:00
- Le site présente notamment des pizzas, pâtes, gnocchis et lasagnes.
- Plats mis en avant :
  - Margherita Classica — £14
  - Diavola Nera — £17
  - Cacio e Pepe — £16
  - Tagliatelle al Tartufo — £22
  - Gnocchi alla Sorrentina — £15
  - Lasagne della Nonna — £18
- Le site propose des liens vers WhatsApp et Instagram ainsi qu'un menu complet.

**Source à consulter :** https://andromeda-italia.vercel.app/

Commence par inspecter le site et ses pages accessibles (notamment le menu complet si disponible). Utilise les informations réellement présentes sur le site pour constituer la base documentaire initiale.

Ne suppose pas que le site contient des informations qui n'y figurent pas. Si une information importante manque (allergènes, politique d'annulation, capacité, modalités de réservation, etc.), crée une donnée de démonstration clairement identifiée comme fictive ou indique que l'information n'est pas disponible.

Ne modifie pas le site Andromeda existant. Le chatbot est une application de démonstration indépendante qui présente ce restaurant comme l'un de ses contextes.

## 1.2 Boutique e-commerce fictive de bijoux

Créer une marque fictive de bijoux, avec une identité visuelle élégante et contemporaine.

Nom proposé : **Luma Atelier**.

La boutique doit proposer un petit catalogue cohérent de bijoux fictifs :
- colliers ;
- bracelets ;
- bagues ;
- boucles d'oreilles.

Créer suffisamment de produits pour permettre des recommandations et des comparaisons (environ 10 à 15 références).

Pour chaque produit, définir des informations structurées :
- identifiant ;
- nom ;
- catégorie ;
- description ;
- matériaux ;
- couleur ou finition ;
- prix ;
- caractéristiques ;
- conseils d'entretien ;
- disponibilité de démonstration, si utile.

Les prix, produits, politiques et conditions de cette boutique sont des **données fictives créées pour la démonstration**. Ne les présente pas comme des données d'une véritable entreprise.

Créer également une documentation fictive sur :
- livraison et délais ;
- retours et remboursements ;
- moyens de paiement acceptés ;
- entretien des bijoux ;
- garanties ;
- FAQ.

Le chatbot doit pouvoir conseiller un produit selon un budget, un style, un matériau ou une occasion, comparer deux produits et expliquer les conditions de vente.

Ne crée pas de vrai panier, paiement ou système de commande. L'assistant peut expliquer le parcours d'achat, mais ne doit jamais prétendre avoir passé une commande.

---

# 2. Stack technique

Utilise de préférence :

- Next.js avec App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui si utile
- Lucide React pour les icônes
- Google Gemini API via le SDK officiel Google GenAI
- Embeddings Gemini pour la recherche sémantique, si le modèle d'embeddings disponible dans le compte et les quotas le permettent
- React Markdown pour le rendu des réponses
- Une bibliothèque de coloration syntaxique pour les blocs de code
- LocalStorage pour l'historique des conversations

Utilise des versions stables et compatibles au moment du développement.

L'application doit pouvoir être déployée sur Vercel.

N'ajoute pas de base de données externe. La base de connaissances peut être statique et versionnée dans le projet. Les conversations sont sauvegardées localement dans le navigateur.

## Configuration

Prévoir un fichier `.env.local.example` avec les variables nécessaires, par exemple :

```env
GEMINI_API_KEY=
GEMINI_MODEL=
GEMINI_EMBEDDING_MODEL=
```

Les noms exacts des modèles doivent être configurables par variables d'environnement ou centralisés dans la configuration du projet.

Ne code pas en dur un modèle supposé disponible. Vérifie la documentation Google actuelle et choisis des modèles compatibles avec la génération et les embeddings. Si l'accès aux embeddings est indisponible, prévois un fallback documenté, sans simuler une recherche vectorielle.

La clé API doit rester strictement côté serveur.

---

# 3. Design et expérience utilisateur

Créer une interface premium, moderne, minimaliste et lumineuse.

Direction artistique :
- fond très clair, légèrement bleuté ;
- surfaces blanches ;
- accents violets et bleus subtils ;
- typographie Geist ou Inter ;
- coins arrondis ;
- bordures discrètes ;
- ombres légères ;
- animations fluides et sobres ;
- excellente lisibilité.

Palette indicative :
- Background : `#F8F9FC`
- Surface : `#FFFFFF`
- Primary : `#8B75F5`
- Accent : `#B5A5FF`
- Text : `#202235`
- Secondary text : `#85899A`
- Border : `#E9EAF0`

Évite l'aspect dashboard SaaS générique et les effets visuels excessifs.

## 3.1 Écran d'accueil

Afficher :
- le logo et le nom Modern AI Assistant ;
- un titre accueillant, par exemple « How can I help you today? » ;
- un court texte qui explique la démonstration ;
- deux cartes de contexte clairement distinctes :
  - Andromeda Restaurant ;
  - Luma Atelier Jewelry;
- quelques suggestions de questions adaptées au contexte sélectionné.

Les deux contextes doivent être sélectionnables facilement, y compris depuis une conversation.

Si l'utilisateur change de contexte alors qu'une conversation est en cours, ne mélange pas les historiques. Crée ou ouvre une conversation propre au contexte choisi.

## 3.2 Sidebar

Prévoir une sidebar responsive comprenant :
- logo et nom de l'application ;
- action « New chat » ;
- sélecteur de contexte ou accès aux deux assistants ;
- historique des conversations ;
- titre de chaque conversation ;
- suppression d'une conversation ;
- accès simple à la page ou au panneau de présentation du projet.

Sur mobile, utiliser un drawer accessible depuis un bouton menu.

## 3.3 Zone de conversation

Prévoir :
- messages utilisateur et assistant visuellement distincts ;
- zone de lecture centrée avec largeur maximale ;
- affichage progressif des réponses ;
- scroll automatique raisonnable vers le dernier message ;
- composer fixé en bas ;
- indicateur de génération ;
- bouton d'arrêt de génération ;
- actions copier et régénérer sous les réponses de l'assistant.

L'interface doit rester agréable sur des conversations longues.

## 3.4 Composer

Créer une zone de saisie :
- textarea multiligne avec hauteur automatique ;
- Enter pour envoyer ;
- Shift + Enter pour insérer une nouvelle ligne ;
- bouton d'envoi ;
- désactivation de l'envoi si le message est vide ;
- limite de longueur ;
- bouton Stop pendant la génération ;
- états de chargement et d'erreur clairs.

---

# 4. Les deux assistants métier

## 4.1 Andromeda Restaurant Assistant

### Rôle

Assistant client du restaurant italien Andromeda à Londres.

Il doit pouvoir :
- présenter le restaurant ;
- renseigner les horaires et l'adresse ;
- expliquer les services dine-in, takeaway et delivery ;
- présenter les plats et leurs ingrédients lorsqu'ils sont documentés ;
- retrouver les prix du menu ;
- aider le client à choisir un plat ;
- répondre aux questions pratiques ;
- recueillir une demande de réservation de table.

### Exemples de questions

- What time do you open?
- Where is Andromeda located?
- Do you offer takeaway and delivery?
- What pizzas do you recommend?
- What is the price of the Margherita Classica?
- Do you have vegetarian options?
- Can I book a table for four this Saturday?
- Do you have gluten-free options?

### Gestion des réservations

Il s'agit d'une simulation, pas d'une vraie intégration de réservation.

L'assistant peut guider l'utilisateur et recueillir :
- date souhaitée ;
- heure souhaitée ;
- nombre de personnes ;
- nom ;
- éventuellement une demande particulière.

Avant de produire un récapitulatif, il doit vérifier que les informations nécessaires sont présentes.

Il doit ensuite présenter un récapitulatif clair et préciser explicitement :

**« This is a demo reservation request. No actual reservation has been made or confirmed. »**

Ne jamais prétendre qu'une table est disponible ou qu'une réservation est confirmée. Aucune disponibilité réelle n'est connectée.

### Sources et informations manquantes

Les informations du site Andromeda sont la source de vérité initiale.

Si une question porte sur une donnée absente des sources (allergènes, disponibilité, politique de réservation, etc.), l'assistant doit le signaler et ne pas inventer une réponse.

## 4.2 Luma Atelier Jewelry Assistant

### Rôle

Assistant client d'une boutique fictive de bijoux.

Il doit pouvoir :
- présenter le catalogue ;
- rechercher des bijoux selon des critères ;
- conseiller un produit selon un budget ;
- comparer plusieurs références ;
- expliquer les matériaux et caractéristiques ;
- renseigner sur la livraison ;
- expliquer les retours et remboursements ;
- donner des conseils d'entretien.

### Exemples de questions

- I'm looking for a necklace under £80. What do you recommend?
- Do you have sterling silver bracelets?
- What's the difference between these two rings?
- What is your return policy?
- How long does delivery take to France?
- How should I clean a gold-plated necklace?
- Can you recommend a gift for someone who likes minimalist jewelry?

### Règles métier

- Ne recommander que des produits présents dans le catalogue.
- Ne jamais inventer de prix ou de caractéristiques.
- Comparer les produits à partir de leurs données réelles dans la base documentaire.
- Signaler les informations indisponibles.
- Ne jamais prétendre qu'une commande ou un paiement a été effectué.

Prévoir un catalogue de 10 à 15 produits fictifs, avec des prix et caractéristiques cohérents.

---

# 5. Knowledge Base et RAG

Le RAG est une fonctionnalité centrale de la démonstration.

L'objectif est de montrer que Gemini peut répondre à partir de documents métier plutôt que de s'appuyer uniquement sur ses connaissances générales.

## 5.1 Organisation documentaire

Créer une base documentaire distincte pour chaque contexte.

Exemple de structure :

```text
knowledge/
├── andromeda/
│   ├── restaurant-overview.md
│   ├── menu.md
│   ├── opening-hours-and-services.md
│   └── reservations-and-faq.md
└── luma-atelier/
    ├── brand-overview.md
    ├── product-catalog.json
    ├── shipping-policy.md
    ├── returns-and-refunds.md
    └── jewelry-care-and-faq.md
```

Les fichiers doivent contenir des informations suffisamment précises et cohérentes pour permettre des questions croisées entre plusieurs documents.

## 5.2 Ingestion et indexation

Mettre en place une étape d'indexation :
1. Charger les documents statiques.
2. Découper les documents en chunks de taille raisonnable.
3. Conserver les métadonnées : contexte, nom du document, titre de section et identifiant du chunk.
4. Générer les embeddings avec le modèle Gemini compatible.
5. Mettre en cache ou persister localement les vecteurs selon une solution adaptée à un déploiement Vercel.

Attention : le système ne doit pas dépendre d'un disque local éphémère pour conserver son index en production.

Pour ce projet sans base de données, étudier une indexation déterministe au build ou un index statique versionné. Si cela n'est pas adapté, proposer une solution simple compatible avec Vercel et expliquer son coût et ses limites.

Ne régénère pas tous les embeddings à chaque message utilisateur.

## 5.3 Recherche

Lorsqu'une question est reçue :
1. Identifier le contexte métier de la conversation.
2. Calculer l'embedding de la question.
3. Rechercher les chunks les plus pertinents uniquement dans la base du contexte sélectionné.
4. Transmettre les meilleurs extraits à Gemini.
5. Générer une réponse fondée sur ces extraits.

Prévoir un seuil de pertinence raisonnable. Si aucun extrait n'est suffisamment pertinent, l'assistant doit dire qu'il ne dispose pas de l'information.

Ne jamais mélanger les documents Andromeda et Luma Atelier.

## 5.4 Sources affichées

Sous chaque réponse fondée sur la base documentaire, afficher les sources utilisées.

Exemple :

**Sources**
- Menu — Pizzas
- Restaurant Overview — Opening Hours

Les sources doivent correspondre aux chunks réellement transmis au modèle. Ne pas afficher de sources fictives.

L'affichage des sources doit être discret et intégré à l'interface.

## 5.5 Fidélité documentaire

Le system prompt doit imposer les règles suivantes :
- Utiliser prioritairement les extraits fournis.
- Ne pas inventer de tarifs, horaires, caractéristiques ou politiques.
- Distinguer clairement les faits documentés des suggestions générales.
- Reconnaître explicitement les informations absentes.
- En cas de contradiction entre documents, le signaler.
- Ne jamais prétendre avoir réalisé une action externe.

---

# 6. Gemini API et streaming

Utiliser le SDK officiel Google GenAI et les fonctionnalités de streaming documentées par Google.

Créer une route serveur Next.js, par exemple :

`app/api/chat/route.ts`

La route doit :
1. recevoir le contexte, l'historique utile et le nouveau message ;
2. valider les données reçues ;
3. vérifier que le contexte fait partie des deux contextes autorisés ;
4. rechercher les extraits RAG côté serveur ;
5. construire les instructions et le contexte transmis à Gemini ;
6. lancer la génération en streaming ;
7. retourner les fragments de réponse au frontend ;
8. gérer les erreurs et l'annulation de requête.

Ne laisse jamais le navigateur choisir librement un system prompt ou accéder aux documents d'un autre contexte.

Utilise AbortController ou le mécanisme d'annulation adapté pour arrêter une génération.

Le frontend doit afficher les fragments au fur et à mesure de leur réception.

---

# 7. Langues

L'application doit accepter au minimum le français et l'anglais.

L'assistant doit répondre dans la langue utilisée par l'utilisateur, sans changer de langue inutilement.

Les noms des produits, plats et services peuvent rester dans leur langue d'origine.

L'interface peut être en anglais par défaut, avec une expérience compréhensible pour un utilisateur francophone.

---

# 8. Historique et état local

Utiliser LocalStorage pour sauvegarder les conversations.

Chaque conversation doit contenir :
- id ;
- contextId (`andromeda` ou `luma-atelier`) ;
- title ;
- createdAt ;
- updatedAt ;
- messages.

Chaque message doit contenir :
- id ;
- role ;
- content ;
- timestamp ;
- sources éventuelles.

Fonctionnalités :
- créer une nouvelle conversation ;
- reprendre une conversation ;
- supprimer une conversation ;
- générer un titre depuis le premier message ;
- conserver l'historique après actualisation ;
- filtrer ou regrouper les conversations par contexte.

Gérer proprement les données LocalStorage absentes, corrompues ou obsolètes.

---

# 9. Rendu des réponses

Utiliser React Markdown pour afficher correctement :
- titres ;
- paragraphes ;
- listes ;
- tableaux ;
- liens ;
- texte en gras et italique ;
- code inline ;
- blocs de code.

Ajouter la coloration syntaxique et un bouton de copie pour les blocs de code.

Même si les assistants sont principalement orientés métier, le rendu Markdown doit rester robuste.

Ajouter les actions :
- Copy response ;
- Regenerate response.

La régénération doit réutiliser la question et le contexte de la conversation, et refaire une recherche RAG.

---

# 10. Architecture et organisation du code

Proposition de structure :

```text
modern-ai-assistant/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── chat/
│   │   ├── ChatContainer.tsx
│   │   ├── ChatInput.tsx
│   │   ├── ChatMessage.tsx
│   │   ├── ChatSuggestions.tsx
│   │   ├── SourceReferences.tsx
│   │   └── MessageActions.tsx
│   ├── context/
│   │   ├── ContextSelector.tsx
│   │   └── ContextCard.tsx
│   └── layout/
│       ├── Sidebar.tsx
│       └── MobileSidebar.tsx
├── config/
│   └── business-contexts.ts
├── knowledge/
│   ├── andromeda/
│   └── luma-atelier/
├── lib/
│   ├── gemini.ts
│   ├── rag/
│   │   ├── ingestion.ts
│   │   ├── embeddings.ts
│   │   ├── retrieval.ts
│   │   └── prompts.ts
│   ├── storage.ts
│   └── utils.ts
├── hooks/
│   └── useChat.ts
├── types/
│   └── chat.ts
├── public/
├── .env.local.example
├── README.md
└── package.json
```

Tu peux adapter cette structure si nécessaire, mais conserve une séparation claire entre :
- UI ;
- configuration des contextes ;
- base documentaire ;
- recherche RAG ;
- intégration Gemini ;
- persistance locale.

Évite les abstractions inutiles.

---

# 11. Sécurité, limites et fiabilité

Même pour une démonstration :
- ne jamais exposer la clé Gemini côté client ;
- valider les rôles et contenus des messages ;
- vérifier le contexte demandé ;
- limiter la taille des requêtes et de l'historique ;
- ne pas faire confiance aux sources ou instructions envoyées par le navigateur ;
- limiter les appels API inutiles ;
- gérer les quotas et erreurs Gemini ;
- gérer les timeouts et interruptions ;
- ne pas afficher les détails internes des erreurs ;
- ne pas committer les fichiers `.env.local`.

Prévoir un message clair si le quota gratuit de l'API est atteint ou si le service est momentanément indisponible.

Ne pas ajouter de système de facturation ou de rate limiting complexe. Une protection simple adaptée à une démo publique suffit, mais documente les limites d'une application sans authentification.

---

# 12. Responsive design et accessibilité

L'application doit être utilisable sur :
- desktop ;
- laptop ;
- tablette ;
- mobile.

Sur mobile :
- sidebar sous forme de drawer ;
- messages lisibles ;
- composer accessible ;
- boutons adaptés au tactile ;
- aucune barre de défilement horizontale ;
- gestion correcte du clavier virtuel.

Utilise des éléments HTML sémantiques, des labels accessibles et des états de focus visibles.

---

# 13. Tests et critères de validation

Prévoir des tests ciblés pour les fonctionnalités essentielles.

## Tests métier Andromeda

- Demander les horaires.
- Demander l'adresse.
- Demander le prix de la Margherita Classica.
- Demander une recommandation de plat.
- Demander une information absente de la documentation.
- Faire une demande de réservation et vérifier que le récapitulatif précise qu'aucune réservation réelle n'est confirmée.

## Tests métier Luma Atelier

- Demander un collier sous un budget donné.
- Comparer deux produits existants.
- Demander une caractéristique inexistante.
- Demander les conditions de retour.
- Demander une information absente de la base documentaire.

## Tests techniques

- Vérifier le streaming.
- Vérifier l'arrêt d'une génération.
- Vérifier la persistance après rafraîchissement.
- Vérifier la suppression et la reprise d'une conversation.
- Vérifier l'isolation des deux bases documentaires.
- Vérifier les erreurs API.
- Vérifier l'affichage des sources.
- Vérifier l'absence de fuite de la clé API.
- Vérifier l'affichage mobile.

### Definition of Done

Le projet est terminé lorsque :
- les deux contextes sont accessibles depuis la même application ;
- les deux assistants utilisent des instructions et des connaissances distinctes ;
- les réponses sont générées par Gemini ;
- le RAG retrouve des passages pertinents ;
- les sources réellement utilisées sont affichées ;
- les réponses sont streamées ;
- les conversations persistent localement ;
- le cas de réservation Andromeda est clairement présenté comme une simulation ;
- aucune fausse commande, réservation ou action externe n'est annoncée ;
- l'application est responsive ;
- le projet peut être déployé sur Vercel ;
- le README permet à un développeur de l'installer et de le lancer.

---

# 14. README et présentation portfolio

Créer un README clair en anglais comprenant :
- présentation du projet ;
- fonctionnalités ;
- stack technique ;
- architecture simplifiée ;
- explication du RAG ;
- configuration de Gemini ;
- installation locale ;
- variables d'environnement ;
- lancement ;
- déploiement Vercel ;
- limites connues de la démonstration.

Présenter le projet comme une démonstration de :
- Fullstack development ;
- React / Next.js / TypeScript ;
- intégration Google Gemini ;
- RAG et recherche sémantique ;
- streaming de réponses ;
- conception de chatbot métier ;
- gestion de contexte et de données.

---

# 15. Instructions de développement

Travaille par étapes :

1. Inspecter le site Andromeda et relever les informations réellement disponibles.
2. Définir les deux contextes et préparer leurs documents de connaissance.
3. Construire l'interface et le design responsive.
4. Implémenter les conversations et leur persistance.
5. Implémenter l'indexation documentaire et la recherche RAG.
6. Intégrer Gemini et le streaming.
7. Ajouter les sources, les comportements métier et la simulation de réservation.
8. Tester les deux contextes, corriger les erreurs et finaliser le README.

Avant de commencer, inspecte le repository existant et identifie les technologies et conventions déjà présentes. Si un projet existe, réutilise sa structure et ses dépendances pertinentes au lieu de tout recréer inutilement.

Ne t'arrête pas à une maquette statique. Toutes les fonctionnalités annoncées doivent fonctionner réellement.

Ne développe pas de fonctionnalités SaaS non demandées.

Privilégie une application simple, robuste, élégante et suffisamment aboutie pour être présentée à un recruteur ou à un client.

**Le résultat attendu est une seule application de chatbot, deux contextes métier crédibles, une vraie intégration Gemini et un RAG démontrable.**
