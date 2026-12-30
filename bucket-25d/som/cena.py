# som/cena.py: music and effects in code. Every effect sits on the frame where the picture shows it.
from sons import *
PANCADAS = ((25, 5, .5), (392, 4, .4), (772, 6, .6)); CAM = -12
def splash_(d=1.3, sem=0):
    t = T(d); x = pf(branco(d, sem), 350, 7500) * np.exp(-t / .16) + .8 * pf(branco(d, sem + 1), 120, 700) * np.exp(-t / .07); r = np.random.default_rng(sem)
    for i in range(30):
        a = n(.06 + r.random() * 1.0); u = T(.05); f = 450 + r.random() * 1300; y = np.sin(2 * np.pi * (f * u + f * 9 * u * u)) * np.exp(-u / .013) * .4; e = min(len(x), a + len(y)); x[a:e] += y[:e - a]
    return norm(x)
def passes(X, fi0, q0, q1, g):       # one whoosh each time the bucket goes by the top or the bottom
    per = 13.46; q = fi0
    while q < q1:
        if q > q0: X(zunido(.36, 500, 1700, int(q) % 7), q - 6, g, .25 if int((q - fi0) / per) % 2 else -.25)
        q += per
def efeitos(X):
    for i in range(5): X.amb(norm(vento(7.4, i)), i * 209, min((i + 1) * 209 + 10, 1044), -29)
    passes(X, 25 - 26.92, -3, 24, -13); X(baque(.5, 60, 1), 25, -7); X(tinido(1500, .6, 1), 25, -14); X(pop(400, 1200), 58, -14, -.4); X(pop(500, 1500), 64, -14, .4)
    X(zunido(.3, 500, 1900), 133, -13); X(pop(300, 900), 143, -14); [X(passo(i, 190), 192 + i * 7, -21, -.5) for i in range(5)]
    X(clique(.16, 1500, 8000, .04, 1), 236, -10); X(clique(.16, 1500, 8000, .04, 2), 242, -10); X(assobio_cai(.4, 1100, 420), 252, -17); X(brilho_(('G5', 'B5', 'D6')), 262, -16)
    X(assobio_cai(.35, 1300, 600), 305, -17, .3); X(baque(.4, 58, 2), 392, -9); X(pop(300, 800), 392, -15)
    X(zunido(.35, 700, 2300), 442, -13, .3); X(assobio_cai(.6, 1500, 420), 505, -14, -.1); X(clique(.14, 1500, 8000, .035, 3), 528, -11); X(clique(.14, 1500, 8000, .035, 4), 532, -11); X(brilho_(('C6', 'E6', 'G6', 'C7')), 556, -14, .2)
    X(zunido(.5, 500, 1300), 600, -17, .2); X(madeira(300, .3, 2), 626, -11, .3); X(zunido(1.5, 400, 1700, 2), 652, -13); X(brilho_(('G5', 'C6', 'E6')), 672, -16)
    X(zunido(.6, 1200, 400, 1), 708, -14); X(boing(.6, 150), 738, -13); X(splash_(), 771, -2); X(baque(.5, 50, 5), 772, -8); [X(estalo(700 + 90 * i, 1500), 788 + i * 9, -23, -.2) for i in range(4)]
    X(papel(.45, 1), 792, -20, .2); X(clique(.06, 1800, 7000, .006, 1), 802, -14, .3); [X(clique(.05, 1800, 7000, .006, i), 837 + i * 4, -16, .3) for i in range(4)]; X(sino(88, 1.2), 858, -16, .2)
    passes(X, 1044 + 25 - 26.92 * 6, 915, 1044, -15); X(brilho_(('C6', 'E6', 'G6', 'C7')), 982, -16)
def musica(Mu):
    m = Mu(15, 0); t = m.toca
    C_, F_, G_, Am = 'C2 E4 G4 C5', 'F2 F4 A4 C5', 'G2 F4 G4 B4', 'A2 E4 A4 C5'
    def anda(b0, L, g=0., perc=True, inst=pizz):
        for i, c in enumerate(L):
            r, *a = c.split(); t('baixo', baixo, b0 + i, r, .6, .9, g=-11 + g); m.ac('dedo', inst, b0 + i + .5, a, .3, .8, g=-15 + g, pan=.15)
            if perc: t('perc', bumbo, b0 + i, None, None, .5, g=-16 + g); t('perc', vassoura, b0 + i + .5, None, None, .7, g=-19 + g, pan=.2, sem=i % 4)
    anda(0, [C_, C_]); m.mudo.append((25, 104))
    b = m.b(104); anda(b, [C_, C_, F_, F_, G_, G_, C_, G_, C_], -1); m.mel('dedo', pizz, b, 'G4:.5 E4:.5 C5:1 A4:.5 F4:.5 C5:1 B4:.5 G4:.5 D5:1 C5:.5 G4:.5 E4:1', g=-10); m.mudo.append((236, 262))
    b = m.b(282); anda(b, [Am, Am, F_, F_, G_, G_, Am, Am], -2, False); m.mel('sopro', fagote, b, 'A3:.5 -:.5 E3:.5 -:.5 F3:.5 -:.5 C3:.5 -:.5 G3:.5 -:.5 D3:.5 -:.5 A2:1!', g=-14)
    b = m.b(409)                       # the explanation: light, clock-like
    for i in range(40): t('cel', celesta, b + i * .5, ['C5', 'G5', 'E5', 'G5', 'D5', 'A5', 'F5', 'A5'][i % 8], .5, .8, g=-17, pan=.25 if i % 2 else -.1); i % 4 == 0 and t('baixo', baixo, b + i * .5, ['C2', 'D2'][(i // 4) % 2], 1.6, .8, g=-13)
    m.ac('cordas', arco, b, 'C4 E4 G4', 9., .7, g=-22, at=.6, so=.8); m.ac('cordas', arco, b + 9.2, 'D4 F4 A4', 5., .7, g=-22, at=.6, so=.8); m.ac('cordas', arco, b + 14.6, 'E4 G4 C5', 5.4, .8, g=-20, at=.6, so=.5)
    b = m.b(712); m.ac('cordas', arco, b, 'A3 D#4 F#4', 3.2, .9, g=-14, trem=12, at=1.0, so=.05, corte=3200); [t('perc', timpano, m.b(730) + i * .33, 'A1', .6, .4 + .07 * i, g=-12) for i in range(8)]; m.mudo.append((764, 790))
    b = m.b(790); anda(b, [C_, C_, F_, F_, G_, G_, C_, C_], -2, False); m.mel('cel', celesta, b, 'E5:.5 G5:.5 C6:1 A5:.5 C6:.5 F5:1 B5:.5 D6:.5 G5:1 E5:.5 G5:.5 C6:1!', g=-15)
    b = m.b(919); anda(b, [C_, C_, F_, G_, C_, F_, G_, C_], 1, True, banjo); m.mel('sopro', assobio, b, 'G4:.5! C5:.5 E5:1 F5:.5 D5:.5 B4:1 C5:.5! E5:.5 A5:1 G5:.5 F5:.5 E5:1!', oit=1, g=-18, rev=-9)
    return m
