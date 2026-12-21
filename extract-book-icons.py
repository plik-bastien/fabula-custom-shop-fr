"""Extract original small equipment images; never modify the source PDF."""
from pathlib import Path
from pypdf import PdfReader
from PIL import Image, ImageDraw
import json

root = Path(__file__).resolve().parents[2]
source = root / 'Fabula Ultima - livre de base.pdf'
out = Path(__file__).resolve().parent / 'assets' / 'book-icons'
out.mkdir(parents=True, exist_ok=True)
reader = PdfReader(source)
records = []
for number in [131, 132, 133, 134, 286, 287]:
    for item in reader.pages[number - 1].images:
        im = item.image
        if im.width > 100 or im.height > 100:
            continue
        name = f'page-{number}-{item.name.split(".")[0]}.png'
        im.save(out / name, 'PNG')
        records.append({'file': name, 'physicalPage': number, 'printedPage': number - 1, 'pdfImage': item.name})
(out / 'sources.json').write_text(json.dumps({'source': str(source), 'icons': records}, ensure_ascii=False, indent=2), encoding='utf-8')
# A labelled contact sheet for checking that the UI uses the corresponding icons.
sheet = Image.new('RGB', (800, ((len(records)+5)//6)*130), 'white')
draw = ImageDraw.Draw(sheet)
for i, record in enumerate(records):
    x, y = (i % 6)*133, (i//6)*130
    icon = Image.open(out / record['file']).convert('RGBA')
    sheet.paste(icon, (x+20, y+5), icon)
    draw.text((x+3, y+100), record['file'].replace('.png',''), fill='black')
sheet.save(root / 'tmp' / 'pdfs' / 'book-icons-contact.png')
print(f'{len(records)} original book icons extracted to {out}')
