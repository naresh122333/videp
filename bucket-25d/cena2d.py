# cena2d.py: 2D characters, the bucket, and the physics drawn to scale in the 3D scene.
# phi = angle of the bucket on its circle: 0 = straight up, positive = clockwise as seen from the camera.
from ajuda import *
from ator25 import Ator2 as Ator, parede
import elenco, plano
from bonecos import EL, D
from ator import proj
EL['heroi'] = D(EL['verm'], chapeu=None, topo=-.262, cab='#5A3424', cab2='#3A2018')                       # red: the one colour that is not in the set
SH = np.array([.25, .42, 1.54]); RH = .56; RW = 1.0; U = .62     # shoulder, hand radius, water radius (1 m)
Q_ = 1.6                                          # v^2 = Q_ * g * r in the diagram: a bit faster than the minimum
def circ(phi, r=RW): return SH + np.array([math.sin(phi), 0, math.cos(phi)]) * r
def livre(phi): return SH + np.array([RW * phi, 0, RW - RW * phi * phi / (2 * Q_)])       # free fall at that same speed
def ez(t): t = min(max(t, 0), 1); return t * t * (3 - 2 * t)
OM = 7 / 30
def fi_A(q): return -OM * (25 - q) if q < 25 else 0.
def fi_B(q): return .04 * math.sin(q * .05)
def fi_C(q): return -.12 + .0014 * (q - 282)
def fi_H(q): return 1.15 * ez((q - 593) / 46) if q < 650 else 1.15 + (2 * math.pi - 1.15) * ez((q - 650) / 58)
def fi_I(q): t = min(max((q - 706) / 53, 0), 1); return -.24 - 3.2 * (1 - t) ** 1.7
def fi_K(q): return math.pi
def fi_L(q): return OM * (q - 1044) - OM * 25
AZ, AZ2, AZ3 = '#2F9BEA', '#8FD8FF', '#1A64B0'

def balde(c, k, agua=1., bal=0.):
    """bucket in hand units: hand at (0,0), base towards +y. Clear sides, so the water is always visible"""
    c.save(); c.scale(k, k)
    al = cur([(-.40, .44), (-.34, .16), (0, 0), (.34, .16), (.40, .44)], False, .8); c.drawPath(al, S(.085)); c.drawPath(al, S(.040, '#C8D0DC')); c.translate(0, .16)
    b = skia.Path(); b.moveTo(-.42, .26); b.lineTo(.42, .26); b.lineTo(.33, .90); b.quadTo(0, .98, -.33, .90); b.close()
    c.drawPath(b, F('#EAF4FF', .55))
    if agua > .01:
        y = .96 - .56 * agua; c.save(); c.clipPath(b, doAntiAlias=True); w = cur([(-.6, y + bal), (-.2, y - .03), (.2, y + .03), (.6, y - bal)], False, .8); w.lineTo(.6, 1.2); w.lineTo(-.6, 1.2); w.close()
        c.drawPath(w, F(AZ, 1, gl((0, y), (0, .98), [AZ2, AZ, AZ3], None))); c.drawPath(w, S(.03, '#D8F4FF')); [c.drawCircle(x, z, r, F('#FFFFFF', .55)) for x, z, r in ((-.14, .72, .03), (.12, .80, .022), (.17, .62, .026)) if z > y + .05]; c.restore()
    c.save(); c.clipPath(b, doAntiAlias=True); [(c.drawRect(skia.Rect.MakeLTRB(-.6, a, .6, a + .10), F('#F2B62E', 1, gl((-.4, 0), (.4, 0), ['#FFE08A', '#F2B62E', '#B87A18'], None))), c.drawLine(-.6, a, .6, a, S(.022)), c.drawLine(-.6, a + .10, .6, a + .10, S(.022))) for a in (.80,)]; c.drawRect(skia.Rect.MakeLTRB(-.27, .3, -.20, 1), F('#FFFFFF', .45)); c.restore()
    c.drawPath(b, S(.050)); r = skia.Path(); r.addRoundRect(skia.Rect.MakeLTRB(-.47, .20, .47, .32), .06, .06); c.drawPath(r, F('#F2B62E', 1, gl((-.4, 0), (.4, 0), ['#FFE08A', '#F2B62E', '#B87A18'], None))); c.drawPath(r, S(.045)); c.restore()

def heroi(q0, q1, fi, K, caras, agua=lambda q: 1., olhar=None, **k):
    """the hero with the bucket pinned to the right-hand circle"""
    def frente(c, s, q):
        h = circ(fi(q), RH); a = s.m.loc(h); v = s.m.loc(circ(fi(q), RH + .4)) - a; x, y = s.J['D']
        c.save(); c.translate(float(x), float(y)); c.rotate(math.degrees(math.atan2(v[1], v[0])) - 90); balde(c, .92, agua(q), .03 * math.sin(q * .5)); c.restore()
    class Lado(dict):
        def get(s_, k, d=None): return (2 if math.sin(fi(s_.q)) > -.15 else -1) if k == 'zD' else dict.get(s_, k, d)
    ex = Lado(); ex.q = q0
    K = {a: dict(b) for a, b in K.items()}; K[min(K)] = dict(dict(E=(-.62, .62)), **K[min(K)], wD=1)
    a = Ator('heroi', [(q0, (0, .5))], K, caras, q0, q1, U=U, liD=lambda q: circ(fi(q), RH), frente=frente, box=(-3.0, 3.0, -5.4, 1.9), olhar=olhar or [(q0, None)], sem=4, **k)
    a.extra = ex; des = a.desenho
    def desenho(q): ex.q = q; return des(q)
    a.desenho = desenho; return a

# ---- drawing helpers (screen px, positions in the world)
def P2(q, W): p, z, f = proj(q, W); return float(p[0]), float(p[1]), f / z
def sal(q, q0): return max(0., salta(q - q0, .9, .30, .5)) if q >= q0 else 0.
def seta(Q, q, A, B, larg, cor, k=1., alfa=1.):
    """fat arrow from A to B in the world"""
    if k <= .02 or alfa <= 0: return
    ax, ay, m = P2(q, A); bx, by, _ = P2(q, B); bx, by = ax + (bx - ax) * k, ay + (by - ay) * k; L = math.hypot(bx - ax, by - ay); w = larg * m; h = min(w * 2.1, L * .7)
    p = skia.Path(); [p.lineTo(x, y) if i else p.moveTo(x, y) for i, (x, y) in enumerate([(0, -w * .45), (L - h, -w * .45), (L - h, -w * 1.15), (L, 0), (L - h, w * 1.15), (L - h, w * .45), (0, w * .45)])]; p.close()
    cl = {'v': ['#FF9A84', '#E8322E', '#A01824'], 'g': ['#A8F08A', '#3EB84A', '#1E7A38'], 'o': ['#FFE08A', '#FFA62E', '#C86A14'], 'c': ['#D8D8DE', '#9A9AA6', '#62626E']}[cor]
    Q.pinta(lambda c: (c.save(), c.translate(ax, ay), c.rotate(math.degrees(math.atan2(by - ay, bx - ax))), c.drawPath(p, S(w * .42)), c.drawPath(p, F(cl[1], 1, gl((0, -w), (0, w), cl, None))), c.restore()), alfa=alfa)
def rot(Q, q, q0, q1, txt, xy=None, P=None, t=92, cor='#FFFFFF'):
    """label that pops in; kept on screen"""
    if not q0 <= q < q1: return
    k = sal(q, q0); a = min(1, (q1 - q) / 5); x, y = xy if xy else P2(q, P)[:2]; x = cabe(x, txt, t, 960)
    Q.pinta(lambda c: (c.save(), c.translate(x, y), c.scale(k, k), letra(c, txt, 0, 0, t, cor, esp=.20, larg=960), c.restore()), alfa=a)
def risco(Q, x, y, r, t, w=30, alfa=1.):
    L = [((x - r, y - r), (x + r, y + r), min(1, t * 2)), ((x + r, y - r), (x - r, y + r), min(1, max(0, t * 2 - 1)))]
    Q.pinta(lambda c: [c.drawLine(a[0], a[1], a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, S(e, cr)) for e, cr in ((w * 1.7, '#3A2333'), (w, '#F0382E')) for a, b, k in L if k > 0], alfa=alfa)
def trilha(Q, q, fn, a, b, cor, n=26, r=.018, alfa=1.):
    """dots along a path in the world"""
    if b <= a: return
    P = [P2(q, fn(a + (b - a) * i / n)) for i in range(n + 1)]; Q.pinta(lambda c: [(c.drawCircle(x, y, r * m * 1.7, F('#3A2333')), c.drawCircle(x, y, r * m, F(cor))) for x, y, m in P], alfa=alfa)
def rastro(Q, q, fi, alfa=.5):
    P = [(P2(q, circ(fi(q) - i * .09, .86))[:2], P2(q, circ(fi(q) - i * .09, 1.26))[:2]) for i in range(16)]
    def f(c):
        for i in range(15): p = skia.Path(); p.moveTo(*P[i][0]); p.lineTo(*P[i][1]); p.lineTo(*P[i + 1][1]); p.lineTo(*P[i + 1][0]); p.close(); c.drawPath(p, F('#FFFFFF', alfa * (1 - i / 15) ** 1.6))
    Q.pinta(f)
def pingo(Q, q, W, r=.13, cara='feliz', alfa=1.):
    """water drop with a face"""
    x, y, m = P2(q, W); R = r * m; w = .05 * math.sin(q * .3)
    def f(c):
        c.save(); c.translate(x, y); c.scale(R * (1 + w), R * (1 - w)); e = el(0, 0, 1, 1); c.drawPath(e, S(.22)); c.drawPath(e, F(AZ, 1, gl((-.6, -.8), (.6, .9), [AZ2, AZ, AZ3], None))); c.drawPath(el(-.42, -.52, .24, .13), F('#FFFFFF', .8))
        for s in (-1, 1): c.drawPath(el(s * .34, -.04, .24, .26), F('#FFFFFF')); c.drawPath(el(s * .34 + .05, .0 if cara == 'feliz' else .08, .12, .14), F('#3A2333'))
        c.drawPath(cur([(-.24, .36), (0, .54), (.24, .36)], False, .8), S(.09)) if cara == 'feliz' else c.drawPath(el(0, .50, .13, .17), F('#3A2333')); c.restore()
    Q.pinta(f, alfa=alfa)

# ---- scenes
@uma
def _A(): return heroi(0, 112, fi_A, {0: dict(r=0), 25: dict(cab=-4), 57: dict(E=(-.74, -.30), cab=5)}, [(0, 'feliz'), (30, 'sorri'), (56, 'uau')], olhar=[(0, None), (30, (.2, .2, 2.6))])
def A(Q, q):
    if q < 25: rastro(Q, q, fi_A)
    pinta(Q, q, [_A()]); rot(Q, q, 27, 100, 'UPSIDE DOWN', xy=(540, 330), t=112, cor='#FFD23E')
    exclama(Q, q, (-.72, .5, 2.25), 58, txt='?', cor='#FFFFFF', esc=1.1, dur=50); exclama(Q, q, (.95, .5, 2.30), 64, txt='?', cor='#FFFFFF', esc=1.1, dur=50)
@uma
def _B(): return (heroi(96, 290, fi_B, {96: dict(r=0)}, [(96, 'sorri'), (240, 'duvida')], olhar=[(96, (.1, .3, 2.8)), (236, None)]),
                  Ator('riso1', [(96, (-1.9, 1.6)), (190, (-1.9, 1.6)), (222, (-.98, 1.35))], {96: dict(r=40), 226: dict(r=35), 236: dict(D=(.72, -.45), ramp=4), 246: dict(D=(.62, -.20)), 254: dict(D=(.74, -.50)), 262: dict(D=(.62, -.20))}, [(96, 'neutro'), (232, 'ordem'), (262, 'esperto')], 96, 290, U=.60, sem=7, olhar=[(96, None), (200, (.1, .4, 2.5))]))
def B(Q, q):
    h, o = _B(); pinta(Q, q, [o, h]); m = q - 236; al = 1 - ez((m - 16) / 10); b = circ(fi_B(q), 1.36)
    if al > 0:
        d = np.array([0, 0, -.5 * ez((m - 16) / 10)]); seta(Q, q, b + d, b + [0, 0, .74] + d, .115, 'c' if m > 10 else 'v', sal(q, 135) * (1 + .03 * math.sin(q * .9)), al)
        x, y, _ = P2(q, b + [0, 0, .36] + d); q < 262 and rot(Q, q, 143, 262, 'CENTRIFUGAL FORCE', xy=(540, 285), t=88, cor='#FF6A5A' if m < 10 else '#C8C8D0')
        if m > 0: risco(Q, x, y, 135, m / 12, 42, al)
    rot(Q, q, 262, 300, 'NO SUCH FORCE', xy=(540, 420), t=104, cor='#8CF07A')
@uma
def _C(): return heroi(274, 417, fi_C, {274: dict(r=0), 384: dict(E=(-.70, -.10), cab=-4)}, [(274, 'neutro'), (330, 'duvida'), (384, 'susto')], olhar=[(274, (.2, .1, 2.8))])
def C(Q, q):
    pinta(Q, q, [_C()]); w = circ(fi_C(q)); k = sal(q, 305) * (1 + (.10 * math.sin(q * .45) if q > 380 else 0)); seta(Q, q, w + [.52, 0, .12], w + [.52, 0, -.50], .075, 'g', k); rot(Q, q, 309, 430, 'GRAVITY', P=w + [.72, 0, .27], t=64, cor='#8CF07A'); rot(Q, q, 391, 430, 'IT IS FALLING!', xy=(540, 300), t=110, cor='#8FD8FF')
@uma
def _G(): return Ator('heroi', [(401, (0, .5))], {401: dict(r=0, E=(-.46, .9), D=(.46, .9)), 508: dict(E=(-.40, -.55, ), D=(.40, -.55), ag=.25, ramp=5), 540: dict(E=(-.46, .7), D=(.60, .2), ag=0)}, [(401, 'uau'), (505, 'medo'), (540, 'sorri')], 401, 587, U=U, sem=4, olhar=[(401, (.3, .2, 2.7)), (545, (1.2, .2, 2.2))])
def G(Q, q):
    pinta(Q, q, [_G()]); T = livre(0); a = ez((q - 432) / 30); trilha(Q, q, lambda t: T + [t, 0, 0], .18, .18 + 1.05 * a, '#FFFFFF', 15); al = 1 - ez((q - 536) / 8)
    seta(Q, q, T + [.17, 0, 0], T + [.72, 0, 0], .055, 'o', sal(q, 442), al); rot(Q, q, 445, 543, 'SIDEWAYS', P=T + [.48, 0, .26], t=80, cor='#FFC23E')
    if q >= 505 and al > 0:
        d = ez((q - 505) / 20); z = .40 * d; trilha(Q, q, lambda t: T - [0, 0, t], .1, .1 + z, '#FF9A84', 6, alfa=al); pingo(Q, q, T - [0, 0, z], .11, 'medo', .6 * al)
        if q > 528: x, y, _ = P2(q, T - [0, 0, z]); risco(Q, x, y, 62, (q - 528) / 8, 24, al)
    f = 1.12 * ez((q - 545) / 33); trilha(Q, q, livre, 0, f, '#FFE14D', 20, .028); pingo(Q, q, livre(f)); rot(Q, q, 559, 600, 'THE PATH CURVES', xy=(540, 330), t=100, cor='#FFE14D')
@uma
def _H(): return heroi(571, 720, fi_H, {571: dict(r=0)}, [(571, 'foco'), (640, 'sorri'), (668, 'feliz')], olhar=[(571, lambda q: tuple(circ(fi_H(q))))])
def H(Q, q):
    al = 1 - ez((q - 652) / 10); trilha(Q, q, circ, 0, 2 * math.pi * ez((q - 575) / 22), '#FFFFFF', 46, .022)
    if al > 0: trilha(Q, q, livre, 0, 1.15, '#FFE14D', 20, .028, al); rot(Q, q, 586, 655, 'WATER ALONE', P=livre(.75) + [.12, 0, .33], t=66, cor='#FFE14D')
    if q > 650: rastro(Q, q, fi_H)
    pinta(Q, q, [_H()])
    if al > 0: f = fi_H(q); seta(Q, q, circ(f, 1.86), circ(f, 1.38), .075, 'o', sal(q, 626), al); rot(Q, q, 628, 655, 'BUCKET PUSHES IN', xy=(540, 300), t=88, cor='#FFC23E')
    rot(Q, q, 672, 730, 'WATER STAYS IN', xy=(540, 300), t=90, cor='#8CF07A')
HIT = 772
def agua_I(q): return 1 - ez((q - 754) / 12)
@uma
def _I(): return heroi(704, 798, fi_I, {704: dict(r=0), 752: dict(E=(-.66, -.15)), HIT: dict(E=(-.70, .35), ag=.30, ramp=3), 782: dict(E=(-.52, .80), ag=.06)}, [(704, 'sorri'), (746, 'susto'), (HIT, 'susto'), (782, 'cansado')], agua=agua_I, olhar=[(704, None), (738, (.1, .1, 2.8)), (HIT, None)])
def I(Q, q):
    v = float(np.interp(q, [712, 757, 767], [5.2, 1.1, 0])); q < 745 and rastro(Q, q, fi_I, .5 * (1 - ez((q - 728) / 17))); pinta(Q, q, [_I()])
    rim, hat = circ(fi_I(q), .80), np.array([0., .36, 2.12]); grad = lambda a, b: gl(a, b, [AZ2, AZ, AZ3], None)
    if 754 <= q < 780:                # the falling sheet: its front reaches the hair on HIT
        a, b = min(1, ((q - 754) / (HIT - 756)) ** 2), ez((q - 768) / 11); A_, B_ = rim + (hat - rim) * b, rim + (hat - rim) * a; x0, y0, m = P2(q, A_); x1, y1, _ = P2(q, B_); w = .21 * m
        p = cur([(x0 - w, y0), (x1 - w * 1.1, (y0 + y1) / 2), (x1 - w * 1.25, y1), (x1, y1 + w * .5), (x1 + w * 1.25, y1), (x1 + w * 1.1, (y0 + y1) / 2), (x0 + w, y0)], True, .8); Q.pinta(lambda c: (c.drawPath(p, S(.05 * m)), c.drawPath(p, F(AZ, 1, grad((x0 - w, 0), (x0 + w, 0))))))
    if q >= HIT:
        t = (q - HIT) / 30; hx, hy, m = P2(q, (0., .36, 1.93)); ab = salta(q - HIT, .6, .35, .6); de = .16 * ez((q - HIT - 8) / 14); al = 1 - ez((q - HIT - 14) / 10)
        L_ = [(-.42, -.02), (-.40, -.26), (-.20, -.41), (.05, -.45), (.28, -.38), (.42, -.22), (.44, .02), (.40, .26 + de), (.33, .02), (.22, -.10), (.13, .04 + de), (.03, -.13), (-.10, -.09), (-.20, .08 + de), (-.27, -.05), (-.36, .24 + de)]
        g = cur([(hx + x * m * ab, hy + y * m * ab) for x, y in L_], True, .8); Q.pinta(lambda c: (c.drawPath(g, S(.045 * m)), c.drawPath(g, F(AZ, 1, grad((hx - .4 * m, hy - .4 * m), (hx + .4 * m, hy + .2 * m)))), c.drawPath(cur([(hx - .26 * m, hy - .28 * m), (hx - .10 * m, hy - .36 * m), (hx + .06 * m, hy - .37 * m)], False, .8), S(.035 * m, '#FFFFFF', .8))), alfa=al)
        R = random.Random(5); L = []
        for i in range(90):
            a = R.uniform(-.25, math.pi + .25); sp = R.uniform(1.4, 4.4); W = np.array([math.cos(a) * (.30 + sp * t), .36 + R.uniform(-1.0, .4) * t, 2.08 + math.sin(a) * sp * t - 4.9 * t * t]); k = R.uniform(.014, .050)
            if W[2] > .02: v_ = (math.cos(a) * sp, math.sin(a) * sp - 9.8 * t); L.append((*P2(q, W), k, math.degrees(math.atan2(-v_[1], v_[0]))))
        Q.pinta(lambda c: [(c.save(), c.translate(x, y), c.rotate(an), c.drawPath(el(0, 0, r * m * 1.7, r * m), S(.020 * m)), c.drawPath(el(0, 0, r * m * 1.7, r * m), F(AZ)), c.drawCircle(r * m * .5, -r * m * .3, r * m * .28, F('#FFFFFF', .85)), c.restore()) for x, y, m, r, an in L])
        if q < HIT + 7: x, y, m = P2(q, (0., .36, 2.15)); Q.estrela(x, y, 1.0 * m, '#DDF6FF', 1 - (q - HIT) / 7, 20, 8)
    ruim = v < 3.13; rot(Q, q, 704, 772, '%.1f m/s' % v, xy=(540, 270), t=128, cor='#FF6A5A' if ruim else '#8CF07A'); rot(Q, q, 738, 800, 'TOO SLOW!', xy=(540, 410), t=96, cor='#FF6A5A')
def pingando(Q, q, xy, q0, q1):
    """drops running off wet hair and falling to the ground"""
    L = []
    for i in range(9):
        c0 = q0 + i * 5
        while c0 < q1 - i * 6:
            t = (q - c0) / 30; x = xy[0] + (-.30 + .075 * i); z = 1.72 - 4.9 * t * t
            if t >= 0 and z > .03: L.append(P2(q, (x, xy[1] - .12, z)))
            c0 += 24 + (i * 7) % 11 + (c0 - q0) // 5
    Q.pinta(lambda c: [(c.drawPath(el(x, y, .017 * m, .030 * m), S(.016 * m)), c.drawPath(el(x, y, .017 * m, .030 * m), F(AZ))) for x, y, m in L])
@uma
def _K():
    def frente(c, s, q): x, y = s.J['E']; c.save(); c.translate(float(x), float(y)); c.rotate(4 * math.sin(q * .12)); balde(c, .80, 0); c.restore()
    return Ator('heroi', [(782, (-.80, .55))], {782: dict(r=18, E=(-.52, .80), D=(.46, .8)), 812: dict(D=(.74, .02), inc=3), 838: dict(D=(.78, -.30)), 858: dict(D=(.80, .10))}, [(782, 'cansado'), (812, 'fala'), (858, 'esperto')], 782, 927, U=U, sem=4, frente=frente, box=(-3, 3, -5.4, 1.9), olhar=[(782, None), (808, (.4, 1.3, 1.7)), (880, None)])
def giz_t(c, s, x, y, t, cor, alfa=1.): c.save(); c.translate(x, y); c.scale(t / 100, t / 100); letra(c, s, 0, 0, 100, cor, esp=0, alfa=alfa); c.restore()
def lousa(q):
    giz = lambda w, a=.95: S(w, '#F6F2E4', a)
    def f(c):
        t = lambda q0: ez((q - q0) / 10); r = .26; cx, cy = -.40, -.30
        a = skia.Path(); a.addArc(skia.Rect.MakeLTRB(cx - r, cy - r, cx + r, cy + r), -90, 359.9 * ez((q - 792) / 14)); c.drawPath(a, giz(.022))
        if q > 802: k = t(802); c.drawLine(cx, cy, cx + r * k, cy, S(.026, '#FFE14D')); giz_t(c, 'r = 1 m', .30, cy + .0, .17, '#FFE14D', alfa=k)
        if q > 837: k = t(837); c.drawLine(cx, cy - r, cx + .30 * k, cy - r, S(.030, '#FFA62E')); k > .9 and (c.drawLine(cx + .30, cy - r, cx + .23, cy - r - .06, S(.030, '#FFA62E')), c.drawLine(cx + .30, cy - r, cx + .23, cy - r + .06, S(.030, '#FFA62E')))
        if q > 837: k = t(837); giz_t(c, 'v =', -.40, .15, .19, '#F6F2E4', alfa=k); giz_t(c, 'g r', .10, .15, .19, '#F6F2E4', alfa=k); p = skia.Path(); [p.lineTo(*z) if i else p.moveTo(*z) for i, z in enumerate([(-.21, .16), (-.17, .13), (-.12, .25), (-.07, .02), (.27, .02)])]; k > .5 and c.drawPath(p, giz(.022))
        if q > 858: k = salta(q - 858, .8, .3, .5); c.save(); c.translate(0, .47); c.scale(k, k); giz_t(c, '= 3.1 m/s', 0, 0, .25, '#8CF07A'); c.restore()
    return f
def K(Q, q): parede(Q, q, (.42, 1.41, 1.60), 1.0, lousa(q), (-.8, .8, -.66, .66), vol=False); pinta(Q, q, [_K()]); pingando(Q, q, (-.80, .50), 782, 900)
@uma
def _L(): return heroi(911, 1043, fi_L, {911: dict(r=0)}, [(911, 'feliz')])
def L(Q, q):
    rastro(Q, q, fi_L); pinta(Q, q, [_L()]); rot(Q, q, 940, 980, 'FALLING AT THE TOP', xy=(540, 290), t=84, cor='#8FD8FF'); rot(Q, q, 982, 1030, 'NEVER FALLS OUT', xy=(540, 290), t=94, cor='#8CF07A')
