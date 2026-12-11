export function sheetCell(value) {
  return String(value ?? "").replace(/[\t\r\n]/g, " ").trim();
}

export function parseSheetCsv(text) {
  const rows = [];
  let row = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          current += '"';
          i += 1;
        } else quoted = false;
      } else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(current);
      current = "";
    } else if (char === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
    } else if (char !== "\r") current += char;
  }
  if (current.length || row.length) {
    row.push(current);
    rows.push(row);
  }
  return rows.filter((item) => item.some((value) => value !== ""));
}

export function planSheetWrites(headers, desired, existingRows) {
  const wanted = desired.filter((row) => sheetCell(row[0]) !== "");
  if (!existingRows) {
    return [
      { row: 1, values: headers },
      ...wanted.map((values, index) => ({ row: index + 2, values })),
    ];
  }
  const writes = [];
  const header = existingRows[0] || [];
  if (headers.some((value, index) => sheetCell(header[index]) !== sheetCell(value))) {
    writes.push({ row: 1, values: headers });
  }
  const byKey = new Map();
  existingRows.slice(1).forEach((row, index) => {
    const key = sheetCell(row[0]);
    if (key) byKey.set(key, { row: index + 2, values: row });
  });
  let next = Math.max(existingRows.length, 1) + 1;
  for (const values of wanted) {
    const current = byKey.get(sheetCell(values[0]));
    if (!current) {
      writes.push({ row: next, values });
      next += 1;
      continue;
    }
    if (values.some((value, index) => sheetCell(current.values[index]) !== sheetCell(value))) {
      writes.push({ row: current.row, values });
    }
  }
  return writes;
}

export function scheduleSheetSync() {
  return Promise.resolve();
}
