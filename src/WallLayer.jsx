import React,{useLayoutEffect,useRef,useState} from 'react'
import {BrickWall,ArrowUpRight,ChevronDown,ChevronUp,LocateFixed,Map,Satellite,X} from 'lucide-react'
import {centuries,period,references,stageAt,visibleWalls} from './walls'

const levels={E2:'Registro arqueológico',E3:'Fuente gráfica o textual',E5:'Hipótesis'}
const colors={
  trace:'#ae3e18',remains:'#00684f',guess:'#805117',ditch:'#1164a1',
  same:'#00684f',changed:'#753c99',lost:'#b03919',added:'#075fa4'
}
const names={trace:'Documentado',remains:'Visible hoy',guess:'Hipótesis',ditch:'Foso'}
function keyLabels({first,second}){
  const short=n=>n===21?'hoy':'s. '+centuries[n-9]
  return second ? {same:'En ambos',changed:'Transformado',lost:'Solo '+short(first),added:'Solo '+short(second)} : names
}
function dash(item){
  if(item.level==='E5')return '9 7'
  if(item.type==='Foso')return '2 6'
  return ''
}

// Densificar en metros para seguir la superficie del MDT incluso en un encuadre oblicuo.
function sample(points){
  const result=[points[0]]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1], dx=points[i][0]-x, dy=points[i][1]-y
    const n=Math.ceil(Math.hypot(dx,dy)/5)
    for(let j=1;j<=n;j++)result.push([x+dx*j/n,y+dy*j/n])
  }
  return result
}

function Traces({overlay,items,opacity,select,selected}){
  const svg=useRef(null)
  useLayoutEffect(()=>{
    const elements=items.map(item=>[svg.current.querySelector('[data-id="'+item.id+'"]'),sample(item.points),item.label])
    overlay.current=(project,width,height)=>{
      const labels=[]
      const markers=elements.filter(([, ,label])=>label).map(([,points])=>project(...points[0])).filter(Boolean)
      for(const [group,points,label] of elements){
        if(label){
          const p=project(...points[0])
          group.style.display=p?'':'none'
          if(!p)continue
          const [x,y]=p
          group.setAttribute('transform','translate('+x+' '+y+')')
          const size=label.length*6.7+14
          const tag=group.querySelector('.wall-label')
          const inside=x>=0 && y>=0 && x<=width && y<=height
          let place
          if(inside){
            for(const [dx,dy] of [[0,-24],[0,24],[size/2+13,0],[-size/2-13,0]]){
              const left=x+dx-size/2,top=y+dy-11
              if(left<3 || left+size>width-3 || top<0 || top+22>height)continue
              if(markers.some(([a,b])=>a+10>left && a-10<left+size && b+10>top && b-10<top+22))continue
              if(labels.some(([a,b,w])=>left<a+w+3 && left+size+3>a && Math.abs(top-b)<25))continue
              labels.push([left,top,size])
              place='translate('+dx+' '+dy+')'
              break
            }
          }
          tag.style.display=place?'':'none'
          if(place)tag.setAttribute('transform',place)
        }else{
          let path='',move=true
          for(const pt of points){
            const p=project(...pt)
            if(!p){move=true;continue}
            path+=(move?'M':'L')+p[0].toFixed(1)+' '+p[1].toFixed(1)
            move=false
          }
          for(const line of group.children)line.setAttribute('d',path)
        }
      }
    }
    return ()=>{overlay.current=null}
  },[items,overlay])
  // Mantener el zoom bajo el puntero incluso sobre trazos y rótulos interactivos.
  useLayoutEffect(()=>{
    const layer=svg.current
    const zoom=e=>{
      e.preventDefault()
      layer.parentElement.querySelector('canvas').dispatchEvent(new WheelEvent('wheel',e))
    }
    layer.addEventListener('wheel',zoom,{passive:false})
    return ()=>layer.removeEventListener('wheel',zoom)
  },[])
  return <svg ref={svg} className="wall-svg" aria-label="Trazado histórico" style={{opacity:opacity/100,display:opacity?'':'none'}}>
    {items.map(item=>{
      const active=selected===item.id
      const color=colors[item.change||item.kind]
      const w=item.label?item.label.length*6.7+14:0
      return <g key={item.id} data-id={item.id} role="button" aria-label={item.name} tabIndex={0}
        onClick={()=>select(item.id)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(item.id)}}}>
        <title>{item.name}</title>
        {item.label?<>
          <circle r="8" fill={color} stroke={active?'#ffcf50':'white'} strokeWidth="3" strokeDasharray={item.level==='E5'?'4 2':''}/>
          <circle r="2" fill="white"/>
          <g className="wall-label">
            <rect x={-w/2} y="-11" width={w} height="22" rx="6" fill={active?'#ffcf50':'#fffdf4'}/>
            <text textAnchor="middle" y="4">{item.label}</text>
          </g>
        </>:<>
          <path stroke={active?'#ffcf50':'#fffdf3'} strokeWidth={active?10:7} strokeDasharray={dash(item)}/>
          <path stroke={color} strokeWidth={item.type==='Foso'?4.5:4} strokeDasharray={dash(item)}/>
          <path stroke="transparent" strokeWidth="15" className="wall-hit"/>
        </>}
      </g>
    })}
  </svg>
}

function Details({item,options,close,focus}){
  const {first,second}=options
  return <aside className="geo-info wall-info">
    <button className="close" aria-label="Cerrar ficha" onClick={close}><X/></button>
    <small>{item.id} · {item.type}</small>
    <h2>{item.name}</h2>
    {second&&<div className="wall-diff">{[first,second].map(n=><div key={n}><b>{period(n)}</b> · {stageAt(item,n)||'Fuera de la fase representada'}</div>)}</div>}
    <button className="focus-wall" onClick={focus}><LocateFixed/>Centrar en el mapa</button>
    <strong>{item.phase}</strong>
    <p>{item.note}</p>
    <dl><dt>Conservación</dt><dd>{item.status}</dd>
      <dt>Evidencia</dt><dd>{item.level} · {levels[item.level]}</dd>
      <dt>Incertidumbre de posición</dt><dd>{item.uncertainty}</dd>
    </dl>
    <h4>Fuentes y fecha del testimonio</h4>
    {item.refs.map(id=>{
      const [name,date,url,page]=references[id]
      return <a key={id} href={url+'#page='+page} target="_blank" rel="noreferrer"><span>{name}<br/><small>{date}</small></span><ArrowUpRight/></a>
    })}
  </aside>
}

export default function WallLayer({options,change,overlay,panel,setPanel,api}){
  const {first,second,street,opacity,alternative,guesses}=options
  const [fold,setFold]=useState(()=>window.innerHeight<705 || (window.innerWidth<900 && window.innerWidth/window.innerHeight>.65))
  const items=visibleWalls(options).sort((a,b)=>Number(!!a.label)-Number(!!b.label))
  const selected=items.find(item=>item.id===panel)
  const early=first<=11 || (second && second<=11)
  const choose=values=>{
    change(values)
    setPanel('')
  }
  function date(key){
    return <select aria-label={key==='first'?'Época':'Comparar con'} value={options[key]} onChange={e=>{
      const n=Number(e.target.value)
      const other=key==='first'?'second':'first'
      const next={[key]:n}
      if(options[other]===n)next[other]=options[key]
      if(n<=11)Object.assign(next,{guesses:true,alternative:'both'})
      choose(next)
    }}>{centuries.map((c,i)=><option key={c} value={9+i}>{period(9+i)}</option>)}</select>
  }
  return <>
    <Traces overlay={overlay} items={items} opacity={opacity} select={setPanel} selected={panel}/>
    <aside className={'wall-controls'+(fold?' folded':'')+(panel?' secondary':'')}>
      <button className="wall-heading" aria-expanded={!fold} onClick={()=>setFold(!fold)}>
        {fold?period(first)+(second?' / '+period(second):''):'Murallas de la ciudad'}{fold?<ChevronDown/>:<ChevronUp/>}
      </button>
      <button className="open-pilot" onClick={()=>location.hash='murallas-3d'}><BrickWall/>Muralla 3D · siglo XIV</button>
      {!fold&&<>
        <div className="wall-dates">
          {date('first')}
          {second? <>{date('second')}<button aria-label="Quitar comparación" onClick={()=>choose({second:0})}><X/></button></>:
            <button onClick={()=>choose({second:first===21?14:21})}>+ Comparar</button>}
        </div>
        {early?<select aria-label="Hipótesis de la medina" value={alternative} onChange={e=>choose({alternative:e.target.value})}>
          <option value="both">Medina · todas las propuestas</option>
          <option value="north">Medina · norte (IX–XI)</option>
          <option value="east" disabled={first!==10&&first!==11&&second!==10&&second!==11}>Medina · sureste (X–XI)</option>
        </select>:null}
        <div className="wall-legend">
          {Object.entries(keyLabels(options)).map(([key,name])=><span key={key}><i className={key} style={{color:colors[key]}}/>{name}</span>)}
        </div>
        {second>0&&<small>Rayas · hipótesis · Puntos · foso. Puede haber lagunas documentales.</small>}
        {early?<small>Se señalan áreas posibles de la medina. El perímetro sigue sin localizar.</small>:
          <label className="wall-check"><input type="checkbox" checked={guesses} onChange={e=>choose({guesses:e.target.checked})}/>Mostrar hipótesis</label>}
        <label className="wall-opacity">Opacidad<input type="range" min="0" max="100" value={opacity} onChange={e=>change({opacity:+e.target.value})}/><span>{opacity}%</span></label>
        <div className="geo-modes">
          <button aria-pressed={street} onClick={()=>change({street:true})}><Map/>Calles</button>
          <button aria-pressed={!street} onClick={()=>change({street:false})}><Satellite/>Ortofoto</button>
        </div>
        <select aria-label="Consultar ficha" value={selected?.id||''} onChange={e=>setPanel(e.target.value)}>
          <option value="">{items.length?'Explorar '+items.length+' fichas':'Sin elementos con estos filtros'}</option>
          {items.map(item=><option key={item.id} value={item.id}>{item.id} · {item.name}</option>)}
        </select>
      </>}
    </aside>
    {selected&&<Details key={panel} item={selected} options={options} focus={()=>{
      api.current.focus(selected.points)
      setPanel('')
      setFold(true)
    }} close={()=>setPanel('')}/>}
  </>
}
