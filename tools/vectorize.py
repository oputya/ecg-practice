"""Transfer the source ink as exact SVG outlines, without inventing a signal.

Unlike one-value-per-column extraction, this preserves steep QRS strokes,
notches, and overlapping strokes. Every contour follows selected source pixels.
"""
from pathlib import Path
from collections import defaultdict, deque
import argparse
import json
import numpy as np
from PIL import Image, ImageDraw

HERE=Path(__file__).resolve().parent
CONFIG=json.loads((HERE/'trace-specs.json').read_text(encoding='utf-8'))
BASELINES=CONFIG['baselines']

def outline(mask):
    # Clockwise edges around foreground pixels; shared edges are omitted.
    # At diagonal junctions, prefer a right turn to keep contours separate.
    edges=defaultdict(list)
    h,w=mask.shape
    for y,x in zip(*np.nonzero(mask)):
        x,y=int(x),int(y)
        if y==0 or not mask[y-1,x]: edges[(x,y)].append((x+1,y))
        if x==w-1 or not mask[y,x+1]: edges[(x+1,y)].append((x+1,y+1))
        if y==h-1 or not mask[y+1,x]: edges[(x+1,y+1)].append((x,y+1))
        if x==0 or not mask[y,x-1]: edges[(x,y+1)].append((x,y))
    contours=[]
    dirs={(1,0):0,(0,1):1,(-1,0):2,(0,-1):3}
    while edges:
        start=next(iter(edges)); current=start; loop=[start]; previous=None
        while True:
            candidates=edges[current]
            if previous is None: nxt=candidates[0]
            else:
                direction=dirs[(current[0]-previous[0],current[1]-previous[1])]
                def priority(p):
                    turn=(dirs[(p[0]-current[0],p[1]-current[1])]-direction)%4
                    return {1:0,0:1,3:2,2:3}[turn]
                nxt=min(candidates,key=priority)
            candidates.remove(nxt)
            if not candidates: del edges[current]
            previous,current=current,nxt
            if current==start: break
            loop.append(current)
        # Merge collinear edges only. No geometric approximation.
        corners=[]
        for i,p in enumerate(loop):
            a,b=loop[i-1],loop[(i+1)%len(loop)]
            if (p[0]-a[0],p[1]-a[1])!=(b[0]-p[0],b[1]-p[1]): corners.append(p)
        if len(corners)>=3: contours.append(corners)
    return contours

def encode(contours):
    return ' '.join('M'+ ' L'.join(f'{x},{y}' for x,y in c)+' Z' for c in contours)

def mask_for(image,box,filename,lead=None):
    x,y,w,h=box
    rgb=np.asarray(image.crop((x,y,x+w,y+h)),dtype=np.int16)
    r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    mask=(rgb.max(2)<165)&(rgb.max(2)-rgb.min(2)<60)
    if filename=='record-00.png':
        mask=(rgb.max(2)<180)&(rgb.max(2)-rgb.min(2)<85)&(r-g<10)
    elif filename=='record-02.jpg':
        mask=(rgb.max(2)<180)&(rgb.min(2)<100)&(rgb.max(2)-rgb.min(2)<100)
    elif filename=='record-lvh-murashko-7-10.png':
        mask=((rgb.max(2)<165)&(rgb.max(2)-rgb.min(2)<60)&(r-g<25))|((rgb.max(2)<200)&(rgb.min(2)<125)&(rgb.max(2)-rgb.min(2)<100)&(r-g<75))
    elif filename!='record-08.png': mask &= r-g<25
    masks=CONFIG['masks'].get(filename,[])+CONFIG.get('leadMasks',{}).get(filename,{}).get(lead,[])
    for a,c,b,d in masks:
        mask[max(0,c-y):max(0,min(h,d-y)),max(0,a-x):max(0,min(w,b-x))]=False
    # Source-specific annotation fragments can have a separately reviewed size
    # cutoff. No closing, thinning, smoothing, interpolation or fitting is used.
    minimum=CONFIG.get('componentMinimum',{}).get(filename,4)
    seen=np.zeros_like(mask)
    for yy,xx in zip(*np.nonzero(mask)):
        if seen[yy,xx]: continue
        todo=deque([(yy,xx)]);seen[yy,xx]=True;pixels=[]
        while todo:
            py,px=todo.popleft();pixels.append((py,px))
            for dy in (-1,0,1):
                for dx in (-1,0,1):
                    ny,nx=py+dy,px+dx
                    if 0<=ny<h and 0<=nx<w and mask[ny,nx] and not seen[ny,nx]:
                        seen[ny,nx]=True;todo.append((ny,nx))
        if len(pixels)<minimum:
            for py,px in pixels: mask[py,px]=False
    return mask

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--originals',type=Path,default=HERE.parent.parent/'source-review/ecg-originals')
    parser.add_argument('--output',type=Path,default=HERE.parent/'dist/traces.js')
    parser.add_argument('--review',type=Path,default=HERE.parent.parent/'source-review/review-contours')
    args=parser.parse_args()
    result={}
    review=args.review; review.mkdir(parents=True,exist_ok=True)
    for rid,(filename,leads) in CONFIG['records'].items():
        image=Image.open(args.originals/filename).convert('RGB')
        result[rid]={}
        rowheight=680 if rid=='ecg-03' else 150
        sheet=Image.new('RGB',(1050,len(leads)*rowheight),'#fffdf8')
        draw=ImageDraw.Draw(sheet)
        for i,(lead,box) in enumerate(leads.items()):
            x,y,w,h=box
            mask=mask_for(image,box,filename,lead)
            if lead!='source':
                occupied=np.nonzero(np.any(mask,axis=0))[0]
                left,right=int(occupied[0]),int(occupied[-1])+1
                mask=mask[:,left:right]
                x+=left;w=right-left;box=[x,y,w,h]
            contours=outline(mask)
            if not contours: raise ValueError((rid,lead,'no ink'))
            result[rid][lead]={'box':box,'outline':encode(contours),
                              'baseline':BASELINES.get(rid,{}).get(lead,float(np.median(np.nonzero(mask)[0]))+y),
                              'inkPixels':int(mask.sum())}
            if lead=='source':
                result[rid][lead]['labels']=[[name,px-x,py-y] for name,px,py in CONFIG.get('labels',{}).get(rid,[])]
            scale=min(2,470/w,(rowheight-25)/h)
            size=(round(w*scale),round(h*scale))
            top=i*rowheight+20
            sheet.paste(image.crop((x,y,x+w,y+h)).resize(size),(40,top))
            vector=Image.new('RGB',(w,h),'#fffdf8')
            vector.putdata([((52,47,41) if p else (255,253,248)) for p in mask.flatten()])
            sheet.paste(vector.resize(size),(565,top))
            draw.text((5,top),lead,fill='black')
            draw.text((40,i*rowheight+3),'Source',fill='black')
            draw.text((565,i*rowheight+3),'Exact ink outline (same scale)',fill='black')
        sheet.save(review/f'{rid}.png')
    args.output.write_text('export const traces='+json.dumps(result,separators=(',',':'))+';\n',encoding='utf-8')
    print({rid:{lead:s['inkPixels'] for lead,s in ls.items()} for rid,ls in result.items()})

if __name__=='__main__': main()
