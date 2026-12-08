/* guitar.js: a guitar made of math, so there are no sound files to load.
   Each string is a short pluck going around a loop that is exactly one wave long
   and loses a little brightness every lap (the Karplus-Strong method). */

window.Guitar = ctx => {
  // six strings each, low to high; 0 is a string that isn't played
  const SHAPES = [
    [98.00, 123.47, 146.83, 196.00, 293.66, 392.00],   // G
    [82.41, 123.47, 164.81, 196.00, 293.66, 392.00],   // Em7
    [0,     130.81, 164.81, 196.00, 293.66, 392.00],   // Cadd9
    [0,     0,      146.83, 220.00, 293.66, 369.99]    // D
  ];
  const rate = ctx.sampleRate, saved = {};

  const string = f => {
    if (saved[f]) return saved[f];
    const lap = rate / f, len = Math.floor(rate * 3.4);
    const dull = .3, keep = Math.pow(10, -3 / (f * Math.max(2.2, 6 * Math.pow(82 / f, .45)))); // high strings die sooner
    // the loop: a whole number of samples, plus a small filter for the leftover fraction, so it's in tune
    const L = Math.floor(lap - dull - .3), frac = lap - dull - L, c = (1 - frac) / (1 + frac);
    const buf = ctx.createBuffer(1, len, rate), y = buf.getChannelData(0);
    const pick = .16, N = Math.round(lap); // picked about a sixth of the way along the string
    let lo1 = 0, lo2 = 0, v1 = 0, lp1 = 0, ap1 = 0, seed = 11, peak = 0;
    for (let i = 0; i < len; i++) {
      let x = 0;
      if (i < N) {
        seed = (seed * 16807) % 2147483647;
        x = (i < N * pick ? 1 - pick : -pick) + (seed / 2147483647 - .5) * .14;
      }
      lo1 += (x - lo1) * .42;
      lo2 += (lo1 - lo2) * .55;
      const v = i >= L ? y[i - L] : 0, lp = (1 - dull) * v + dull * v1, ap = c * lp + lp1 - c * ap1;
      v1 = v; lp1 = lp; ap1 = ap;
      y[i] = lo2 + keep * ap;
      peak = Math.max(peak, Math.abs(y[i]));
    }
    const tail = rate * .7;
    for (let i = 0; i < len; i++) y[i] *= Math.min(1, (len - i) / tail) / peak;
    return (saved[f] = buf);
  };

  /* the wooden body, and a little room */
  const eq = (type, f, gain, q) => {
    const b = ctx.createBiquadFilter();
    b.type = type; b.frequency.value = f; b.gain.value = gain; b.Q.value = q;
    return b;
  };
  const body = [eq('highpass', 70, 0, .7), eq('peaking', 108, 4, 1.8), eq('peaking', 215, 3.5, 1.5), eq('peaking', 2400, 2, .8), eq('highshelf', 5200, -7, .7)];
  body.forEach((b, i) => i && body[i - 1].connect(b));
  const hall = ctx.createBuffer(2, Math.floor(rate * .9), rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = hall.getChannelData(ch);
    let lo = 0;
    for (let i = 0; i < d.length; i++) { lo += (Math.random() * 2 - 1 - lo) * .35; d[i] = lo * Math.exp(-i / (rate * .16)); }
  }
  const verb = ctx.createConvolver(), dry = ctx.createGain(), wet = ctx.createGain(), limit = ctx.createDynamicsCompressor();
  verb.buffer = hall;
  dry.gain.value = .17;
  wet.gain.value = .035;
  limit.threshold.value = -10;
  const out = body[body.length - 1];
  out.connect(dry).connect(limit);
  out.connect(verb).connect(wet).connect(limit);
  limit.connect(ctx.destination);

  let turn = 0, ringing = null;
  return at => {
    const t = at ?? ctx.currentTime + .02;
    if (ringing) { ringing.gain.setValueAtTime(1, t); ringing.gain.linearRampToValueAtTime(0, t + .09); } // changing chords stops the last one
    const hand = ctx.createGain();
    hand.connect(body[0]);
    ringing = hand;
    SHAPES[turn++ % SHAPES.length].filter(Boolean).forEach((f, i) => {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = string(f);
      g.gain.value = .82 + Math.random() * .18;
      s.connect(g).connect(hand);
      s.start(t + i * (.024 + Math.random() * .005));
    });
  };
};
