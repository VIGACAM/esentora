import defaults from './editorial-defaults.json';
export const EDITORIAL:Record<string,string>={...defaults};
export function editorialText(id:string,fallback:string):string{return EDITORIAL[id]??fallback;}
