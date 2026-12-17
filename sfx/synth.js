// Deterministic mono synthesis. Times are in seconds, frequencies in Hz.
// Classic script so the audition also works from a local file without a server.
globalThis.stormAudio = (()=>{
  const rate=44100
  const families=['Courtyard','Arcade','Neon']
  const groups={
    Combat:[
      ['hit','Damage','A clean hit lands'],
      ['heavy','Heavy hit','High strain knockback'],
      ['brace','Brace','A successful block'],
      ['dash','Echo Dash','Leave a decoy behind'],
      ['out','Ring-out','Over the edge'],
      ['ground','Territory','The divider shifts'],
      ['spawn','Respawn','Back on the court']
    ],
    Heroes:[
      ['yorker','Yorker','Fast seam'],['patang','Patang','Kite arc'],
      ['baarish','Baarish','Cloudburst'],['flick','Flick','Carrom bank'],
      ['dhol','Dhol','Bass drop'],['chamak','Chamak','Double flash'],
      ['mirchi','Mirchi','Slow burn'],['metro','Metro','Express']
    ],
    Match:[
      ['count','Countdown','Three, two, one, go'],['last','Final seconds','Time running out'],
      ['win','Victory','Your side wins'],['loss','Defeat','Your side loses'],['draw','Draw','Even score']
    ],
    Lobby:[
      ['join','Player joined','A seat fills'],['ready','Ready','Hero confirmed'],['leave','Disconnected','A seat opens']
    ]
  }
  const cues=Object.values(groups).flat()
  function render(id,style){
    const index=cues.findIndex(c=>c[0]===id)
    if(index<0||!families[style])throw Error('Unknown sound')
    const samples=new Float32Array(rate*4)
    let end=0,seed=197+index*37+style
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648)-1
    const retro=style===1,neon=style===2
    // A swept voice with an exponential decay, short attack and click-free tail.
    function voice(t,d,f,to,g,kind='sine',decay=4,attack=.002){
      const start=Math.round(t*rate),size=Math.round(d*rate)
      end=Math.max(end,start+size)
      let p=0,low=0,high=0
      for(let i=0;i<size;i++){
        const u=i/size
        const hz=f*Math.pow(to/f,retro?Math.floor(u*10)/10:u)
        p+=hz/rate
        const a=2*Math.PI*p
        let x
        if(kind==='air'){
          const n=random()
          low+=Math.min(.98,hz*5/rate)*(n-low)
          high+=Math.min(.9,hz/rate)*(low-high)
          x=(low-high)*2.3
        }else if(kind==='pulse'){
          x=.69*Math.sin(a)+.31*Math.sin(3*a)+.16*Math.sin(5*a)+.09*Math.sin(7*a)
        }else if(kind==='fm')x=Math.sin(a+3.1*Math.exp(-5*u)*Math.sin(a*2.01))
        else if(kind==='wood')x=Math.sin(a)+.38*Math.sin(2.72*a)*Math.exp(-6*u)+.15*Math.sin(4.1*a)
        else x=Math.sin(a)
        const env=Math.min(1,i/(rate*attack),(size-i)/(rate*.012))*Math.exp(-u*decay)
        samples[start+i]+=g*x*env
      }
    }
    const note=(t,f,d=.25,g=.45,to=f)=>voice(t,d,f,to,g,retro?'pulse':neon?'fm':'wood',3.8)
    const air=(t,d,f,to,g=.24)=>voice(t,d,f,to,g,'air',1.7,.008)
    function drum(t,f,g=1){
      voice(t,.075,f*2.6,f,g*.48,neon?'fm':'sine',3)
      voice(t,retro?.12:.31,f,f*.74,g*.65,retro?'pulse':'wood',5)
      air(t,.07,4600,850,g*(retro?.08:.35))
    }
    function bell(t,f,d=.46,g=.38){
      note(t,f,d,g)
      if(!retro)voice(t,d*.63,f*2.68,f*2.68,.24*g,'sine',5)
      if(neon)note(t+.045,f*1.5,d,.34*g)
    }
    function phrase(notes,step,base=392){
      notes.forEach((n,i)=>{
        if(n===null)return
        const t=i*step,f=base*2**(n/12),last=i===notes.length-1
        bell(t,f,last?.69:step*1.85,.4)
        if(style===0&&i%2===0)drum(t,132,.36)
        if(retro)note(t+step*.48,f/2,step*.46,.17)
        if(neon)voice(t,.52,f/2,f/2,.18,'sine',3,.025)
      })
    }
    switch(id){
      case 'hit':
        drum(0,[185,290,135][style])
        if(retro)note(.039,590,.11,.33,166)
        else if(neon)note(.015,760,.19,.34,80)
        else note(.008,610,.068,.29,450)
        break
      case 'heavy':
        drum(0,98);drum([.046,.094,.12][style],143,.69)
        if(retro)note(0,520,.23,.49,65)
        else if(neon)voice(0,.52,240,39,.55,'fm',3)
        else air(.03,.34,2200,180,.5)
        break
      case 'brace':
        drum(0,235,.48)
        if(retro)phrase([0,7,12],.048,640)
        else if(neon){note(0,230,.19,.39,1350);bell(.065,880)}
        else{bell(0,1040,.38);bell(.016,1550,.31,.24)}
        break
      case 'dash':
        air(0,.24,450,5400,.36);air(.106,.3,4600,2700,.12)
        if(retro)phrase([0,5,9,12],.033,285)
        else if(neon){note(0,155,.31,.46,1320);note(.09,290,.26,.18,2100)}
        else voice(.025,.23,320,105,.21,'sine',2,.025)
        break
      case 'out':
        if(retro)phrase([12,9,5,0,-5,-12],.09)
        else{voice(0,.69,neon?1190:890,95,.35,neon?'fm':'sine',1.8,.02);air(.08,.54,3800,600)}
        drum(.59,105,.61)
        break
      case 'ground':
        if(retro)phrase([-12,-8,-5,0],.102,300)
        else if(neon){note(0,82,.54,.46,295);bell(.37,554)}
        else{air(0,.51,630,2200,.4);for(let i=0;i<8;i++)drum(i*.049,90+random()*24,.24)}
        drum(.42,141,.72)
        break
      case 'spawn':phrase([[0,7,12],[0,4,7,12,16],[0,12,7,19]][style],.085,370);break
      case 'yorker':
        air(0,.134,730,4200,.35);drum(.08,260)
        if(retro)note(0,1280,.14,.58,240)
        else if(neon)note(0,2330,.24,.45,128)
        else note(.081,980,.088,.55,720)
        break
      case 'patang':
        air(0,.46,560,4700)
        if(retro)phrase([0,4,9,14,9],.065,465)
        else{note(0,neon?218:477,.34,.34,1240);note(.215,1220,.25,.22,590)}
        break
      case 'baarish':
        for(let i=0;i<3;i++){
          const t=i*[.074,.051,.098][style]
          note(t,[820,1090,650][i],.125,.38,retro?280:1680)
          air(t,.16,3400,880,retro?.09:.29)
        }
        break
      case 'flick':
        for(const [i,t] of [0,.16,.255].entries()){
          note(t,[750,1080,610][i]*(neon?.64:1),retro?.1:.067,.55)
          if(!retro)drum(t,330,.36)
          if(neon)bell(t,1340,.25,.17)
        }
        break
      case 'dhol':
        drum(0,122);drum(.145,215,.65);drum(.23,88)
        if(retro)note(.23,350,.25,.35,65)
        if(neon)voice(.23,.63,153,51,.58,'fm',3)
        if(!style)note(.24,175,.38,.24,147)
        break
      case 'chamak':
        for(const t of [0,.155]){
          air(t,.108,6200,780,retro?.1:.42)
          note(t,neon?2180:1250,.121,.37,retro?265:115)
          if(!style)drum(t+.028,160,.52)
        }
        break
      case 'mirchi':
        for(const [i,t] of [0,.1,.17,.216,.246].entries()){
          if(!style)air(t,.062,5700,1600,.4)
          else note(t,250+i*155,.085,.32,1000+i*120)
        }
        drum(.29,159);air(.29,.18,4600,860,.32)
        break
      case 'metro':
        air(0,.38,390,5100,.29)
        if(retro)phrase([-12,0,7,12],.057,315)
        else if(neon)note(0,130,.44,.5,2250)
        else{bell(0,680,.35);bell(.05,885,.28,.23);drum(.21,210,.48)}
        break
      case 'count':
        for(const t of [0,.65,1.3]){if(style)note(t,490,.19);else drum(t,196)}
        bell(1.95,980,.48);drum(1.95,152,.6)
        break
      case 'last':phrase([[0,0,null,0,0],[7,0,7,0],[0,1,0,1,7]][style],.125,520);break
      case 'win':phrase([[0,4,7,null,9,7,12],[0,4,7,12,16,19,24],[0,7,14,16,12]][style],.139,294);break
      case 'loss':phrase([[7,3,2,-5],[12,11,7,3,0,-12],[3,2,-5,-12]][style],.195,330);break
      case 'draw':phrase([[0,7,0],[0,5,7,5],[7,2,7]][style],.18,349);break
      case 'join':phrase([[0,7],[0,4,12],[0,14]][style],.103,495);break
      case 'ready':phrase([[0,12],[7,12],[4,11,16]][style],.064,554);break
      case 'leave':phrase([[7,0],[12,7,0],[14,0]][style],.115,395);break
    }
    // A short room reflection for percussion and a longer delay for Neon.
    const lag=Math.floor(rate*(neon?.127:.039))
    if(!retro){
      for(let i=end-1;i>=0;i--)samples[i+lag]+=samples[i]*(neon?.26:.12)
      end+=lag
    }
    const pcm=samples.slice(0,end)
    let peak=0,power=0
    for(const v of pcm){peak=Math.max(peak,Math.abs(v));power+=v*v}
    const gain=Math.min(.74/peak,.115/Math.sqrt(power/end))
    for(let i=0;i<end;i++)pcm[i]*=gain
    return pcm
  }
  return {rate,families,groups,cues,render}
})()
