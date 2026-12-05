export interface ImportedSeries {
  id: string;
  title: string;
  status: string;
  published: boolean;
  weekday: string | number;
  start: string;
  end: string;
  from: string;
  until: string;
  location: string;
  focus: string;
}
export interface ImportedException {
  seriesId: string;
  date: string;
  status: string;
  newDate: string;
  start: string;
  end: string;
  location: string;
  note: string;
}
export function berlinDay(now=new Date()) {return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(now)}
export function berlinMinute(now=new Date()){return new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hour12:false}).format(now)}
export function classOccurrences(series: ImportedSeries[],exceptions: ImportedException[],now=new Date(),days=90) {
 const day=berlinDay(now), minute=berlinMinute(now), rows: Array<ImportedSeries & {date:string;key:string;note:string}>=[];
 const begin=new Date(day+'T12:00:00Z'), finish=new Date(begin);finish.setUTCDate(finish.getUTCDate()+days);
 const until=finish.toISOString().slice(0,10);
 const emit=(s: ImportedSeries,date: string)=>{
  const x=exceptions.find(e=>e.seriesId===s.id&&e.date===date);
  const c={...s,date,key:s.id+'-'+date,status:x?.status==='cancelled'?'cancelled':'active',note:x?.note||''};
  if(x?.status==='moved'){c.date=x.newDate||date;c.start=x.start||c.start;c.end=x.end||c.end;c.location=x.location||c.location;}
  if(c.date>=day&&c.date<until&&(c.date!==day||c.start>=minute))rows.push(c);
 };
 for(const s of series){
  if(!s.published||s.status!=='active')continue;
  for(let i=0;i<days;i++){
   const cursor=new Date(begin);cursor.setUTCDate(begin.getUTCDate()+i);const date=cursor.toISOString().slice(0,10);
   if(cursor.getUTCDay()!==Number(s.weekday)||(s.from&&date<s.from)||(s.until&&date>s.until))continue;
   emit(s,date);
  }
  // A rescheduled occurrence may have an original date outside the display window.
  for(const x of exceptions){
   if(x.seriesId!==s.id||x.status!=='moved'||!x.newDate||(x.date>=day&&x.date<until))continue;
   if(new Date(x.date+'T12:00:00Z').getUTCDay()!==Number(s.weekday)||(s.from&&x.date<s.from)||(s.until&&x.date>s.until))continue;
   emit(s,x.date);
  }
 }
 return rows.sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
}
