'use strict';
const api=require('../assets/smrf-qr-chart-time.js');
function runTests(api){
  const sec=s=>Date.parse(s)/1000;
  const check=(condition,msg)=>{if(!condition)throw Error(msg);};
  const eq=(actual,expected,msg)=>check(JSON.stringify(actual)===JSON.stringify(expected),msg+': '+JSON.stringify(actual));
  const times=(a,b,c)=>api.buildTicks(sec(a),sec(b),c).map(x=>new Date(x.utcSeconds*1000).toISOString());
  eq(times('2026-12-06T17:00Z','2026-12-15T14:00Z',6),['2026-12-07T08:00:00.000Z','2026-12-09T08:00:00.000Z','2026-12-11T08:00:00.000Z','2026-12-13T08:00:00.000Z','2026-12-15T08:00:00.000Z'],'Reported nine-day example');
  eq(times('2026-12-14T17:50Z','2026-12-15T14:00Z',6),['2026-12-14T20:00:00.000Z','2026-12-15T02:00:00.000Z','2026-12-15T08:00:00.000Z','2026-12-15T14:00:00.000Z'],'Six-hour local boundaries');
  eq(times('2026-12-14T08:00Z','2026-12-16T08:00Z',12),['2026-12-14T14:00:00.000Z','2026-12-15T02:00:00.000Z','2026-12-15T14:00:00.000Z','2026-12-16T02:00:00.000Z'],'Twice-daily local boundaries');
  const spring=times('2026-03-06T08:00Z','2026-03-10T07:00Z',6);
  eq(spring,['2026-03-06T08:00:00.000Z','2026-03-07T08:00:00.000Z','2026-03-08T08:00:00.000Z','2026-03-09T07:00:00.000Z','2026-03-10T07:00:00.000Z'],'Spring DST midnight');
  const fall=times('2026-10-30T07:00Z','2026-11-03T08:00Z',6);
  eq(fall,['2026-10-30T07:00:00.000Z','2026-10-31T07:00:00.000Z','2026-11-01T07:00:00.000Z','2026-11-02T08:00:00.000Z','2026-11-03T08:00:00.000Z'],'Fall DST midnight');
  const short=api.buildTicks(sec('2026-12-14T17:50Z'),sec('2026-12-14T17:50Z'),6);
  check(short.length===1&&short[0].utcSeconds===sec('2026-12-14T17:50Z')&&short[0].time==='9:50 AM','Single-record fallback');
  const long=api.buildTicks(sec('2026-12-01T08:00Z'),sec('2026-12-30T08:00Z'),24);
  check(long.length===6&&long.every(x=>x.time===null),'Five-day labels');
  check(api.format(sec('2026-12-15T08:00Z')).includes('PST')&&api.format(sec('2026-07-15T07:00Z')).includes('PDT'),'Pacific formatting');
  const veryLong=api.buildTicks(sec('2025-01-01T08:00Z'),sec('2026-12-15T08:00Z'),6);
  check(veryLong.length<=6,'Long gaps have bounded tick count');
  return 'PASS: 9 calendar-axis checks';
}
console.log(runTests(api));
