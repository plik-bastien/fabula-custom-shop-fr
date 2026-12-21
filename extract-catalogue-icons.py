"""Extract original equipment sprites and map them by their position in each table.
Read-only PDF access. Pixel data and transparency are preserved, without redraws.
"""
from pathlib import Path
from collections import defaultdict
from pypdf import PdfReader
from PIL import Image, ImageDraw, ImageFont
import json, math

base = Path(__file__).resolve().parent
root = base.parents[1]
catalogue = json.loads((base / 'data/equipements.json').read_text(encoding='utf-8'))
out = base / 'assets/catalogue-icons'
out.mkdir(parents=True, exist_ok=True)
review = root / 'tmp/pdfs/catalogue-icons'
review.mkdir(parents=True, exist_ok=True)
groups = defaultdict(list)
for item in catalogue['items']:
    groups[(item['source']['id'], item['source']['physicalPage'])].append(item)
readers = {}
records = []
manual_rows = {131:[0,1,2,3,4,5,6,8], 132:[0,1,2,3,5,6,7,8,9,10],133:list(range(1,9)),134:[0,1]}
extras = {131:[(7,'Arme improvisée (corps à corps)','weapon'),(9,'Main nue','weapon')],132:[(4,'Arme improvisée (distance)','weapon')],133:[(0,'Aucune armure','armor')]}
for (source, number), items in groups.items():
    if source not in readers:
        readers[source] = PdfReader(root / items[0]['source']['file'])
    page = readers[source].pages[number-1]
    positions = defaultdict(list)
    def visit(op,args,cm,tm):
        if op == b'Do' and 15 <= math.hypot(float(cm[0]),float(cm[1])) <= 35 and 15 <= math.hypot(float(cm[2]),float(cm[3])) <= 35:
            a,b,c,d,e,f=map(float,cm)
            positions[str(args[0])].append((e+(a+c)/2,f+(b+d)/2,(a,b,c,d)))
    page.extract_text(visitor_operand_before=visit)
    sprites = []
    for key in page.images.keys():
        image = page.images[key]
        if not (16 <= image.image.width <= 100 and 16 <= image.image.height <= 100):
            continue
        name = key if isinstance(key,str) else key[-1]
        found = positions[str(name)]
        if len(found) != 1:
            raise ValueError(f'{source} {number} {key}: ambiguous positions {found}')
        x,y,matrix = found[0]
        im=image.image.convert('RGBA')
        a,b,c,d=matrix
        transform=None
        if abs(a)<.01:
            transform=Image.Transpose.TRANSPOSE if b<0 and c<0 else Image.Transpose.TRANSVERSE if b>0 and c>0 else Image.Transpose.ROTATE_270 if b<0 else Image.Transpose.ROTATE_90
        elif a<0 and d<0: transform=Image.Transpose.ROTATE_180
        elif a<0: transform=Image.Transpose.FLIP_LEFT_RIGHT
        elif d<0: transform=Image.Transpose.FLIP_TOP_BOTTOM
        if transform is not None: im=im.transpose(transform)
        sprites.append({'image':im,'name':str(key),'x':x,'y':y})
    sprites.sort(key=lambda i:(-i['y'],i['x']))
    # Calibre instantané is drawn as two overlapping sprites (case + handgun).
    # Preserve the combined illustration instead of assigning the gun to the next item.
    if source=='S02' and number in (120,121):
        at=2 if number==120 else 0
        first,second=sprites[at:at+2]
        scale=44/20.9
        dx=round((second['x']-first['x'])*scale)
        dy=round((first['y']-second['y'])*scale)
        left,top=min(0,dx),min(0,dy)
        combined=Image.new('RGBA',(44+abs(dx),44+abs(dy)))
        combined.alpha_composite(first['image'],(-left,-top))
        combined.alpha_composite(second['image'],(dx-left,dy-top))
        sprites=sprites[:at]+[{**first,'image':combined,'name':first['name']+' + '+second['name']}]+sprites[at+2:]
    indices = manual_rows[number] if source=='S15' and number in manual_rows else list(range(len(sprites)))
    if len(indices) != len(items):
        raise ValueError(f'{source} {number}: {len(sprites)} sprites vs {len(items)} items; check the page')
    pairs = [(items[i], sprites[index]) for i,index in enumerate(indices)]
    if source=='S15':
        for index,name,kind in extras.get(number,[]):
            pairs.append(({'id':f's15-{number}-extra-{index}','name':name,'type':kind,'source':items[0]['source']},sprites[index]))
    sheet = Image.new('RGB',(960,math.ceil(len(pairs)/4)*160),'#f8f6ee')
    draw = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf',13)
    except OSError: font = ImageFont.load_default()
    for index,(item,sprite) in enumerate(pairs):
        # Reuse the existing ids for the basic models; they are already saved in users' configs.
        icon_id = item.get('base') if item.get('rarity')=='base' else 'book-'+item['id']
        if source=='S15' and number==286: icon_id='accessoire' if index==0 else f'accessoire-{index}'
        if source=='S15' and number==287: icon_id=f'bijou-{index}'
        filename = item['id']+'.png'
        sprite['image'].save(out / filename,optimize=True)
        kind = item['type']
        if kind=='module':
            kind = 'weapon' if item.get('attrs') else 'shield'
        record = {'id':icon_id,'itemId':item['id'],'name':item['name'],'type':kind,'types':[kind],
                  'source':source,'page':item['source']['printedPage'],'physicalPage':number,
                  'file':filename,'pdfImage':sprite['name'],'x':sprite['x'],'y':sprite['y']}
        if item['type']=='module' and not item.get('attrs'):
            record['types'].append('accessory')
        records.append(record)
        x,y = index%4*240,index//4*160
        thumb=sprite['image'].resize((88,88),Image.Resampling.NEAREST)
        sheet.paste(thumb,(x+76,y+4),thumb)
        # Keep names readable while checking table-to-icon associations.
        words=item['name'].split(); lines=['']
        for word in words:
            candidate=(lines[-1]+' '+word).strip()
            if draw.textlength(candidate,font=font)>226: lines.append(word)
            else: lines[-1]=candidate
        draw.text((x+7,y+97),'\n'.join(lines),font=font,fill='#173e32')
        draw.text((x+7,y+141),item['id'],font=font,fill='#617164')
    sheet.save(review / f'{source}-{number}.png')
    print(f'{source} PDF {number}: {len(pairs)} sprites assigned')
(out / 'manifest.json').write_text(json.dumps({'version':1,'icons':records},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(records)} original sprites extracted, including {len(catalogue["items"])} catalogue matches.')
