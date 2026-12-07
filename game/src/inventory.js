// inventory.js — the inventory strip at the bottom of the screen: the brass key,
// the oil can, and (once found) the new wick, each drawn by hand on the canvas.
export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_WICK = 'wick';

export function itemsFor(state) {
  const items = [
    { id: ITEM_KEY, name: '黄铜钥匙', hint: '开抽屉的钥匙', used: state.drawerOpen },
    { id: ITEM_OIL, name: '油壶', hint: '给透镜上油', used: state.lensOiled },
  ];
  if (state.hasWick || state.wickInstalled) {
    items.push({ id: ITEM_WICK, name: '新灯芯', hint: '装进灯座', used: state.wickInstalled });
  }
  return items;
}

export function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 48;
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (item.id === ITEM_KEY) {
    ctx.strokeStyle = '#e8b84b';
    ctx.fillStyle = '#c9932b';
    ctx.beginPath(); ctx.arc(-8, -8, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(16, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(16, 4); ctx.moveTo(14, 14); ctx.lineTo(20, 8); ctx.stroke();
  } else if (item.id === ITEM_OIL) {
    ctx.fillStyle = '#7d8fa3';
    ctx.strokeStyle = '#4c5d70';
    ctx.beginPath();
    ctx.moveTo(-14, 18); ctx.lineTo(-10, -6); ctx.lineTo(6, -6); ctx.lineTo(14, 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(20, -20); ctx.stroke();
    ctx.fillStyle = '#e8b84b';
    ctx.beginPath(); ctx.arc(21, -21, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#54687e';
    ctx.fillRect(-6, -14, 10, 8);
  } else {
    ctx.strokeStyle = '#f3e5c3';
    ctx.fillStyle = '#e9d9ae';
    ctx.beginPath();
    ctx.moveTo(-4, 20); ctx.quadraticCurveTo(-14, 0, -4, -16);
    ctx.quadraticCurveTo(0, -22, 4, -16);
    ctx.quadraticCurveTo(14, 0, 4, 20); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#b3543f';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(3, -24, 0, -27); ctx.stroke();
  }
  ctx.restore();
}

export function drawInventory(ctx, state, layout, hoverItem) {
  const { x, y, w, h } = layout;
  ctx.save();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#2a1d12');
  grad.addColorStop(1, '#1a120a');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = '#d8c49a';
  ctx.font = '600 15px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('物品栏', x + 18, y + h / 2);
  const items = itemsFor(state);
  items.forEach((item, i) => {
    const slotX = x + 96 + i * 118;
    const slotY = y + 8;
    const slotW = 106;
    const slotH = h - 16;
    const selected = state.selectedItem === item.id;
    const hovered = hoverItem === item.id;
    ctx.fillStyle = selected ? '#4a3520' : '#332415';
    roundRect(ctx, slotX, slotY, slotW, slotH, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8b84b' : hovered ? '#a8834f' : '#5d4630';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, slotX, slotY, slotW, slotH, 10);
    ctx.stroke();
    drawItemIcon(ctx, item, slotX + 26, slotY + slotH / 2, 34);
    ctx.fillStyle = item.used ? '#9b8b6d' : '#f0e2c4';
    ctx.font = '600 14px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(item.name, slotX + 46, slotY + slotH / 2 - 9);
    ctx.fillStyle = '#a68d5f';
    ctx.font = '11px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(item.used ? '已用过' : item.hint, slotX + 46, slotY + slotH / 2 + 12);
    item._rect = { x: slotX, y: slotY, w: slotW, h: slotH };
  });
  ctx.restore();
  return items;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
