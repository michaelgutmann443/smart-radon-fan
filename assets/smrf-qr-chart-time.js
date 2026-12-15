/* Calendar-aligned Pacific time labels for the Mini QR history chart. */
(function(root){
'use strict';
function makeChartTime(){
  const zone='America/Los_Angeles';
  const daySeconds=86400;
  const partsFormatter=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const dateFormatter=new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'short',day:'numeric'});
  const timeFormatter=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'});
  const fullFormatter=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  function localSeconds(t){
    const p={};
    for(const part of partsFormatter.formatToParts(new Date(t*1000))) {
      if(part.type!=='literal')p[part.type]=Number(part.value);
    }
    return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)/1000;
  }
  // Convert a calendar-aligned local time to UTC. Our selected hours
  // (00/06/12/18) are neither ambiguous nor skipped on Pacific DST changes.
  function utcForLocal(local){
    let t=local;
    for(let i=0;i<4;i++){
      const delta=local-localSeconds(t);
      if(delta===0)return t;
      t+=delta;
    }
    throw Error('Unable to resolve Pacific calendar tick.');
  }
  function buildTicks(start,end,intervalHours){
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)
      throw RangeError('Invalid chart time range.');
    const span=end-start;
    const hours=span<=daySeconds?6:span<=3*daySeconds?12:24;
    const stride=span<=7*daySeconds?1:span<=14*daySeconds?2:span<=30*daySeconds?5:Math.ceil(span/(5*daySeconds));
    const firstDay=Math.floor(localSeconds(start)/daySeconds)*daySeconds;
    const lastDay=Math.floor(localSeconds(end)/daySeconds)*daySeconds;
    const ticks=[];
    if(hours<24){
      const phase=hours===12&&intervalHours===12?6:0;
      for(let day=firstDay;day<=lastDay;day+=daySeconds){
        for(let h=phase;h<24;h+=hours){
          const t=utcForLocal(day+h*3600);
          if(t>=start&&t<=end)ticks.push(t);
        }
      }
    }else{
      let day=firstDay;
      if(utcForLocal(day)<start)day+=daySeconds;
      for(;day<=lastDay;day+=stride*daySeconds){
        const t=utcForLocal(day);
        if(t>=start&&t<=end)ticks.push(t);
      }
    }
    // A very short range may contain no calendar boundary. In that
    // case label the real first record rather than inventing a time.
    const showTime=hours<24||ticks.length===0;
    if(ticks.length===0)ticks.push(start);
    return ticks.map(t=>({utcSeconds:t,date:dateFormatter.format(new Date(t*1000)),time:showTime?timeFormatter.format(new Date(t*1000)):null}));
  }
  function format(t){return fullFormatter.format(new Date(t*1000));}
  return Object.freeze({buildTicks,format});
}
const api=makeChartTime();
root.SmrfQrChartTime=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
