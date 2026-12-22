import {existsSync} from 'node:fs'
import {defineConfig} from 'vite'

export default defineConfig({
  define: {
    __NAVARRO_PDF__: JSON.stringify(existsSync('public/documentos/NP.pdf')
      ? './documentos/NP.pdf'
      : 'https://digital.csic.es/bitstream/10261/13079/1/alcazar_guadalajara__navarro_palazon.pdf')
  },
  build:{rollupOptions:{output:{
    manualChunks(id){
      if(id.endsWith('/three/build/three.core.js'))return 'three-core'
      if(id.endsWith('/three/build/three.module.js'))return 'three-webgl'
      if(/node_modules\/(react|react-dom|scheduler)\//.test(id))return 'react'
    }
  }}}
})
