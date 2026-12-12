function portrait(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const navy = '#181735',
    hair = '#31284e',
    edge = '#504266',
    skin = '#ffbf89',
    shadow = '#db785c',
    collar = '#fff8d9',
    shirt = '#63dfbe',
    deep = '#23a696';
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const oval = (x: number, y: number, w: number, h: number, c: string) => {
    for (let i = -h; i <= h; i++) {
      const r = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)));
      rect(x - r, y + i, 2 * r + 1, 1, c);
    }
  };
  oval(20, 16, 13, 14, navy);
  rect(7, 15, 27, 18, navy);
  rect(6, 23, 3, 8, navy);
  rect(33, 22, 2, 9, navy);
  oval(20, 40, 16, 9, navy);
  oval(20, 41, 15, 9, shirt);
  rect(15, 26, 11, 8, shadow);
  rect(17, 30, 8, 5, skin);
  oval(11, 21, 2, 3, shadow);
  oval(30, 21, 2, 3, shadow);
  oval(20, 19, 9, 10, skin);
  rect(13, 12, 16, 11, skin);
  for (let i = 0; i < 6; i++) {
    rect(10 + i, 9, 2, 9 - i, navy);
    rect(22 + i, 8 + i, 8 - i, 4, navy);
  }
  rect(14, 7, 11, 4, navy);
  rect(15, 5, 8, 1, hair);
  rect(12, 6, 5, 1, edge);
  rect(11, 7, 3, 1, edge);
  rect(9, 10, 2, 4, hair);
  rect(8, 16, 1, 4, hair);
  rect(31, 11, 1, 5, hair);
  rect(32, 24, 1, 5, hair);
  rect(13, 16, 4, 1, hair);
  rect(23, 16, 4, 1, hair);
  for (const x of [12, 22]) {
    rect(x, 18, 7, 1, navy);
    rect(x + 1, 23, 5, 1, navy);
    rect(x, 19, 1, 4, navy);
    rect(x + 6, 19, 1, 4, navy);
    rect(x + 3, 20, 2, 2, navy);
    rect(x + 1, 19, 2, 1, collar);
  }
  rect(19, 19, 3, 1, navy);
  rect(20, 22, 1, 2, shadow);
  rect(18, 25, 1, 1, navy);
  rect(19, 26, 3, 1, navy);
  rect(22, 25, 1, 1, navy);
  rect(10, 24, 2, 2, '#ffe067');
  rect(29, 24, 2, 2, '#ffe067');
  for (let i = 0; i < 5; i++) {
    rect(13 + i, 31 + i, 3, 2, collar);
    rect(25 - i, 31 + i, 3, 2, collar);
  }
  rect(13, 33, 1, 4, deep);
  rect(27, 33, 1, 4, deep);
  rect(20, 37, 1, 3, navy);
  rect(9, 38, 2, 2, deep);
  rect(30, 38, 2, 2, deep);
}

const create = (width = 720, height = 1080) =>
  Object.assign(document.createElement('canvas'), { width, height });
export const front = create(),
  back = create();
const face = create(40, 40);
portrait(face);
export function printBadge(role: string, disabled: boolean, lines: [string, string, string]) {
  const ctx = front.getContext('2d')!;
  ctx.fillStyle = '#fffdf5';
  ctx.fillRect(0, 0, 720, 1080);
  ctx.fillStyle = '#131b30';
  ctx.font = 'bold 64px Helvetica,Arial';
  ctx.fillText('Secora', 48, 169);
  ctx.font = '500 33px Menlo,monospace';
  ctx.fillStyle = '#243ecd';
  ctx.fillText('SC–024', 535, 165);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(48, 211, 624, 458, 16);
  ctx.clip();
  ctx.fillStyle = disabled ? '#6d7488' : '#2444d4';
  ctx.fillRect(48, 211, 624, 458);
  ctx.strokeStyle = '#ffffff4f';
  ctx.lineWidth = 2;
  for (let i = 1; i < 51; i++) {
    ctx.beginPath();
    ctx.ellipse(47, 700, i * 23, i * 15, 0.16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.imageSmoothingEnabled = false;
  if (disabled) ctx.filter = 'grayscale(1)';
  ctx.drawImage(face, 127, 203, 466, 466);
  ctx.restore();
  ctx.fillStyle = '#10192c';
  ctx.font = 'bold 83px Helvetica,Arial';
  ctx.fillText('Maya Chen', 44, 785);
  ctx.fillStyle = '#45506a';
  ctx.font = '43px Helvetica,Arial';
  ctx.fillText(role, 48, 852);
  for (let i = 48; i < 337; ) {
    ctx.fillStyle = '#172039';
    const w = 2 + ((i * 7) % 11);
    ctx.fillRect(i, 930, w, 80);
    i += w + 3 + (i % 7);
  }
  const gradient = ctx.createConicGradient(0, 402, 970);
  ['#96adc5', '#6affdc', '#ffcc95', '#c5adf3', '#75c7eb', '#96adc5'].forEach((c, i) =>
    gradient.addColorStop(i / 5, c),
  );
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(402, 970, 42, 0, Math.PI * 2);
  ctx.fill();
  for (let r = 5; r < 42; r += 5) {
    ctx.strokeStyle = '#41567a66';
    ctx.beginPath();
    ctx.arc(402, 970, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = disabled ? '#ffe1d8' : '#d5f7df';
  ctx.beginPath();
  ctx.roundRect(472, 932, 200, 78, 10);
  ctx.fill();
  ctx.fillStyle = disabled ? '#973621' : '#076446';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Menlo,monospace';
  ctx.fillText(disabled ? 'DISABLED' : 'ACTIVE', 572, 983);
  ctx.textAlign = 'left';
  const b = back.getContext('2d')!;
  b.fillStyle = '#162955';
  b.fillRect(0, 0, 720, 1080);
  b.fillStyle = '#ccdaff';
  b.font = '31px Menlo,monospace';
  b.fillText('SECORA    /    SC–024', 53, 190);
  b.fillStyle = 'white';
  b.font = 'bold 64px Helvetica,Arial';
  b.fillText(lines[0], 52, 330, 610);
  b.fillStyle = lines[1] === 'Denied' ? '#ffbb9d' : '#88f7d0';
  b.font = 'bold 46px Menlo,monospace';
  b.fillText(lines[1].toUpperCase(), 54, 420);
  b.fillStyle = '#e8ecff';
  b.font = '42px Helvetica,Arial';
  let row = '',
    y = 557;
  for (const word of lines[2].split(' ')) {
    if (b.measureText(row + word).width > 605) {
      b.fillText(row, 54, y);
      row = '';
      y += 57;
    }
    row += word + ' ';
  }
  b.fillText(row, 54, y);
  b.fillRect(54, 898, 612, 2);
  b.font = '32px Menlo,monospace';
  b.fillText('MAYA CHEN  /  SIMULATION', 54, 981);
}
