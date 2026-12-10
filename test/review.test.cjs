const assert=require('node:assert/strict');
const test=require('node:test');
const review=require('../api/review.js');
delete process.env.PASAPRUEBA_QUOTA_SECRET;
async function request({method='POST',body={},headers={}}={}){
  const out={};
  const res={setHeader(){},status(code){out.status=code;return this;},json(data){out.data=data;return out;}};
  return review({method,headers:{'content-type':'application/json',host:'pasaprueba.vercel.app',...headers},body},res);
}
test('rechaza métodos que no son POST',async()=>assert.equal((await request({method:'GET'})).status,405));
test('requiere consentimiento explícito',async()=>assert.equal((await request({body:{mode:'file',rubric:'Incluye objetivo',submission:'Un texto válido'}})).status,400));
test('rechaza un origen web ajeno',async()=>assert.equal((await request({headers:{origin:'https://example.org'}})).status,403));
test('separa criterios numerados y etiqueta el respaldo sin IA',async()=>{
 const r=await request({body:{mode:'file',consent:true,rubric:'Secciones: 1) objetivo; 2) metodología; 3) conclusión',submission:'Objetivo: comparar dos muestras.\nMetodología: se registraron dos series.'}});
 assert.equal(r.status,200);assert.equal(r.data.engine,'rules');assert.equal(r.data.criteria.length,3);
 assert.match(r.data.criteria[0].evidence,/Objetivo/);assert.match(r.data.criteria[2].nextStep,/Conclusión/);
});
test('pide una URL raíz de GitHub y no inicia revisión con otra plataforma',async()=>{
 const r=await request({body:{mode:'repo',consent:true,rubric:'Incluir documentación',repo:'https://example.org/usuario/repositorio'}});
 assert.equal(r.status,400);assert.match(r.data.error,/URL pública/);
});
