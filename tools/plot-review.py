"""Scientific review plots of actual output arrays; Pillow supplies drawing only."""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[1]
output=root.parent/'source-review/generated'
output.mkdir(exist_ok=True)
arguments=sys.argv[1:]
source=root/'test-results/ecg-samples.json'
if '--input' in arguments:
    index=arguments.index('--input')
    source=Path(arguments[index+1]).resolve()
    arguments=arguments[:index]+arguments[index+2:]
records=json.loads(source.read_text(encoding='utf-8'))
full='--full' in arguments
requested=set(a for a in arguments if a!='--full')
if requested:
    records=[r for r in records if r['id'] in requested]
    assert {r['id'] for r in records}==requested
font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',18)
small=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',13)
order=['I','aVR','V1','V4','II','aVL','V2','V5','III','aVF','V3','V6']
for r in records:
    duration=r['duration'] if full else 3;fs=r['fs'];n=int(duration*fs)+1
    low=min(min(a[:n]) for a in r['samples'].values())
    high=max(max(a[:n]) for a in r['samples'].values())
    factor=1 if full else 1.5;px=100*factor;mv=40*factor
    height=max(110*factor,(high-low)*mv+30);width=duration*px
    cellw=int(width)+26;cellh=math.ceil(height)+66
    columns=2 if full else 4
    im=Image.new('RGB',(cellw*columns+32,cellh*(12//columns)+114),'#fffdf8');d=ImageDraw.Draw(im)
    d.text((16,10),r['label']+' · '+('Учебная модель' if r['generated'] else 'PTB-XL: оригинальная запись'),font=font,fill='#283e37')
    for i,lead in enumerate(order):
        col,row=i%columns,i//columns;x=16+col*cellw;y=55+row*cellh
        d.text((x+5,y),lead,font=font,fill='#315e54');y+=28
        baseline=y+high*mv+15+(height-((high-low)*mv+30))/2
        for k in range(int(duration/.04)+1):
            gx=x+k*.04*px
            d.line((gx,y,gx,y+height),fill='#cec1ad' if k%5==0 else '#eadfcd',width=1)
        start=math.floor((y-baseline)/(.1*mv));end=math.ceil((y+height-baseline)/(.1*mv))
        for k in range(start,end+1):
            gy=baseline+k*.1*mv
            if y<=gy<=y+height:d.line((x,gy,x+width,gy),fill='#cec1ad' if k%5==0 else '#eadfcd',width=1)
        a=r['samples'][lead];points=[(x+j/fs*px,baseline-a[j]*mv) for j in range(min(n,len(a)))]
        d.line(points,fill='#243b38',width=2)
        d.text((x,y+height+5),'0 с',font=small,fill='#837465');d.text((x+width-40,y+height+5),f'{duration:g} с',font=small,fill='#837465')
    d.text((16,im.height-25),'Шкала: малая клетка 0,04 с / 0,1 мВ. Отведения синхронны; амплитуды не нормированы.',font=small,fill='#69766e')
    im.save(output/(r['id']+('-all-10s' if full else '')+'.png'))
    # A long lead II is required to see AV relationships and whole-cycle pauses.
    duration=r['duration'];a=r['samples']['II'];px=150;mv=60
    low=min(a);high=max(a);height=max(175,(high-low)*mv+30)
    w=math.ceil(duration*px);h=math.ceil(height)+92
    long=Image.new('RGB',(w+40,h),'#fffdf8');draw=ImageDraw.Draw(long)
    draw.text((15,8),r['label']+' · II · '+str(duration)+' секунд',font=font,fill='#283e37')
    top=40;base=top+high*mv+15+(height-((high-low)*mv+30))/2
    for k in range(math.floor(duration/.04)+1):draw.line((20+k*.04*px,top,20+k*.04*px,top+height),fill='#cec1ad' if k%5==0 else '#eadfcd')
    for k in range(math.floor((top-base)/(.1*mv)),math.ceil((top+height-base)/(.1*mv))+1):
        y=base+k*.1*mv
        if top<=y<=top+height:draw.line((20,y,w+20,y),fill='#cec1ad' if k%5==0 else '#eadfcd')
    draw.line([(20+j/fs*px,base-v*mv) for j,v in enumerate(a)],fill='#243b38',width=2)
    draw.text((20,h-23),'0 с',font=small,fill='#69766e');draw.text((w-20,h-23),str(duration)+' с',font=small,fill='#69766e')
    long.save(output/(r['id']+'-II.png'))
print(f'Wrote {len(records)} 12-lead contact plots and model rhythm strips to {output}')
