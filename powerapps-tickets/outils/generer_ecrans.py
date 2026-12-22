"""Génère source/Src/scr*.pa.yaml (écrans de l'application) avec uniquement des contrôles modernes."""
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'source', 'Src')
CT, TX, BT = 'GroupContainer@1.4.0', 'Text@0.0.51', 'Button@0.0.45'
TI, DD, DP, GA = 'TextInput@0.0.54', 'DropDown@0.0.45', 'DatePicker@0.0.46', 'Gallery@2.15.0'

def ctl(name, control, props, children=None, variant=None):
    return dict(name=name, control=control, props=props, children=children or [], variant=variant)

def box(name, direction, children, **p):
    base = dict(DropShadow='DropShadow.None', LayoutDirection=direction if '.' in direction or '(' in direction else f'LayoutDirection.{direction}',
                LayoutMinHeight='0', LayoutMinWidth='0', RadiusBottomLeft='0', RadiusBottomRight='0', RadiusTopLeft='0', RadiusTopRight='0')
    r = p.pop('Radius', None)
    if r: base.update({k: r for k in base if k.startswith('Radius')})
    pad = p.pop('Pad', None)
    if pad: base.update({f'Padding{s}': pad for s in ('Top', 'Right', 'Bottom', 'Left')})
    base.update(p)
    return ctl(name, CT, base, children, 'AutoLayout')

def text(name, txt, **p):
    base = dict(Text=txt, Height='24', VerticalAlign='VerticalAlign.Middle', LayoutMinWidth='0', LayoutMinHeight='0')
    base.update(p); return ctl(name, TX, base)

def button(name, txt, onselect, **p):
    base = dict(Text=txt, OnSelect=onselect, Height='36', LayoutMinWidth='0', LayoutMinHeight='0')
    base.update(p); return ctl(name, BT, base)

STRETCH = 'AlignInContainer.Stretch'
BOLD, SEMI = "'TextCanvas.Weight'.Bold", "'TextCanvas.Weight'.Semibold"
CENTER = "'TextCanvas.Align'.Center"

def header(sfx, left, right):
    return box(f'conEntete{sfx}', 'Horizontal', left + right, AlignInContainer=STRETCH, FillPortions='0', Height='64',
               Fill='App.Theme.Colors.Primary', LayoutAlignItems='LayoutAlignItems.Center', LayoutGap='12',
               PaddingLeft='If(fxMobile, 16, 24)', PaddingRight='If(fxMobile, 16, 24)')

def back(sfx):
    return button(f'btnRetour{sfx}', '"Retour"', 'Navigate(scrTickets, ScreenTransition.UnCoverRight)', Width='40',
                  Icon='"ArrowLeft"', Layout="'ButtonCanvas.Layout'.IconOnly", Appearance="'ButtonCanvas.Appearance'.Transparent",
                  FontColor='Color.White', AccessibleLabel='"Retour à la liste des tickets"')

def title(name, txt):
    return text(name, txt, FillPortions='1', Size='If(fxMobile, 16, 20)', Weight=SEMI, FontColor='Color.White', Height='32', Wrap='false')

def screen(name, sfx, children, onvisible=None):
    p = dict(Fill='fxFond', LoadingSpinnerColor='App.Theme.Colors.Primary')
    if onvisible: p['OnVisible'] = onvisible
    root = box(f'conRacine{sfx}', 'Vertical', children, Width='Parent.Width', Height='Parent.Height', LayoutAlignItems='LayoutAlignItems.Stretch')
    return name, p, [root]

# ------------------------------------------------------------------ Écran 1 : liste
def kpi(sfx, label, value, color):
    return box(f'conKpi{sfx}', 'Vertical', [
        text(f'txtKpiValeur{sfx}', value, AlignInContainer=STRETCH, Size='If(fxMobile, 20, 26)', Weight=BOLD, FontColor=color, Height='36'),
        text(f'txtKpiLibelle{sfx}', label, AlignInContainer=STRETCH, Size='If(fxMobile, 10, 13)', FontColor='fxGris', Height='20', Wrap='false'),
    ], FillPortions='1', AlignInContainer=STRETCH, Fill='Color.White', Radius='12', BorderColor='fxBordure', BorderThickness='1',
       LayoutJustifyContent='LayoutJustifyContent.Center', PaddingLeft='If(fxMobile, 8, 20)', PaddingRight='If(fxMobile, 4, 12)')

def pill(name, field, **p):
    return text(name, f'ThisItem.{field}.Value', Width='92', Height='26', Size='12', Weight=SEMI, Align=CENTER, BorderRadius='13',
                Fill=f'LookUp(fxCouleurs, Nom = ThisItem.{field}.Value).Fond', FontColor=f'LookUp(fxCouleurs, Nom = ThisItem.{field}.Value).Texte',
                Wrap='false', **p)

row = box('conLigne', 'Horizontal', [
    box('conLigneInfos', 'Vertical', [
        text('txtLigneTitre', 'ThisItem.Titre', AlignInContainer=STRETCH, Size='15', Weight=SEMI, Wrap='false'),
        text('txtLigneInfos', 'ThisItem.Numero & "  |  " & ThisItem.Demandeur & "  |  " & Text(ThisItem.DateCreation, "dd/mm/yyyy")',
             AlignInContainer=STRETCH, Size='12', FontColor='fxGris', Height='20', Wrap='false'),
    ], FillPortions='1', AlignInContainer=STRETCH, LayoutJustifyContent='LayoutJustifyContent.Center'),
    text('txtLigneCategorie', 'ThisItem.Categorie.Value', Width='130', Size='13', FontColor='fxGris', Visible='!fxMobile'),
    pill('txtLignePriorite', 'Priorite', Visible='!fxMobile'),
    pill('txtLigneStatut', 'Statut'),
    button('btnLigneFleche', '"Ouvrir"', 'Select(btnLigneOuvrir)', Width='32', Height='32', Icon='"ChevronRight"',
           Layout="'ButtonCanvas.Layout'.IconOnly", Appearance="'ButtonCanvas.Appearance'.Transparent", FontColor='fxGris',
           AccessibleLabel='"Ouvrir le ticket " & ThisItem.Numero'),
], Width='Parent.TemplateWidth', Height='Parent.TemplateHeight', Fill='Color.White', Radius='10', BorderColor='fxBordure', BorderThickness='1',
   LayoutAlignItems='LayoutAlignItems.Center', LayoutGap='12', PaddingLeft='16', PaddingRight='8')
overlay = button('btnLigneOuvrir', '""', 'Set(varTicket, ThisItem);\nNavigate(scrDetail, ScreenTransition.CoverRight)',
                 Width='Parent.TemplateWidth', Height='Parent.TemplateHeight', Appearance="'ButtonCanvas.Appearance'.Transparent",
                 AccessibleLabel='"Ouvrir le ticket " & ThisItem.Numero & " " & ThisItem.Titre')
for k in ('LayoutMinWidth', 'LayoutMinHeight'): overlay['props'].pop(k)

ITEMS = '''Sort(
    Filter(
        colTickets,
        (IsBlank(inpRecherche.Value) || StartsWith(Titre, inpRecherche.Value) || StartsWith(Numero, inpRecherche.Value)) &&
        (ddFiltreStatut.Selected.Value = "Tous les statuts" || Statut.Value = ddFiltreStatut.Selected.Value) &&
        (ddFiltrePriorite.Selected.Value = "Toutes les priorités" || Priorite.Value = ddFiltrePriorite.Selected.Value)
    ),
    DateCreation,
    SortOrder.Descending
)'''
liste = screen('scrTickets', 'Liste', [
    header('Liste', [title('txtTitreListe', '"Gestion des tickets"')], [
        text('txtUtilisateur', 'User().FullName', Width='220', Align="'TextCanvas.Align'.End", FontColor='Color.White', Visible='!fxMobile', Wrap='false'),
        button('btnNouveau', '"Nouveau ticket"', 'Navigate(scrNouveau, ScreenTransition.CoverRight)', Width='160', Icon='"Add"',
               Appearance="'ButtonCanvas.Appearance'.Secondary")]),
    box('conCorpsListe', 'Vertical', [
        box('conKpis', 'Horizontal', [
            kpi('Total', '"Total"', 'Text(CountRows(colTickets))', 'App.Theme.Colors.Primary'),
            kpi('Nouveaux', '"Nouveaux"', 'Text(CountIf(colTickets, Statut.Value = "Nouveau"))', 'RGBA(0, 90, 158, 1)'),
            kpi('EnCours', '"En cours"', 'Text(CountIf(colTickets, Statut.Value = "En cours"))', 'RGBA(122, 77, 5, 1)'),
            kpi('Resolus', '"Résolus"', 'Text(CountIf(colTickets, Statut.Value = "Résolu"))', 'RGBA(16, 107, 16, 1)'),
        ], AlignInContainer=STRETCH, FillPortions='0', Height='88', LayoutGap='If(fxMobile, 8, 16)'),
        box('conFiltres', 'Horizontal', [
            ctl('inpRecherche', TI, dict(FillPortions='1', Height='36', LayoutMinWidth='0', Placeholder='If(fxMobile, "Rechercher", "Rechercher par titre ou numéro")',
                TriggerOutput="'TextInputCanvas.TriggerOutput'.Keypress", AccessibleLabel='"Rechercher un ticket"')),
            ctl('ddFiltreStatut', DD, dict(Items='fxFiltreStatuts', DefaultSelectedItems='["Tous les statuts"]', Width='If(fxMobile, 150, 200)', Height='36',
                AccessibleLabel='"Filtrer par statut"')),
            ctl('ddFiltrePriorite', DD, dict(Items='fxFiltrePriorites', DefaultSelectedItems='["Toutes les priorités"]', Width='200', Height='36',
                AccessibleLabel='"Filtrer par priorité"', Visible='!fxMobile')),
        ], AlignInContainer=STRETCH, FillPortions='0', Height='40', LayoutAlignItems='LayoutAlignItems.Center', LayoutGap='12'),
        text('txtAucunTicket', '"Aucun ticket ne correspond à votre recherche."', AlignInContainer=STRETCH, Align=CENTER, FontColor='fxGris', Height='48',
             Visible='galTickets.AllItemsCount = 0'),
        ctl('galTickets', GA, dict(Items=ITEMS, AlignInContainer=STRETCH, FillPortions='1', LayoutMinHeight='100', LayoutMinWidth='0', TemplateSize='72', TemplatePadding='4',
            AccessibleLabel='"Liste des tickets"'), [row, overlay], 'Vertical'),
    ], FillPortions='1', AlignInContainer=STRETCH, Pad='If(fxMobile, 16, 24)', LayoutGap='16', LayoutAlignItems='LayoutAlignItems.Stretch'),
])

# ------------------------------------------------------------------ Champs
def field(sfx, label, control, height='64', **p):
    control['props'].setdefault('AlignInContainer', STRETCH)
    control['props'].setdefault('Height', '36')
    return box(f'conChamp{sfx}', 'Vertical', [text(f'lblChamp{sfx}', label, AlignInContainer=STRETCH, Size='13', Weight=SEMI, Height='22'), control],
               Height=height, LayoutGap='4', LayoutAlignItems='LayoutAlignItems.Stretch', AlignInContainer=STRETCH, **p)

def pair(sfx, a, b):
    for x in (a, b): x['props']['FillPortions'] = '1'
    return box(f'conPaire{sfx}', 'If(fxMobile, LayoutDirection.Vertical, LayoutDirection.Horizontal)', [a, b], AlignInContainer=STRETCH, FillPortions='0',
               Height='If(fxMobile, 144, 64)', LayoutGap='16', LayoutAlignItems='LayoutAlignItems.Stretch')

def card(sfx, children, height):
    return box(f'conCarte{sfx}', 'Vertical', children, AlignInContainer='AlignInContainer.Center', FillPortions='0', Width='Min(760, Parent.Width - If(fxMobile, 32, 48))',
               Height=height, Fill='Color.White', Radius='14', BorderColor='fxBordure', BorderThickness='1', Pad='If(fxMobile, 16, 28)', LayoutGap='16',
               LayoutAlignItems='LayoutAlignItems.Stretch')

def body(sfx, child):
    return box(f'conCorps{sfx}', 'Vertical', [child], FillPortions='1', AlignInContainer=STRETCH, LayoutOverflowY='LayoutOverflow.Scroll',
               PaddingTop='If(fxMobile, 16, 24)', PaddingBottom='If(fxMobile, 16, 24)', LayoutAlignItems='LayoutAlignItems.Center')

def actions(sfx, *btns):
    return box(f'conActions{sfx}', 'Horizontal', list(btns), AlignInContainer=STRETCH, FillPortions='0', Height='44', LayoutGap='12',
               LayoutAlignItems='LayoutAlignItems.Center', LayoutJustifyContent='LayoutJustifyContent.End')

MULTI = "'TextInputCanvas.Mode'.Multiline"
# ------------------------------------------------------------------ Écran 2 : création
INCOMPLET = 'IsBlank(Trim(inpTitre.Value)) || IsBlank(Trim(inpDescription.Value)) || IsBlank(ddCategorie.Selected.Value) || IsBlank(ddPriorite.Selected.Value)'
CREER = '''IfError(
    Patch(
        colTickets,
        Defaults(colTickets),
        {
            Titre: Trim(inpTitre.Value),
            Numero: "TK-" & Text(Now(), "yymmdd-hhmmss"),
            Description: Trim(inpDescription.Value),
            Categorie: {Value: ddCategorie.Selected.Value},
            Priorite: {Value: ddPriorite.Selected.Value},
            Statut: {Value: "Nouveau"},
            Demandeur: User().FullName,
            DemandeurEmail: User().Email,
            DateCreation: Now(),
            DateSouhaitee: dpDateSouhaitee.SelectedDate,
            Commentaire: ""
        }
    ),
    Notify("Le ticket n'a pas pu être créé. " & FirstError.Message, NotificationType.Error),
    Notify("Ticket créé avec succès.", NotificationType.Success);
    Navigate(scrTickets, ScreenTransition.UnCoverRight)
)'''
nouveau = screen('scrNouveau', 'Nouveau', [
    header('Nouveau', [back('Nouveau'), title('txtTitreNouveau', '"Nouveau ticket"')], []),
    body('Nouveau', card('Nouveau', [
        text('txtIntroNouveau', '"Décrivez votre demande. Les champs marqués d\'un * sont obligatoires."', AlignInContainer=STRETCH, Size='13', FontColor='fxGris', Height='If(fxMobile, 40, 24)'),
        field('Titre', '"Titre *"', ctl('inpTitre', TI, dict(Placeholder='"Résumez le problème en une phrase"', AccessibleLabel='"Titre du ticket"',
              TriggerOutput="'TextInputCanvas.TriggerOutput'.Keypress")), FillPortions='0'),
        pair('CategoriePriorite',
             field('Categorie', '"Catégorie *"', ctl('ddCategorie', DD, dict(Items='fxCategories', AccessibleLabel='"Catégorie"'))),
             field('Priorite', '"Priorité *"', ctl('ddPriorite', DD, dict(Items='fxPriorites', DefaultSelectedItems='["Moyenne"]', AccessibleLabel='"Priorité"')))),
        field('Description', '"Description *"', ctl('inpDescription', TI, dict(Mode=MULTI, Height='130', Placeholder='"Que se passe-t-il ? Depuis quand ? Message d\'erreur éventuel..."',
              AccessibleLabel='"Description du ticket"', TriggerOutput="'TextInputCanvas.TriggerOutput'.Keypress")), height='158', FillPortions='0'),
        pair('DateDemandeur',
             field('DateSouhaitee', '"Résolution souhaitée le"', ctl('dpDateSouhaitee', DP, dict(Placeholder='"Choisir une date"',
                   Format="'DatePickerCanvas.Format'.Short"))),
             field('Demandeur', '"Demandeur"', text('txtDemandeur', 'User().FullName', AlignInContainer=STRETCH, Height='36', FontColor='fxGris'))),
        actions('Nouveau',
            button('btnAnnuler', '"Annuler"', 'Navigate(scrTickets, ScreenTransition.UnCoverRight)', Width='120', Appearance="'ButtonCanvas.Appearance'.Outline"),
            button('btnCreer', '"Créer le ticket"', CREER, Width='160', Icon='"Send"', DisplayMode=f'If({INCOMPLET}, DisplayMode.Disabled, DisplayMode.Edit)')),
    ], 'If(fxMobile, 710, 560)')),
], 'Reset(inpTitre);\nReset(inpDescription);\nReset(ddCategorie);\nReset(ddPriorite);\nReset(dpDateSouhaitee)')

# ------------------------------------------------------------------ Écran 3 : détail
ENREGISTRER = '''IfError(
    Patch(
        colTickets,
        LookUp(colTickets, Numero = varTicket.Numero),
        {
            Statut: {Value: ddDetailStatut.Selected.Value},
            Priorite: {Value: ddDetailPriorite.Selected.Value},
            Commentaire: Trim(inpCommentaire.Value)
        }
    ),
    Notify("Le ticket n'a pas pu être enregistré. " & FirstError.Message, NotificationType.Error),
    Notify("Ticket mis à jour.", NotificationType.Success);
    Navigate(scrTickets, ScreenTransition.UnCoverRight)
)'''
def info(sfx, label, value):
    return field(sfx, label, text(f'txt{sfx}', value, AlignInContainer=STRETCH, Height='36', FontColor='fxGris', VerticalAlign='VerticalAlign.Top'))
detail = screen('scrDetail', 'Detail', [
    header('Detail', [back('Detail'), title('txtTitreDetail', '"Ticket " & varTicket.Numero')], []),
    body('Detail', card('Detail', [
        text('txtDetailTitre', 'varTicket.Titre', AlignInContainer=STRETCH, Size='If(fxMobile, 18, 22)', Weight=SEMI, Height='If(fxMobile, 52, 34)'),
        pair('Infos1', info('DetailDemandeur', '"Demandeur"', 'varTicket.Demandeur'), info('DetailCategorie', '"Catégorie"', 'varTicket.Categorie.Value')),
        pair('Infos2', info('DetailCreation', '"Créé le"', 'Text(varTicket.DateCreation, "dd/mm/yyyy hh:mm")'),
             info('DetailSouhaitee', '"Résolution souhaitée le"', 'If(IsBlank(varTicket.DateSouhaitee), "Non précisée", Text(varTicket.DateSouhaitee, "dd/mm/yyyy"))')),
        field('DetailDescription', '"Description"', ctl('inpDetailDescription', TI, dict(Value='varTicket.Description', Mode=MULTI, Height='100', DisplayMode='DisplayMode.View',
              AccessibleLabel='"Description du ticket"')), height='128', FillPortions='0'),
        pair('StatutPriorite',
             field('DetailStatut', '"Statut"', ctl('ddDetailStatut', DD, dict(Items='fxStatuts', DefaultSelectedItems='[varTicket.Statut.Value]', AccessibleLabel='"Statut"'))),
             field('DetailPriorite', '"Priorité"', ctl('ddDetailPriorite', DD, dict(Items='fxPriorites', DefaultSelectedItems='[varTicket.Priorite.Value]', AccessibleLabel='"Priorité"')))),
        field('Commentaire', '"Commentaire de suivi"', ctl('inpCommentaire', TI, dict(Value='varTicket.Commentaire', Mode=MULTI, Height='90',
              Placeholder='"Actions réalisées, solution apportée..."', AccessibleLabel='"Commentaire de suivi"')), height='118', FillPortions='0'),
        actions('Detail',
            button('btnFermerDetail', '"Annuler"', 'Navigate(scrTickets, ScreenTransition.UnCoverRight)', Width='120', Appearance="'ButtonCanvas.Appearance'.Outline"),
            button('btnEnregistrer', '"Enregistrer"', ENREGISTRER, Width='150', Icon='"Save"')),
    ], 'If(fxMobile, 906, 672)')),
], 'Reset(ddDetailStatut);\nReset(ddDetailPriorite);\nReset(inpCommentaire)')

# ------------------------------------------------------------------ Écriture YAML
def val(v, ind):
    if '\n' in v: return '|-\n' + '\n'.join(' ' * (ind + 2) + l for l in ('=' + v).split('\n'))
    if ': ' in v or ' #' in v: return "'=" + v.replace("'", "''") + "'"
    return '=' + v

def emit(c, ind, out):
    s = ' ' * ind
    out.append(f"{s}- {c['name']}:")
    s += ' ' * 4
    out.append(f"{s}Control: {c['control']}")
    if c['variant']: out.append(f"{s}Variant: {c['variant']}")
    out.append(f'{s}Properties:')
    for k in sorted(c['props']): out.append(f"{s}  {k}: {val(c['props'][k], ind + 6)}")
    if c['children']:
        out.append(f'{s}Children:')
        for x in c['children']: emit(x, ind + 6, out)

for name, props, children in (liste, nouveau, detail):
    out = ['Screens:', f'  {name}:', '    Properties:'] + [f'      {k}: {val(props[k], 6)}' for k in sorted(props)] + ['    Children:']
    for c in children: emit(c, 6, out)
    open(os.path.join(OUT, name + '.pa.yaml'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
