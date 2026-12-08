export type ProjectSeal = 'ocean' | 'dre' | 'cocoa' | 'lumi' | 'lazy';

const motifs: Record<ProjectSeal, string> = {
  // Tide and a compass point.
  ocean: 'M-52 49 Q-39 34 -24 49T3 49T29 49T55 49 M-42 61Q-30 54 -17 61T8 61T34 61 M0 -69L7 -59L0 -50L-7 -59Z',
  // Five traces meeting on the public-evidence network.
  dre: 'M0 -68L-31 -52 M0 -68L31 -52 M-41 47L-20 62L20 62L41 47 M-20 62L0 48L20 62 M-31 -52H-23 M23 -52H31',
  // Arithmetic and an open book.
  cocoa: 'M-37 -65V-46 M-46.5 -55.5H-27.5 M28 -62L41 -49 M41 -62L28 -49 M0 52Q-21 39 -46 43V59Q-20 56 0 68Q20 56 46 59V43Q21 39 0 52V68',
  // A camera's viewfinder and a hanger.
  lumi: 'M-19 -65H19 M-11 -55H11 M-66 -24V-37H-53 M53 -37H66V-24 M-66 20V33H-53 M53 33H66V20 M0 54V50Q8 47 5 43Q1 39 -4 43 M0 54L-27 66H27Z',
  // Notes connected into a workflow.
  lazy: 'M-13 -69H13V-48H-13Z M-8 -63H8M-8 -57H4 M-59 29V46H-36L-22 60H22L36 46H59V29 M-22 60V70M22 60V70',
};

const nodes: Partial<Record<ProjectSeal, [number,number][]>> = {
  dre: [[0,-68],[-31,-52],[31,-52],[-41,47],[-20,62],[20,62],[41,47],[0,48]],
  lazy: [[-59,29],[59,29],[-22,70],[22,70]],
};

export function drawProjectSeal(
  ctx:CanvasRenderingContext2D, badge:ProjectSeal, glyph:string, color:string, roundY:number,
) {
  ctx.save();
  ctx.translate(192,226);ctx.scale(1,roundY);
  ctx.strokeStyle=color;ctx.fillStyle=color;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.lineWidth=4.15;
  ctx.beginPath();ctx.arc(0,0,88,0,Math.PI*2);ctx.stroke();

  // This open dotted edge and the ornament never fill the artwork's backing.
  ctx.globalAlpha=.66;ctx.lineWidth=1.35;ctx.setLineDash([2,7]);
  ctx.beginPath();ctx.arc(0,0,101,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalAlpha=.87;ctx.lineWidth=2.2;
  ctx.stroke(new Path2D(motifs[badge]));
  for(const [x,y] of nodes[badge]??[]){
    ctx.beginPath();ctx.arc(x,y,2.7,0,Math.PI*2);ctx.fill();
  }

  ctx.globalAlpha=1;
  ctx.font='bold 77px "Noto Serif CJK TC","Songti TC",serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(glyph,0,0);
  ctx.restore();
}
