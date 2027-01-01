'use strict';
/* Same answer on every phone and computer. Browsers round sine and friends differently in the last digit,
   and two screens running the same online fight must never disagree, so these use only + - * / and square roots. */
{
  const H = 1.5707963267341256, L = 6.077100506506192e-11, abs = Math.abs, rt = Math.sqrt, fl = Math.floor;
  const ks = r => { const z = r * r; return r + r * z * (-1.66666666666666324348e-01 + z * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))); };
  const kc = r => { const z = r * r; return 1 - z * .5 + z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))); };
  const red = (x, q) => { const k = fl(x * .6366197723675814 + .5), r = x - k * H - k * L, n = ((k + q) % 4 + 4) % 4; return n === 0 ? ks(r) : n === 1 ? kc(r) : n === 2 ? -ks(r) : -kc(r); };
  const A = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
  const at = x => { let s = 1, b = 0; if (x < 0) { x = -x; s = -1; } if (x > 2.4375) { b = 1.5707963267948966; x = -1 / x; } else if (x > 1.1875) { b = .982793723247329; x = (x - 1.5) / (1 + 1.5 * x); } else if (x > .6875) { b = .7853981633974483; x = (x - 1) / (1 + x); } else if (x > .4375) { b = .4636476090008061; x = (2 * x - 1) / (2 + x); } const z = x * x; let p = 0; for (let i = 10; i >= 0; i--) p = p * z + A[i]; return s * (b + x - x * z * p); };
  Math.sin = x => red(+x, 0); Math.cos = x => red(+x, 1); Math.tan = x => red(+x, 0) / red(+x, 1); Math.atan = x => at(+x);
  Math.atan2 = (y, x) => x > 0 ? at(y / x) : x < 0 ? (y >= 0 ? at(y / x) + Math.PI : at(y / x) - Math.PI) : y > 0 ? 1.5707963267948966 : y < 0 ? -1.5707963267948966 : 0;
  Math.hypot = (a = 0, b = 0, c = 0) => rt(a * a + b * b + c * c);
  Math.exp = x => { if (x < -700) return 0; if (x > 709) return Infinity; const k = fl(x / .6931471805599453 + .5), r = x - k * .693147180369123816490 - k * 1.90821492927058770002e-10; let t = 1, s = 1; for (let i = 1; i < 16; i++) { t *= r / i; s += t; } let m = 1, q = k < 0 ? .5 : 2, n = abs(k); while (n-- > 0) m *= q; return s * m; };
}
