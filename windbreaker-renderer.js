import {PRINT_KEYS} from './renderer.js?v=24p3';
import {OUTERWEAR,normalizeOuterwearState,renderOuterwearPixels,outerwearAsset,outerwearSelectionAt} from './outerwear-renderer.js?v=20';
import {JACKET_PATTERNS,isJacketPattern} from './jacket-patterns.js?v=24p3';
export const WINDBREAKER_DEFAULTS=Object.freeze({...OUTERWEAR.windbreaker.defaults,print:'#191d24',printSecondary:'#262626',printTertiary:'#9b9424',printFourth:'#fffcdb',printFifth:'#d9dadb',mode:'inserts',pattern:'original'});
export function normalizeWindbreakerState(value){
  const result={...WINDBREAKER_DEFAULTS,...normalizeOuterwearState('windbreaker',value)};
  for(const key of PRINT_KEYS)if(/^#[0-9a-f]{6}$/i.test(value?.[key]||''))result[key]=value[key].toLowerCase();
  if(['inserts','print'].includes(value?.mode))result.mode=value.mode;
  if(isJacketPattern(value?.pattern))result.pattern=value.pattern;
  return result;
}
export function applyWindbreakerReferenceColors(value){
  const state=normalizeWindbreakerState(value),preset=state.pattern==='original'?{base:'#ffffff',colors:['#c2c2c2']}:JACKET_PATTERNS.find(p=>p.id===state.pattern);
  if(preset?.colors){state.main=preset.base;preset.colors.forEach((color,i)=>state[PRINT_KEYS[i]]=color);}
  return state;
}
export const windbreakerAsset=(name,options)=>outerwearAsset('windbreaker',name,options);
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const byte=v=>Math.max(0,Math.min(255,Math.round(v)));
function isLogo(p,width){
  const x=p/4%width*1152/width,y=Math.floor(p/4/width)*1152/width;
  return x>=216&&x<294&&y>=326&&y<354;
}
export function renderWindbreakerPixels(source,materials,value,output=new Uint8ClampedArray(source.length),lighting,pattern=null,width=1152,printLighting=lighting){
  const state=normalizeWindbreakerState(value);
  if(state.mode==='inserts')return renderOuterwearPixels('windbreaker',source,materials,state,output,lighting);
  const main=rgb(state.main),logoColor=rgb(state.inserts),inks=PRINT_KEYS.map(key=>rgb(state[key]));
  output.set(source);
  for(let p=0;p<source.length;p+=4){
    const a=materials[p]/255,b=materials[p+1]/255,weight=Math.min(1,a+b);if(!weight)continue;
    const logo=b&&isLogo(p,width)?b:0,fabric=a+b-logo,shade=printLighting[p]/235;
    const w0=pattern?pattern.data[p]/255:0,w1=pattern?pattern.data[p+1]/255:0,w2=pattern?pattern.data[p+2]/255:0,w3=(pattern?.extra?.[p]||0)/255,w4=(pattern?.extra?.[p+1]||0)/255,sum=w0+w1+w2+w3+w4,base=Math.max(0,1-sum),inkScale=1/Math.max(1,sum);
    for(let k=0;k<3;k++){
      const color=main[k]*base+(inks[0][k]*w0+inks[1][k]*w1+inks[2][k]*w2+inks[3][k]*w3+inks[4][k]*w4)*inkScale;
      output[p+k]=byte(source[p+k]*(1-weight)+(color*fabric+logoColor[k]*logo)*shade);
    }
  }
  return output;
}
export function windbreakerSelectionAt(materials,width,height,x,y,value=null,pattern=null){
  if(x<0||y<0||x>=width||y>=height)return null;
  const state=normalizeWindbreakerState(value);
  if(state.mode==='inserts')return outerwearSelectionAt('windbreaker',materials,width,height,x,y);
  const p=(Math.floor(y)*width+Math.floor(x))*4;if(Math.max(materials[p],materials[p+1])<64)return null;
  if(isLogo(p,width)&&materials[p+1]>materials[p])return 'inserts';
  if(pattern){const values=[pattern.data[p],pattern.data[p+1],pattern.data[p+2],pattern.extra?.[p]||0,pattern.extra?.[p+1]||0],max=Math.max(...values);if(max>110)return PRINT_KEYS[values.indexOf(max)];}
  return 'main';
}
// Reproject the clean material panels, never the football photograph or its marks.
// A uniform scale covers the longer windbreaker and hood without stretching the motif.
export function mapWindbreakerPattern(data,sourceWidth,sourceHeight,width,height){
  const output=new Uint8ClampedArray(width*height*4);
  const views=[{source:[54,54,561,632],target:[90,42,577,739]},{source:[574,54,1043,632],target:[581,73,1067,746]}];
  for(const {source:s,target:t}of views){
    const scale=Math.min((s[2]-s[0])/(t[2]-t[0]),(s[3]-s[1])/(t[3]-t[1])),scx=(s[0]+s[2])/2,scy=(s[1]+s[3])/2,tcx=(t[0]+t[2])/2,tcy=(t[1]+t[3])/2;
    const left=Math.max(0,Math.floor(t[0]*width/1152)),right=Math.min(width,Math.ceil(t[2]*width/1152)),top=Math.max(0,Math.floor(t[1]*height/1536)),bottom=Math.min(height,Math.ceil(t[3]*height/1536));
    const x0=new Uint32Array(right-left),x1=new Uint32Array(right-left),wx=new Float32Array(right-left);
    for(let x=left;x<right;x++){
      const sx=Math.max(s[0]*sourceWidth/1086,Math.min(s[2]*sourceWidth/1086-1,(scx+((x+.5)*1152/width-tcx)*scale)*sourceWidth/1086-.5));
      x0[x-left]=Math.floor(sx)*4;x1[x-left]=Math.min(sourceWidth-1,Math.floor(sx)+1)*4;wx[x-left]=sx-Math.floor(sx);
    }
    for(let y=top;y<bottom;y++){
      const sy=Math.max(s[1]*sourceHeight/1448,Math.min(s[3]*sourceHeight/1448-1,(scy+((y+.5)*1536/height-tcy)*scale)*sourceHeight/1448-.5)),y0=Math.floor(sy)*sourceWidth*4,y1=Math.min(sourceHeight-1,Math.floor(sy)+1)*sourceWidth*4,wy=sy-Math.floor(sy);
      for(let x=left;x<right;x++){
        const i=x-left,p=(y*width+x)*4,a=y0+x0[i],b=y0+x1[i],c=y1+x0[i],d=y1+x1[i];
        for(let k=0;k<3;k++){const upper=data[a+k]+(data[b+k]-data[a+k])*wx[i],lower=data[c+k]+(data[d+k]-data[c+k])*wx[i];output[p+k]=upper+(lower-upper)*wy;}
        output[p+3]=255;
      }
    }
  }
  return output;
}
