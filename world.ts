export type Season='spring'|'summer'|'autumn'|'winter';
export interface Settings{season:'auto'|Season;time:'auto'|'day'|'night';events:boolean;chime:boolean;music:number;ambient:number}
export const freshSettings=():Settings=>({season:'auto',time:'auto',events:true,chime:true,music:.5,ambient:.4});
export const seasonOf=(s:Settings,d=new Date()):Season=>s.season!=='auto'?s.season:(['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter']as Season[])[d.getMonth()];
export const isNight=(s:Settings,d=new Date())=>s.time==='auto'?d.getHours()<6||d.getHours()>=19:s.time==='night';
