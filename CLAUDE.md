## Applications Power Apps (.msapp)

- Utiliser les contrôles modernes de nouvelle génération : `ModernText@1.0.0`, `ModernButton@1.0.0`, `ModernTextInput@1.0.0`
  (jamais `Text@0.0.x`, `Button@0.0.x`, `TextInput@0.0.x` : Studio demande alors de les mettre à jour).
  Vérifier versions et propriétés sur https://learn.microsoft.com/power-apps/maker/canvas-apps/controls/modern-controls/modern-control-updates
- Propriétés : `Color`, `Size`, `FontWeight`, `RadiusTopLeft`..., `Align.Right`, `ButtonAppearance`, `ButtonLayout`, `TextInputType` ;
  une zone de saisie se lit avec `.Text` et s'initialise avec `Default`.
- `ModernText` : fixer les quatre `Padding*` et une hauteur d'au moins 1,5 fois `Size`, sinon une barre de défilement apparaît.
- Icônes : uniquement les noms `FluentIcon` (liste : github.com/thepowerappsguy/power-apps-fluenticon-reference). Un nom inconnu affiche un rond.
- Pas de `SaveData` / `LoadData` : erreur dans Studio.
- Pas de `Set(x, f)` où `f` utilise une formule nommée qui dépend de `x` (référence circulaire).
