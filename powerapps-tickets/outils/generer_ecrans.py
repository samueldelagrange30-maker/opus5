"""Génère les écrans source/Src/scr*.pa.yaml. Hauteurs : (bureau, mobile) ou nombre."""
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'source', 'Src')
CT, TX, BT, TI, GA = 'GroupContainer@1.4.0', 'ModernText@1.0.0', 'ModernButton@1.0.0', 'ModernTextInput@1.0.0', 'Gallery@2.15.0'
ST, CE = 'AlignInContainer.Stretch', 'AlignInContainer.Center'
BOLD, SEMI = "FontWeight.Bold", "FontWeight.Semibold"
MID, END = "Align.Center", "Align.Right"
TRANS, OUTL, PRIM = (f"ButtonAppearance.{x}" for x in ('Transparent', 'Outline', 'Primary'))
ICON_ONLY = "ButtonLayout.IconOnly"
MULTI = "TextInputType.Multiline"
MOB_DIR = 'If(fxMobile, LayoutDirection.Vertical, LayoutDirection.Horizontal)'

def m(d, mob): return str(d) if d == mob else f'If(fxMobile, {mob}, {d})'
def h2(v): return v if isinstance(v, tuple) else (v, v)
def ctl(name, control, props, children=None, variant=None, h=None):
    if h is not None: props['Height'] = m(*h2(h))
    return dict(name=name, control=control, props=props, children=children or [], variant=variant, h=h2(h) if h is not None else None)

def box(name, direction, children, h=None, radius=0, pad=None, **p):
    base = dict(DropShadow='DropShadow.None', LayoutDirection=direction if '(' in direction else f'LayoutDirection.{direction}',
                LayoutMinHeight='0', LayoutMinWidth='0', LayoutAlignItems='LayoutAlignItems.Stretch',
                **{f'Radius{k}': str(radius) for k in ('BottomLeft', 'BottomRight', 'TopLeft', 'TopRight')})
    if pad: base.update({f'Padding{s}': m(*pad) for s in ('Top', 'Right', 'Bottom', 'Left')})
    if h is not None: base['FillPortions'] = '0'
    base.update(p)
    return ctl(name, CT, base, children, 'AutoLayout', h)

SANS_MARGE = {f'Padding{k}': '0' for k in ('Top', 'Right', 'Bottom', 'Left')}  # ModernText ajoute 5 px par défaut
def coins(n): return {f'Radius{k}': str(n) for k in ('BottomLeft', 'BottomRight', 'TopLeft', 'TopRight')}
def text(name, txt, h=24, **p):
    return ctl(name, TX, {**dict(Text=txt, VerticalAlign='VerticalAlign.Middle', LayoutMinWidth='0', LayoutMinHeight='0', Color='fxT.Texte', Size='14', **SANS_MARGE, AlignInContainer=ST), **p}, h=h)
def button(name, txt, onselect, h=36, **p):
    return ctl(name, BT, {**dict(Text=txt, OnSelect=onselect, LayoutMinWidth='0', LayoutMinHeight='0', AlignInContainer=CE, BasePaletteColor='fxT.Accent', Size='14', FontWeight=SEMI,
               BorderThickness='1' if p.get('Appearance') == OUTL else '0', **coins(8)), **p}, h=h)
def inp(name, h=36, **p):
    return ctl(name, TI, {**dict(AlignInContainer=ST, LayoutMinWidth='0', Fill='fxT.Creux', Color='fxT.Texte', Size='14'), **p}, h=h)
def gallery(name, items, size, children, h, variant='Vertical', **p):
    return ctl(name, GA, {**dict(Items=items, AlignInContainer=ST, LayoutMinHeight='0', LayoutMinWidth='0', TemplateSize=str(size), TemplatePadding='0', FillPortions='0',
               ShowScrollbar='false'), **p}, children, variant, h)

def stack(children, gap, pad=(0, 0)):
    """hauteur (bureau, mobile) d'une pile verticale"""
    return tuple(sum(c['h'][i] for c in children) + gap * (len(children) - 1) + 2 * pad[i] for i in (0, 1))
def side(children, gap):
    return (max(c['h'][0] for c in children), sum(c['h'][1] for c in children) + gap * (len(children) - 1))
def pair(name, children, gap=16, **p):
    for c in children: c['props'].setdefault('AlignInContainer', ST)
    for c in children: c['props']['FillPortions'] = 'If(fxMobile, 0, %s)' % c.get('w', 1)
    return box(name, MOB_DIR, children, h=side(children, gap), LayoutGap=str(gap), AlignInContainer=ST, **p)
def card(name, children, gap=12, h=None, **p):
    pad = (20, 16)
    return box(name, 'Vertical', children, h=h or tuple(x + 2 for x in stack(children, gap, pad)), radius=16, pad=pad, LayoutGap=str(gap), AlignInContainer=ST,
               Fill='fxT.Surface', BorderColor='fxT.Bordure', BorderThickness='1', **p)
def page(sfx, children, gap=16):
    return box(f'conPage{sfx}', 'Vertical', children, FillPortions='1', AlignInContainer=ST, LayoutOverflowY='LayoutOverflow.Scroll', pad=(24, 16), PaddingTop='8', LayoutGap=str(gap))
def heading(name, txt, sub=None):
    t = [text(name, txt, 24, Size='16', FontWeight=SEMI)]
    if sub: t.append(text(name + 'Aide', sub, 20, Size='12', Color='fxT.Discret', Wrap='false'))
    return box('conTitre' + name[3:], 'Vertical', t, h=stack(t, 0), AlignInContainer=ST)

# ------------------------------------------------------------------ Cadre commun
BASCULER = 'If(fxSombre, Set(varSombre, false), Set(varSombre, true))'
NAV = [('Tableau', 'Tableau de bord', 'Accueil', 'scrTableau', 'Home'), ('Tickets', 'Tickets', 'Tickets', 'scrTickets', 'AppsListDetail'), ('Nouveau', 'Nouveau ticket', 'Nouveau', 'scrNouveau', 'Add')]

def screen(name, sfx, active, title, content, onvisible=None):
    def nav(kind, key, label, target, icon):
        on = key == active
        p = dict(Icon=f'"{icon}"', Appearance=PRIM if on else TRANS, Color='fxT.Blanc' if on else 'fxT.Texte')
        if kind == 'Menu': return button(f'btnMenu{key}{sfx}', f'"{label}"', f'Navigate({target}, ScreenTransition.None)', 40, AlignInContainer=ST, Align='Align.Left', **p)
        return button(f'btnBas{key}{sfx}', f'"{label}"', f'Navigate({target}, ScreenTransition.None)', 40, FillPortions='1', Size='12', **p)
    menu = box(f'conMenu{sfx}', 'Vertical', [
        text(f'txtMarque{sfx}', '"Support"', 32, Size='20', FontWeight=BOLD, PaddingLeft='8'),
        text(f'txtMarqueAide{sfx}', '"Gestion des tickets"', 28, Size='12', Color='fxT.Discret', PaddingLeft='8', VerticalAlign='VerticalAlign.Top'),
        *[nav('Menu', k, l, t, i) for k, l, _, t, i in NAV],
        box(f'conMenuVide{sfx}', 'Vertical', [], FillPortions='1', AlignInContainer=ST),
        button(f'btnSombre{sfx}', 'If(fxSombre, "Mode clair", "Mode sombre")', BASCULER, 36, AlignInContainer=ST, Appearance=OUTL, Color='fxT.Texte',
               BorderColor='fxT.Bordure', Icon='"CircleHalfFill"'),
        text(f'txtProfil{sfx}', 'User().FullName', 28, Size='13', Color='fxT.Discret', Wrap='false', PaddingLeft='8'),
    ], FillPortions='0', Width='220', AlignInContainer=ST, Fill='fxT.Surface', BorderColor='fxT.Bordure', BorderThickness='1', pad=(16, 16), LayoutGap='6', Visible='!fxMobile')
    head = box(f'conEntete{sfx}', 'Horizontal', title, h=(68, 56), AlignInContainer=ST, LayoutAlignItems='LayoutAlignItems.Center', LayoutGap='12',
               PaddingLeft=m(24, 16), PaddingRight=m(24, 16))
    head['children'].append(button(f'btnSombreMobile{sfx}', 'If(fxSombre, "Clair", "Sombre")', BASCULER, 32, Width='92', Size='12', Appearance=OUTL,
               Color='fxT.Texte', BorderColor='fxT.Bordure', Visible='fxMobile', AccessibleLabel='If(fxSombre, "Passer en mode clair", "Passer en mode sombre")'))
    main = box(f'conPrincipal{sfx}', 'Vertical', [head, content], FillPortions='1', AlignInContainer=ST)
    bas = box(f'conBas{sfx}', 'Horizontal', [nav('Bas', k, l, t, i) for k, _, l, t, i in NAV], h=60, AlignInContainer=ST, LayoutAlignItems='LayoutAlignItems.Center', LayoutGap='6',
              PaddingLeft='8', PaddingRight='8', Fill='fxT.Surface', BorderColor='fxT.Bordure', BorderThickness='1', Visible='fxMobile')
    root = box(f'conRacine{sfx}', 'Vertical', [box(f'conCorps{sfx}', 'Horizontal', [menu, main], FillPortions='1', AlignInContainer=ST), bas], Width='Parent.Width', Height='Parent.Height')
    p = dict(Fill='fxT.Fond', LoadingSpinnerColor='fxT.Serie')
    if onvisible: p['OnVisible'] = onvisible
    return name, p, [root]
def titre(sfx, txt): return text(f'txtTitre{sfx}', txt, 40, FillPortions='1', AlignInContainer=CE, Size=m(24, 14 if sfx == 'Detail' else 19), FontWeight=BOLD, Wrap='false')

# ------------------------------------------------------------------ Tableau de bord
def kpi(k, label, value, sub, color='fxT.Texte'):
    return card(f'conKpi{k}', [
        text(f'txtKpi{k}', label, 20, Size='13', Color='fxT.Discret', Wrap='false'),
        text(f'txtKpiValeur{k}', value, 48, Size='28', FontWeight=BOLD, Color=color, Wrap='false'),
        text(f'txtKpiAide{k}', sub, 20, Size='12', Color='fxT.Discret', Wrap='false')], gap=2)
def kpis(name, a, b):
    for c in (a, b): c['props']['FillPortions'] = '1'
    return box(name, 'Horizontal', [a, b], h=a['h'], LayoutGap='16', AlignInContainer=ST)

def dot(name, fill, size=10):
    return box(name, 'Vertical', [], h=size, radius=size // 2, Width=str(size), AlignInContainer=CE, Fill=fill)
TEINTE = 'LookUp(fxCouleurs, Nom = {}).Teinte'
def filtrer(var, val): return ('Set(varFiltreStatut, "Tous");\nSet(varFiltrePriorite, "Toutes");\nSet(varFiltreCategorie, "Toutes");\nSet(varMesTickets, false);\nSet(varEnRetard, false);\n'
                               f'Set({var}, {val});\nNavigate(scrTickets, ScreenTransition.None)')
def overlay(name, onselect, label):
    b = button(name, '""', onselect, None, Width='Parent.TemplateWidth', Height='Parent.TemplateHeight', Appearance=TRANS, AccessibleLabel=label)
    for k in ('LayoutMinWidth', 'LayoutMinHeight', 'AlignInContainer', 'BasePaletteColor'): b['props'].pop(k)
    return b
def rowbox(name, children, **p):
    return box(name, 'Horizontal', children, Width='Parent.TemplateWidth', Height='Parent.TemplateHeight', LayoutAlignItems='LayoutAlignItems.Center', **p)

def bars(sfx, items, maxi, var, fill, label):
    """barres horizontales : longueurs = proportions du conteneur, aucune largeur calculée"""
    row = rowbox(f'conBarre{sfx}', [
        text(f'txtBarreNom{sfx}', 'ThisItem.Nom', 24, AlignInContainer=CE, Width='120', Size='13', Wrap='false'),
        box(f'conPiste{sfx}', 'Horizontal', [
            box(f'conTrait{sfx}', 'Vertical', [], h=16, FillPortions='ThisItem.Nombre', AlignInContainer=CE, Fill=fill, Visible='ThisItem.Nombre > 0', RadiusTopRight='4', RadiusBottomRight='4'),
            text(f'txtBarreValeur{sfx}', 'Text(ThisItem.Nombre)', 24, AlignInContainer=CE, Width='34', Size='13', FontWeight=SEMI, Wrap='false'),
            box(f'conReste{sfx}', 'Vertical', [], h=16, FillPortions=f'{maxi} - ThisItem.Nombre', AlignInContainer=CE, Visible=f'ThisItem.Nombre < {maxi}'),
        ], FillPortions='1', AlignInContainer=ST, LayoutGap='6', LayoutAlignItems='LayoutAlignItems.Center')], LayoutGap='8')
    return gallery(f'galBarres{sfx}', items, 36, [row, overlay(f'btnBarre{sfx}', filtrer(var, 'ThisItem.Nom'), 'ThisItem.Nom & " : " & ThisItem.Nombre & " tickets, filtrer la liste"')],
                   36 * (5 if sfx == 'Categorie' else 4) + 4, AccessibleLabel=f'"{label}"')

jours = []
for i in range(1, 15):
    n = f'LookUp(fxParJour, Rang = {i}).Nombre'
    vis = {'Visible': '!fxMobile'} if i <= 7 else {}
    jours.append(box(f'conJour{i}', 'Vertical', [
        box(f'conJourVide{i}', 'Vertical', [], FillPortions=f'Max(fxMaxJour, 1) - {n}', AlignInContainer=ST, Visible=f'{n} < Max(fxMaxJour, 1)'),
        text(f'txtJourValeur{i}', f'If({n} > 0, Text({n}), "")', 20, Size='12', FontWeight=SEMI, Align=MID),
        box(f'conJourBarre{i}', 'Vertical', [], FillPortions=n, Width='22', AlignInContainer=CE, Fill='fxT.Serie', Visible=f'{n} > 0', RadiusTopLeft='4', RadiusTopRight='4'),
        box(f'conJourAxe{i}', 'Vertical', [], h=1, AlignInContainer=ST, Fill='fxT.Bordure'),
        text(f'txtJour{i}', f'Text(LookUp(fxParJour, Rang = {i}).Jour, "dd/mm")', 20, Size='11', Color='fxT.Discret', Align=MID, Wrap='false'),
    ], FillPortions='1', AlignInContainer=ST, **vis))

segments = [box(f'conSegment{i}', 'Vertical', [], FillPortions=f'Last(FirstN(fxParStatut, {i})).Nombre', AlignInContainer=ST,
                Fill=TEINTE.format(f'Last(FirstN(fxParStatut, {i})).Nom'), Visible=f'Last(FirstN(fxParStatut, {i})).Nombre > 0') for i in range(1, 6)]
legende = gallery('galStatuts', 'fxParStatut', 34, [rowbox('conStatutLigne', [
        dot('conStatutPuce', TEINTE.format('ThisItem.Nom')),
        text('txtStatutNom', 'ThisItem.Nom', 24, AlignInContainer=CE, FillPortions='1', Size='13'),
        text('txtStatutNombre', 'Text(ThisItem.Nombre)', 24, AlignInContainer=CE, Width='40', Size='13', FontWeight=SEMI, Align=END),
        text('txtStatutPart', 'Text(Round(100 * ThisItem.Nombre / Max(fxTotal, 1), 0)) & " %"', 24, AlignInContainer=CE, Width='52', Size='13', Color='fxT.Discret', Align=END),
    ], LayoutGap='10'), overlay('btnStatutLigne', filtrer('varFiltreStatut', 'ThisItem.Nom'), 'ThisItem.Nom & " : " & ThisItem.Nombre & " tickets, filtrer la liste"')], 174, AccessibleLabel='"Tickets par statut"')

HC = 274
g1 = card('conGraphJours', [heading('txtGraphJours', 'If(fxMobile, "Tickets créés, 7 derniers jours", "Tickets créés, 14 derniers jours")', '"Nombre de nouveaux tickets par jour"'),
     box('conColonnes', 'Horizontal', jours, FillPortions='1', AlignInContainer=ST, LayoutGap='4')], h=HC)
g1['w'] = 3
g2 = card('conGraphStatuts', [heading('txtGraphStatuts', '"Répartition par statut"'),
     box('conSegments', 'Horizontal', segments, h=10, radius=5, AlignInContainer=ST, LayoutGap='2', LayoutOverflowX='LayoutOverflow.Hide'), legende], h=HC)
g2['w'] = 2
g3 = card('conGraphCategories', [heading('txtGraphCategories', '"Tickets par catégorie"', '"Sélectionnez une barre pour filtrer la liste"'),
     bars('Categorie', 'fxParCategorie', 'fxMaxCategorie', 'varFiltreCategorie', 'fxT.Serie', 'Tickets par catégorie')])
g4 = card('conGraphPriorites', [heading('txtGraphPriorites', '"Tickets ouverts par priorité"', '"Les tickets critiques sont mis en évidence"'),
     bars('Priorite', 'fxParPriorite', 'fxMaxPriorite', 'varFiltrePriorite', 'If(ThisItem.Nom = "Critique", fxT.Alerte, fxT.Neutre)', 'Tickets ouverts par priorité')])
tableau = screen('scrTableau', 'Tableau', 'Tableau', [titre('Tableau', '"Tableau de bord"'),
    text('txtDateJour', 'Text(Today(), "dd/mm/yyyy")', 24, AlignInContainer=CE, Width='110', Align=END, Size='13', Color='fxT.Discret', Visible='!fxMobile')],
    page('Tableau', [
        pair('conKpis', [
            kpis('conKpisGauche', kpi('Ouverts', '"Tickets ouverts"', 'Text(fxOuverts)', '"sur " & fxTotal & " au total"'),
                 kpi('Retard', '"En retard"', 'Text(fxRetards)', '"échéance dépassée"', 'If(fxRetards > 0, fxT.Alerte, fxT.Texte)')),
            kpis('conKpisDroite', kpi('Critiques', '"Critiques ouverts"', 'Text(fxCritiques)', '"à traiter en priorité"', 'If(fxCritiques > 0, fxT.Alerte, fxT.Texte)'),
                 kpi('Taux', '"Taux de résolution"', 'Text(Round(100 * (fxTotal - fxOuverts) / Max(fxTotal, 1), 0)) & " %"', '"résolus ou fermés"'))]),
        pair('conGraphHaut', [g1, g2]), pair('conGraphBas', [g3, g4])]))

# ------------------------------------------------------------------ Boutons de choix (remplacent les listes déroulantes, lisibles en mode sombre)
def chips(name, items, active, onselect, cols, count, label, **p):
    d, mob = cols
    rows = (-(-count // d), -(-count // mob))
    sel = active.replace('?', 'ThisItem.Value')
    b = button('btn' + name[3:], 'ThisItem.Value', onselect, None, Width='Parent.TemplateWidth - 6', Height='32', X='0', Y='3', **coins(16), BorderThickness='1', Size='13',
               Appearance=f'If({sel}, {PRIM}, {OUTL})', Color=f'If({sel}, fxT.Blanc, fxT.Texte)', BorderColor=f'If({sel}, fxT.Accent, fxT.Bordure)',
               AccessibleLabel=f'ThisItem.Value & If({sel}, ", sélectionné", "")')
    for k in ('LayoutMinWidth', 'LayoutMinHeight', 'AlignInContainer'): b['props'].pop(k)
    return gallery(name, items, 38, [b], (rows[0] * 38 + 2, rows[1] * 38 + 2), WrapCount=m(d, mob), AccessibleLabel=f'"{label}"', **p)

# ------------------------------------------------------------------ Liste
ITEMS = '''Sort(
    Filter(
        colTickets,
        (IsBlank(inpRecherche.Text) || StartsWith(Titre, inpRecherche.Text) || StartsWith(Numero, inpRecherche.Text)) &&
        (fxStatutActif = "Tous" || Statut.Value = fxStatutActif) &&
        (fxPrioriteActive = "Toutes" || Priorite.Value = fxPrioriteActive) &&
        (fxCategorieActive = "Toutes" || Categorie.Value = fxCategorieActive) &&
        (!Coalesce(varMesTickets, false) || DemandeurEmail = User().Email) &&
        (!Coalesce(varEnRetard, false) || (!IsBlank(DateSouhaitee) && DateSouhaitee < Today() && Statut.Value <> "Résolu" && Statut.Value <> "Fermé"))
    ),
    DateCreation,
    SortOrder.Descending
)'''
LATE = '!IsBlank(ThisItem.DateSouhaitee) && ThisItem.DateSouhaitee < Today() && ThisItem.Statut.Value <> "Résolu" && ThisItem.Statut.Value <> "Fermé"'
def pill(k, txt, color, w, **p):
    return box(f'conPastille{k}', 'Horizontal', [dot(f'conPuce{k}', color, 8), text(f'txtPastille{k}', txt, 24, AlignInContainer=CE, FillPortions='1', Size='12', FontWeight=SEMI, Wrap='false')],
               h=28, radius=14, Width=str(w), AlignInContainer=CE, Fill='fxT.Creux', LayoutAlignItems='LayoutAlignItems.Center', LayoutGap='6', PaddingLeft='10', PaddingRight='6', **p)
ligne = rowbox('conLigne', [
    box('conLigneInfos', 'Vertical', [
        text('txtLigneTitre', 'ThisItem.Titre', 24, Size=m(15, 14), FontWeight=SEMI, Wrap='false'),
        text('txtLigneInfos', 'ThisItem.Numero & If(fxMobile, "", "  |  " & ThisItem.Demandeur) & "  |  " & Text(ThisItem.DateCreation, "dd/mm/yyyy")', 20, Size='12', Color='fxT.Discret', Wrap='false'),
    ], FillPortions='1', AlignInContainer=ST, LayoutJustifyContent='LayoutJustifyContent.Center'),
    text('txtLigneRetard', '"En retard"', 24, AlignInContainer=CE, Width='68', Size='12', FontWeight=SEMI, Color='fxT.Alerte', Visible=f'!fxMobile && {LATE}'),
    text('txtLigneCategorie', 'ThisItem.Categorie.Value', 24, AlignInContainer=CE, Width='120', Size='13', Color='fxT.Discret', Visible='!fxMobile', Wrap='false'),
    pill('Priorite', 'ThisItem.Priorite.Value', 'If(ThisItem.Priorite.Value = "Critique", fxT.Alerte, fxT.Neutre)', 98, Visible='!fxMobile'),
    pill('Statut', 'ThisItem.Statut.Value', TEINTE.format('ThisItem.Statut.Value'), 110),
    button('btnLigneFleche', '"Ouvrir"', 'Select(btnLigneOuvrir)', 32, Width='32', Icon='"ChevronRight"', Layout=ICON_ONLY, Appearance=TRANS, Color='fxT.Discret', Visible='!fxMobile',
           AccessibleLabel='"Ouvrir le ticket " & ThisItem.Numero'),
], Fill='fxT.Surface', radius=12, BorderColor='fxT.Bordure', BorderThickness='1', LayoutGap='12', PaddingLeft='16', PaddingRight='8')
VIDER = 'Set(varFiltreStatut, "Tous");\nSet(varFiltrePriorite, "Toutes");\nSet(varFiltreCategorie, "Toutes");\nSet(varMesTickets, false);\nSet(varEnRetard, false);\nReset(inpRecherche)'
def bascule(name, txt, var, w):
    on = f'Coalesce({var}, false)'
    return button(name, txt, f'Set({var}, !{on})', 36, Width=m(w, w - 20), Size='13', BorderThickness='1', Appearance=f'If({on}, {PRIM}, {OUTL})', Color=f'If({on}, fxT.Blanc, fxT.Texte)', BorderColor=f'If({on}, fxT.Accent, fxT.Bordure)')
rech = box('conRecherche', 'Horizontal', [inp('inpRecherche', FillPortions='1', AlignInContainer=CE, Placeholder='"Rechercher par titre ou numéro"', TriggerOutput="TriggerOutput.Keypress",
        AccessibleLabel='"Rechercher un ticket"')], h=38, AlignInContainer=ST)
rapides = box('conRapides', 'Horizontal', [bascule('btnMesTickets', '"Mes tickets"', 'varMesTickets', 118), bascule('btnEnRetard', '"En retard"', 'varEnRetard', 104),
        bascule('btnFiltres', 'If(fxNombreFiltres > 0, "Filtres (" & fxNombreFiltres & ")", "Filtres")', 'varPanneau', 112)], h=38, AlignInContainer=ST, LayoutGap='8')
barre = box('conBarreOutils', MOB_DIR, [rech, rapides], h=side([rech, rapides], 8), AlignInContainer=ST, LayoutGap='8')
rech['props']['FillPortions'] = 'If(fxMobile, 0, 1)'
rapides['props']['Width'] = '350'
panneau = card('conPanneau', [
    text('txtFiltrePriorite', '"Priorité"', 20, Size='13', FontWeight=SEMI),
    chips('galFiltrePriorite', 'fxFiltrePriorites', '? = fxPrioriteActive', 'Set(varFiltrePriorite, ThisItem.Value)', (5, 3), 5, 'Filtrer par priorité'),
    text('txtFiltreCategorie', '"Catégorie"', 20, Size='13', FontWeight=SEMI),
    chips('galFiltreCategorie', 'fxFiltreCategories', '? = fxCategorieActive', 'Set(varFiltreCategorie, ThisItem.Value)', (6, 2), 6, 'Filtrer par catégorie'),
    button('btnVider', '"Réinitialiser les filtres"', VIDER, 32, Width='190', AlignInContainer='AlignInContainer.Start', Appearance=OUTL, Color='fxT.Texte', BorderColor='fxT.Bordure', Icon='"ArrowReset"', Size='13')], gap=6, Visible='Coalesce(varPanneau, false)')
liste = screen('scrTickets', 'Liste', 'Tickets', [titre('Liste', '"Tickets"'),
    text('txtNombreListe', 'galTickets.AllItemsCount & If(galTickets.AllItemsCount > 1, " tickets", " ticket")', 24, AlignInContainer=CE, Width='90', Align=END, Size='13', Color='fxT.Discret')],
    box('conPageListe', 'Vertical', [barre,
        chips('galFiltreStatut', 'fxFiltreStatuts', '? = fxStatutActif', 'Set(varFiltreStatut, ThisItem.Value)', (6, 3), 6, 'Filtrer par statut'), panneau,
        text('txtAucunTicket', '"Aucun ticket ne correspond à votre recherche."', 48, Align=MID, Color='fxT.Discret', Visible='galTickets.AllItemsCount = 0'),
        ctl('galTickets', GA, dict(Items=ITEMS, AlignInContainer=ST, FillPortions='1', LayoutMinHeight='160', LayoutMinWidth='0', TemplateSize='72', TemplatePadding='4', AccessibleLabel='"Liste des tickets"'),
            [ligne, overlay('btnLigneOuvrir', 'Set(varTicket, ThisItem);\nNavigate(scrDetail, ScreenTransition.None)', '"Ouvrir le ticket " & ThisItem.Numero & " " & ThisItem.Titre')], 'Vertical'),
    ], FillPortions='1', AlignInContainer=ST, pad=(24, 16), PaddingTop='8', LayoutGap='12', LayoutOverflowY='LayoutOverflow.Scroll'))

# ------------------------------------------------------------------ Champs de formulaire
def field(sfx, label, controls, manque=None, **p):
    lab = f'{label} & If(Coalesce(varEssai, false) && {manque}, " (obligatoire)", "")' if manque else label
    col = f'If(Coalesce(varEssai, false) && {manque}, fxT.Alerte, fxT.Texte)' if manque else 'fxT.Texte'
    k = [text(f'lblChamp{sfx}', lab, 22, Size='13', FontWeight=SEMI, Color=col), *controls]
    return box(f'conChamp{sfx}', 'Vertical', k, h=stack(k, 4), LayoutGap='4', AlignInContainer=ST, **p)
def boutons(sfx, *b):
    return box(f'conActions{sfx}', 'Horizontal', list(b), h=44, AlignInContainer=ST, LayoutGap='12', LayoutAlignItems='LayoutAlignItems.Center', LayoutJustifyContent='LayoutJustifyContent.End')
def largeur(c, w):
    c['props'].update(AlignInContainer=CE, Width=f'If(fxMobile, App.Width - 32, Min({w}, App.Width - 268))'); return c

# ------------------------------------------------------------------ Calendrier intégré
JOUR = 'DateAdd(fxPremierJour, ThisItem.Value - 1, TimeUnit.Days)'
SEL = f'{JOUR} = varDateSouhaitee'
jour = button('btnJour', f'Text(Day({JOUR}))', f'Set(varDateSouhaitee, {JOUR});\nSet(varCalendrier, false)', None, Width='Parent.TemplateWidth - 4', Height='30', X='2', Y='2', Size='13', **coins(15), BorderThickness=f'If({JOUR} = Today(), 1, 0)',
    Appearance=f'If({SEL}, {PRIM}, {JOUR} = Today(), {OUTL}, {TRANS})', BorderColor='fxT.Serie',
    Color=f'If({SEL}, fxT.Blanc, Month({JOUR}) = Month(fxMoisAffiche), fxT.Texte, fxT.Neutre)', AccessibleLabel=f'Text({JOUR}, "dd/mm/yyyy")')
for k in ('LayoutMinWidth', 'LayoutMinHeight', 'AlignInContainer'): jour['props'].pop(k)
def mois(name, icon, n, lab):
    return button(name, f'"{lab}"', f'Set(varMois, DateAdd(varMois, {n}, TimeUnit.Months))', 32, Width='32', Icon=f'"{icon}"', Layout=ICON_ONLY, Appearance=TRANS, Color='fxT.Texte', AccessibleLabel=f'"{lab}"')
sem = gallery('galSemaine', '["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"]', 24, [ctl('txtSemaine', TX, dict(Text='ThisItem.Value', Width='Parent.TemplateWidth', Height='24', Size='12', Align=MID, Color='fxT.Discret', VerticalAlign='VerticalAlign.Middle', **SANS_MARGE))], 26, WrapCount='7', Selectable='false')
kcal = [box('conMois', 'Horizontal', [mois('btnMoisPrec', 'ChevronLeft', -1, 'Mois précédent'),
            text('txtMois', 'Text(fxMoisAffiche, "mmmm yyyy")', 32, AlignInContainer=CE, FillPortions='1', Align=MID, FontWeight=SEMI), mois('btnMoisSuiv', 'ChevronRight', 1, 'Mois suivant')], h=32, AlignInContainer=ST, LayoutAlignItems='LayoutAlignItems.Center'),
        sem, gallery('galJours', 'Sequence(42)', 34, [jour], 206, WrapCount='7', AccessibleLabel='"Choisir une date"')]
cal = box('conCalendrier', 'Vertical', kcal, h=stack(kcal, 4, (9, 9)), radius=12, pad=(8, 8), LayoutGap='4', Width='308', AlignInContainer='AlignInContainer.Start', Fill='fxT.Creux', BorderColor='fxT.Bordure', BorderThickness='1', Visible='Coalesce(varCalendrier, false)')

# ------------------------------------------------------------------ Création
V_T, V_D, V_C = 'IsBlank(Trim(inpTitre.Text))', 'IsBlank(Trim(inpDescription.Text))', 'IsBlank(varCategorie)'
CREER = f'''If(
    {V_T} || {V_D} || {V_C},
    Set(varEssai, true);
    Notify("Complétez les champs obligatoires.", NotificationType.Warning),
    IfError(
        Patch(
            colTickets,
            Defaults(colTickets),
            {{
                Titre: Trim(inpTitre.Text),
                Numero: "TK-" & Text(Now(), "yymmdd-hhmmss"),
                Description: Trim(inpDescription.Text),
                Categorie: {{Value: varCategorie}},
                Priorite: {{Value: varPriorite}},
                Statut: {{Value: "Nouveau"}},
                Demandeur: User().FullName,
                DemandeurEmail: User().Email,
                DateCreation: Now(),
                DateSouhaitee: varDateSouhaitee,
                Commentaire: ""
            }}
        ),
        Notify("Le ticket n'a pas pu être créé. " & FirstError.Message, NotificationType.Error),
        Notify("Ticket créé avec succès.", NotificationType.Success);
        Navigate(scrTickets, ScreenTransition.None)
    )
)'''
KP = "TriggerOutput.Keypress"
date_btns = box('conDateBoutons', 'Horizontal', [
    button('btnDate', 'If(IsBlank(varDateSouhaitee), "Choisir une date", Text(varDateSouhaitee, "dd/mm/yyyy"))', 'Set(varCalendrier, !Coalesce(varCalendrier, false))', 36, Width='180', Icon='"Calendar"', Appearance=OUTL, Color='fxT.Texte', BorderColor='fxT.Bordure'),
    button('btnDateEffacer', '"Effacer"', 'Set(varDateSouhaitee, Blank())', 36, Width='90', Appearance=TRANS, Color='fxT.Discret', Visible='!IsBlank(varDateSouhaitee)')], h=36, AlignInContainer=ST, LayoutGap='8')
champ_date = field('Date', '"Résolution souhaitée le"', [date_btns])
form = card('conCarteNouveau', [
    text('txtIntro', '"Décrivez votre demande. Les champs marqués d\'un * sont obligatoires."', (22, 40), Size='13', Color='fxT.Discret'),
    field('Titre', '"Titre *"', [inp('inpTitre', Placeholder='"Résumez le problème en une phrase"', AccessibleLabel='"Titre du ticket"', TriggerOutput=KP)], V_T),
    field('Categorie', '"Catégorie *"', [chips('galCategorie', 'fxCategories', '? = varCategorie', 'Set(varCategorie, ThisItem.Value)', (5, 2), 5, 'Catégorie')], V_C),
    field('Priorite', '"Priorité *"', [chips('galPriorite', 'fxPriorites', '? = varPriorite', 'Set(varPriorite, ThisItem.Value)', (4, 2), 4, 'Priorité')]),
    field('Description', '"Description *"', [inp('inpDescription', 120, Type=MULTI, Placeholder='"Que se passe-t-il ? Depuis quand ? Message d\'erreur éventuel..."', AccessibleLabel='"Description du ticket"', TriggerOutput=KP)], V_D),
    champ_date, cal,
    boutons('Nouveau', button('btnAnnuler', '"Annuler"', 'Navigate(scrTickets, ScreenTransition.None)', 40, Width='110', Appearance=OUTL, Color='fxT.Texte', BorderColor='fxT.Bordure'),
            button('btnCreer', '"Créer le ticket"', CREER, 40, Width='160', Icon='"Send"', Color='fxT.Blanc'))], gap=16)
hc = cal['h'][0] + 16
form['props']['Height'] = f"If(fxMobile, {form['h'][1] - hc}, {form['h'][0] - hc}) + If(Coalesce(varCalendrier, false), {hc}, 0)"
nouveau = screen('scrNouveau', 'Nouveau', 'Nouveau', [titre('Nouveau', '"Nouveau ticket"')], page('Nouveau', [largeur(form, 780)]),
    'Reset(inpTitre);\nReset(inpDescription);\nSet(varCategorie, "");\nSet(varPriorite, "Moyenne");\nSet(varDateSouhaitee, Blank());\nSet(varMois, Date(Year(Today()), Month(Today()), 1));\nSet(varCalendrier, false);\nSet(varEssai, false)')

# ------------------------------------------------------------------ Détail
ENREGISTRER = '''IfError(
    Patch(
        colTickets,
        LookUp(colTickets, Numero = varTicket.Numero),
        {
            Statut: {Value: varStatutChoisi},
            Priorite: {Value: varPrioriteChoisie},
            Commentaire: Trim(inpCommentaire.Text)
        }
    ),
    Notify("Le ticket n'a pas pu être enregistré. " & FirstError.Message, NotificationType.Error),
    Notify("Ticket mis à jour.", NotificationType.Success);
    Navigate(scrTickets, ScreenTransition.None)
)'''
def info(sfx, label, value):
    k = [text(f'lblInfo{sfx}', label, 20, Size='12', Color='fxT.Discret'), text(f'txtInfo{sfx}', value, 24, Size='14', FontWeight=SEMI, Wrap='false')]
    return box(f'conInfo{sfx}', 'Vertical', k, h=stack(k, 0), AlignInContainer=ST)
c1 = card('conCarteInfos', [
    text('txtDetailTitre', 'varTicket.Titre', (34, 56), Size=m(20, 18), FontWeight=BOLD),
    pair('conInfos1', [info('Demandeur', '"Demandeur"', 'varTicket.Demandeur'), info('Categorie', '"Catégorie"', 'varTicket.Categorie.Value')], 12),
    pair('conInfos2', [info('Creation', '"Créé le"', 'Text(varTicket.DateCreation, "dd/mm/yyyy hh:mm")'),
         info('Souhaitee', '"Résolution souhaitée le"', 'If(IsBlank(varTicket.DateSouhaitee), "Non précisée", Text(varTicket.DateSouhaitee, "dd/mm/yyyy"))')], 12),
    box('conDescription', 'Vertical', [text('txtDescription', 'varTicket.Description', None, AutoHeight='true', Size='14', VerticalAlign='VerticalAlign.Top')], h=(196, 130), radius=12, pad=(14, 14), AlignInContainer=ST, Fill='fxT.Creux', LayoutOverflowY='LayoutOverflow.Scroll')], gap=16)
c2 = card('conCarteSuivi', [
    text('txtSuivi', '"Suivi"', 26, Size='16', FontWeight=SEMI),
    field('DetailStatut', '"Statut"', [chips('galDetailStatut', 'fxStatuts', '? = varStatutChoisi', 'Set(varStatutChoisi, ThisItem.Value)', (3, 3), 5, 'Statut')]),
    field('DetailPriorite', '"Priorité"', [chips('galDetailPriorite', 'fxPriorites', '? = varPrioriteChoisie', 'Set(varPrioriteChoisie, ThisItem.Value)', (4, 2), 4, 'Priorité')]),
    field('Commentaire', '"Commentaire de suivi"', [inp('inpCommentaire', 90, Default='varTicket.Commentaire', Type=MULTI, Placeholder='"Actions réalisées, solution apportée..."', AccessibleLabel='"Commentaire de suivi"')]),
    boutons('Detail', button('btnFermerDetail', '"Annuler"', 'Navigate(scrTickets, ScreenTransition.None)', 40, Width='110', Appearance=OUTL, Color='fxT.Texte', BorderColor='fxT.Bordure'),
            button('btnEnregistrer', '"Enregistrer"', ENREGISTRER, 40, Width='140', Icon='"Checkmark"', Color='fxT.Blanc'))], gap=16)
detail = screen('scrDetail', 'Detail', 'Tickets', [
    button('btnRetour', '"Retour"', 'Navigate(scrTickets, ScreenTransition.None)', 36, Width=m(104, 40), Icon='"ChevronLeft"', Layout="If(fxMobile, ButtonLayout.IconOnly, ButtonLayout.IconBefore)", AccessibleLabel='"Retour à la liste"', Appearance=OUTL, Color='fxT.Texte', BorderColor='fxT.Bordure'),
    titre('Detail', 'If(fxMobile, "", "Ticket ") & varTicket.Numero')], page('Detail', [pair('conDetail', [c1, c2])]),
    'Set(varStatutChoisi, varTicket.Statut.Value);\nSet(varPrioriteChoisie, varTicket.Priorite.Value);\nReset(inpCommentaire)')

# ------------------------------------------------------------------ Écriture YAML
def val(v, ind):
    if '\n' in v: return '|-\n' + '\n'.join(' ' * (ind + 2) + l for l in ('=' + v).split('\n'))
    if ': ' in v or ' #' in v: return "'=" + v.replace("'", "''") + "'"
    return '=' + v
def emit(c, ind, out):
    s = ' ' * ind
    out.append(f"{s}- {c['name']}:"); s += ' ' * 4
    out.append(f"{s}Control: {c['control']}")
    if c['variant']: out.append(f"{s}Variant: {c['variant']}")
    out.append(f'{s}Properties:')
    for k in sorted(c['props']): out.append(f"{s}  {k}: {val(c['props'][k], ind + 6)}")
    if c['children']:
        out.append(f'{s}Children:')
        for x in c['children']: emit(x, ind + 6, out)
for name, props, children in (tableau, liste, nouveau, detail):
    out = ['Screens:', f'  {name}:', '    Properties:'] + [f'      {k}: {val(props[k], 6)}' for k in sorted(props)] + ['    Children:']
    for c in children: emit(c, 6, out)
    open(os.path.join(OUT, name + '.pa.yaml'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
