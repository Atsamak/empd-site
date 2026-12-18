// Only derive a locale. No coordinates or personal identifiers are returned.
const regions={
 fr:'FR CM BE LU MC BF BI BJ CD CF CG CI DJ GA GN HT MG ML NE RE SN TD TG YT GF GP MQ PF NC',
 es:'ES AR BO CL CO CR CU DO EC GQ GT HN MX NI PA PE PR PY SV UY VE',
 ru:'RU BY KG',de:'DE AT LI',tr:'TR',zh:'CN HK MO TW',pt:'PT BR AO CV GW MZ ST TL',
 en:'US GB IE AU NZ GH NG IN JM KE ZA UG ZM ZW SL LR GM TT PH PK BS BW'
}
export default function handler(req,res){
 const country=String(req.headers['x-vercel-ip-country']||'').toUpperCase()
 const language=Object.keys(regions).find(code=>regions[code].split(' ').includes(country))||null
 res.setHeader('Cache-Control','private, no-store')
 res.status(200).json({language})
}
