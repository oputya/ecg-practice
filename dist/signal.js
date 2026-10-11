// Source coordinates are the authority. Translation and uniform screen scale
// preserve intervals/amplitudes; fitting each lead's voltage would not.
export function signalGeometry(data, lead, layout) {
 const signal=data[lead], source=lead==='source', pad=source?0:12;
 const signals=layout==='single'||layout==='strip'||source?[signal]:Object.values(data);
 const width=Math.max(...signals.map(s=>s.box[2]));
 const above=Math.max(...signals.map(s=>s.baseline-s.box[1]));
 const below=Math.max(...signals.map(s=>s.box[1]+s.box[3]-s.baseline));
 const height=source?signal.box[3]:Math.max(80,above+below+pad*2);
 const baseline=source?0:pad+above+(height-(above+below+pad*2))/2;
 return {width:width+pad*2,height,offsetX:pad,offsetY:source?0:baseline-(signal.baseline-signal.box[1]),
  signalStart:pad,signalEnd:pad+signal.box[2],baseline};
}
export function gridSpacing(calibration) {
 return calibration?.pxPerSecond>0&&calibration?.pxPerMv>0?
  {x:calibration.pxPerSecond*.04,y:calibration.pxPerMv*.1}:null;
}
export function sourcePosition(point,signal,geometry) {
 return {x:point.x-geometry.offsetX+signal.box[0],y:point.y-geometry.offsetY+signal.box[1],lead:point.lead};
}
export function revealPosition(progress,signal,geometry,calibration,maxWidth) {
 return geometry.offsetX+(calibration?.pxPerSecond?Math.min(progress*maxWidth,signal.box[2]):progress*signal.box[2]);
}
