// node source/prueba_callesSinSalida.mjs
// Los carros no se meten a calles sin salida (p. ej. Calle 57J Sur): si el
// tramo que eligen desemboca en un nodo sin salida legal, se descarta
// mientras haya otra salida. Antes se quedaban quietos al final del tramo.
import {cierre,tocaSolido,esperaPaso} from '../dist/calzadaCerrada.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {numeroCarriles} from '../dist/demarcacion.js'
import {pasoDeRuta} from '../dist/desniveles.js'
import {offsetPuente} from '../dist/viaductos.js'
import {offset94} from '../dist/hundido.js'
import {viasTransito94} from '../dist/sentidos94.js'
import {preparar} from './prueba_carga.mjs'

const codigo=readFileSync(new URL('../dist/transito.js',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
// El archivo de transito se evalua con sus dependencias en el ambito, igual que en el resto de pruebas de trafico.
const {cargar}=await preparar()
const {abrir}=await cargar('ciudad'),datos=[]
for(const id of ['-29_54','-28_54','-32_52','-33_52','-29_53','-28_53','-30_54','-31_53']){
 try{datos.push(abrir(JSON.parse(gunzipSync(readFileSync(new URL('../dist/ciudad/urbana/'+id+'.bin',import.meta.url)))),id))}catch{}
}
const traffic=[]
const deps={cierre,tocaSolido,esperaPaso,pasoDeRuta,offsetPuente,offset94,traffic,cars:[],numeroCarriles,viasTransito94,
 ubicarAuto:(q,x,z,a)=>Object.assign(q,{x,z,a,nivel:0}),enCarrilTM:()=>false,cabeAuto:()=>false,
 ambulancias:[],darTurnos(){},acabarTurno(){},reiniciarTurnos(){},permiteParqueoEnDosSentidos:()=>false,moveTraffic(){},mostrarAutos(){}}
const red=new Function(...Object.keys(deps),codigo+';return {construir,nodos:()=>nodos,siguiente,giroLegal}')(...Object.values(deps))
red.construir(datos)
const nodos=[...red.nodos().values()]
assert.ok(nodos.length>200,`Pocos nodos: ${nodos.length}`)
const sinSalida=s=>!s.b.salidas.some(v=>red.giroLegal(s,v))
let callejones=0
for(const n of nodos)for(const s of n.salidas)if(sinSalida(s))callejones++
assert.ok(callejones>0,'El area de prueba no tiene calles sin salida')
// siguiente() nunca elige un tramo sin salida cuando queda una alternativa viva.
let malos=0
for(const n of nodos)for(const s of n.salidas){
 const legales=s.b.salidas.filter(t=>red.giroLegal(s,t))
 if(legales.length<2)continue
 const t=red.siguiente(s,null)
 if(t&&sinSalida(t)&&legales.some(x=>!sinSalida(x)))malos++
}
assert.equal(malos,0,'siguiente() eligio una calle sin salida teniendo otra salida')
console.log(`Calles sin salida evitadas (${callejones} tramos sin salida en el area, ${malos} elecciones malas)`)
