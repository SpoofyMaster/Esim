"""Reads Badr/PATRIS's price workbook and writes its rows, unchanged, to data/price-list.source.json.
Usage: python3 -m pip install openpyxl && python3 scripts/xlsx_to_json.py data/<workbook>.xlsx
Then: pnpm --filter @bleusim/catalog build:prices (turns the rows into src/price-list.json)."""
import json, sys, pathlib
import openpyxl

src = pathlib.Path(sys.argv[1])
wb = openpyxl.load_workbook(src, data_only=True)

def table(sheet, header_row):
    ws = wb[sheet]
    hdr = [c for c in next(ws.iter_rows(min_row=header_row, max_row=header_row, values_only=True))]
    out = []
    for r in ws.iter_rows(min_row=header_row + 1, values_only=True):
        if not any(v is not None for v in r): continue
        out.append({h: v for h, v in zip(hdr, r) if h})
    return out

note = wb["Vue d'ensemble"]["A2"].value
data = {
    "workbook": src.name,
    "note": note,
    "offers": table("Prix du site (détail)", 4),
    "supplierMapping": table("Correspondance API", 4),
    "rules": [list(r) for r in wb["Règles pour le site"].iter_rows(min_row=3, values_only=True) if any(r)],
}
out = src.parent / "price-list.source.json"
out.write_text(json.dumps(data, ensure_ascii=False, indent=1, default=str))
print(f"{len(data['offers'])} offers, {len(data['supplierMapping'])} supplier rows → {out}")
