# Design system — CER Expert

## Sujet

Une application de gestion de chantier **photovoltaïque** : équipes au sol, sous
le soleil, qui pointent leurs heures et remontent un rapport journalier
depuis un téléphone ou une tablette, souvent en extérieur, parfois en plein
soleil sur l'écran. L'interface doit rester lisible dans ces conditions et
porter l'identité de marque CER (rouge `#b31b1b`) sans tomber dans le
template "dashboard SaaS générique".

## Palette

| Rôle | Hex | Usage |
|---|---|---|
| `cer` (marque) | `#b31b1b` | Boutons primaires, accents de navigation, signature |
| `solar` (énergie) | `#f0a202` | Données positives, météo, lueur secondaire — littéralement la couleur du rayonnement que le chantier capte |
| `ink-950` | `#07070a` | Fond de l'application |
| `ink-900` | `#0c0c12` | Surfaces (sidebar, en-têtes de tableau collants) |
| émeraude `#34d399` | — | États "présent" / "validé" (sémantique, pas dans la palette de marque) |

Le rouge seul aurait été monotone et aurait pu lire comme un avertissement
permanent (rouge = erreur, dans la plupart des conventions UI). L'ambre
solaire résout ce problème : il fournit un second accent chaud, cohérent
avec le rouge, mais qui porte un sens propre (l'énergie produite) plutôt que
d'être un simple "accent vif sur fond sombre" arbitraire.

## Typographie

- **Affichage** (titres, montants kWc, nombres de tableau de bord) :
  Chakra Petch — une face technique à angles légèrement coupés, qui évoque
  les schémas électriques et les datasheets d'onduleurs sans être une
  display-face décorative.
- **Texte courant** : Inter — neutre, très lisible en petite taille sur
  mobile/tablette en extérieur.
- **Codes & données** : IBM Plex Mono — utilisé pour les codes tâches
  (C1-C46), les codes projet, les horodatages. Rend immédiatement
  scannable la différence entre "donnée structurée" et "texte libre" dans
  un même tableau.

## Layout

Sidebar fixe étroite (icônes seules en mobile, libellés en desktop) +
contenu en cartes de verre dépoli sur fond dégradé sombre. Les tableaux
denses (feuille de temps, pointage) utilisent une première colonne
collante (`sticky left-0`) plutôt que des cartes empilées, parce que ce
sont des grilles de données réelles (jusqu'à 31 colonnes pour le pointage)
qui doivent rester comparables visuellement, comme un tableur — clin
d'œil assumé à l'origine Excel du projet, sans en reproduire l'esthétique.

## Signature : le "filet solaire"

Un fin dégradé rouge → ambre, animé en boucle lente, qui ne borde **que**
l'élément le plus important de chaque écran : la carte de connexion, le
bouton "Rapport du jour", le bouton "Valider et envoyer par mail". C'est
la seule animation continue de l'application (`.sweep-edge` dans
`globals.css`) — délibérément rare pour qu'elle reste un signal, pas un
bruit de fond. Tout le reste de l'interface est calme : transitions
discrètes (200-300ms), pas d'animation décorative sur les éléments
secondaires, `prefers-reduced-motion` respecté.

## Auto-critique

Premier jet : fond crème + accent terracotta (un des trois clichés
identifiés). Écarté — un chantier électrique de nuit/petit matin et une
marque rouge vif appellent un environnement sombre, pas un fond clair
chaleureux qui aurait dilué le rouge CER. Deuxième risque écarté : ajouter
des marqueurs numérotés (01/02/03) sur les modules du dashboard — retiré,
car l'ordre Auth → Dashboard → Journal → Pointage n'est pas un parcours
sequential que l'utilisateur suit dans l'ordre, donc la numérotation
n'aurait rien encodé d'utile.
