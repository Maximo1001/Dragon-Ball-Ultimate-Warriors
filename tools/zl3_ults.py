"""Genera los DEFINITIVOS y ESPECIALES CINEMÁTICOS de los luchadores de «Z Legends 3» (técnica tipo 'cine', js/entities/Cine.js)
a partir del paquete ZMoves del fangame de javier132006 (assets/zl3/m): la tabla de técnicas (list.js → ZMOVE_T: partes, duración,
momento en que sale el golpe, alcance, sprites de la esfera y de la explosión) y las hojas de cada luchador.

Uso: python3 tools/zl3_ults.py <carpeta zl3/m>
 - Añade a cada set las animaciones de sus partes (claves zu* = definitivo, zsa* / zsb* = especiales).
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
want = [k for k in fxeD['a'] if k.split(':')[0] in ('gogetablue_ultimateataque_effects', 'gogetablue_effects_sprite', 'gogetablue_special2_effect2_sprite', 'explosao_sprite', 'impactoderochas_sprite', 'makankosappo_sprite')]
add_anims('zfxb', fxeD, fxeP, {safe(k): (k, 'once') for k in want}, SC=3.1)

# ---------------- definitivos y especiales ----------------
# (personaje, forma, set, id ZL3, qué hacer con el definitivo: 'rep' = sustituye a uno que era la misma técnica · 'alt' = el antiguo pasa a alternativo · 'altslot' = va de alternativo · None = solo especiales)
FORMS = [('goku', 'base', 'goku_z', 'goku', 'rep'), ('goku', 'ssj1', 'goku_ssj_z', 'gokussj', 'alt'), ('goku', 'blue', 'goku_blue_z', 'gokublue', 'alt'), ('goku', 'ui', 'goku_ui_z', 'gokuui', None),
  ('hit', 'base', 'hit_z', 'hit', 'alt'), ('kefla', 'ssj', 'kefla_z', 'kefla', 'alt'), ('gohan', 'beast', 'beast_z', 'gohanbeast', 'alt'), ('gogeta', 'blue', 'gogeta_z', 'gogetablue', 'altslot'),
  ('moro', 'base', 'moro_z', 'moro', 'rep'), ('broly', 'lssj', 'broly_lssj_z', 'brolyz', 'alt'), ('bardock', 'base', 'bardock_z', 'bardock', 'alt'), ('bardock', 'ssj', 'bardock_ssj_z', 'bardockssj', 'alt'),
  ('vegito', 'blue', 'vegito_blue_z', 'vegettoblue', 'rep'), ('raditz', 'base', 'raditz_z', 'raditz', 'alt'), ('vegeta', 'base', 'vegeta_z', 'vegeta', 'alt'), ('vegeta', 'ue', 'ue_z', 'vegetaego', 'alt'),
  ('vegeta', 'ssj', 'vegeta_ssj', 'vegetassj', 'ssjff'), ('kidbuu', 'base', 'kidbuu_z', 'kidbuu', 'alt'), ('bills', 'base', 'bills_z', 'beerus', 'rep'), ('gokublack', 'rose', 'rose_z', 'black', 'alt'),
  ('cell', 'perfect', 'cell3_z', 'cell', 'rep'), ('a17', 'base', 'a17_z', 'a17', 'alt'), ('a18', 'base', 'a18_z', 'a18', 'alt'), ('jiren', 'base', 'jiren', 'jiren', 'rep'), ('freezer', 'base', 'freezer', 'freezer', 'rep'),
  ('trunks', 'base', 'trunks', 'miraitrunks', 'rep'), ('gohan2', 'base', 'gohan_ssj2', 'gohanssj2', 'rep'), ('gohanf', 'base', 'gohan_mirai', 'miraigohan', 'alt'), ('gogeta4', 'base', 'gogeta_ssj4', 'gogetassj4', 'rep'),
  ('janemba', 'base', 'janemba', 'janemba', 'rep'), ('zamasu', 'base', 'zamasu', 'zamasu', 'rep'), ('nappa', 'base', 'nappa', 'nappa', 'rep'), ('ginyu', 'base', 'ginyu', 'ginyu', 'rep'),
  ('tien', 'base', 'tien', 'tien', None), ('baby', 'base', 'baby', 'baby', 'alt'), ('brolys', 'base', 'brolys', 'brolydbs', None)]
SKIP_ULT = {'ginyu', 'baby'}
SKIP_SP = {'MOTIONLESS KAMEHAMEHA', 'FULL POWER ENERGY WAVE'}   # su onda sale en otra dirección (no hacia el rival)
ANG_FIX = {'miraigohan': 86}   # definitivos que no se generan (se quedan los nuestros)
NO_CUT = {'goku.ssj1', 'vegeta.ssj', 'baby.base'}   # su cinemática del original no encaja (otra forma) o está vacía
RENAME = {'TRI BEAM 1 TIEN': 'KIKOHO', 'ADEUS TIEN': 'ADIÓS, TIEN', 'TRI BEAM 4 TIEN': 'KIKOHO DE LOS CUATRO TIEN', 'LIGHT GRANADE': 'LIGHT GRENADE'}
NAMES = {'raditz': 'TORMENTA DEL DOMINGO', 'miraigohan': 'ÚLTIMA ESPERANZA', 'brolyz': 'METEORO GIGANTE', 'moro': 'DEVORADOR DE PLANETAS', 'gokuui': 'ULTRA INSTINTO'}
BULLET = {'kiblast_jogador_sprite': 1100, 'godslicerdance_spikes': 1300, 'gogetablue_godpunisher_kiblast_sprite': 1300, 'janemba_objetos': 1100, 'jiren_efeitos_sprite': 1500,
  'kidbuu_e_cell_effects': 1500, 'kiensan_sprite': 1500, 'superbaby2_objetos': 1500, 'trunksobjetos_sprite': 1100, 'piccolo_e_android18_effect_sprite': 400, 'vegetaego_effects': 1500,
  'bills_effects': 200, 'freeza_efeitos_sprite': 1400, 'gogetablue_effects_sprite': 1800, 'lightinggranade_sprite': 1500, 'moro73_lavaball_sprite': 700, 'kefla_giganticchaser_effect_sprite': 900}
U = 55.4   # 1 unidad del 1 VS 1 de javier132006 (0,056 por píxel de hoja) = 55,4 de las nuestras (3,1 por píxel de hoja)
def z_of(t, D, key, ult):
    """t = entrada de ZMOVE_T (U o una de S). Devuelve (z, animaciones a importar) con la lógica del definitivo de Z Legends 3 (Cine.zUpdate)."""
    k = t.get('k'); fx = t.get('fx') or {}; R = t.get('R') or 40
    if k == 'shot' or k == 'buff' or k not in ('rush', 'warp', 'beam', 'proj', 'area'): return None, None
    lp = t.get('lp'); lp = -1 if lp is None else lp
    if not ult and ((k == 'rush' and lp < 0 and not fx.get('d')) or (k == 'beam' and R < 60)): k = 'strike'   # especiales cuerpo a cuerpo: golpe en el sitio, sin deslizarse
    if k == 'rush' and lp < 0 and not fx.get('d'): return None, None
    anims = {}
    def parts(L, pre):
        out = []
        for j, (nm, d, fl) in enumerate(L):
            if nm not in D['a']: return None
            a = D['a'][nm]; nat = sum((f[7] if len(f) > 7 and f[7] else 1) for f in a['f']) / (a['fps'] or 12)
            anims[f'{pre}{j}'] = (nm, 'loop' if (fl or d > nat * 1.15) and len(a['f']) > 1 else 'hold')
            out.append([f'{pre}{j}', round(min(max(d, 0.05), 3.5), 3), 1 if fl else 0])
        return out
    P = parts(t['P'], key); H = parts(t.get('H') or [], key + 'h'); E = parts(t.get('E') or [], key + 'e')
    if not P or H is None or E is None: return None, None
    z = {'k': k, 'rel': [min(t['rel'][0], len(P) - 1), t['rel'][1]] if t.get('rel') else [0, 0], 'lp': lp, 'P': P, 'H': H, 'E': E, 'fx': {}}
    for q in ('d', 'f', 'ang', 'miss'):
        if fx.get(q) is not None: z['fx'][q] = fx[q]
    if ult and CID in ANG_FIX: z['fx']['ang'] = ANG_FIX[CID]   # su rayo final sale hacia arriba: lo lanza a lo alto
    z['reach'] = round((fx['reach'] if fx.get('reach') else (9 if k == 'area' else max(4, R * 0.056 + 1.4))) * U) if k != 'strike' else round(max(170, R * 3.1 + 110))
    if fx.get('reach'): z['bfx'] = 'makankosappo_sprite_Super_Pt2'
    if k == 'proj':
        p = fx.get('p', ''); z['oy'] = 403 if p.startswith('vegetaego:') else 277 if fx.get('orb') else 122
        if p: z['p'] = safe(p); z['ps'] = 0.6 if 'esferadekigigante:Goku' in p else 0.7 if 'esferadekigigante' in p else 1.15 if p.startswith('vegetaego:') else 0.55 if p.startswith('bills:') else 0.8
        if fx.get('orb'): z['orb'] = 1
        pre = p.split(':')[0]; bk = next((b for b in BULLET if pre and b.startswith(pre)), None); z['pv'] = round(BULLET[bk] * 0.056 / 3.85 * U if bk else 16 * U)
        if fx.get('x'): z['x'] = safe(fx['x']); z['xs'] = 0.95
    return z, anims

out_sk = {}; assign = []; cut_new = {}
out_sk = {}; assign = []; cut_new = {}
for ch, form, set_name, cid, mode in FORMS:
    if cid not in T or set_name not in M: print('sin datos', ch, form, cid); continue
    D, pages = load_pkg(cid); t = T[cid]; CID = cid
    specs = []
    if mode and t.get('U') and t['U'].get('P'): specs.append(('zu', t['U'], True))
    used = set()
    for sp in (t.get('S') or []):
        if not sp or sp.get('k') not in ('rush', 'beam', 'warp', 'proj', 'area') or sp.get('d', 9) > 3.6 or sp['n'] in used: continue
        specs.append((None, sp, False)); used.add(sp['n'])
    allan = {}
    nsp = 0
    for key, tt, ult in specs:
        if ult and cid in SKIP_ULT: continue
        if not ult:
            if nsp >= 2: continue
            key = 'zs' + 'ab'[nsp]
        z, an = z_of(tt, D, key, ult)
        if not z: continue
        if not ult and (z['k'] not in ('beam', 'proj', 'area') or z['reach'] < 400 or sum(q[1] for q in z['P']) > 3.6 or 'LARIAT' in tt['n'] or tt['n'] in SKIP_SP): continue   # especiales: solo ondas de energía (sin lógica de desplazamiento que no tenemos)
        if not ult: nsp += 1
        allan.update(an); sid = f'z_{ch}_{form}_{key}'
        name = (NAMES.get(cid) if ult and tt['n'] in ('ULTIMATE',) else None) or ('MAKANKOSAPPO BESTIAL' if cid == 'gohanbeast' and tt['n'] == 'ATAQUE ESPECIAL' else None) or RENAME.get(tt['n'], tt['n'])
        out_sk[sid] = {'type': 'cine', 'name': name, 'cost': 80 if ult else 38, 'damage': 150 if ult else 60, 'ult': ult, 'invuln': 1, 'requireAnim': z['P'][0][0],
                       'desc': ('Definitivo' if ult else 'Especial') + ' de Z Legends 3 con su animación original.', 'z': z}
        assign.append([ch, form, 'ult' if ult else 'sp', sid, mode or ''])
    add_anims(set_name, D, pages, allan)
    # primer plano que faltaba
    C = (t.get('C') or {}).get('U')
    if C and mode and f'{ch}.{form}' not in NO_CUT and os.path.exists(os.path.join(SRC, f'c_{cid}.webp')):
        cut_new[f'{ch}.{form}'] = (cid, C)
    print(ch, form, cid, [k for k, _, _ in specs], len(allan), 'anims')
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
    if (kind === 'sp') { const free = ['specialAlt', 'skillAlt', 'special2Alt'].find(sl => !S[sl] || !S[sl].length); if (free) S[free] = [id]; else delete K[id]; continue; }   // en la primera ranura alternativa libre (si no hay, no se usa)
    if (mode === 'rep') S.ultimate = [id];                                   // era la misma técnica: la sustituye (el alternativo se queda)
    else if (mode === 'altslot') S.ultimateAlt = [id];                       // va de alternativo
    else if (mode === 'ssjff') { S.ultimate = [id]; S.ultimateAlt = ['bigBang']; }   // Vegeta SSJ: Final Flash cinemático, Big Bang de alternativo
    else { S.ultimateAlt = S.ultimate; S.ultimate = [id]; } }                // el antiguo pasa a alternativo (abajo + ESPACIO)
})();
'''
open(os.path.join(ROOT, 'js', 'data', 'zl3Ults.js'), 'w').write(J)
print(len(out_sk), 'técnicas')
