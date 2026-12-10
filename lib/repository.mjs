const SHA=/^[0-9a-f]{40}$/i;
const URL_RE=/^https:\/\/(?:www\.)?github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,100})\/?$/i;
function issue(message,status=400){return Object.assign(new Error(message),{status});}
const secretPath=/(?:^|\/)(?:\.env[^/]*|secrets?|credentials?|private|vendor|node_modules|dist|build|coverage)(?:\/|$)|\.(?:pem|key|p12|pfx)$/i;
export const redact=text=>String(text).replace(/-----BEGIN [^\r\n-]*PRIVATE KEY-----[\s\S]*?-----END [^\r\n-]*PRIVATE KEY-----/g,'[clave omitida]').replace(/\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|sb_secret_[A-Za-z0-9_-]{15,}|AKIA[A-Z0-9]{16})\b/g,'[token omitido]').replace(/(\b(?:password|passwd|secret|api[_-]?key|access[_-]?token|client[_-]?secret)\b["']?\s*[:=]\s*)(["'])[^'\r\n"]+\2/gi,'$1$2[valor omitido]$2');
function rank(p){
 if(/^readme(?:\.|$)/i.test(p))return 100;
 if(/^(?:docs|documentaci[oó]n)\//i.test(p))return 93;
 if(/(?:^|\/)(?:tests?\/|[^/]*(?:[._-]test|[._-]spec)\.)/i.test(p))return 85;
 if(/(?:^|\/)(?:package\.json|go\.mod|pyproject\.toml|requirements\.txt|compose\.ya?ml|Dockerfile)$/i.test(p))return 75;
 if(/^\.github\/workflows\//.test(p))return 70;
 if(/(?:^|\/)(?:main|index|app|server|routes|router)\.[^/]+$/i.test(p))return 65;
 if(/\.(md|txt|rst)$/i.test(p))return 55;
 if(/\.(js|jsx|ts|tsx|mjs|py|go|java|cs|rb|php|sql|html|json|yaml|yml)$/i.test(p)&&/(?:^|\/)(?:src|app|internal|lib)\//.test(p))return 45;
 return 0;
}
async function req(path,limit=180000,timeout=4200){
 const r=await fetch('https://api.github.com'+path,{headers:{Accept:'application/vnd.github+json','User-Agent':'PasaPrueba-Review'},redirect:'error',signal:AbortSignal.timeout(timeout)});
 if(!r.ok){if(r.status===404)throw issue('No encontré el repositorio público o no está accesible.',404);if(r.status===403||r.status===429)throw issue('GitHub limitó temporalmente las consultas. Intenta luego.',429);if(r.status===409)throw issue('El repositorio aún no tiene un commit revisable.',409);throw issue('GitHub no devolvió la evidencia.',502);}
 const read=r.body.getReader();let size=0;const chunks=[];
 try {while(true){const v=await read.read();if(v.done)break;size+=v.value.length;if(size>limit){await read.cancel();throw issue('El repositorio supera el tamaño de revisión.',422);}chunks.push(v.value);}}
 finally{read.releaseLock();}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function repositoryEvidence(url){
 const m=URL_RE.exec(String(url??'').trim()),name=m?.[2]?.replace(/\.git$/i,'');
 if(!m||!name||name==='.'||name==='..')throw issue('Usa la URL pública de un repositorio: https://github.com/usuario/repositorio.');
 const repo=m[1]+'/'+name,b='/repos/'+encodeURIComponent(m[1])+'/'+encodeURIComponent(name);
 const head=(await req(b+'/commits?per_page=1'))[0],sha=head?.sha,tree=head?.commit?.tree?.sha;
 if(!SHA.test(sha??'')||!SHA.test(tree??''))throw issue('No encontré un commit verificable.',422);
 const [t,c]=await Promise.allSettled([req(b+'/git/trees/'+tree+'?recursive=1',1100000),req(b+'/commits/'+sha+'/check-runs?filter=latest&per_page=20')]);
 const warnings=[];
 if(t.status!=='fulfilled'||t.value?.truncated)warnings.push('El árbol es parcial; no se puede asegurar que un archivo no exista.');
 const blobs=(t.value?.tree??[]).filter(x=>x.type==='blob'&&/^100(?:644|755)$/.test(x.mode)&&typeof x.path==='string'&&x.path.length<=180&&!/[\u0000-\u001f]/.test(x.path)&&!secretPath.test(x.path)&&SHA.test(x.sha)).sort((a,b)=>rank(b.path)-rank(a.path));
 if(blobs.length>100)warnings.push('Lista de rutas limitada; solo se revisó una muestra.');
 const picked=blobs.filter(x=>x.size>0&&x.size<=20000&&rank(x.path)>0).slice(0,5);
 const result=await Promise.allSettled(picked.map(async x=>{const j=await req(b+'/git/blobs/'+x.sha,34000,3000);if(j.encoding!=='base64'||!j.content)return null;const s=Buffer.from(j.content,'base64').toString('utf8');return s.includes('\0')?null:{path:x.path,text:redact(s).slice(0,2200)};}));
 const files=result.flatMap(r=>r.status==='fulfilled'&&r.value?[r.value]:[]);
 if(files.length<blobs.length)warnings.push('Se leyeron extractos de archivos seleccionados, no todo el repositorio.');
 const checks=(c.value?.check_runs??[]).filter(x=>x.head_sha===sha).map(x=>({name:redact(x.name).slice(0,100),conclusion:x.conclusion??null,status:x.status,url:/^https:\/\/github\.com\//.test(x.html_url??'')?x.html_url:null}));
 if(!checks.length)warnings.push('No hay resultados comprobables de pruebas en esta consulta.');
 if((c.value?.total_count??0)>20)warnings.push('Solo se muestran hasta 20 controles.');
 return {repo,sha,paths:blobs.slice(0,100).map(x=>x.path),files,checks,warnings};
}