import * as T from "../vendor/three.module.js";

// Small deterministic texture sheets. Keep the source pixels visible at close range.
function paint(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  let seed = 721;
  const rnd = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  draw(c.getContext("2d"), rnd);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.NearestFilter;
  t.minFilter = T.LinearMipmapNearestFilter;
  return t;
}
function place(group, geo, material, x, y, z) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  group.add(m);
  return m;
}
const lit = (color) => new T.MeshLambertMaterial({ color, flatShading: true });
const unlit = (color) => new T.MeshBasicMaterial({ color });
const box = (g, m, x, y, z, w, h, d) =>
  place(g, new T.BoxGeometry(w, h, d), m, x, y, z);
const lathe = (g, m, x, y, z, r, b, h, n = 8) =>
  place(g, new T.CylinderGeometry(r, b, h, n).toNonIndexed(), m, x, y, z);
function library() {
  return paint(256, 256, (c, r) => {
    c.fillStyle = "#1b121c";
    c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 64) {
      for (let x = 0; x < 252; ) {
        const w = 5 + Math.floor(r() * 13),
          h = 25 + Math.floor(r() * 29);
        c.fillStyle = [
          "#734338",
          "#6c2731",
          "#20494b",
          "#82663d",
          "#523944",
          "#263451",
        ][Math.floor(r() * 6)];
        c.fillRect(x, y + 56 - h, w - 1, h);
        c.fillStyle = "#ffffff2a";
        c.fillRect(x + 1, y + 56 - h, 2, h);
        c.fillStyle = "#bc8d55";
        c.fillRect(x + 1, y + 60 - h, w - 3, 1);
        c.fillRect(x + 1, y + 50, w - 3, 2);
        x += w;
      }
      c.fillStyle = "#41252a";
      c.fillRect(0, y + 56, 256, 8);
      c.fillStyle = "#956741";
      c.fillRect(0, y + 56, 256, 2);
    }
    const shade = c.createLinearGradient(0, 0, 256, 0);
    shade.addColorStop(0, "#10091ccc");
    shade.addColorStop(0.55, "#170d1633");
    shade.addColorStop(1, "#10091ccc");
    c.fillStyle = shade;
    c.fillRect(0, 0, 256, 256);
  });
}
function glass() {
  return paint(192, 256, (c, r) => {
    const sky = c.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, "#111531");
    sky.addColorStop(0.58, "#485997");
    sky.addColorStop(1, "#dc7684");
    c.fillStyle = "#271928";
    c.fillRect(0, 0, 192, 256);
    c.beginPath();
    c.arc(96, 96, 87, Math.PI, 2 * Math.PI);
    c.lineTo(183, 256);
    c.lineTo(9, 256);
    c.closePath();
    c.clip();
    c.fillStyle = sky;
    c.fillRect(0, 0, 192, 256);
    for (let i = 0; i < 130; i++) {
      c.fillStyle = "#fff0c8";
      c.fillRect(r() * 192, r() * 195, 1, 1);
    }
    c.fillStyle = "#e2ebff";
    c.shadowColor = "#b5cfff";
    c.shadowBlur = 23;
    c.beginPath();
    c.arc(103, 82, 37, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#343466", "#20244c", "#13172c"][j];
      c.beginPath();
      c.moveTo(0, 256);
      for (let x = 0; x < 210; x += 15) c.lineTo(x, 125 + j * 32 + r() * 44);
      c.lineTo(210, 256);
      c.fill();
    }
    c.strokeStyle = "#1b172a";
    c.lineWidth = 5;
    for (const x of [44, 148]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 256);
      c.stroke();
    }
    for (const y of [127, 213]) c.fillRect(0, y, 192, 4);
    c.lineWidth = 2;
    for (let i = -240; i < 460; i += 42) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i - 185, 256);
      c.stroke();
    }
  });
}
function timber() {
  return paint(128, 128, (c, r) => {
    c.fillStyle = "#4b2a27";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 600; i++) {
      c.fillStyle = r() > 0.5 ? "#f1995226" : "#100d2244";
      c.fillRect(r() * 128, r() * 128, 1, 6 + r() * 51);
    }
    for (let i = 0; i < 128; i += 16) {
      c.fillStyle = "#180e1c";
      c.fillRect(i, 0, 1, 128);
      c.fillStyle = "#b16d3f";
      c.fillRect(i + 1, 0, 1, 128);
    }
  });
}
export function room(scene, portrait = false) {
  const g = new T.Group();
  scene.add(g);
  const wood = new T.MeshBasicMaterial({ map: timber() }),
    beam = unlit(0x341d20),
    iron = unlit(0x180f1b),
    gold = unlit(0xb68148);
  const books = new T.MeshBasicMaterial({ map: library() }),
    windowPane = new T.MeshBasicMaterial({ map: glass(), fog: false });
  const halo = paint(64, 64, (c) => {
    const a = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    a.addColorStop(0, "#ffed99");
    a.addColorStop(0.17, "#ff9e4fa3");
    a.addColorStop(0.6, "#df541727");
    a.addColorStop(1, "#f7862300");
    c.fillStyle = a;
    c.fillRect(0, 0, 64, 64);
  });
  const flames = [];
  function candle(x, y, z, size) {
    const stand = new T.Group();
    g.add(stand);
    stand.position.set(x, y, z);
    stand.scale.setScalar(size);
    lathe(stand, gold, 0, 0.06, 0, 0.16, 0.23, 0.12);
    lathe(stand, unlit(0xf4bd78), 0, 0.32, 0, 0.085, 0.108, 0.5);
    const fire = place(
      stand,
      new T.OctahedronGeometry(0.103),
      unlit(0xfff8bc),
      0,
      0.7,
      0,
    );
    fire.scale.y = 1.8;
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    glow.position.set(0, 0.72, 0.07);
    stand.add(glow);
    flames.push(glow);
  }
  for (const [x, z, rot] of [
    [0, -7.45, 0],
    [-7.36, 0, Math.PI / 2],
    [7.36, 0, -Math.PI / 2],
  ]) {
    const wall = new T.Group();
    wall.position.set(x, 0, z);
    wall.rotation.y = rot;
    g.add(wall);
    box(wall, wood, 0, 3, 0, 15, 8, 0.12);
    for (let i = -2; i <= 2; i++) {
      const cx = i * 3;
      place(
        wall,
        new T.PlaneGeometry(2.83, 4.3),
        i === 0 ? windowPane : books,
        cx,
        3.31,
        0.1,
      );
      box(wall, beam, cx + 1.45, 3, 0.18, 0.24, 7, 0.36);
      box(wall, gold, cx + 1.45, 1.31, 0.38, 0.26, 0.11, 0.05);
      for (const y of [1.12, 5.56]) box(wall, iron, cx, y, 0.26, 3, 0.18, 0.43);
      if (i !== 0)
        box(wall, beam, cx, 5, 0.45, 0.17, 2.32, 0.18).rotation.z =
          Math.sign(i) * 0.85;
    }
  }
  for (const side of [-1, 1]) {
    box(g, wood, side * 4, 1.01, -5.97, 4.4, 0.18, 1.07);
    for (let j = 0; j < 3; j++) {
      const x = side * (2.28 + j * 0.29);
      candle(x, 1.11, -5.73 + j * 0.07, 1.3 - j * 0.29);
    }
    for (let i = 0; i < 6; i++) {
      const x = side * (3.7 + i * 0.39),
        height = 0.36 + 0.12 * (i % 3);
      const mat = lit([0x338b77, 0xbb5245, 0x346072][i % 3]);
      lathe(g, mat, x, 1.1 + height / 2, -6, 0.115, 0.16, height);
      lathe(g, mat, x, 1.18 + height, -6, 0.06, 0.09, 0.23);
    }
    for (const z of [-3.7, 1.8]) {
      const x = side * 5.72;
      lathe(g, wood, x, 0.7, z, 0.65, 0.63, 1.4);
      for (const y of [0.24, 1.19]) lathe(g, iron, x, y, z, 0.67, 0.67, 0.11);
      candle(x, 1.4, z, 1.2);
    }
  }
  const floor = place(g, new T.PlaneGeometry(15, 15), wood, 0, 0.005, 0);
  floor.rotation.x = -Math.PI / 2;
  if (!portrait) {
    for (const [x, z] of [
      [0, 4.05],
      [0, -4.05],
      [-5.85, 0.3],
      [5.85, 0.3],
    ]) {
      lathe(g, wood, x, 0.58, z, 0.55, 0.69, 1.12);
      lathe(g, gold, x, 1.09, z, 0.58, 0.58, 0.045);
      lathe(g, lit(0x761f32), x, 1.13, z, 0.56, 0.61, 0.075);
      lathe(g, iron, x, 0.13, z, 0.68, 0.7, 0.12);
    }
    for (const side of [-1, 1]) {
      for (const x of [-3, 3]) {
        const stripe = box(
          g,
          lit(0x832330),
          x,
          4.16,
          side * 7.02,
          0.92,
          2.76,
          0.08,
        );
        stripe.rotation.y = side === 1 ? Math.PI : 0;
        for (const y of [2.9, 5.38])
          box(g, gold, x, y, side * 6.96, 0.93, 0.065, 0.05);
        const crest = place(
          g,
          new T.OctahedronGeometry(0.29),
          gold,
          x,
          4.19,
          side * 6.92,
        );
        crest.scale.y = 1.7;
      }
    }
  }
  if (portrait) {
    g.scale.setScalar(0.35);
    g.position.y = -0.28;
    // A close foreground still life on the player's table.
    const ledge = box(scene, wood, 0, -0.13, 0, 8, 0.23, 3.4);
    ledge.rotation.y = 0.025;
    for (const [x, z, s] of [
      [-0.72, 0.32, 0.44],
      [-0.58, 0.44, 0.28],
      [0.72, 0.32, 0.6],
      [0.57, 0.54, 0.32],
    ]) {
      const base = flames.length;
      candle(x / 0.35, 0.8, z / 0.35, s / 0.35);
      flames[base].material.opacity = 0.9;
    }
    for (let i = 0; i < 5; i++) {
      const book = new T.Group();
      scene.add(book);
      book.position.set(0.91, 0.042 + i * 0.075, -0.38);
      book.rotation.y = i % 2 ? 0.22 : -0.12;
      box(book, lit(0xe0b378), 0, 0, 0, 0.61, 0.06, 0.46);
      for (const y of [-0.032, 0.032])
        box(book, lit(i % 2 ? 0x802834 : 0x335058), 0, y, 0, 0.64, 0.011, 0.49);
    }
  }
  const key = new T.DirectionalLight(0xffca85, portrait ? 1.5 : 2.35);
  key.position.set(-4, 6, 4);
  scene.add(key);
  const rim = new T.DirectionalLight(0x779fff, 2.4);
  rim.position.set(3, 2, -5);
  scene.add(rim);
  return (frame) =>
    flames.forEach((f, i) =>
      f.scale.setScalar(
        1.83 +
          0.16 * Math.sin(frame * 0.21 + i * 4) +
          0.09 * Math.cos(frame * 0.39 + i),
      ),
    );
}
export function tailor(token, style, hat, arm, other, head, eyes) {
  const brass = lit(style.trimColor),
    cloth = lit(style.robeColor),
    leather = lit(0x542c23);
  // Bend successive rings into a slumped point, preserving the equipped hat radius.
  const geom = new T.ConeGeometry(
    style.hatRadius * 1.18,
    style.hatHeight,
    9,
    5,
  ).toNonIndexed();
  const a = geom.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const v = a.getY(i) / style.hatHeight + 0.5;
    a.setX(i, a.getX(i) + 0.235 * Math.pow(v, 3));
    a.setY(i, a.getY(i) + 0.05 * Math.sin(v * Math.PI) - 0.1 * Math.pow(v, 6));
  }
  geom.computeVertexNormals();
  hat.geometry.dispose();
  hat.geometry = geom;
  lathe(
    token,
    leather,
    0,
    0.835,
    0,
    style.hatRadius * 0.98,
    style.hatRadius * 1.12,
    0.078,
    9,
  );
  const gem = place(
    token,
    new T.OctahedronGeometry(0.047),
    brass,
    0,
    0.84,
    style.hatRadius * 1.08,
  );
  gem.scale.y = 1.27;
  place(
    token,
    new T.OctahedronGeometry(0.025),
    unlit(0x81fadd),
    0,
    0.84,
    style.hatRadius * 1.08 + 0.025,
  );
  head.scale.set(1.26, 1.22, 1.2);
  for (const [i, e] of eyes.entries()) {
    e.position.set(i ? 0.051 : -0.051, 0.675, 0.135);
    e.scale.set(1.24, 2.3, 1);
    if (style.eyeGlowMode === "none") e.material.color.setHex(0xffe397);
  }
  const hood = place(
    token,
    new T.SphereGeometry(0.138, 9, 6),
    lit(0x241a2a),
    0,
    0.674,
    0.01,
  );
  hood.scale.x = 1.13;
  lathe(token, leather, 0, 0.329, 0, 0.225, 0.245, 0.055);
  lathe(token, brass, 0, 0.105, 0, 0.303, 0.313, 0.039);
  for (const side of [-1, 1]) {
    const sleeve = side === 1 ? arm : other;
    sleeve.position.set(0.224 * side, 0.418, 0.026);
    lathe(sleeve, cloth, 0, -0.035, 0, 0.069, 0.115, 0.252);
    lathe(sleeve, brass, 0, -0.149, 0, 0.114, 0.119, 0.032);
    place(
      sleeve,
      new T.SphereGeometry(0.06, 7, 5),
      lit(style.skinColor),
      0,
      -0.186,
      0.02,
    );
    const lapel = box(
      token,
      brass,
      side * 0.066,
      0.43,
      0.185,
      0.031,
      0.245,
      0.023,
    );
    lapel.rotation.z = -side * 0.55;
    const ear = place(
      token,
      new T.OctahedronGeometry(0.044),
      lit(style.skinColor),
      side * 0.152,
      0.66,
      0,
    );
    ear.scale.set(1.24, 0.88, 0.71);
    ear.rotation.z = side * 0.48;
    const shoulder = lathe(
      token,
      lit(style.collarColor),
      side * 0.165,
      0.515,
      0,
      0.083,
      0.155,
      0.105,
    );
    shoulder.rotation.z = -side * 0.46;
  }
  place(token, new T.OctahedronGeometry(0.048), brass, 0, 0.52, 0.227);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    const stitch = place(
      token,
      new T.OctahedronGeometry(0.027),
      brass,
      0.29 * Math.sin(t),
      0.158,
      0.29 * Math.cos(t),
    );
    stitch.scale.y = 1.52;
  }
}
