/** The sheet of cloth behind the name: its size, and where its planes are printed. */
export const SHEET = { width: 1600, height: 1000, stepX: 150, stepY: 200, scale: 1.18 };

const { width, height, stepX, stepY } = SHEET;

export const PLANES = Array.from({ length: Math.ceil(width / stepX) + 1 }, (_, col) =>
  Array.from({ length: Math.ceil(height / stepY) + 1 }, (_, row) => ({
    id: `${col}-${row}`,
    x: col * stepX + 50,
    y: row * stepY + (col % 2 ? stepY / 2 : 0),
  })),
).flat();
