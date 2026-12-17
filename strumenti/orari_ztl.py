"""Orari dei divieti (ZTL, chiusure stagionali) dai tag OpenStreetMap, in una forma semplice che l'app valuta.

Regola di una strada (tag "ztl" nei riquadri, JSON compatto):
  {"r": [[orario, permesso], ...], "d": permesso_altrimenti, "u": 1 se qualche orario non è stato capito}
La prima voce di "r" il cui orario comprende il momento vale; se nessuna vale, vale "d".
permesso: 1 = si passa, 0 = vietato.

Orario = lista di selettori, ognuno {"d": [[m1, g1, m2, g2], ...], "w": maschera, "t": [[da, a], ...]}
(campi assenti = sempre). Mesi 1-12, giorni 1-31, intervalli che scavalcano l'anno ammessi (Nov-May).
Maschera dei giorni: bit 0 = lunedì ... bit 6 = domenica, bit 7 = festivi (PH).
Un selettore con "x": 1 esclude ("PH off"). Minuti dalla mezzanotte; "a" può superare 1440 (es. 21:00-02:00 → [1260, 1560]): la parte dopo mezzanotte
vale nel giorno dopo, come in opening_hours. L'app ha lo stesso valutatore (ztlActive in index.html).
"""
import re, time

KEYS = ('motorcar', 'motor_vehicle', 'vehicle', 'access')       # dal più specifico per un'auto al più generale
OK = {'yes', 'permissive', 'destination', 'designated', 'customers', 'discouraged', 'official'}
WD = {'Mo': 0, 'Tu': 1, 'We': 2, 'Th': 3, 'Fr': 4, 'Sa': 5, 'Su': 6}
MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
TIMEWORD = re.compile(r'\d{1,2}:\d{2}|24/7|\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|winter|summer)\b')
NONTIME = re.compile(r'[<>=]|weight|fuel|disabl|emergency|delivery|private|permit|length|height|width|hgv|occupants|'
                     r'flood|wet|snow|ice|destination|bus|taxi|resident|hazmat|trailer|caravan|maxstay|agricult', re.I)
YEAR_NOW = int(time.strftime('%Y'))


class NonCapito(Exception):
    pass


def split_top(s, sep):
    """divide s a ogni sep fuori dalle parentesi"""
    out, depth, cur = [], 0, ''
    i = 0
    while i < len(s):
        c = s[i]
        if c == '(':
            depth += 1
        elif c == ')':
            depth -= 1
        if depth == 0 and s.startswith(sep, i):
            out.append(cur); cur = ''; i += len(sep); continue
        cur += c; i += 1
    out.append(cur)
    return [x.strip() for x in out if x.strip()]


def unwrap(s):
    """toglie le parentesi che racchiudono tutta la stringa"""
    s = s.strip()
    while s.startswith('('):
        depth = 0
        for i, c in enumerate(s):
            depth += c == '('; depth -= c == ')'
            if depth == 0:
                break
        if i != len(s) - 1:
            break
        s = s[1:-1].strip()
    return s


def hm(x):
    h, m = x.split(':')
    v = int(h) * 60 + int(m)
    if v > 1440 or int(m) > 59:
        raise NonCapito(x)
    return v


def parse_rule(r):
    """una regola opening_hours ("Apr 01-Sep 30: Mo-Sa 07:00-20:00") → selettore, oppure None se va ignorata (scaduta)"""
    r = r.strip().rstrip(',').strip()
    years = [int(y) for y in re.findall(r'\b(20\d\d|19\d\d)\b', r)]
    if years:
        if max(years) < YEAR_NOW:
            return None        # divieto di un anno passato (lavori, eventi): non vale più
        raise NonCapito(r)
    sel = {}
    r = r.replace('winter', 'Nov-Apr').replace('summer', 'Jun-Sep')
    r = re.sub(r'\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\s*,\s+(?=(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b)', r'\1,', r)   # "Su, PH" → "Su,PH"
    if r.endswith(' off') or r == 'off':      # "PH off": in quei giorni l'orario non vale
        r = r[:-3].strip(); sel['x'] = 1
    if r == '24/7' or r == '':
        return sel
    toks = r.split()
    i = 0
    # date: "Nov-May", "May 01-Oct 31", "Apr 1-Oct 25", "Jul-Sep", "Dec", con virgole; ":" finale facoltativo
    dpat = re.compile(r'^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)')
    if i < len(toks) and dpat.match(toks[i]):
        txt = []
        while i < len(toks) and (dpat.match(toks[i]) or re.match(r'^\d{1,2}(-|,|:|$)', toks[i]) and not re.match(r'^\d{1,2}:\d', toks[i])):
            txt.append(toks[i]); i += 1
        dt = ' '.join(txt).rstrip(':')
        ranges = []
        for part in dt.split(','):
            part = part.strip()
            m = re.fullmatch(r'(\w{3})(?: (\d{1,2}))?(?:\s*-\s*(\w{3})?(?: ?(\d{1,2}))?)?', part)
            if not m or m.group(1) not in MON:
                raise NonCapito(part)
            m1 = MON[m.group(1)]; d1 = int(m.group(2) or 1)
            if '-' in part:
                m2 = MON.get(m.group(3)) if m.group(3) else m1
                if m.group(3) and m2 is None:
                    raise NonCapito(part)
                d2 = int(m.group(4)) if m.group(4) else 31
                if not m.group(3) and not m.group(4):
                    raise NonCapito(part)
            else:
                m2, d2 = m1, (d1 if m.group(2) else 31)
            ranges.append([m1, d1, m2, d2])
        sel['d'] = ranges
    # giorni: "Mo-Fr", "Sa,Su,PH", "Su,PH"
    if i < len(toks) and re.match(r'^(Mo|Tu|We|Th|Fr|Sa|Su|PH)', toks[i]):
        mask = 0
        for part in toks[i].rstrip(',').split(','):
            if part == 'PH':
                mask |= 128; continue
            m = re.fullmatch(r'(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?', part)
            if not m:
                raise NonCapito(part)
            a = WD[m.group(1)]; b = WD[m.group(2)] if m.group(2) else a
            k = a
            while True:
                mask |= 1 << k
                if k == b:
                    break
                k = (k + 1) % 7
        sel['w'] = mask
        i += 1
    # orari: "07:30-10:30", "10:00-14:30, 16:00-18:00", "6:00-21:00", "20:00-07:00"
    if i < len(toks):
        rest = ''.join(toks[i:])
        ts = []
        for part in rest.split(','):
            if not part:
                continue
            m = re.fullmatch(r'(\d{1,2}:\d{2})-(\d{1,2}:\d{2})', part)
            if not m:
                raise NonCapito(part)
            a, b = hm(m.group(1)), hm(m.group(2))
            if b <= a:
                b += 1440
            ts.append([a, b])
        sel['t'] = ts
    return sel


def parse_oh(s):
    """orario opening_hours → lista di selettori ([] = mai). NonCapito se non si capisce."""
    s = unwrap(s).replace('||', ';')
    sels = []
    for rule in split_top(s, ';'):
        rule = unwrap(rule)
        # "Mo-Fr 07:00-20:00, Sa 08:00-13:00": virgola fra regole intere
        # (ma "Sa,Su,PH 10:00-12:00" e "Su, PH 10:00-12:00" sono una regola sola: si divide solo dopo un orario)
        parts = []
        for p in re.split(r',\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b)', rule):
            if parts and not re.search(r'\d:\d\d\s*$', parts[-1]):
                parts[-1] += ',' + p
            else:
                parts.append(p)
        for p in parts:
            sel = parse_rule(p)
            if sel is not None:
                sels.append(sel)
    return sels


def parse_cond(c):
    """condizione dopo "@" → ('orario', selettori) | ('altro', None) se non riguarda l'ora (peso, permesso...)
    | ('nonCapito', None)"""
    c = unwrap(c)
    parts = [unwrap(p) for p in re.split(r'\s+AND\s+', c)]
    sels = None
    for p in parts:
        if NONTIME.search(p) or not TIMEWORD.search(p):
            return 'altro', None
    try:
        for p in parts:
            s = parse_oh(p)
            if sels is None:
                sels = s
            else:   # AND fra due orari: si combinano i campi (solo se ognuno ha un selettore)
                if len(sels) != 1 or len(s) != 1 or set(sels[0]) & set(s[0]):
                    raise NonCapito(c)
                sels = [{**sels[0], **s[0]}]
        return 'orario', sels
    except NonCapito:
        return 'nonCapito', None


def allowed(v):
    return 1 if v.split(';')[0].strip() in OK else 0


def rules_from_tags(get):
    """get(chiave) → valore o None. Ritorna (regole, default, capito_tutto, base_esplicita)"""
    rules, unknown = [], False
    default, base = 1, None
    for k in KEYS:
        cond = get(k + ':conditional')
        if cond:
            for entry in split_top(cond, ';'):
                if '@' not in entry:
                    continue
                val, c = entry.split('@', 1)
                kind, sels = parse_cond(c)
                a = allowed(val.strip())
                if kind == 'orario':
                    if sels:
                        rules.append([sels, a])
                elif kind == 'nonCapito':
                    unknown = True
                    if not a:
                        rules.append([[{}], 0])     # orario non capito e divieto: vale sempre (meglio evitare)
        plain = get(k)
        if plain:
            default, base = allowed(plain), plain
            break
    return rules, default, unknown, base


def way_rule(tags):
    """regola di una strada dai suoi tag, o None se non ha divieti a orario"""
    rules, default, unknown, base = rules_from_tags(tags.get)
    if not rules and not unknown:
        return None, default, base
    r = {'r': rules, 'd': default}
    if unknown:
        r['u'] = 1
    return r, default, base


def area_rule(tags):
    """regola di un'area ZTL: dai suoi tag di accesso o da opening_hours; se non ci sono orari, sempre attiva"""
    oh = tags.get('opening_hours')
    if oh:
        try:
            sels = parse_oh(oh)
            return {'r': [[sels, 0]], 'd': 1}
        except NonCapito:
            return {'r': [], 'd': 0, 'u': 1}
    rules, default, unknown, base = rules_from_tags(tags.get)
    if rules and not unknown:
        return {'r': rules, 'd': default}
    return {'r': [], 'd': 0, 'u': 1}


# ---- valutazione (stessa logica di ztlActive in index.html), per i test ----
def easter(y):
    a = y % 19; b = y // 100; c = y % 100; d = b // 4; e = b % 4; f = (b + 8) // 25; g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30; i = c // 4; k = c % 4; l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451; mo = (h + l - 7 * m + 114) // 31; da = (h + l - 7 * m + 114) % 31 + 1
    return mo, da


def is_holiday(dt):
    import datetime
    fixed = {(1, 1), (1, 6), (4, 25), (5, 1), (6, 2), (8, 15), (11, 1), (12, 8), (12, 25), (12, 26)}
    if (dt.month, dt.day) in fixed:
        return True
    mo, da = easter(dt.year)
    em = datetime.date(dt.year, mo, da) + datetime.timedelta(days=1)
    return (dt.month, dt.day) == (em.month, em.day)


def in_dates(ranges, mo, da):
    x = mo * 100 + da
    for m1, d1, m2, d2 in ranges:
        a, b = m1 * 100 + d1, m2 * 100 + d2
        if (a <= x <= b) if a <= b else (x >= a or x <= b):
            return True
    return False


def sel_match(s, dt, minute):
    if 'd' in s and not in_dates(s['d'], dt.month, dt.day):
        return False
    if 'w' in s:
        bit = 1 << dt.weekday()
        if not (s['w'] & bit) and not (s['w'] & 128 and is_holiday(dt)):
            return False
    if 't' in s:
        return any(a <= minute < b for a, b in s['t'])
    return True


def sched_match(sels, dt):
    import datetime
    m = dt.hour * 60 + dt.minute
    prev = dt - datetime.timedelta(days=1)
    hit = False
    for s in sels:
        if sel_match(s, dt, m) or ('t' in s and any(b > 1440 for _, b in s['t']) and sel_match(s, prev, m + 1440)):
            if s.get('x'):
                return False       # "off" (es. PH off): in quel momento l'orario non vale
            hit = True
    return hit


def forbidden(rule, dt):
    for sels, a in rule['r']:
        if sched_match(sels, dt):
            return not a
    return not rule['d']
