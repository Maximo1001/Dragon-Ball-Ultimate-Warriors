global.window=global; global.DB={}; const fs=require('fs'); const root=process.argv[2]||'.';
for (const f of ['js/core/Config.js','js/data/characters.js','js/data/skills.js','js/data/skillsExtra.js','js/data/skillsNew.js','js/data/charactersNew.js','js/data/spriteManifest.js']) (0,eval)(fs.readFileSync(root+'/'+f,'utf8'));
const need=['idle','walk','dash','jump','fall','jumpAttack','runAttack','hurt','down','death','guard','charge','blast','blinkOut','blinkIn'];
let bad=0; const M=DB.SPRITE_MANIFEST;
for (const id of DB.PLAYABLE){const c=DB.Characters[id]; const n=c.attacks.length;
 for(const fid in c.forms){const f=c.forms[fid], a=f.anims; const miss=need.filter(k=>!a[k]); for(let i=1;i<=n;i++) if(!a['attack'+i]) miss.push('attack'+i); if(miss.length){console.log('FALTA anim',id,fid,miss.join(','));bad++}
  if(f.next && !a.transform && !(c.forms[f.next].anims||{}).transformIn){console.log('FALTA transform',id,fid,'->',f.next);bad++}
  for(const sl of new Set(['skill','special','special2','ultimate', ...Object.keys(f.skills||{})])){const l=(f.skills&&f.skills[sl])||c.skills[sl]; if(!l) continue; const sk=DB.Skills[l[0]]; if(!sk){console.log('FALTA skill',id,fid,sl);bad++} else { if(sk.requireAnim && !a[sk.requireAnim]){console.log('SIN ANIM',id,fid,sl,l[0],sk.requireAnim);bad++}
    if(sk.sprite){const sp=sk.sprite[f.spriteSet]; if(!sp && sk.type!=='melee' && sk.type!=='blink' && ['beam','genki','nova'].includes(sk.type) && Object.keys(sk.sprite).length) {console.log('SPRITE de habilidad no definido para',id,fid,l[0],f.spriteSet);bad++}
      if(sp){const set=sp.set||f.spriteSet; for(const k of ['start','tile','head','frame']) if(sp[k]!=null && !(M[set]&&M[set][String(sp[k]).padStart(3,'0')])){console.log('FRAME de habilidad falta',id,fid,l[0],set,sp[k]);bad++}}}}}
  for(const an in a){const d=a[an]; if(typeof d!=='object'||!d.frames) continue; const set=d.set||f.spriteSet; for(const n2 of d.frames) if(!(M[set]&&M[set][String(n2).padStart(3,'0')])){console.log('FRAME falta',id,fid,an,set,n2);bad++}}}}
console.log('problemas:',bad,'personajes:',DB.PLAYABLE.length);
