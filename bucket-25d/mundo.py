# mundo.py: one place per scene, a dry farm yard with a wheat field. Metres; ground is z = 0.
from kit import *
import paisagem as L_, natureza as N, joias as JO, industria as IN, plano
from refina import chao4
def rg(s): return np.random.default_rng(s)
def base(sky=20, seed=1, wheat=3.4, farm=True):
    mundo('ceu4_dia', amb='#7C94F4', forca=.62, rot=sky, chao='#C9724E'); sol(plano.SOL, 4.6, '#FFE0B4')
    m = chao4('terra', ('#A8703A', '#CE9A54', '#E8BE7C', '#F8DCA4'), 1.0, neb=('#F0A878', 60, 700, .75))
    n = 60; r = np.linspace(-1, 1, n); r = np.sign(r) * np.abs(r) ** 2.2 * 900; X, Y = np.meshgrid(r, r); D_ = np.hypot(X, Y)
    Z = np.where(D_ > 40, np.sin(X * .02) * np.cos(Y * .017) * np.clip((D_ - 40) / 200, 0, 1) * 3, 0)
    V = np.c_[X.ravel(), Y.ravel(), Z.ravel()]; I_ = np.arange(n * n).reshape(n, n); Q = np.stack([I_[:-1, :-1], I_[:-1, 1:], I_[1:, 1:], I_[1:, :-1]], -1).reshape(-1, 4)
    malha('chao', V, Q, m, V[Q.ravel()][:, :2], liso=True)
    for i, (d, h) in enumerate(((900, 60), (600, 30))): L_.serra(('#B0608A', '#8C5A9A')[i], d, h, 0, 360, 4 + i)
    rocha = L_.estrato('rocha', 'estratos_fogo', (.02, .05), neb=('#F2A884', 80, 700, .60))
    for x, y, ra, h, s in ((-150, 330, 60, 46, 3), (170, 420, 80, 60, 5)): L_.mesa((x, y, -2), ra, h, rocha, seed=s + seed)
    N.trigo((-14, 14, wheat, 20), 20000, seed)
    r = rg(seed); P = np.c_[r.uniform(-5, 5, 1100), r.uniform(-4, 4, 1100), np.zeros(1100) - .005]; pedras('seixos', P, r.uniform(.012, .055, 1100), seed, 1, pal=['#B8623C', '#D98A58', '#8A4432', '#E6AA78'])
    if farm:
        for p, s in (((-8, 21, 0), 1.9), ((7.5, 24, 0), 2.0)): N.arvore(p, s, int(p[1]) + seed)
def A(): base(60, 2); N.casa((-6.5, 24, 0), 1.1, .25); N.cata((5.5, 25, 0), 9., 0, 160, .06); IN.barril((-1.75, 2.1, 0)); IN.barril((1.35, 1.9, 0)); JO.frente('trigo', [(1.7, -1.3, .8), (-1.9, -.9, .7)])
def B(): base(120, 3); N.cerca((-14, 3.1, 0), (14, 3.1, 0)); IN.barril((1.4, 1.7, 0))
def C(): base(170, 4); N.cata((-5.5, 24, 0), 9., 270, 420, .06)
def G(): base(215, 5, 4.2); N.cerca((-14, 3.8, 0), (14, 3.8, 0)); JO.frente('trigo', [(-1.1, -1.5, .7), (2.5, -1.2, .7)])
def H(): base(260, 6, 4.2, farm=False); N.casa((6.5, 26, 0), 1.1, -.25); IN.barril((-1.35, 1.6, 0)); JO.frente('seco', [(1.6, -1.6, .45), (-1.7, -1.5, .5)])
def I(): base(300, 7); IN.barril((1.3, 1.6, 0)); JO.frente('trigo', [(1.5, -1.0, .7)])
def K():
    base(20, 8, 4.4); m = mat('lousa', '#234A3C', .85); w = mtex('mold', 'tabuado9', (1.2, 1.2), alt='tabuado9_alt', fb=.5, rug=.7, tinta='#B8763E', cor_mul=1.6)
    x, y, z, l, h = .42, 1.45, 1.62, 1.62, 1.34
    caixa('lousa', (l, .04, h), (x, y, z), m)
    for d, p in (((l + .16, .08, .08), (x, y - .01, z + h / 2)), ((l + .16, .12, .08), (x, y - .03, z - h / 2)), ((.08, .08, h), (x - l / 2 - .04, y - .01, z)), ((.08, .08, h), (x + l / 2 + .04, y - .01, z)), ((.08, .08, .96), (x - .62, y + .03, .47)), ((.08, .08, .96), (x + .62, y + .03, .47))): caixa('mold', d, p, w, bis=.01)
    JO.frente('trigo', [(1.6, -.9, .7)])
def L(): base(60, 2); N.casa((-6.5, 24, 0), 1.1, .25); N.cata((5.5, 25, 0), 9., 900, 1060, .06); IN.barril((-1.75, 2.1, 0)); IN.barril((1.35, 1.9, 0)); JO.frente('trigo', [(1.7, -1.3, .8), (-1.9, -.9, .7)])
