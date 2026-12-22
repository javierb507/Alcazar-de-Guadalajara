// Intersección de cada sólido con y = nivel. Los tramos impares de superficies
// abiertas (p. ej. faldones de teja) no forman un área seccionada.
export function section(group,level,emit){
 const y=level+1e-5
 for(const mesh of group.children){
   const {attributes:{position:p},pieces,boundingBox:b}=mesh.geometry
   if(!pieces||b.max.y<y||b.min.y>=y)continue
   let start=0
   for(const count of pieces){
     const end=start+count,edges=[],breaks=new Set()
     for(let i=start;i<end;i+=3){
       let a
       for(let j=0;j<3;j++){
         const k=i+j,l=i+(j+1)%3,u=p.getY(k),v=p.getY(l)
         if((u<y)===(v<y))continue
         const t=(y-u)/(v-u)
         const x=p.getX(k)*(1-t)+p.getX(l)*t,z=p.getZ(k)*(1-t)+p.getZ(l)*t
         if(!a)a=[x,z]
         else if(Math.abs(z-a[1])>1e-8){
           const [x0,z0]=a,dx=(x-x0)/(z-z0)
           breaks.add(z0);breaks.add(z)
           edges.push({min:Math.min(z0,z),max:Math.max(z0,z),at:w=>x0+(w-z0)*dx})
         }
       }
     }
     start=end
     const zs=[...breaks].sort((a,b)=>a-b)
     for(let i=1;i<zs.length;i++){
       const z=zs[i-1],w=zs[i],m=(z+w)/2
       if(w-z<1e-7)continue
       const lines=edges.filter(e=>e.min<=m&&e.max>m).sort((a,b)=>a.at(m)-b.at(m))
       if(lines.length%2)continue
       for(let j=0;j<lines.length;j+=2){
         const a=lines[j],b=lines[j+1]
         emit(a.at(z),z,a.at(w),w,b.at(w),w,b.at(z),z)
       }
     }
   }
 }
}
