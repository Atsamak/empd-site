'use strict'
;(()=>{
 const key='page:campus-location'
 // Only a published school pin can supply the destination. Never use visitor coordinates here.
 const initial=null
 const area='Happi, Odza, Yaoundé, Cameroun'
 function coordinates(value){
  const lat=value?.latitude,lon=value?.longitude
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||lat===0&&lon===0)return null
  return {latitude:+lat.toFixed(6),longitude:+lon.toFixed(6)}
 }
 function parse(raw){
  let s=raw.trim()
  if(/^https:\/\//i.test(s)){
   let u
   try{u=new URL(s)}catch{return null}
   if(!['www.google.com','maps.google.com','google.com','www.google.cm','maps.google.cm','www.google.fr','maps.google.fr'].includes(u.hostname))return null
   const exact=u.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
   if(exact)return coordinates({latitude:+exact[1],longitude:+exact[2]})
   s=u.searchParams.get('destination')||u.searchParams.get('query')||u.searchParams.get('q')||''
  }
  const pair=s.trim().match(/^([+-]?\d+(?:\.\d+)?)\s*[,;]\s*([+-]?\d+(?:\.\d+)?)$/)||s.trim().match(/^([+-]?\d+(?:[.,]\d+)?)\s*(?:;|\s)\s*([+-]?\d+(?:[.,]\d+)?)$/)
  return pair?coordinates({latitude:Number(pair[1].replace(',','.')),longitude:Number(pair[2].replace(',','.'))}):null
 }
 const text=p=>p.latitude.toFixed(6)+', '+p.longitude.toFixed(6)
 const link=(p,directions=false)=>{
  const value=encodeURIComponent(p?text(p).replace(' ',''):area)
  return 'https://www.google.com/maps/'+(directions?'dir/?api=1&destination=':'search/?api=1&query=')+value
 }
 const frame=p=>{
  const {latitude:y,longitude:x}=p
  const bounds=[x-.0025,y-.00155,x+.0025,y+.00155].map(n=>n.toFixed(6)).join(',')
  return 'https://www.openstreetmap.org/export/embed.html?'+new URLSearchParams({bbox:bounds,layer:'mapnik',marker:y+','+x})
 }
 const T=window.schoolLocale.translate
 let pin=coordinates(initial)
 function refresh(){
  document.querySelectorAll('[data-school-place]').forEach(el=>{
   const route=el.dataset.schoolPlace==='route'
   el.href=link(pin,route)
   if(el.classList.contains('nextPlace'))el.title=route?T('Itinéraire','Directions'):T('Voir sur la carte','Open map')
  })
  const block=document.getElementById('campusMap')
  if(block){
   block.hidden=!pin
   if(pin){
    const frameEl=block.querySelector('iframe')
    if(frameEl.src!==frame(pin))frameEl.src=frame(pin)
    block.querySelector('output').textContent=text(pin)
   }
  }
  const tag=document.querySelector('script[type="application/ld+json"]')
  if(tag){
   const data=JSON.parse(tag.textContent)
   if(pin){data.geo={'@type':'GeoCoordinates',...pin};data.hasMap=link(pin)}
   else{delete data.geo;delete data.hasMap}
   tag.textContent=JSON.stringify(data)
  }
 }
 function set(value){pin=coordinates(value)||coordinates(initial);refresh()}
 window.campus={key,coordinates,parse,text,link,refresh,set,get pin(){return pin}}
 window.schoolLocale.add(`
Sign in to publish|Accede para publicar|Zum Veröffentlichen anmelden|Yayınlamak için giriş yap|登录后发布|Entrar para publicar|Войти для публикации
Capture the school entrance location. It stays on this device until an administrator publishes it.|Obtén la ubicación de la entrada. Queda en este dispositivo hasta que la publique un administrador.|Standort am Eingang ermitteln. Er bleibt bis zur Veröffentlichung durch einen Administrator auf diesem Gerät.|Giriş konumunu alın. Yönetici yayınlayana kadar cihazda kalır.|定位学校入口。管理员发布前，位置仅保留在此设备上。|Marque a entrada da escola. A localização fica no aparelho até a publicação por um administrador.|Отметьте вход в школу. Координаты останутся на устройстве до публикации администратором.
School location|Ubicación de la escuela|Schulstandort|Okulun konumu|学校位置|Localização da escola|Расположение школы
Use my current location|Usar mi ubicación actual|Aktuellen Standort nutzen|Mevcut konumumu kullan|使用当前位置|Usar minha localização atual|Использовать моё местоположение
Stand at the entrance and check the pin before publishing. Everyone will see this fixed location.|Sitúate en la entrada y comprueba el punto antes de publicarlo. Todos verán esta ubicación fija.|An den Eingang stellen und die Markierung vor der Veröffentlichung prüfen. Alle sehen diesen festen Standort.|Girişte durun ve yayınlamadan önce işareti kontrol edin. Herkes bu sabit konumu görecek.|请在入口处定位，发布前核对标记。所有人都将看到该固定位置。|Fique na entrada e confira o ponto antes de publicar. Todos verão este local fixo.|Встаньте у входа и проверьте метку перед публикацией. Все увидят эту постоянную точку.
Latitude, longitude|Latitud, longitud|Breitengrad, Längengrad|Enlem, boylam|纬度，经度|Latitude, longitude|Широта, долгота
Check on Google Maps|Ver en Google Maps|In Google Maps prüfen|Google Haritalar’da kontrol et|在谷歌地图上查看|Ver no Google Maps|Проверить в Google Картах
Publish school location|Publicar ubicación|Standort veröffentlichen|Okul konumunu yayınla|发布学校位置|Publicar localização|Опубликовать местоположение
Current school location|Ubicación publicada|Aktueller Schulstandort|Yayınlanan okul konumu|已公布的位置|Localização publicada|Опубликованное место
Only the neighbourhood is shown.|Solo se muestra el barrio.|Nur das Viertel wird angezeigt.|Yalnızca mahalle gösteriliyor.|目前仅显示街区。|Apenas o bairro está visível.|Указан только район.
Locating…|Localizando…|Standort wird ermittelt…|Konum bulunuyor…|定位中…|Localizando…|Определяем координаты…
Estimated accuracy|Precisión estimada|Geschätzte Genauigkeit|Tahmini doğruluk|估计精度|Precisão estimada|Оценка точности
Low accuracy. Retry outdoors or enter the entrance coordinates.|Poca precisión. Reintenta al aire libre o introduce las coordenadas de la entrada.|Ungenaue Position. Draußen wiederholen oder Koordinaten des Eingangs eingeben.|Doğruluk düşük. Dışarıda deneyin veya girişin koordinatlarını girin.|精度较低。请到室外重试或输入入口坐标。|Baixa precisão. Tente ao ar livre ou digite as coordenadas da entrada.|Низкая точность. Повторите на улице или введите координаты входа.
Allow GPS or enter the coordinates manually.|Activa el GPS o escribe las coordenadas.|GPS erlauben oder Koordinaten eingeben.|GPS’i açın veya koordinatları girin.|请允许定位或手动输入坐标。|Ative o GPS ou digite as coordenadas.|Разрешите геолокацию или введите координаты.
Enter valid latitude and longitude.|Introduce latitud y longitud válidas.|Gültige Koordinaten eingeben.|Geçerli koordinatlar girin.|请填写有效的经纬度。|Insira coordenadas válidas.|Введите верные координаты.
School location published.|Ubicación de la escuela publicada.|Schulstandort veröffentlicht.|Okul konumu yayınlandı.|学校位置已发布。|Localização da escola publicada.|Местоположение школы опубликовано.
Copy coordinates|Copiar coordenadas|Koordinaten kopieren|Koordinatları kopyala|复制坐标|Copiar coordenadas|Скопировать координаты
`)
})()
