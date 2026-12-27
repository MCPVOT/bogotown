// Bajo una estación elevada la calle queda libre a ras. La estación de Suba en
// el puente de la Boyacá tapaba de lado a lado con un muro invisible; sobre el
// tablero y en el andén sigue cerrando, y las demás estaciones no cambian.
import assert from 'node:assert/strict'
import {ANDEN,bloqueoTM,estacionesTM} from '../dist/pisoTM.js'
import {estacionesElevadas} from '../dist/crucesZonas.js'
const ids=Object.keys(estacionesElevadas)
assert.deepEqual(ids,['3005'],'La única estación elevada es Suba - Av. Boyacá (3005)')
const eje=estacionesElevadas['3005']
let alto=0,altoAras=0,sobreTablero=0,enAnden=0,bajo=0
for(let i=1;i<eje.length;i++){
 const [a,b,h]=eje[i-1],[c,d,H]=eje[i]
 for(let t=0;t<=1;t+=.1){
  const x=a+(c-a)*t,z=b+(d-b)*t,y=h+(H-h)*t
  if(y+ANDEN>4){
   alto++
   if(bloqueoTM(x,z,.35))altoAras++
   if(bloqueoTM(x,z,.35,y))sobreTablero++
   if(bloqueoTM(x,z,.35,ANDEN))enAnden++
  }else{
   bajo++
  }
 }
}
assert.ok(alto>500,'Hay tramos altos del tablero')
assert.equal(altoAras,0,'A ras se pasa por debajo: nada de muro invisible')
assert.ok(sobreTablero>0,'Sobre el tablero la estación sigue chocando')
assert.ok(enAnden>0,'En el andén la estación sigue chocando')
assert.ok(bajo>0,'El puente también tiene tramos bajos')
const conPiso=estacionesTM.filter(e=>!estacionesElevadas[e.id])
assert.ok(conPiso.length>100,'Siguen estando las estaciones a nivel')
for(const e of conPiso){
 const [x,z]=e.piezas[0].puntos[0]
 assert.ok(bloqueoTM(x,z,.35),'La estación '+e.id+' a nivel sigue chocando a ras')
}
