"""Genera los DEFINITIVOS CINEMÁTICOS de los luchadores de «Z Legends 3» (técnica tipo 'cine' con sk.q, motor js/entities/Cine.js)
a partir de las fichas hechas a mano de tools/zl3_specs.py (SPECS) y de los rayos de la tabla del original (AUTO), sobre el paquete
ZMoves del fangame de javier132006 (assets/zl3/m: list.js → ZMOVE_T y las hojas de cada luchador).

Uso: python3 tools/zl3_ults.py <carpeta zl3/m>   (antes, restaurar manifest, animaciones y cut-ins)
 - Añade a cada set las animaciones de sus partes (claves q<n>_<parte>, q<n>_m<parte> = fallo).
 - Importa los sprites de efectos del juego (paquete fx) como set 'zfxa' y algunos del paquete fxe como 'zfxb'.
 - Añade los primeros planos (cut-ins) que faltaban a js/data/cutins.js.
 - Escribe js/data/zl3Ults.js con las técnicas y a qué forma van."""
import json, os, re, sys, io, base64
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = sys.argv[1]

def load_pkg(cid):
    s = open(os.path.join(SRC, cid + '.js')).read(); D, _ = json.JSONDecoder().raw_decode(s[s.index('{'):])
    return D, [Image.open(os.path.join(SRC, f'{cid}_{p}.webp')).convert('RGBA') for p in range(D['p'])]
s = open(os.path.join(SRC, 'list.js')).read(); i = s.index('window.ZMOVE_T = ') + 17; T, _ = json.JSONDecoder().raw_decode(s[i:])
for _f in os.listdir(SRC):   # técnicas de luchadores añadidos aparte (p. ej. gokuue_t.js: Goku Ultra Ego de Andrés Gamen)
    if _f.endswith('_t.js'):
        _s = open(os.path.join(SRC, _f)).read(); _m = re.search(r'ZMOVE_T\["(\w+)"\] = ', _s)
        if _m: T[_m.group(1)], _ = json.JSONDecoder().raw_decode(_s[_m.end():])

M = pm.load(); AP = os.path.join(ROOT, 'js', 'data', 'zl3Anims.js'); At = open(AP).read(); ANIM = json.loads(re.search(r'DB\.ZL3_ANIMS = (\{.*\});', At, re.S).group(1))
def add_anims(set_name, D, pages, spec, SC=None):
    """spec: {clave: (nombre_anim, modo, duración_deseada)}; modo loop/once/hold. Fotogramas repetidos no se duplican."""
    if set_name not in M: M[set_name] = {}
    S = M[set_name]; SC = SC or S['001']['s']; out = os.path.join(ROOT, 'assets', 'sprites', set_name); os.makedirs(out, exist_ok=True)
    n = [max([int(k) for k in S] or [0])]; cache = {}
    def fid(f):
        key = tuple(f[:7])
        if key in cache: return cache[key]
        n[0] += 1; im = pages[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); fn = '%03d' % n[0]; im.save(os.path.join(out, fn + '.png'), optimize=True)
        S[fn] = {'w': f[3], 'h': f[4], 'ax': float(f[5]), 'ay': float(f[6]), 'm': 'char', 's': SC}; cache[key] = n[0]; return n[0]
    A = ANIM.setdefault(set_name, {})
    for key, (nm, mode) in spec.items():
        a = D['a'][nm]; fps = a['fps'] or 12; L = a['f']; nums = [fid(f) for f in L]; du = [round(1000 * (f[7] if len(f) > 7 and f[7] else 1) / fps) for f in L]
        if mode == 'hold': du[-1] = 9999
        A[key] = {'frames': nums, 'dur': du, 'loop': mode == 'loop', 'hit': 0}
    return A

# ---------------- efectos del juego original ----------------
fxD, fxP = load_pkg('fx'); safe = lambda k: re.sub(r'[^A-Za-z0-9]+', '_', k).strip('_')
M.pop('zfxa', None); ANIM.pop('zfxa', None)
add_anims('zfxa', fxD, fxP, {safe(k): (k, 'loop' if fxD['a'][k].get('l') else 'once') for k in fxD['a']}, SC=3.1)
fxeD, fxeP = load_pkg('fxe'); M.pop('zfxb', None); ANIM.pop('zfxb', None)
want = [k for k in fxeD['a'] if k.split(':')[0] in ('gogetablue_ultimateataque_effects', 'gogetablue_effects_sprite', 'gogetablue_special2_effect2_sprite', 'explosao_sprite', 'impactoderochas_sprite', 'makankosappo_sprite',
    'hitto_special_hit_effect_sprite', 'hitto_special_impact_effect_sprite', 'hitto_timerelease_effect_sprite', 'hitto_timeskip_sprite', 'trunksobjetos_sprite', 'janemba_objetos',
    'zamasueffects_sprite', 'zamasu_attack_assist', 'moro73_lavaball_sprite', 'moro73_donotinsist_sprite', 'superbaby2_objetos', 'freeza_efeitos_sprite', 'jiren_efeitos_sprite', 'kiensan_sprite',
    'gokublackrose_clones_attack_sprite', 'kidbuu_e_cell_effects', 'piccolo_e_android18_effect_sprite', 'piccolo_e_android18_effect_2_sprite', 'efeito_quebravento_sprite', 'bills_effects', 'vegetaego_effects')]
add_anims('zfxb', fxeD, fxeP, {safe(k): (k, 'loop' if fxeD['a'][k].get('l') else 'once') for k in want}, SC=3.1)

# ---------------- definitivos (a mano) y especiales (ondas de energía) ----------------
sys.path.insert(0, os.path.dirname(__file__)); from zl3_specs import SPECS, AUTO
def auto_beam(a):   # rayo del original: su animación entera (duraciones de la tabla); daña desde que sale (rel) si está en línea y a su alcance
    U = T[a['cid']]['U']; P = U['P']; r0, r1 = U['rel']; fin_i = len(P) - 1
    t0 = sum(p[1] for p in P[:r0]) + r1; tf = sum(p[1] for p in P[:fin_i]) if r0 < fin_i else sum(p[1] for p in P) - 0.12; n = 6   # si el rayo está en la última parte, dura hasta casi el final
    return dict(a, parts=[(p[0], p[1]) for p in P], open=dict(t=round(t0, 3), type='beam', h=150), miss='play',
                hits=[round(t0 + 0.08 + (tf - t0 - 0.1) * i / n, 3) for i in range(n)], fin=round(tf, 3), beamHits=True, push=[[t0, 0], [tf, 160]], launch=[900, 500])
SPECS = SPECS + [auto_beam(a) for a in AUTO]
SETS = {'goku': 'goku_z', 'gokussj': 'goku_ssj_z', 'gokublue': 'goku_blue_z', 'gokuui': 'goku_ui_z', 'hit': 'hit_z', 'kefla': 'kefla_z', 'gohanbeast': 'beast_z', 'gogetablue': 'gogeta_z',
  'moro': 'moro_z', 'brolyz': 'broly_lssj_z', 'bardock': 'bardock_z', 'bardockssj': 'bardock_ssj_z', 'vegettoblue': 'vegito_blue_z', 'raditz': 'raditz_z', 'vegeta': 'vegeta_z', 'vegetaego': 'ue_z',
  'vegetassj': 'vegeta_ssj', 'kidbuu': 'kidbuu_z', 'beerus': 'bills_z', 'black': 'rose_z', 'cell': 'cell3_z', 'a17': 'a17_z', 'a18': 'a18_z', 'jiren': 'jiren', 'freezer': 'freezer',
  'miraitrunks': 'trunks', 'gohanssj2': 'gohan_ssj2', 'miraigohan': 'gohan_mirai', 'gogetassj4': 'gogeta_ssj4', 'janemba': 'janemba', 'zamasu': 'zamasu', 'nappa': 'nappa', 'ginyu': 'ginyu', 'tien': 'tien', 'baby': 'baby', 'brolydbs': 'brolys', 'gokuue': 'goku_ue_z'}
NO_CUT = {'goku.ssj1', 'vegeta.ssj', 'baby.base'}   # su cinemática del original no encaja o está vacía
PKG = {}
def pkg(cid):
    if cid not in PKG: PKG[cid] = load_pkg(cid)
    return PKG[cid]
def nat(a, i0=None, i1=None): return sum((f[7] if len(f) > 7 and f[7] else 1) for f in a['f'][i0:i1]) / (a['fps'] or 12)
def reach_of(D, names):   # lo que mide hacia delante la energía del sprite (píxeles de hoja × 3,1)
    r = 0
    for nm in names:
        for f in D['a'][nm]['f']: r = max(r, (f[3] - f[5]) * 3.1)
    return round(r)
out_sk = {}; assign = []; cut_new = {}; ANIMS = {}
for k, sp in enumerate(SPECS):
    cid = sp['cid']; set_name = SETS[cid]; D, pages = pkg(cid); key = f'q{k}_'; parts = []; spec = {}; tl = 0; tlog = []
    for j, pt in enumerate(sp['parts']):
        nm, d = pt[0], pt[1]; i0 = pt[2] if len(pt) > 2 else None; i1 = pt[3] if len(pt) > 3 else None; a = D['a'][nm]; n = nat(a, i0, i1); d = d or n
        spec[f'{key}{j}'] = (nm, 'loop' if d > n * 1.1 else 'hold', i0, i1, pt[4] if len(pt) > 4 else None); parts.append([f'{key}{j}', round(d, 3)]); tlog.append(f'{nm.split("_", 1)[-1]}@{tl:.2f}'); tl += d
    ANIMS.setdefault(set_name, (D, pages, {}))[2].update(spec)
    q = {'parts': parts, 'total': round(tl, 3)}; starts = [0]
    for pp in parts: starts.append(starts[-1] + pp[1])
    def R(v):   # momentos escritos como 'p6+0.05' = inicio de la parte 6 + 0,05 s
        if isinstance(v, str) and v.startswith('p'): a, _, b = v[1:].partition('+'); return round(starts[int(a)] + float(b or 0), 3)
        if isinstance(v, list): return [R(x) for x in v]
        if isinstance(v, dict): return {kk: (R(vv) if kk in ('t', 't0', 't1', 't2', 'dash', 'warp') else vv) for kk, vv in v.items()}
        return v
    for f in ('open', 'miss', 'hits', 'fin', 'launch', 'at', 'fz', 'az', 'push', 'fx', 'orb', 'beamHits', 'boom', 'helper'):
        if f in sp: q[f] = R(sp[f]) if f in ('open', 'hits', 'fin', 'at', 'fz', 'az', 'push', 'orb', 'helper') else ([[R(e[0])] + list(e[1:]) for e in sp[f]] if f == 'fx' else sp[f])
    if 'missParts' in sp:
        mp = []
        for j, nm in enumerate(sp['missParts']): spec[f'{key}m{j}'] = (nm, 'hold', None, None, None); mp.append([f'{key}m{j}', round(nat(D['a'][nm]), 3)])
        ANIMS[set_name][2].update(spec); q['missParts'] = mp
    if q['open']['type'] == 'beam' and 'reach' not in q['open']: q['open']['reach'] = reach_of(D, [p[0] for p in sp['parts']])
    sid = f"q_{sp['ch']}_{sp['form']}" + (f'_s{k}' if sp.get('special') else '')
    out_sk[sid] = {'type': 'cine', 'name': sp['name'], 'cost': 38 if sp.get('special') else 80, 'damage': 50 if sp.get('special') else 125, 'ult': not sp.get('special'), 'invuln': 1,
                   'flash': sp.get('flash'), 'requireAnim': parts[0][0], 'desc': sp.get('desc') or 'Definitivo de Z Legends 3 con su animación original.', 'q': q}
    assign.append([sp['ch'], sp['form'], 'sp' if sp.get('special') else 'ult', sid, sp.get('mode', 'alt')])
    print(f"{sid:28s} {tl:5.2f}s  " + ' '.join(tlog) + (f"  reach={q['open'].get('reach')}" if q['open']['type'] == 'beam' else ''))
    C = (T.get(cid, {}).get('C') or {}).get('U')
    if C and not sp.get('special') and f"{sp['ch']}.{sp['form']}" not in NO_CUT and os.path.exists(os.path.join(SRC, f'c_{cid}.webp')): cut_new[f"{sp['ch']}.{sp['form']}"] = (cid, C)
for set_name, (D, pages, spec) in ANIMS.items():
    A = add_anims(set_name, D, pages, {k: (v[0], v[1]) for k, v in spec.items() if v[2] is None and v[3] is None})
    sl = {k: v for k, v in spec.items() if v[2] is not None or v[3] is not None}
    if sl:   # trozos de animación: se importan enteras y se recortan los fotogramas
        A2 = add_anims(set_name, D, pages, {k: (v[0], v[1]) for k, v in sl.items()})
        for k, v in sl.items():
            e = A2[k]; e['frames'] = e['frames'][v[2]:v[3]]; e['dur'] = e['dur'][v[2]:v[3]]
    for k, v in spec.items():   # fotogramas que en el original miran al otro lado (allí el luchador se colocaba detrás del rival): se dibujan en espejo
        if v[4]: n0 = v[2] or 0; A[k]['flip'] = [1 if (v[4] is True or (n0 + i) in v[4]) else 0 for i in range(len(A[k]['frames']))]
pm.save(M)
open(AP, 'w').write(At[:At.index('DB.ZL3_ANIMS = ')] + 'DB.ZL3_ANIMS = ' + json.dumps(ANIM, separators=(',', ':')) + ';\n')
# cut-ins nuevos (tira horizontal de 160×90, como los demás)
CP = os.path.join(ROOT, 'js', 'data', 'cutins.js'); ct = open(CP).read(); have = set(re.findall(r'"([a-z0-9_]+\.[a-z0-9_]+)":\{"n"', ct)) | set(re.findall(r"DB\.CUTINS\['([^']+)'\]", ct))
add = ''
for k, (cid, C) in cut_new.items():
    if k in have: continue
    sheet = Image.open(os.path.join(SRC, f'c_{cid}.webp')).convert('RGBA'); fr = C[:40]
    strip = Image.new('RGBA', (160 * len(fr), 90))
    for j, (x, y, w, h, ms) in enumerate(fr): strip.paste(sheet.crop((x, y, x + w, y + h)).resize((160, 90), Image.NEAREST), (160 * j, 0))
    b = io.BytesIO(); strip.save(b, 'WEBP', lossless=True); add += f"DB.CUTINS['{k}'] = {{ n: {len(fr)}, src: 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}' }};\n"; print('cut-in', k, len(fr))
if add:
    ct = re.sub(r"\n/\* añadidos por zl3_ults\.py \*/\n.*", '', ct, flags=re.S); open(CP, 'w').write(ct.rstrip('\n') + '\n/* añadidos por zl3_ults.py */\n' + add)

J = '''/* DEFINITIVOS Y ESPECIALES CINEMÁTICOS de los luchadores de «Z Legends 3» (Geneildo Santos): animaciones originales del juego.
   Generado por tools/zl3_ults.py a partir del paquete ZMoves del fangame de javier132006: no editar a mano. Motor: js/entities/Cine.js. */
(() => {
  const K = DB.Skills, C = DB.Characters, SK = ''' + json.dumps(out_sk, ensure_ascii=False, separators=(',', ':')) + ''';
  for (const id in SK) K[id] = Object.assign({ id }, SK[id]);
  const A = ''' + json.dumps(assign, separators=(',', ':')) + ''';
  for (const [ch, fid, kind, id, mode] of A) { const c = C[ch], F = c && c.forms[fid]; if (!F) continue; const S = F.skills = Object.assign({}, F.skills || c.skills);
    if (K[id].name === 'ATAQUE ESPECIAL') K[id].name = ('ESPECIAL DE ' + c.name).toUpperCase();
    if (mode && mode.startsWith('slot:')) { S[mode.slice(5)] = [id]; continue; }   // a una ranura concreta (sustituye a la que había)
    if (kind === 'sp') { const free = ['specialAlt', 'skillAlt', 'special2Alt'].find(sl => !S[sl] || !S[sl].length); if (free) S[free] = [id]; else delete K[id]; continue; }   // en la primera ranura alternativa libre (si no hay, no se usa)
    if (mode === 'rep') S.ultimate = [id];                                   // era la misma técnica: la sustituye (el alternativo se queda)
    else if (mode === 'altslot') S.ultimateAlt = [id];                       // va de alternativo
    else if (mode === 'ssjff') { S.ultimate = [id]; S.ultimateAlt = ['bigBang']; }   // Vegeta SSJ: Final Flash cinemático, Big Bang de alternativo
    else { S.ultimateAlt = S.ultimate; S.ultimate = [id]; } }                // el antiguo pasa a alternativo (abajo + ESPACIO)
})();
'''
open(os.path.join(ROOT, 'js', 'data', 'zl3Ults.js'), 'w').write(J)
print(len(out_sk), 'técnicas')
