
export const draw3DBlock = (ctx, x, y, size, color) => {
    // Base color (center)
    ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);

    // 3D Bevel Effect
    const border = Math.max(2, size / 8);

    // Top Edge (Lightest)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x + size - border, y + border);
    ctx.lineTo(x + border, y + border);
    ctx.fill();

    // Left Edge (Light)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + border, y + border);
    ctx.lineTo(x + border, y + size - border);
    ctx.lineTo(x, y + size);
    ctx.fill();

    // Right Edge (Dark)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.moveTo(x + size, y);
    ctx.lineTo(x + size, y + size);
    ctx.lineTo(x + size - border, y + size - border);
    ctx.lineTo(x + size - border, y + border);
    ctx.fill();

    // Bottom Edge (Darkest)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x + size, y + size);
    ctx.lineTo(x + size - border, y + size - border);
    ctx.lineTo(x + border, y + size - border);
    ctx.fill();
};
