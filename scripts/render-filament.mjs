// Deterministic studio plate and matching depth field for the homepage sculpture.
// Run with node scripts/render-filament.mjs after changing the parametric surface.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const W = 1440, H = 1040, TAU = 2 * Math.PI;
const pixels = Buffer.alloc(W * H * 4);
const depth = new Float32Array(W * H).fill(-10);
const height = Buffer.alloc(W * H);
const { cos, sin, abs, max, min, exp, pow } = Math;
const clamp = (x) => max(0, min(1, x));
const unit = (v) => v.map(n => n / Math.hypot(...v));
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0);
const key = unit([-0.57,0.60,0.74]);
const strip = unit([0.78,-0.30,0.53]);

let direction = "fold";
function surface(t,s) {
  const angle = t * TAU;
  if (direction === "stream") {
    const travel = (t - 0.5) * 5.6;
    const span = 0.28 + 0.9 * abs(t - 0.44);
    return [travel, sin(travel * 1.15 + 0.2) * 0.89 + s * span + travel*0.22,
      cos(travel * 1.3 + s * 2.6) * 0.70 + s * 0.27];
  }
  if (direction === "orbit") {
    const r = 1.7 + 0.46*cos(s*2.1 + angle * 2);
    return [1.2*r*cos(angle), 0.61*r*sin(angle) + 0.48*s,
      0.83*sin(angle) + 0.25*sin(angle*3+s*2.3)];
  }
  const bend = 0.43 * sin(angle * 2 - 0.55);
  const twist = angle + 0.65 * sin(angle - 0.4) + 0.25;
  const pleat = 0.056 * sin(s*20 + angle * 4) + 0.036 * sin(s*41 - angle*3);
  const width = (0.88 + 0.22 * cos(2*angle)) * s;
  const radius = 1.55 + 0.26*cos(angle*3+0.3) + width*cos(twist) + pleat;
  const x = 1.24*radius*cos(angle);
  const y = radius*sin(angle)*0.82 + bend;
  const z = 0.70*sin(2*angle+0.65) + width*sin(twist) + pleat;
  return [x*cos(-0.34)-y*sin(-0.34), x*sin(-0.34)+y*cos(-0.34) + z*0.26,z-y*0.28];
}

function vertex(t,s) {
  const p = surface(t,s);
  const tangent = surface(t+0.0002,s).map((a,i)=>a-p[i]);
  const across = surface(t,s+0.0002).map((a,i)=>a-p[i]);
  let n = unit(cross(tangent,across));
  if(n[2]<0) n=n.map(v=>-v);
  const lit = max(0,dot(n,key));
  const rim = pow(max(0,dot(n,strip)),6);
  const shine = pow(lit,8)*0.77 + rim*0.26;
  return [W*0.49+p[0]*188,H*0.49-p[1]*188,p[2],t,s,lit,shine];
}

function raster(a,b,c) {
  const x0=max(0,Math.floor(min(a[0],b[0],c[0]))), x1=min(W-1,Math.ceil(max(a[0],b[0],c[0])));
  const y0=max(0,Math.floor(min(a[1],b[1],c[1]))), y1=min(H-1,Math.ceil(max(a[1],b[1],c[1])));
  const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if(abs(den)<0.000001) return;
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
    const u=((b[1]-c[1])*(x+0.5-c[0])+(c[0]-b[0])*(y+0.5-c[1]))/den;
    const v=((c[1]-a[1])*(x+0.5-c[0])+(a[0]-c[0])*(y+0.5-c[1]))/den;
    const w=1-u-v;
    if(min(u,v,w)<0) continue;
    const mix=i=>a[i]*u+b[i]*v+c[i]*w;
    const z=mix(2), index=y*W+x;
    if(z<depth[index]) continue;
    depth[index]=z;
    const t=mix(3)*TAU, s=mix(4), lit=mix(5), shine=mix(6);
    const filaments=s*51.0+0.39*sin(t*4+s*5)+0.18*sin(t*5-s*9);
    const line=pow(0.5+0.5*cos(filaments*TAU),2.4);
    const thread=0.60+0.4*cos(t*14+s*19);
    const ridge=pow(abs(s),25);
    const weft=pow(0.5+0.5*cos(t*172+s*5),12)*0.14;
    const falloff=clamp(0.73+z*0.14);
    const keyBand=exp(-pow((cos(t-0.72)-s*0.28)*3.0,2));
    const body=(0.16+lit*0.35+shine*0.63+keyBand*0.17)*falloff;
    const glint=(line*(0.61+0.99*shine+keyBand*0.62)*(0.76+0.24*thread)+ridge*0.34+weft*lit)*falloff;
    const pewter=clamp((lit-0.63)*2.8+keyBand*0.9);
    const i=index*4;
    pixels[i]=min(247,body*39+glint*(105+pewter*130));
    pixels[i+1]=min(251,body*94+glint*(218+pewter*23));
    pixels[i+2]=min(250,body*89+glint*(201+pewter*37));
    pixels[i+3]=255;
    height[index]=Math.round(255*clamp(0.48+z*0.24));
  }
}
function render(selected) {
  direction = selected;
  depth.fill(-10);
  pixels.fill(0);
  height.fill(0);
  let last;
  for(let i=0;i<=480;i++) {
    const row=Array.from({length:101},(_,j)=>vertex(i/480,j/50-1));
    if(last) for(let j=0;j<100;j++) {
      raster(last[j],row[j],row[j+1]);
      raster(last[j],row[j+1],last[j+1]);
    }
    last=row;
  }
}
await mkdir("public/art",{recursive:true});
render("fold");
await sharp(pixels,{raw:{width:W,height:H,channels:4}}).webp({quality:95,alphaQuality:100}).toFile("public/art/filament.webp");
await sharp(height,{raw:{width:W,height:H,channels:1}}).resize(720,520).png().toFile("public/art/filament-depth.png");
if (process.argv.includes("--concepts")) {
  const plates = [];
  for (const name of ["stream", "orbit", "fold"]) {
    render(name);
    const input = await sharp(pixels, {raw:{width:W,height:H,channels:4}})
      .resize(400, 289).png().toBuffer();
    plates.push({input, top:0, left:400*plates.length});
  }
  await mkdir("docs/design", {recursive:true});
  await sharp({create:{width:1200,height:289,channels:3,background:"#050809"}})
    .composite(plates).webp({quality:92}).toFile("docs/design/filament-directions.webp");
}
