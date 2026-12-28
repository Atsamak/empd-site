'use strict'
;(()=>{
 const school={
  fr:['EMPD','École Mondiale de la','Parole de Dieu'],
  en:['GSWG','Global School of the','Word of God']
 }
 window.schoolBrand=(lang,href)=>{
  const order=lang==='fr'?['fr','en']:['en','fr']
  const pair=order.map(lang=>{
   const [abbr,first,last]=school[lang]
   return `<span class="brandName" lang="${lang}"><b>${abbr}</b><small>${first} <br>${last}</small></span>`
  }).join('')
  return `<a href="${href}" class="logo signature"><img src="/media/embleme-160.webp?v=enfr2" srcset="/media/embleme-96.webp?v=enfr2 96w, /media/embleme-160.webp?v=enfr2 160w, /media/embleme-256.webp?v=enfr2 256w, /media/embleme-384.webp?v=enfr2 384w, /media/embleme-512.webp?v=enfr2 512w" sizes="(max-width: 600px) 52px, (min-width: 2300px) 140px, 72px" width="68" height="68" alt=""><span class="brandPair">${pair}</span></a>`
 }
 const formats={
  parole:[720,1080,1440,1680,1942], classe:[720,1080,1440,1680,1938],
  etude:[720,1080,1320], horizon:[720,1080,1402]
 }
 window.bannerPhoto=(name,index,selected)=>{
  const all=formats[name]
  const widths=navigator.connection?.saveData?all.slice(0,2):all
  const srcset=widths.map(w=>'/media/'+name+(w===all.at(-1)?'':'-'+w)+'.webp '+w+'w').join(', ')
  const sizes=name==='etude'?'(max-width: 780px) 100vw, 68vw':'(max-width: 780px) max(144vw, 566px), (max-width: 1220px) 1330px, 108vw'
  return `<div class="wall wall${index}${selected?' visible':''}" data-photo="${name}" aria-hidden="true">
   <img alt="" ${selected?'fetchpriority="high"':'fetchpriority="low"'} decoding="async" sizes="${sizes}" ${selected?'':'data-'}srcset="${srcset}" ${selected?'':'data-'}src="/media/${name}.webp"></div>`
 }

 window.schoolLocale.add(`
The Bible and the world|La Biblia y el mundo|Die Bibel und die Welt|Kutsal Kitap ve dünya|圣经与世界|A Bíblia e o mundo|Библия и мир
Your time|Tu hora local|Ihre Ortszeit|Yerel saatiniz|您当地时间|Seu horário|Ваше время
Your location helps us choose the language. Coordinates stay on your device. You can decline or select a language at any time.|Tu ubicación ayuda a elegir el idioma. Las coordenadas permanecen en tu dispositivo. Puedes rechazar o elegir otro idioma en cualquier momento.|Der Standort hilft bei der Sprachwahl. Koordinaten bleiben auf Ihrem Gerät. Sie können ablehnen oder jederzeit eine Sprache wählen.|Konumunuz dil seçiminde kullanılır. Koordinatlar cihazınızda kalır. İstediğiniz zaman reddedebilir veya dil seçebilirsiniz.|位置用于选择语言。坐标仅保留在设备上。您可拒绝定位或随时选择语言。|Sua localização ajuda a escolher o idioma. As coordenadas ficam no dispositivo. Você pode recusar ou escolher outro idioma a qualquer momento.|Местоположение помогает выбрать язык. Координаты остаются на устройстве. Можно отказаться или выбрать язык в любой момент.
`)
})()
