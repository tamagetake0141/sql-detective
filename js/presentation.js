// Presentation is deliberately independent of saves and game rules.
const url=(dir,name)=>new URL(`../assets/${dir}/${name}`,import.meta.url).href;
export const AUDIO_TRACKS=['title','dialogue','investigation','confrontation','resolved'];
export const SOUND_EFFECTS=['advance','evidence','contradiction','resolved-se'];
export function trackFor(screen,scene){if(screen==='title'||screen==='resume')return 'title';if(scene==='closed'||scene==='ending')return 'resolved';if(scene==='confront'||scene==='deduction')return 'confrontation';if(['interview','sql','extra','evidence'].includes(scene))return 'investigation';return 'dialogue';}
export function reactionFor(speaker,scene,line=0){if(speaker.replace(/\s/g,'')!=='水瀬ひかり')return null;if(scene==='intro')return line===1?'surprise':line===4?'think':'serious';if(scene==='ending')return line===2?'smile':line===4?'worry':'think';return 'think';}
export class SoundDirector {
 constructor({create=src=>new Audio(src),onError=()=>{}}={}){this.create=create;this.onError=onError;this.settings={};this.track=null;this.bgm=null;this.effects=new Set();this.armed=false;this.hidden=false;this.duckTimer=null;}
 configure(settings){this.settings=settings;this.applyVolume();if(!settings.audio){this.pause();for(const a of this.effects)a.pause();this.effects.clear();}else this.resume();}
 arm(){this.armed=true;this.resume();}
 setHidden(hidden){this.hidden=hidden;if(hidden){this.pause();for(const a of this.effects)a.pause();this.effects.clear();}else this.resume();}
 pause(){this.bgm?.pause();clearTimeout(this.duckTimer);this.duckTimer=null;this.applyVolume();}
 applyVolume(){if(this.bgm)this.bgm.volume=(this.settings.bgmVolume??45)/100*(this.duckTimer!==null?0.25:1);}
 play(a){try{const p=a.play();p?.catch?.(e=>{if(e?.name!=='AbortError'&&e?.name!=='NotAllowedError')this.onError(e);});}catch(e){this.onError(e);}}
 resume(){if(this.armed&&this.settings.audio&&!this.hidden&&this.bgm&&this.bgm.paused)this.play(this.bgm);}
 setTrack(track){if(!AUDIO_TRACKS.includes(track)||this.track===track)return;this.pause();this.track=track;this.bgm=this.create(url('audio',track+'.mp3'));this.bgm.loop=true;this.bgm.preload='none';this.applyVolume();this.resume();}
 cue(name){if(!this.armed||!this.settings.audio||this.hidden||!SOUND_EFFECTS.includes(name))return;if(name==='contradiction'||name==='evidence'){clearTimeout(this.duckTimer);if(this.bgm)this.bgm.volume=(this.settings.bgmVolume??45)/400;this.duckTimer=setTimeout(()=>{this.duckTimer=null;this.applyVolume();},950);}const a=this.create(url('audio',name+'.mp3'));a.volume=(this.settings.seVolume??65)/100;this.effects.add(a);const clean=()=>this.effects.delete(a);a.addEventListener('ended',clean,{once:true});a.addEventListener('error',clean,{once:true});this.play(a);}
}
const CUES={evidence:{en:'EVIDENCE ACQUIRED',ja:'証拠獲得',sound:'evidence'},contradiction:{en:'RECORD CONTRADICTION',ja:'矛盾発見',sound:'contradiction',reaction:'hikari-anger'},resolved:{en:'DEDUCTION VERIFIED',ja:'推理成立',sound:'resolved-se',reaction:'hikari-smile'}};
export class CutInDirector {
 constructor({root, sound, reduced=()=>false, settings=()=>({})}){this.root=root;this.sound=sound;this.reduced=reduced;this.settings=settings;this.timer=null;}
 clear(){clearTimeout(this.timer);this.timer=null;this.root.replaceChildren();this.root.hidden=true;}
 cue(kind,detail='',special=null){const cue=CUES[kind];if(!cue)return;this.sound.cue(cue.sound);this.clear();if(this.settings().effects==='off'||this.reduced())return;const d=this.root.ownerDocument;const band=d.createElement('div');band.className='cutin-band '+kind;const en=d.createElement('div');en.className='cutin-en';en.textContent=cue.en;const title=d.createElement('strong');title.textContent=cue.ja;const desc=d.createElement('div');desc.className='cutin-detail';desc.textContent=detail;const skip=d.createElement('button');skip.type='button';skip.className='cutin-skip';skip.textContent='演出を閉じる';skip.addEventListener('click',()=>this.clear());if(cue.reaction||special){const img=d.createElement('img');if(['hikari','kamishiro','kurosaki','mikage'].includes(special)){img.src=url('cutins',special+'.webp');band.classList.add('final-cutin');}else img.src=url('reactions',cue.reaction+'.webp');img.alt='';band.append(img);}band.append(en,title,desc,skip);this.root.append(band);this.root.hidden=false;this.timer=setTimeout(()=>this.clear(),2000);}
}
