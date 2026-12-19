// Presentation only. Scene changes and saves are handled by the game state.
export class DialogueController {
 constructor(){this.timer=null;this.autoTimer=null;this.active=null;this.auto=false;this.paused=false;}
 clear(){clearTimeout(this.timer);clearTimeout(this.autoTimer);this.timer=null;this.autoTimer=null;this.active=null;}
 stop(){this.clear();this.auto=false;this.paused=false;}
 mount({element,text,settings,next,onAutoChange,reducedMotion=false}){this.clear();this.active={element,chars:Array.from(text),pos:0,settings,next,onAutoChange};element.setAttribute('aria-label',text);const delay=({fast:12,normal:27,slow:55})[settings.speed]||0;if(reducedMotion||!delay)this.finish();else{element.textContent='';const tick=()=>{const a=this.active;if(!a)return;a.pos++;a.element.textContent=a.chars.slice(0,a.pos).join('');if(a.pos>=a.chars.length)this.finish();else this.timer=setTimeout(tick,delay);};this.timer=setTimeout(tick,delay);}}
 finish(){const a=this.active;if(!a)return;clearTimeout(this.timer);this.timer=null;a.pos=a.chars.length;a.element.textContent=a.chars.join('');this.schedule();}
 advance(){const a=this.active;if(!a||this.paused)return;if(a.pos<a.chars.length){this.finish();return;}clearTimeout(this.autoTimer);this.autoTimer=null;a.next();}
 setAuto(v){this.auto=!!v;this.active?.onAutoChange?.(this.auto);this.schedule();}
 pause(){this.paused=true;clearTimeout(this.autoTimer);this.autoTimer=null;}
 resume(){this.paused=false;this.schedule();}
 schedule(){clearTimeout(this.autoTimer);this.autoTimer=null;const a=this.active;if(this.auto&&!this.paused&&a&&a.pos===a.chars.length)this.autoTimer=setTimeout(()=>this.advance(),a.settings.autoDelay);}
}
