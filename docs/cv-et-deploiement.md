# Génération du CV et déploiement du portfolio

Le portfolio Angular et le CV LaTeX partagent les données de `src/assets/data.json`. GitHub Actions récupère le PDF en cache ou le génère à partir du commit poussé, l’intègre au build Angular et envoie le résultat à Netlify. Netlify sert ensuite le site et le PDF téléchargeable.

```mermaid
flowchart LR
    A["data.json"] --> B["resume.json"]
    B --> C["cv.tex"]
    C --> D["tmp/cv.pdf"]
    D --> E["Artefact GitHub cv-pdf"]
    D --> F["Copie dans public/"]
    F --> G["Build Angular"]
    A --> G
    G --> H["Netlify"]
```

## Modifier le contenu du CV

Le fichier [`src/assets/data.json`](../src/assets/data.json) contient le profil, les liens, les expériences, les projets, les formations, les compétences et les langues affichés sur le portfolio.

- Dans une expérience, `star` contient le récit détaillé affiché sur le site. `cvHighlights` contient les puces courtes du CV.
- Ajoute `cv: true` à une expérience ou à un projet pour l’inclure dans le CV. Angular affiche la liste complète.
- Les formations, compétences et langues sont exportées intégralement.
- Le téléphone et l’adresse du CV sont définis dans [`scripts/build-resume.mjs`](../scripts/build-resume.mjs). Le champ `profile.cv` dans `data.json` donne le **nom du fichier** attendu par le bouton de téléchargement.

## Générer le PDF

Les commandes sont définies dans [`package.json`](../package.json). Lance-les depuis la racine du dépôt.

| Commande | Résultat |
| --- | --- |
| `npm run build:resume` | [`build-resume.mjs`](../scripts/build-resume.mjs) sélectionne les données du CV et les réorganise dans `resume.json`. Par exemple, `experiences` devient `work` et les `cvHighlights` deviennent `highlights`. Cet intermédiaire permet de vérifier le contenu avant la mise en page. |
| `npm run build:resume:tex` | Régénère `resume.json`, puis [`build-resume-tex.mjs`](../scripts/build-resume-tex.mjs) injecte les données dans le [modèle LaTeX A4 en français](../templates/resume.tex). Le script protège les caractères spéciaux, comme le `#` dans `C#`, et produit `cv.tex`. |
| `npm run build:resume:pdf` | Compile le `cv.tex` existant avec `pdflatex` et écrit `tmp/cv.pdf`. |

Pour repartir des données et obtenir le PDF complet avec Node.js et pdfLaTeX installés localement :

```bash
npm run build:resume:tex && npm run build:resume:pdf
```

Les paquets TeX Live utilisés sur Ubuntu figurent dans [le workflow](../.github/workflows/build-resume.yml). Tu peux aussi compiler le `cv.tex` généré dans un projet vierge sur Overleaf avec le moteur pdfLaTeX.

Modifie les fichiers sources pour rendre tes corrections durables. `resume.json`, `cv.tex` et `tmp/` sont ignorés par Git. Pour tester le bouton de téléchargement en local, copie `tmp/cv.pdf` dans `public/` sous le nom indiqué par `profile.cv`.

## Déploiement GitHub Actions et Netlify

À chaque push, le [workflow **Générer le CV PDF**](../.github/workflows/build-resume.yml) effectue ces étapes :

1. Il récupère le commit poussé, installe Node.js et cherche `tmp/cv.pdf` dans le cache GitHub Actions. La clé dépend de `data.json`, des deux scripts du CV, du modèle LaTeX et de `package.json`, qui contient les commandes de génération. Si un cache correspondant est disponible, le workflow réutilise le PDF. Sinon, il installe TeX Live, compile le PDF et le met en cache à la fin de l’exécution si le job réussit.
2. Il joint une copie du PDF sous le nom d’artefact **`cv-pdf`**. Dans GitHub, ouvre **Actions → Générer le CV PDF → l’exécution → Artifacts** pour télécharger le PDF de ce commit. Cette copie sert à la vérification depuis GitHub, y compris si une étape ultérieure échoue.
3. Il copie le même PDF dans `public/` sous le nom `profile.cv`, puis lance `npm ci` et `npm run build`. Il vérifie avec `cmp` que le fichier présent dans `dist/portfolio-angular/browser/` est identique au PDF généré.
4. Netlify CLI envoie ce dossier déjà construit. Sur **`main`**, l’option `--prod` publie sur **andreux.fr**. Sur les autres branches, la commande crée une prévisualisation. Le lien du déploiement apparaît dans le résumé de l’exécution.

Le bouton du portfolio télécharge le PDF hébergé par Netlify avec le site. L’artefact GitHub fournit un accès distinct au PDF depuis l’exécution qui l’a produit.

La connexion à Netlify utilise les secrets GitHub Actions `NETLIFY_AUTH_TOKEN` et `NETLIFY_SITE_ID` (le Project ID Netlify). Dans Netlify, **Build status** doit être réglé sur **Stopped builds** pour que GitHub Actions pilote seul les déploiements. Netlify continue de servir le site et d’accepter les déploiements via sa CLI.

## Vérifier une modification avant la production

1. Pousse la modification sur une branche de travail. Dans GitHub Actions, vérifie que l’exécution est réussie, puis ouvre **Ouvrir la prévisualisation Netlify** depuis son résumé.
2. Télécharge le CV depuis le bouton de la prévisualisation et contrôle son contenu. Au besoin, compare-le à `cv.pdf` dans l’artefact `cv-pdf` de la même exécution.
3. Après fusion sur `main`, attends le succès du workflow de production et teste le téléchargement sur **andreux.fr**.
