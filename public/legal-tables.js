function cellText(cell) {
  return (cell.innerText || "").replace(/\s+/g, " ").trim();
}

function summarize(table, row) {
  const heads = [...table.querySelectorAll("thead th")].map(cellText);
  const cells = [...row.children].map(cellText).filter(Boolean);
  if (!cells.length) return "";
  if (heads.length === cells.length && cells.length > 1) {
    const [lead, ...rest] = cells;
    const details = rest.map((value, index) => `${heads[index + 1]}: ${value}`).join(". ");
    return `${lead}. ${details}`;
  }
  if (cells.length === 2) return `${cells[0]}: ${cells[1]}`;
  return cells.join(". ");
}

function bindTable(table) {
  const rows = [...table.tBodies].flatMap((body) => [...body.rows]);
  if (!rows.length) return;
  const wrap = table.closest(".table-wrap") || table;
  const note = document.createElement("p");
  note.className = "table-selection";
  note.setAttribute("aria-live", "polite");
  wrap.insertAdjacentElement("afterend", note);

  const select = (row) => {
    for (const item of rows) {
      const selected = item === row;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-selected", selected ? "true" : "false");
    }
    note.textContent = summarize(table, row);
  };

  for (const row of rows) {
    row.tabIndex = 0;
    row.addEventListener("click", () => select(row));
    row.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (event.target.closest("a, button, input, select, textarea")) return;
      event.preventDefault();
      select(row);
    });
  }
  select(rows[0]);
}

document.querySelectorAll(".table-wrap table").forEach(bindTable);
