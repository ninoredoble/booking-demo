// Six key tags, drawn flat on a 1000 x 1000 canvas and later cut out as thick painted wood.
// cut(c): the silhouette. paint(c): the brushwork on top. top: where the brass eye screws in.
const TAU = Math.PI * 2;
const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); };
const blob = (c, d) => c.fill(new Path2D(d));
const line = (c, d, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const both = (c, f) => { f(); c.save(); c.translate(1000, 0); c.scale(-1, 1); f(); c.restore(); };

export const TAGS = {
  pawikan: {
    top: [500, 92], base: '#3f9361',
    cut(c) {
      blob(c, 'M500 90 C582 92 612 168 590 236 C578 276 560 300 560 330 L440 330 C440 300 422 276 410 236 C388 168 418 92 500 90Z');
      both(c, () => {
        blob(c, 'M352 372 C262 318 128 366 62 520 C44 566 70 590 108 566 C196 512 278 500 352 520Z');
        blob(c, 'M372 762 C318 800 262 862 264 930 C268 964 306 962 334 936 C382 892 420 858 452 838Z');
      });
      blob(c, 'M500 290 C668 290 756 420 746 580 C736 752 616 880 500 906 C384 880 264 752 254 580 C244 420 332 290 500 290Z');
      blob(c, 'M470 880 L530 880 L500 968Z');
    },
    paint(c) {
      c.fillStyle = '#1f6a4d'; blob(c, 'M500 322 C648 322 722 436 714 578 C704 730 600 846 500 870 C400 846 296 730 286 578 C278 436 352 322 500 322Z');
      c.fillStyle = '#e9c35a';
      for (const d of ['M500 356 L566 404 L548 484 L452 484 L434 404Z', 'M500 512 L566 520 L590 598 L548 664 L452 664 L410 598 L434 520Z', 'M456 692 L544 692 L562 752 L500 826 L438 752Z']) blob(c, d);
      both(c, () => { for (const d of ['M400 394 L422 494 L396 580 L320 566 C312 494 340 428 400 394Z', 'M322 600 L392 612 L432 684 L410 748 C364 712 334 660 322 600Z']) blob(c, d); });
      both(c, () => { c.fillStyle = '#e9c35a'; for (const [x, y, r] of [[150, 512, 17], [212, 462, 21], [282, 430, 17], [318, 880, 14]]) el(c, x, y, r, r); });
      both(c, () => { c.fillStyle = '#fbf7ea'; el(c, 448, 190, 25, 29); c.fillStyle = '#14251f'; el(c, 443, 186, 13, 16); });
    },
  },
  bangsi: {
    top: [500, 80], base: '#2f7fbd',
    cut(c) {
      blob(c, 'M500 78 C572 118 618 240 616 390 C614 560 566 700 536 780 L464 780 C434 700 386 560 384 390 C382 240 428 118 500 78Z');
      both(c, () => { blob(c, 'M404 330 C300 300 140 352 52 470 C36 500 58 522 92 516 C218 494 334 520 420 566Z'); blob(c, 'M428 640 C372 652 318 690 296 736 C294 758 316 762 336 752 C376 732 420 728 456 738Z'); });
      blob(c, 'M464 760 C440 836 392 886 330 922 C316 948 340 962 372 954 C430 938 474 906 500 872 C526 906 570 938 628 954 C660 962 684 948 670 922 C608 886 560 836 536 760Z');
    },
    paint(c) {
      c.fillStyle = '#dcebf0'; blob(c, 'M500 236 C552 300 566 372 562 440 C556 580 526 690 500 770 C474 690 444 580 438 440 C434 372 448 300 500 236Z');
      both(c, () => { c.fillStyle = '#8fc6e4'; blob(c, 'M384 372 C290 348 170 386 98 480 C216 468 316 488 402 532Z'); for (const d of ['M388 392 L130 474', 'M392 430 L214 470', 'M398 474 L292 480']) line(c, d, 13, '#2f7fbd'); });
      for (const y of [470, 540, 610, 680]) line(c, `M${468 + (y - 470) / 14} ${y} Q500 ${y + 26} ${532 - (y - 470) / 14} ${y}`, 11, '#8fb9cb');
      both(c, () => { c.fillStyle = '#fbf7ea'; el(c, 444, 214, 30, 34); c.fillStyle = '#10243a'; el(c, 440, 214, 16, 20); line(c, 'M408 300 Q440 338 474 330', 11, '#1c5585'); });
      both(c, () => line(c, 'M356 926 Q440 884 478 820', 10, '#8fc6e4'));
    },
  },
  kasag: {
    top: [500, 330], base: '#d8432f',
    cut(c) {
      blob(c, 'M500 326 C690 322 830 424 846 530 C834 678 676 782 500 782 C324 782 166 678 154 530 C170 424 310 322 500 326Z');
      both(c, () => {
        line(c, 'M236 470 Q150 410 176 300', 74, '#fff');
        blob(c, 'M176 330 C96 316 56 226 92 140 C112 96 142 84 158 98 C150 144 162 182 188 206 C194 160 222 118 262 104 C304 122 316 214 280 276 C256 318 220 336 176 330Z');
        for (const d of ['M240 640 Q130 640 74 720', 'M282 704 Q178 740 140 836', 'M352 752 Q270 812 262 902']) line(c, d, 50, '#fff');
        line(c, 'M424 350 L410 268', 34, '#fff'); el(c, 408, 254, 36, 36);
      });
    },
    paint(c) {
      c.fillStyle = '#f08a5b'; blob(c, 'M500 628 C600 628 690 602 742 566 C700 676 604 742 500 742 C396 742 300 676 258 566 C310 602 400 628 500 628Z');
      c.fillStyle = '#fbe9d2'; both(c, () => { for (const [x, y, r] of [[330, 462, 24], [404, 418, 17], [262, 520, 15], [420, 512, 14]]) el(c, x, y, r, r); el(c, 232, 176, 13, 18, 0.3); });
      both(c, () => { c.fillStyle = '#fbf7ea'; el(c, 408, 252, 25, 25); c.fillStyle = '#2a1512'; el(c, 412, 252, 13, 14); });
      line(c, 'M436 566 Q500 612 564 566', 15, '#7c1f17');
    },
  },
  bituon: {
    top: [500, 74], base: '#f0ab2e',
    cut(c) {
      c.save(); c.translate(500, 530); c.beginPath();
      for (let i = 0; i <= 200; i++) { const a = (i / 200) * TAU - Math.PI / 2, k = Math.pow(Math.abs(Math.cos((a + Math.PI / 2) * 2.5)), 1.55), r = 190 + 276 * k; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      c.fill(); c.restore();
    },
    paint(c) {
      c.save(); c.translate(500, 530);
      for (let i = 0; i < 5; i++) { c.save(); c.rotate((i / 5) * TAU); c.fillStyle = '#c96a1c'; blob(c, 'M0 -392 C40 -300 44 -190 0 -70 C-44 -190 -40 -300 0 -392Z'); c.fillStyle = '#fff0c2'; for (const [y, r] of [[-338, 9], [-290, 12], [-238, 14], [-184, 15], [-128, 13]]) el(c, 0, y, r, r); for (const s of [-1, 1]) for (const [x, y] of [[62, -150], [66, -212], [56, -272]]) { c.fillStyle = '#fbd37a'; el(c, x * s, y, 10, 10); } c.restore(); }
      c.fillStyle = '#fff0c2'; el(c, 0, 0, 30, 30); c.fillStyle = '#c96a1c'; el(c, 0, 0, 14, 14); c.restore();
    },
  },
  sakayan: {
    top: [470, 70], base: '#f2efe4',
    cut(c) {
      blob(c, 'M448 72 L494 72 L506 780 L440 780Z');
      blob(c, 'M494 110 C640 236 778 420 812 616 C700 634 600 636 494 626Z');
      blob(c, 'M446 190 C350 320 256 470 214 606 C290 622 368 628 446 626Z');
      blob(c, 'M60 664 C130 700 240 712 500 712 C760 712 870 700 940 664 C924 790 820 892 640 900 L360 900 C180 892 76 790 60 664Z');
    },
    paint(c) {
      c.fillStyle = '#e8622c'; blob(c, 'M494 110 C640 236 778 420 812 616 C700 634 600 636 494 626Z'); blob(c, 'M446 190 C350 320 256 470 214 606 C290 622 368 628 446 626Z');
      c.fillStyle = '#fbf4e2'; blob(c, 'M494 270 L642 270 C688 330 726 392 754 452 L494 452Z'); blob(c, 'M446 330 L352 330 C322 380 294 430 270 480 L446 480Z');
      c.fillStyle = '#8a5a34'; blob(c, 'M448 60 L494 60 L502 660 L444 660Z');
      c.fillStyle = '#1f5d8c'; blob(c, 'M40 656 L960 656 L960 752 C820 772 660 776 500 776 C340 776 180 772 40 752Z');
      line(c, 'M110 806 Q500 846 890 806', 18, '#e8622c');
      c.fillStyle = '#fbf4e2'; for (const x of [250, 375, 500, 625, 750]) el(c, x, 738, 17, 17);
    },
  },
  kinhason: {
    top: [500, 130], base: '#e78aa0',
    cut(c) {
      blob(c, 'M392 150 L608 150 C640 176 640 214 612 246 L388 246 C360 214 360 176 392 150Z');
      c.save(); c.translate(500, 190); c.beginPath(); c.moveTo(-60, 0);
      const n = 9, A = 1.18; for (let i = 0; i <= 270; i++) { const t = i / 270, a = -A + t * 2 * A, r = 640 + 34 * Math.abs(Math.sin(t * n * Math.PI)) - 90 * Math.pow(Math.abs(a / A), 2.2); c.lineTo(Math.sin(a) * r * 0.74, Math.cos(a) * r); }
      c.lineTo(60, 0); c.fill(); c.restore();
    },
    paint(c) {
      c.save(); c.translate(500, 190); const n = 9, A = 1.18;
      for (let k = 0; k < n; k++) { const a = -A + ((k + 0.5) / n) * 2 * A, w = 0.062; c.fillStyle = '#f9d3d4'; c.beginPath(); c.moveTo(Math.sin(a) * 60, Math.cos(a) * 80); for (const s of [-1, 0, 1]) { const b = a + s * w, r = 600 - 90 * Math.pow(Math.abs(a / A), 2.2) + (s ? 0 : 20); c.lineTo(Math.sin(b) * r * 0.74, Math.cos(b) * r); } c.fill(); }
      for (const f of [0.52, 0.8]) { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = -A + (i / 60) * 2 * A, r = (640 - 90 * Math.pow(Math.abs(a / A), 2.2)) * f; c[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r * 0.74, Math.cos(a) * r); } c.strokeStyle = '#c24f6d'; c.lineWidth = 15; c.stroke(); }
      c.restore(); c.fillStyle = '#c24f6d'; blob(c, 'M404 168 L596 168 C612 186 612 206 598 226 L402 226 C388 206 388 186 404 168Z');
    },
  },
};
