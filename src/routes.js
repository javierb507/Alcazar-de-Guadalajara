import {stops} from './tour.js'
import {defaults} from './palace.js'

export const mapDefaults={mode:'compare',split:50,fit:0,mix:50,sector:false,street:false,buildings:true,walk:8,showWall:true,proposals:true,traces:true,contours:false,first:14,second:0,guesses:true,alternative:'both',opacity:100}
const pages=['maqueta','mapa','murallas','murallas-3d','tour']
const phases={xiii:'XIII',restos:'Restos'}
const mapModes={murallas:'walls','murallas-3d':'rampart'}
const viewIds=['air','pool','gate','valley','plan','1565','walk']
const namedStops=['ring','market','bejanque','postigo','madrid','feria','royal','east','bernardas','west','corner','walkway','front']
const bounds={torre:[15,21],galeria:[4.4,5.2],cubierta:[1.8,3.4],cut:[.4,23],sun:[-3.14,3.14],split:[0,100],mix:[0,100],fit:[0,1],walk:[6,11],first:[9,21],second:[9,21],opacity:[0,100]}
const modelDefaults={phase:'XIV',view:'air',cut:23,sun:.93,paint:false,measuring:false}
const mapBase=page=>({...mapDefaults,mode:mapModes[page]||'compare',street:page==='murallas',buildings:page!=='murallas-3d'})

export function readRoute(hash){
 const [path,query]=hash.replace(/^#/,'').split('?')
 const [name,slug]=path.split('/')
 const page=pages.includes(name)?name:name==='sector'?'mapa':'maqueta'
 const q=new URLSearchParams(query)
 const oneOf=(key,values,base)=>values.includes(q.get(key))?q.get(key):base
 function read(base){
   const out={...base}
   for(const [key,value] of Object.entries(base)){
     if(!q.has(key))continue
     const n=Number(q.get(key))
     if(typeof value==='boolean')out[key]=q.get(key)==='1'
     if(bounds[key]&&n>=bounds[key][0]&&n<=bounds[key][1]&&(!['first','second','fit'].includes(key)||Number.isInteger(n)))out[key]=n
   }
   return out
 }
 if(page==='tour')return {page,step:Math.max(0,stops.findIndex(s=>s.id===slug)),params:defaults}
 const params=read(defaults)
 const raw=q.get('cam')?.split(',').map(Number)
 const valid=raw?.every(n=>Number.isFinite(n)&&Math.abs(n)<10000)
 const panel=q.get('panel')||''
 if(page==='maqueta'){
   const model=read(modelDefaults)
   model.phase=Object.hasOwn(phases,name)?phases[name]:'XIV'
   model.view=name==='1565'?'1565':oneOf('view',viewIds,phases[name]?'plan':'air')
   if(model.view==='1565')model.phase='XIV'
   const cam=valid&&raw.length===7&&raw[6]>=10&&raw[6]<=135?raw:null
   return {page,params,model,cam,pin:Number(oneOf('pin',['1','2','3','4','5'],'4')),part:q.get('part'),panel:['sources','settings'].includes(panel)?panel:''}
 }
 const options=read(mapBase(page))
 if(page==='mapa')options.mode=oneOf('mode',['compare','now','then','overlay'],'compare')
 options.alternative=oneOf('alternative',['both','north','east'],'both')
 if(options.second===options.first)options.second=0
 if(name==='sector')Object.assign(options,{mode:'now',sector:true,buildings:false})
 const cam=valid&&raw.length===6&&raw[2]>0&&raw[4]>=0&&raw[4]<=90?raw:null
 const panels=['layers','info',...(page==='murallas-3d'?['pilot']:[]),...(page==='mapa'?['control','sector']:[])]
 return {page,params,options,cam,stop:oneOf('stop',namedStops,'ring'),
   panel:name==='sector'?'sector':panels.includes(panel)||page==='murallas'&&/^[A-Z]\d\d$/.test(panel)?panel:''}
}

export function linkFor({page,step,params,model,options,cam,panel,part,stop,pin}){
 if(page==='tour')return '#tour/'+stops[step].id
 const q=new URLSearchParams()
 const put=(values,base)=>{
   for(const key of Object.keys(base)){
     const v=values?.[key]
     if(v!=null&&v!==base[key])q.set(key,typeof v==='boolean'?Number(v):v)
   }
 }
 put(params,defaults)
 let name=page
 if(model){
   name=model.view==='1565'?'1565':model.phase==='XIII'?'xiii':model.phase==='Restos'?'restos':page
   put(model,{...modelDefaults,phase:model.phase,view:name==='1565'?'1565':name==='maqueta'?'air':'plan'})
   if(part)q.set('part',part)
   if(model.view==='1565'&&pin&&pin!==4)q.set('pin',pin)
 }else{
   put(options,mapBase(page))
   if(page==='murallas-3d'&&stop&&stop!=='ring')q.set('stop',stop)
 }
 if(panel)q.set('panel',panel)
 if(cam)q.set('cam',cam.map(n=>+n.toFixed(5)).join(','))
 return '#'+name+(q.size?'?'+q:'')
}
