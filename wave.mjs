export function draw(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio
 canvas.width=w*d;canvas.height=h*d
 const ctx=canvas.getContext('2d')
 ctx.scale(d,d)
 ctx.fillStyle='#bafa59'
 for(let row=0;row<62;row++){
  const t=row/62
  for(let x=w*.36;x<w;x+=4){
   const u=(x/w-.36)/.64
   const y=h*(.5+.3*(t-.5)+.2*Math.sin(9*u+3*t)+.09*Math.sin(16*u-4*t))
   ctx.globalAlpha=Math.max(0,Math.sin(u*Math.PI)**.6*(.18+.8*(1-t)) *Math.min(1,u*3))
   ctx.beginPath();ctx.arc(x,y,1.1-.46*t,0,7);ctx.fill()
  }
 }
}
