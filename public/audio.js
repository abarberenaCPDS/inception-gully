import '../sfx/synth.js'

// Compare authoritative states only. Replaying predicted movement never plays a cue.
export function soundEvents(before,g,me){
  const events=[]
  if(before.time<85&&g.time>=85&&g.rule==='time')events.push(['last'])
  for(const p of g.p){
    const old=before.p[p.i],remote=p.i!==me
    if(p.cd>old.cd)events.push([stormAudio.groups.Heroes[p.id][0],remote])
    if(p.dash>old.dash)events.push(['dash',remote])
    if(p.hits>old.hits)events.push([p.push?.blocked?'brace':p.strain>=65?'heavy':'hit',remote&&p.push?.o!==me])
    if(!old.out&&p.out)events.push(['out'])
    if(old.out&&!p.out)events.push(['spawn',remote])
  }
  if(g.court.goalU!==before.court.goalU||g.court.goalV!==before.court.goalV)events.push(['ground'])
  return events
}

export function gameAudio(){
  const byId=id=>document.getElementById(id)
  const volume=byId('volume'),meeting=byId('meeting'),mute=byId('mute')
  const mix={hit:0,heavy:0,brace:1,dash:2,out:1,ground:0,spawn:2,
    yorker:0,patang:2,baarish:0,flick:0,dhol:0,chamak:2,mirchi:1,metro:2,
    count:0,last:1,win:0,loss:2,draw:0,join:2,ready:1,leave:0}
  let ctx,master,previous
  const cache=new Map(),voices=new Set(),last=new Map()
  try{
    const prefs=JSON.parse(localStorage.getItem('gully.audio'))
    if(prefs){volume.value=prefs.volume;meeting.checked=prefs.meeting;mute.checked=prefs.mute}
  }catch{}
  function settings(){
    const level=mute.checked?0:Number(volume.value)
    byId('level').value=level+'%'
    byId('audioSettings').textContent=level?(meeting.checked?'Quiet':'Sound'):'Muted'
    if(master)master.gain.setTargetAtTime(level*(meeting.checked?.003:.01),ctx.currentTime,.01)
    try{localStorage.setItem('gully.audio',JSON.stringify({volume:volume.value,meeting:meeting.checked,mute:mute.checked}))}catch{}
  }
  function unlock(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        master=ctx.createGain()
        master.connect(ctx.destination)
        settings()
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{byId('audioSettings').textContent='No audio'}
  }
  function stop(){
    for(const source of voices)source.stop()
    voices.clear()
    last.clear()
  }
  function play(id,remote=false,speed=1){
    if(!ctx||document.hidden||mute.checked||!Number(volume.value)||remote&&meeting.checked)return
    if(remote&&voices.size>=3||ctx.currentTime-(last.get(id)??-1)<.08)return
    if(!cache.has(id)){
      const pcm=stormAudio.render(id,mix[id]),buffer=ctx.createBuffer(1,pcm.length,stormAudio.rate)
      buffer.copyToChannel(pcm,0)
      cache.set(id,buffer)
    }
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    source.buffer=cache.get(id)
    source.playbackRate.value=speed
    gain.gain.value=remote?.22:id==='ground'?.35:.72
    source.connect(gain).connect(master)
    source.onended=()=>voices.delete(source)
    voices.add(source)
    last.set(id,ctx.currentTime)
    source.start()
  }
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  byId('audioSettings').onclick=()=>byId('audioDialog').showModal()
  byId('sample').onclick=()=>play('brace')
  for(const input of [volume,mute,meeting])input.oninput=settings
  settings()
  function snapshot(g){
    return {time:g.time,court:{goalU:g.court.goalU,goalV:g.court.goalV},
      p:g.p.map(({cd,dash,hits,out})=>({cd,dash,hits,out}))}
  }
  return {
    play,stop,
    start(g,me,wait){
      previous=snapshot(g)
      if(wait>0)play('count',false,1950/wait)
    },
    sync(g,me){
      if(previous)for(const event of soundEvents(previous,g,me))play(...event)
      previous=snapshot(g)
    },
    lobby(a,b){
      const change=b.members.filter(m=>!m.bot).length-a.members.filter(m=>!m.bot).length
      if(change)play(change>0?'join':'leave')
      else if(b.members.some((p,i)=>p?.ready&&!a.members[i]?.ready))play('ready')
    }
  }
}
