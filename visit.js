(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const zh=document.documentElement.lang.startsWith('zh');
 const s=(en,cn)=>zh?cn:en;
 const captions={"zh": "WEBVTT\n\n1\n00:00:00.125 --> 00:00:02.667 line:81%\n妈妈来电　橘子甜不甜？\n\n2\n00:00:02.792 --> 00:00:05.000 line:81%\n甜！\n\n3\n00:00:05.042 --> 00:00:07.250 line:81%\n一周后\n\n4\n00:00:07.542 --> 00:00:10.000 line:9%\n又到了一箱。\n\n5\n00:00:10.333 --> 00:00:13.583 line:81%\n〔按下按钮，打印机分三次送纸。〕\n\n6\n00:00:13.667 --> 00:00:16.875 line:81%\n给妈妈　电话里，你问橘子甜不甜。\n我说甜。第二周，又到了一箱。\n\n7\n00:00:16.958 --> 00:00:20.000 line:9%\n你想给谁留一张？\n\n", "en": "WEBVTT\n\n1\n00:00:00.125 --> 00:00:02.667 line:81%\nMum called.\n“Are the mandarins sweet?”\n\n2\n00:00:02.792 --> 00:00:05.000 line:81%\n“They are!”\n\n3\n00:00:05.042 --> 00:00:07.250 line:81%\nA week later…\n\n4\n00:00:07.542 --> 00:00:10.000 line:9%\nanother box arrived.\n\n5\n00:00:10.333 --> 00:00:13.583 line:81%\n[A little printer whirs three times.]\n\n6\n00:00:13.667 --> 00:00:16.875 line:81%\nDear Mum, I said they were sweet.\nYou sent another box the next week.\n\n7\n00:00:16.958 --> 00:00:20.000 line:9%\nWho would you write one for?\n\n"};
 const screen=el('screen'), player=el('slot'), kind=el('kind'), draft=el('draft');
 const choices={
  motion:draft.value,
  puppet:s('I saw The Last Green Bead. Our users have trouble with [one step]. What would a paid test combining a character with that interaction cost? Please include timing, rights and the files you need.', '看过《爪子，抬一下》。想给[哪类用户]讲清[一个操作]。如果用角色动画加真实界面，能否先做一段付费小样？想了解报价、周期、使用范围和所需素材。'),
  model:s('I have dimensions for a product. Can we start with a paid test showing one assembly step? What files, fee and lead time would that involve?','我有一份产品尺寸，想演示一个装配步骤。能否先付费试做？想了解需要的文件、报价和时间。'),
  layout:s('Could you quote two layouts for a room [ ] cm wide? I need to check whether [ ] clears [ ] when it moves. Which measurements would you need, and could you include a scaled plan?','房间净宽【 】厘米，想确认【 】移动时会不会碰到【 】。如果按尺寸试两种摆法并给一张比例图，需要量什么？想了解报价和时间。'),
  game:s('I saw Pinebell Post. I need a [paper / screen / wooden] game for [group]. Could you quote a paid test of one puzzle, including usage terms?','我看过《松铃邮局》。有一场约【 】人的活动，想做【纸上／大屏／木板】版。能先付费试一关吗？请说明报价和能使用的场合。'),
  house:s('I saw The Green Door. I’m interested in a miniature of a [building type], about [ ] cm. The detail I want to keep is [ ]. What would a paid proof cost, and what reference would you need?','我看过《那扇绿门》。想做一栋【建筑类型】的微缩模型，目标大小【 】厘米。最想保留【 】。请问先做一份付费小样，需要哪些参考资料，费用怎么算？'),
  object:s('I saw Borrowed Moon. I’d like a keepsake of a local landmark. What references would you need for a paid study, and what would the first concept and a revision cost?','我看过《借月》，想做一款带地方特色的纪念品。可以先付费做一张概念图吗？想了解需要哪些参考、报价和修改范围。'),
  edit:s('I have product footage for a vertical video. Could you quote a short paid edit and outline the files you need, timing and revisions?','我有一组产品实拍，想做一支竖屏短片。可以付费试剪一段吗？想了解素材要求、报价、时间和修改次数。'),
  homes:s('I have footage for a vertical property tour. What would a paid sample covering one room cost? What source files would you need, and when could it be ready?','我想把一组房产横拍素材剪成竖屏。可以先付费试剪一个房间吗？想了解素材要求、报价和时间。'),
  stage:s('I need an awards reveal for an event screen. Could you quote a paid test with fictional names for one award? Which screen specs do you need?','我想做一组颁奖大屏。可以先用虚构名单付费试做一个奖项吗？需要哪些屏幕参数，怎么报价，多久能看样片？'),
  tool:s('I have one workflow in mind for a browser tool. Can we start with a paid prototype covering one input and one output? What would you need to estimate it?','我想做一个网页工具。能否先试做一组输入和输出，按小样付费？估算费用和时间需要哪些信息？')
 };
 let selected=kind.value, objectUrls=[], active=null;
 function choose(value){
  choices[selected]=draft.value;
  selected=value;kind.value=value;
  draft.value=choices[value];el('copystatus').textContent='';
 }
 const requested=new URLSearchParams(location.search).get('project');
 if(location.hash==='#brief'&&Object.prototype.hasOwnProperty.call(choices,requested))choose(requested);
 kind.addEventListener('change',()=>choose(kind.value));
 draft.addEventListener('input',()=>{el('copystatus').textContent=''});
 el('copy').addEventListener('click',async()=>{
  if(!draft.value.trim()){draft.focus();el('copystatus').textContent=s('Write your question first.','先写下想问的内容。');return}
  try {
   await navigator.clipboard.writeText(draft.value);
   el('copystatus').textContent=s('Copied. You can paste it into GitHub.','已复制。可在 B 站作者私信里粘贴。');
  }catch{
   draft.focus();draft.select();el('copystatus').textContent=s('Text selected. Use Copy on your device.','已选中文字，请用设备上的复制功能。');
  }
 });
 const credits=el('credits');
 function revealCredits(){if(location.hash==='#credits') credits.open=true}
 window.addEventListener('hashchange',revealCredits);revealCredits();
 document.querySelector('a[href="#credits"]').addEventListener('click',()=>credits.open=true);
 el('language').addEventListener('click',function(){
    if(location.hash==='#brief')this.search='?project='+encodeURIComponent(selected);
    if(location.hash && document.getElementById(location.hash.slice(1))) this.hash=location.hash
 });
 function teardown(){
   if(active){active.pause();active.removeAttribute('src');active.load();active=null}
   player.replaceChildren();
   for(const link of objectUrls)URL.revokeObjectURL(link);
   objectUrls=[];el('failure').textContent='';
 }
 function addCaptions(video){
   for(const lang of ['en','zh']){
    const track=document.createElement('track');
    track.kind=lang==='zh'?'captions':'subtitles';track.srclang=lang;
    track.label=lang==='zh'?'中文':'English';track.default=!zh&&lang==='en';
    const url=URL.createObjectURL(new Blob([captions[lang]],{type:'text/vtt;charset=utf-8'}));
    objectUrls.push(url);track.src=url;video.append(track);
   }
 }
 function open(anchor){
   const d=anchor.dataset, parts=d.aspect.split('/').map(Number);
   screen.style.setProperty('--ratio',parts[0]/parts[1]);
   screen.style.setProperty('--aspect',d.aspect);
   el('now').textContent=d.name;
   el('project').href=anchor.href;el('project').textContent=d.more+' ↗';
   el('similar').dataset.kind=d.kind;
   const v=document.createElement('video');
   v.playsInline=true;v.controls=true;v.setAttribute('aria-label',d.name);
   if(d.film==='film')addCaptions(v);
   v.addEventListener('error',()=>{
    if(v===active)el('failure').textContent=s('This player could not load the film. Use the project link above.','视频未能加载，可用上方链接打开作品页。');
   });
   active=v;player.replaceChildren(v);v.src=d.src;
   screen.showModal();
   v.play().catch(()=>{});
 }
 if(typeof screen.showModal==='function'){
  document.querySelectorAll('[data-film]').forEach(anchor=>anchor.addEventListener('click',evt=>{
    if(evt.button!==0||evt.metaKey||evt.ctrlKey||evt.shiftKey||evt.altKey)return;
    evt.preventDefault();open(anchor);
  }));
  screen.querySelector('.dismiss').addEventListener('click',()=>screen.close());
  screen.addEventListener('click',evt=>{
   if(evt.target!==screen)return;
   const b=screen.getBoundingClientRect();
   if(evt.clientX<b.left||evt.clientX>b.right||evt.clientY<b.top||evt.clientY>b.bottom)screen.close();
  });
  screen.addEventListener('close',teardown);
  el('similar').addEventListener('click',function(){
   choose(this.dataset.kind);screen.close();
   window.requestAnimationFrame(()=>el('brief').focus({preventScroll:true}));
  });
 }
})();
