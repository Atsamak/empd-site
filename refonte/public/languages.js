'use strict'
window.schoolLocale=(()=>{
 const X=window.lexicon,languages=X.languages
 function direction(code){
  document.documentElement.lang=code
  document.documentElement.dir=code==='ar'||code==='ary'||code==='arz'?'rtl':'ltr'
  document.documentElement.toggleAttribute('data-af',!!X.catalogue[code])
 }
 const legal=x=>Object.hasOwn(languages,x)
 const browser=(navigator.languages||[navigator.language]).map(v=>v?.split('-')[0]).find(legal)||'fr'
 const read=()=>{try{return localStorage.getItem('empd-langue')}catch{return null}}
 let chosen=read()
 let waiting=!legal(chosen)&&Object.hasOwn(X.catalogue,chosen)?chosen:null
 let locale=legal(chosen)?chosen:browser
 let automatic=!legal(chosen)&&!waiting
 direction(locale)
 let region=browser,located=null
 let choose=code=>{
  waiting=null
  automatic=code==='auto'
  locale=automatic?(X.catalogue[browser]?browser:located||region):legal(code)?code:'fr'
  try{if(automatic)localStorage.removeItem('empd-langue');else localStorage.setItem('empd-langue',locale)}catch{}
  direction(locale)
  return locale
 }
 function detect(code){
  if(!automatic||!legal(code))return
  const changed=code!==locale
  locale=code
  direction(code)
  if(changed)window.dispatchEvent(new CustomEvent('school:locale',{detail:code}))
 }
 function position(code,requested=false){
  if(!legal(code)||!automatic&&!requested||!requested&&X.catalogue[browser])return
  if(requested){
   automatic=true
   try{localStorage.removeItem('empd-langue')}catch{}
  }
  located=code
  detect(code)
 }
 async function byNetwork(){
  try{
   const res=await fetch('/api/language',{cache:'no-store',signal:AbortSignal.timeout(2200)})
   const info=await res.json()
   if(legal(info.language))region=info.language
  }catch{}
  if(!located&&!X.catalogue[browser])detect(region)
  return locale
 }
 const ready=automatic?byNetwork():Promise.resolve(locale)
 function select(value){
  if(value==='auto'){located=null;choose('auto');byNetwork();window.locateVisitor?.(false,true);return locale}
  return choose(value)
 }
 window.addEventListener('school:packs',()=>{
  if(waiting&&legal(waiting)&&read()===waiting)choose(waiting)
  window.dispatchEvent(new CustomEvent('school:locale',{detail:locale}))
 })
 const table={}
 const add=(rows)=>{
  for(const row of rows.trim().split('\n')){
   const [key,es,de,tr,zh,pt,ru]=row.split('|')
   if(key&&pt)table[key]={es,de,tr,zh,pt,ru}
  }
 }
 function translate(fr,en,code=locale){
  if(code==='fr')return fr
  if(X.catalogue[code])return X.lookup(fr,en,code)
  return table[en]?.[code]||en
 }
 return {get waiting(){return waiting},addRussian:rows=>Object.entries(rows).forEach(([k,v])=>{(table[k]??={}).ru=v}),languages,ready,translate,select,position,add,get active(){return locale},get auto(){return automatic}}
})()

window.schoolLocale.add(`Global School of the|Escuela Mundial de la|Weltschule für das|Dünya|世界学校|Escola Mundial da|Всемирная школа
Word of God|Palabra de Dios|Wort Gottes|Tanrı Sözü Okulu|上帝的话语|Palavra de Deus|Слова Божьего
Our school|La escuela|Unsere Schule|Okulumuz|学校简介|A escola
Teaching|Enseñanzas|Bibelstudium|Öğretiler|圣经教导|Ensinos
Media|Medios|Medien|Medya|媒体|Mídia
Praise and worship|Alabanza y adoración|Lobpreis und Anbetung|Övgü ve ibadet|赞美与敬拜|Louvor e adoração
Gallery|Galería|Galerie|Galeri|相册|Galeria
Contact|Contacto|Kontakt|İletişim|联系|Contato
Close|Cerrar|Schließen|Kapat|关闭|Fechar
Member area|Mi cuenta|Mitglieder|Üye alanı|会员中心|Área do membro
Hello GSWG, I would like to learn more about your gatherings.|Hola, quisiera información sobre las reuniones.|Hallo, ich möchte mehr über die Treffen erfahren.|Merhaba, toplantılar hakkında bilgi almak istiyorum.|您好，我想了解聚会的信息。|Olá, gostaria de informações sobre os encontros.
Play slideshow|Iniciar presentación|Diashow starten|Slaytları oynat|播放幻灯片|Iniciar apresentação
Pause slideshow|Pausar presentación|Diashow anhalten|Slaytları duraklat|暂停幻灯片|Pausar apresentação
Main menu|Menú principal|Hauptmenü|Ana menü|主菜单|Menu principal
Site language|Idioma del sitio|Sprache|Site dili|网站语言|Idioma do site
Automatic|Automático|Automatisch|Otomatik|自动|Automático
School|Escuela|Schule|Okul|学校|Escola
Explore|Explorar|Entdecken|Keşfet|探索|Explorar
Information and privacy|Aviso y privacidad|Info und Datenschutz|Bilgi ve gizlilik|说明与隐私|Informações e privacidade
Learn · Understand · Share|Aprender · Comprender · Compartir|Lernen · Verstehen · Teilen|Öğren · Anla · Paylaş|学习 · 理解 · 分享|Aprender · Entender · Partilhar
Study the Scriptures, grow in faith and share the Word of God from Yaoundé to the nations.|Profundizar en las Escrituras, crecer en la fe y compartir la Palabra de Dios desde Yaundé con todas las naciones.|Die Bibel verstehen, im Glauben wachsen und Gottes Wort von Yaoundé aus mit der Welt teilen.|Kutsal Yazıları anlayın, imanda büyüyün ve Tanrı’nın sözünü Yaoundé’den tüm dünyaya ulaştırın.|深入研读圣经，在信仰中成长，从雅温得向万国传扬上帝的话语。|Aprofundar o estudo das Escrituras, crescer na fé e partilhar a Palavra de Deus de Yaoundé para o mundo.
Discover the school|Conoce la escuela|Schule entdecken|Okulu tanı|了解学校|Conheça a escola
Study the Bible|Estudiar la Biblia|Die Bibel|Kutsal Kitabı|一起研读|Estudar a Bíblia
together|juntos|gemeinsam lesen|birlikte okuyalım|圣经|juntos
Join us at the GSWG centre on Thursdays and Fridays from 5 to 6 pm for a closer look at Scripture.|Estudiamos la Biblia los jueves y viernes de 17 a 18 h en el centro GSWG.|Donnerstags und freitags von 17 bis 18 Uhr lesen wir gemeinsam die Bibel im GSWG-Zentrum.|Perşembe ve cuma günleri 17.00–18.00 arası GSWG merkezinde birlikte Kutsal Kitabı inceliyoruz.|每周四和周五下午五点至六点，欢迎来学校一起研读圣经。|Estudamos a Bíblia no centro GSWG às quintas e sextas, das 17h às 18h.
Plan my visit|Planificar mi visita|Besuch planen|Ziyaret planla|计划到访|Planejar visita
Bible library|Biblioteca bíblica|Biblische Bibliothek|Kutsal Kitap kaynakları|圣经资料库|Biblioteca bíblica
The Word in|La Palabra en|Gottes Wort|Günlük hayatta|每日|A Palavra no
daily life|la vida diaria|im Alltag|Tanrı’nın sözü|读经|dia a dia
Read a passage, compare it across languages and prepare your questions for our next gathering.|Lee un pasaje, compara varios idiomas y prepara tus preguntas para el próximo encuentro.|Lies einen Abschnitt, vergleiche Übersetzungen und bereite Fragen für das nächste Treffen vor.|Bir bölüm okuyun, farklı dillerdeki çevirilerini karşılaştırın ve sorularınızı hazırlayın.|阅读经文，比较不同语言的译本，为下次聚会准备问题。|Leia uma passagem em vários idiomas e prepare suas perguntas para o próximo encontro.
Explore resources|Ver recursos|Zu den Materialien|Kaynaklara göz at|查看资源|Ver recursos
Our gatherings|Reuniones|Unsere Treffen|Toplantılar|聚会安排|Encontros
Next slide|Siguiente imagen|Nächstes Bild|Sonraki görsel|下一张|Próxima imagem
Previous slide|Imagen anterior|Vorheriges Bild|Önceki görsel|上一张|Imagem anterior
Praise & worship|Alabanza y adoración|Lobpreis und Anbetung|Övgü ve ibadet|赞美与敬拜|Louvor e adoração
Explore GSWG|Explorar GSWG|GSWG entdecken|GSWG’yi keşfet|探索 GSWG|Explorar a GSWG
Multilingual posts|Publicaciones multilingües|Mehrsprachige Beiträge|Çok dilli yayınlar|多语言信息|Publicações multilíngues
Read school messages or listen in your language.|Lee los mensajes de la escuela o escúchalos en tu idioma.|Lies oder höre die Beiträge der Schule in deiner Sprache.|Okulun mesajlarını kendi dilinizde okuyun veya dinleyin.|用你的语言阅读或收听学校发布的信息。|Leia ou ouça as mensagens da escola no seu idioma.
View posts|Ver publicaciones|Beiträge lesen|Yayınlara bak|查看信息|Ver publicações
School life|Vida escolar|Schulleben|Okul hayatı|校园生活|Vida escolar
A school in Yaoundé, open to the world|Una escuela en Yaundé abierta al mundo|Eine weltoffene Schule in Yaoundé|Yaoundé’de dünyaya açık bir okul|立足雅温得，面向世界|Uma escola em Yaoundé aberta ao mundo
In Happi, in the Odza neighbourhood, we meet every week to study the Bible. Bring your questions and take part in the conversation.|Cada semana nos reunimos en Happi, Odza, para estudiar la Biblia. Ven con tus preguntas y participa en la conversación.|Wir treffen uns jede Woche in Happi, Odza, zum Bibelstudium. Bring deine Fragen mit und rede mit.|Her hafta Happi, Odza’da Kutsal Kitabı inceliyoruz. Sorularınızı getirin ve sohbete katılın.|我们每周在奥扎区的哈皮一起学习圣经，欢迎带着问题来参加讨论。|Toda semana nos reunimos em Happi, Odza, para estudar a Bíblia. Traga suas perguntas e participe.
Our mission|Nuestra misión|Unsere Mission|Misyonumuz|我们的使命|Nossa missão
GSWG community|Comunidad GSWG|GSWG-Gemeinschaft|GSWG topluluğu|GSWG 社群|Comunidade GSWG
Your member area|Tu espacio personal|Dein Mitgliederbereich|Üye alanınız|个人中心|Sua área de membro
Find upcoming gatherings, update your profile and manage email updates.|Consulta las reuniones, actualiza tu perfil y elige qué noticias recibir.|Finde Termine, aktualisiere dein Profil und verwalte deine E-Mail-Abos.|Toplantıları görün, profilinizi güncelleyin ve e-posta tercihlerinizi belirleyin.|查看聚会日程，更新个人资料并管理邮件订阅。|Veja os encontros, atualize seu perfil e escolha as notícias que deseja receber.
Sign in|Iniciar sesión|Anmelden|Giriş yap|登录|Entrar
Create account|Crear cuenta|Konto erstellen|Hesap aç|创建账户|Criar conta
5 pm – 6 pm|17:00 – 18:00|17–18 Uhr|17.00 – 18.00|17:00 至 18:00|17h – 18h
Happening now|En curso|Jetzt live|Devam ediyor|正在进行|Em andamento
Next gathering|Próxima reunión|Nächstes Treffen|Sonraki toplantı|下次聚会|Próximo encontro
Cameroon time|Hora de Camerún|Ortszeit Kamerun|Kamerun saati|喀麦隆时间|Hora de Camarões
GSWG Centre, Happi, Odza, Yaoundé|Centro GSWG, Happi, Odza, Yaundé|GSWG-Zentrum, Happi, Odza, Yaoundé|GSWG Merkezi, Happi, Odza, Yaoundé|雅温得奥扎哈皮 GSWG 中心|Centro GSWG, Happi, Odza, Yaoundé
Add to calendar|Añadir al calendario|Zum Kalender hinzufügen|Takvime ekle|添加到日历|Adicionar ao calendário
View schedule|Ver programa|Alle Termine|Programı gör|查看日程|Ver agenda
Directions|Cómo llegar|Anfahrt|Yol tarifi|路线|Como chegar
GSWG Bible gathering|Reunión bíblica GSWG|Bibelstunde GSWG|GSWG Kutsal Kitap toplantısı|GSWG 圣经聚会|Encontro bíblico GSWG
Mendo Paulin founded the Global School of the Word of God (GSWG), or École Mondiale de la Parole de Dieu (EMPD), in Yaoundé and leads the school.|Mendo Paulin fundó en Yaundé la Global School of the Word of God (GSWG), también llamada École Mondiale de la Parole de Dieu (EMPD), y la dirige.|Mendo Paulin ist Gründer und Leiter der Global School of the Word of God (GSWG), auf Französisch École Mondiale de la Parole de Dieu (EMPD), in Yaoundé.|Yaoundé’deki Global School of the Word of God (GSWG), Fransızca adıyla École Mondiale de la Parole de Dieu (EMPD), Mendo Paulin tarafından kurulmuştur ve yönetilmektedir.|Mendo Paulin 在雅温得创立并负责管理 Global School of the Word of God（GSWG），法语校名为 École Mondiale de la Parole de Dieu（EMPD）。|Mendo Paulin fundou e dirige em Yaoundé a Global School of the Word of God (GSWG), em francês École Mondiale de la Parole de Dieu (EMPD).
Bible studies and gatherings to explore the Scriptures and put them into practice.|Estudios y encuentros para comprender y vivir las Escrituras.|Bibelstunden und Treffen, um die Schrift zu verstehen und im Alltag zu leben.|Kutsal Yazıları anlamak ve uygulamak için çalışmalar ve toplantılar.|通过查经和聚会，理解并践行圣经。|Estudos e encontros para compreender e viver as Escrituras.
Study with us|Estudia con nosotros|Mit uns lernen|Birlikte öğrenelim|一起学习|Estude conosco
Sharing the Word of God|Compartir la Palabra de Dios|Gottes Wort weitergeben|Tanrı’nın sözünü paylaşmak|传扬上帝的话语|Partilhar a Palavra de Deus
What happens at a Bible study?|¿Cómo estudiamos la Biblia?|Wie läuft eine Bibelstunde ab?|Kutsal Kitabı nasıl inceliyoruz?|如何查考圣经？|Como estudamos a Bíblia?
Based in Yaoundé, GSWG helps people understand the Bible and share it with others. Group study continues through personal reading in your own language.|Desde Yaundé ayudamos a comprender y compartir la Biblia. El estudio en grupo continúa con la lectura personal en tu idioma.|In Yaoundé helfen wir, die Bibel zu verstehen und weiterzugeben. Zu Hause liest du in deiner Sprache weiter.|Yaoundé’de Kutsal Kitabı anlamaya ve paylaşmaya yardımcı oluyoruz. Dersten sonra kendi dilinizde okumayı sürdürün.|我们在雅温得帮助学员理解并分享圣经。小组学习后，大家可以用母语继续阅读。|Em Yaoundé ajudamos a compreender e partilhar a Bíblia. O estudo em grupo continua com a leitura pessoal no seu idioma.
Choose a passage and write down your questions before the gathering. At the centre, we read it together and consider the words in context.|Elige un pasaje y anota tus preguntas. Volveremos a leerlo juntos en su contexto.|Wähle einen Abschnitt und notiere deine Fragen. Gemeinsam lesen wir ihn im Zusammenhang.|Bir bölüm seçip sorularınızı yazın. Metni birlikte bağlamı içinde okuyacağız.|聚会前选一段经文并写下问题。我们会一起结合上下文阅读。|Escolha uma passagem e anote suas perguntas. Vamos reler juntos o texto em seu contexto.
Our vision|Nuestra visión|Unsere Vision|Vizyonumuz|我们的愿景|Nossa visão
Connect Bible students in Cameroon and abroad. Online resources extend learning beyond Yaoundé.|Unir a estudiantes de la Biblia en Camerún y otros países gracias a recursos en línea.|Online-Material verbindet Bibelleser in Kamerun und anderen Ländern.|Çevrim içi kaynaklarla Kamerun ve diğer ülkelerdeki öğrencileri buluşturmak.|通过网络资源联系喀麦隆和海外的圣经学习者。|Unir estudantes da Bíblia em Camarões e no exterior com recursos digitais.
Our foundation|Nuestro fundamento|Unsere Grundlage|Temelimiz|我们的根基|Nosso fundamento
The school’s mission draws on Matthew 24:14 and the call to share the good news of the Kingdom with all nations.|Mateo 24:14 nos inspira a compartir la buena noticia del Reino con todas las naciones.|Matthäus 24,14 ermutigt uns, die gute Nachricht vom Reich allen Völkern zu verkünden.|Matta 24:14, Krallığın müjdesini tüm uluslara duyurma görevimize ilham verir.|马太福音 24:14 激励我们向万国传扬天国的福音。|Mateus 24:14 nos inspira a anunciar as boas notícias do Reino a todas as nações.
Your first visit|Tu primera visita|Dein erster Besuch|İlk ziyaretiniz|首次到访|Sua primeira visita
Meet us on Thursday or Friday, from 5 to 6 pm in Happi, Odza. Contact the centre if you need directions.|Ven los jueves o viernes de 17 a 18 h a Happi, Odza. Pide indicaciones al centro.|Komm donnerstags oder freitags von 17 bis 18 Uhr nach Happi, Odza. Wir helfen bei der Anfahrt.|Perşembe veya cuma 17.00–18.00 arası Happi, Odza’ya gelin. Yol tarifi için bize ulaşın.|欢迎周四或周五下午五至六点来哈皮。如需路线指引，请联系中心。|Venha às quintas ou sextas, das 17h às 18h, em Happi, Odza. Peça indicações ao centro.
Read in context|Leer en contexto|Im Zusammenhang lesen|Bağlamıyla okuyun|结合上下文|Ler no contexto
Identify the speaker, audience and preceding events. Compare two translations of the same chapter.|Identifica quién habla, a quién y qué ha pasado antes. Compara dos versiones del capítulo.|Wer spricht zu wem? Was geschah zuvor? Vergleiche zwei Übersetzungen des Kapitels.|Kim kime sesleniyor? Önce ne oldu? Bölümün iki çevirisini karşılaştırın.|辨认说话的人、听众与前文，对比同一章的两种译本。|Veja quem fala, para quem e o que aconteceu antes. Compare duas versões do capítulo.
Prepare questions|Preparar preguntas|Fragen vorbereiten|Soru hazırlayın|准备问题|Preparar perguntas
Write down a difficult word or an idea to clarify. Bring the references so you can find them during the gathering.|Anota lo que no entiendes y las referencias para encontrar el pasaje.|Notiere offene Fragen und die passenden Bibelstellen.|Sorularınızı ve ilgili ayetleri yazın.|记录疑问及相关经文的出处。|Anote dúvidas e referências para localizar a passagem.
Continue at home|Continuar en casa|Zu Hause weiterlesen|Evde devam edin|在家继续学习|Continuar em casa
Review your notes after the gathering. Choose one practical step for the week ahead.|Revisa tus notas y elige algo que aplicar esta semana.|Sieh deine Notizen durch. Was setzt du diese Woche um?|Notlarınızı inceleyip bu hafta uygulayacağınız bir şey seçin.|复习笔记，选一件本周可以实践的事。|Releia as anotações e escolha uma ação para a semana.
Contact us|Contáctanos|Kontakt|Bize ulaşın|联系我们|Fale conosco`)
window.schoolLocale.add(`Christian channels to watch from Cameroon and around the world.|Canales cristianos de Camerún y del mundo.|Christliche Sender aus Kamerun und aller Welt.|Kamerun ve dünyadan Hristiyan kanalları.|喀麦隆和世界各地的基督教频道。|Canais cristãos de Camarões e do mundo.
Explore channels|Ver canales|Sender entdecken|Kanalları keşfet|浏览频道|Ver canais
Watch programmes directly on each broadcaster’s website.|Los programas se abren en los sitios de los canales.|Programme öffnen sich auf den Seiten der Sender.|Programlar kanalın sitesinde açılır.|在各频道的网站观看节目。|Os programas abrem nos sites dos canais.
Times of worship and prayer to share together and continue at home.|Momentos de alabanza y oración en comunidad y en casa.|Gemeinsam und zu Hause beten und Gott loben.|Toplulukta ve evde ibadet ve dua.|一起敬拜和祷告，也可在家继续。|Momentos de louvor e oração em grupo e em casa.
Selected channels|Canales destacados|Ausgewählte Sender|Seçili kanallar|精选频道|Canais selecionados
Explore these groups on their YouTube channels.|Visita los canales de los grupos en YouTube.|Besuche die Gruppen auf YouTube.|Grupları YouTube’da keşfedin.|前往这些团体的 YouTube 频道。|Conheça os grupos no YouTube.
Study Scripture in several languages and prepare for a Bible gathering.|Estudia la Biblia en varios idiomas y prepara tu próxima reunión.|Studiere die Bibel in mehreren Sprachen und bereite dich aufs Treffen vor.|Kutsal Kitabı farklı dillerde inceleyip toplantıya hazırlanın.|用多种语言研读圣经，为聚会做准备。|Estude a Bíblia em vários idiomas e prepare o encontro.
Bibles and study tools|Biblias y herramientas|Bibeln und Hilfsmittel|Kutsal Kitap ve çalışma araçları|圣经与学习工具|Bíblias e ferramentas
Read passages, compare versions and look up words on these external websites.|En estos sitios puedes leer, comparar versiones y buscar palabras.|Hier kannst du lesen, Übersetzungen vergleichen und Wörter nachschlagen.|Bu sitelerde okuyun, çevirileri karşılaştırın ve kelime arayın.|在这些网站阅读、比较译本和查找词义。|Nestes sites você pode ler, comparar versões e consultar palavras.
Optional tool|Herramienta opcional|Optionales Werkzeug|İsteğe bağlı araç|可选工具|Ferramenta opcional
Choose audio or paste text and listen to the translation in your language.|Elige un audio o pega un texto y escucha la traducción en tu idioma.|Wähle eine Audiodatei oder füge Text ein und höre die Übersetzung in deiner Sprache.|Bir ses dosyası seçin veya metin yapıştırın. Çeviriyi kendi dilinizde dinleyin.|选择音频或粘贴文字，收听你所选语言的译文。|Escolha um áudio ou cole um texto e ouça a tradução no seu idioma.
Translate now|Traducir ahora|Jetzt übersetzen|Şimdi çevir|立即翻译|Traduzir agora
Thursdays and Fridays|Jueves y viernes|Donnerstag und Freitag|Perşembe ve cuma|周四和周五|Quintas e sextas
Every Thursday and Friday from 5 to 6 pm at the GSWG centre in Happi, Odza.|Cada jueves y viernes de 17 a 18 h en el centro GSWG, Happi, Odza.|Jeden Donnerstag und Freitag von 17 bis 18 Uhr im GSWG-Zentrum in Happi, Odza.|Her perşembe ve cuma 17.00–18.00, Happi, Odza’daki GSWG merkezinde.|每周四和周五下午五至六点在哈皮 GSWG 中心聚会。|Às quintas e sextas, das 17h às 18h, no centro GSWG em Happi, Odza.
School news|Noticias|Neuigkeiten|Haberler|学校动态|Notícias
All times are local to Yaoundé (UTC+1).|Hora local de Yaundé (UTC+1).|Ortszeit Yaoundé (UTC+1).|Yaoundé yerel saati (UTC+1).|雅温得当地时间（UTC+1）。|Horário de Yaoundé (UTC+1).
News on Facebook|Noticias en Facebook|Neues auf Facebook|Facebook haberleri|Facebook 动态|Notícias no Facebook
Contact the centre|Contactar con el centro|Zentrum kontaktieren|Merkeze ulaşın|联系中心|Contatar o centro
Have a question about a gathering or need directions? Visit us in Happi, in the Odza neighbourhood of Yaoundé.|¿Necesitas indicaciones o información sobre una reunión? Estamos en Happi, Odza, Yaundé.|Fragen zur Anfahrt oder zu einem Treffen? Besuche uns in Happi, Odza, Yaoundé.|Toplantı veya ulaşım hakkında sorularınız mı var? Happi, Odza, Yaoundé’deyiz.|想咨询聚会或路线？欢迎到雅温得奥扎区哈皮中心来。|Dúvidas sobre os encontros ou o caminho? Estamos em Happi, Odza, Yaoundé.
Cameroon|Camerún|Kamerun|Kamerun|喀麦隆|Camarões
Visit the centre|Visitar el centro|Zentrum besuchen|Merkezi ziyaret edin|到访中心|Visite o centro
Thursdays and Fridays, 5 to 6 pm|Jueves y viernes, 17 a 18 h|Donnerstag und Freitag, 17–18 Uhr|Perşembe ve cuma 17.00–18.00|周四和周五 17:00 至 18:00|Quintas e sextas, das 17h às 18h
Open map|Ver mapa|Karte öffnen|Haritayı aç|查看地图|Ver mapa
Message on WhatsApp|Escribir por WhatsApp|WhatsApp-Nachricht|WhatsApp mesajı|发送 WhatsApp 消息|Mensagem no WhatsApp
Your name|Tu nombre|Dein Name|Adınız|姓名|Seu nome
Your message|Tu mensaje|Deine Nachricht|Mesajınız|留言|Sua mensagem
Hello, I would like to attend a GSWG gathering.|Hola, quisiera asistir a una reunión de GSWG.|Hallo, ich möchte an einem Treffen teilnehmen.|Merhaba, bir toplantıya katılmak istiyorum.|您好，我想参加学校的聚会。|Olá, gostaria de participar de um encontro da GSWG.
Open WhatsApp|Abrir WhatsApp|WhatsApp öffnen|WhatsApp’ı aç|打开 WhatsApp|Abrir WhatsApp
Review and send your message in WhatsApp.|Revisa y envía el mensaje en WhatsApp.|Prüfe und sende die Nachricht in WhatsApp.|Mesajı WhatsApp’ta kontrol edip gönderin.|在 WhatsApp 中检查并发送消息。|Confira e envie a mensagem no WhatsApp.
Reading together|Leer juntos|Gemeinsam lesen|Birlikte okuma|一起阅读|Leitura em grupo
Group study|Estudio en grupo|Gruppenarbeit|Grup çalışması|小组学习|Estudo em grupo
Community|Comunidad|Gemeinschaft|Topluluk|社群|Comunidade
Scripture|Escrituras|Heilige Schrift|Kutsal Yazılar|圣经|Escrituras
A moment of prayer|Un momento de oración|Ein Moment des Gebets|Dua zamanı|祷告时刻|Momento de oração
Illustrations created to evoke the life of the school. These are not photographs of actual GSWG events.|Estas ilustraciones evocan la vida escolar. No son fotos de eventos reales.|Illustrationen zum Schulleben, keine Fotos realer Veranstaltungen.|Bunlar okul yaşamını betimleyen görsellerdir, gerçek etkinlik fotoğrafları değildir.|这些插图描绘校园生活，并非真实活动的照片。|Ilustrações da vida escolar. Não são fotos de eventos reais.
Previous|Anterior|Zurück|Önceki|上一个|Anterior
Next|Siguiente|Weiter|Sonraki|下一个|Próximo
About this website|Sobre el sitio|Über diese Website|Site hakkında|关于本站|Sobre o site
Images are generated illustrations. The people shown are not identified as members of the school.|Las imágenes generadas no identifican a alumnos reales.|Die erstellten Bilder zeigen keine identifizierten Schulmitglieder.|Görseller okulun gerçek üyelerini tanımlamaz.|生成的插图不代表实际学员。|As ilustrações geradas não identificam membros da escola.
The default language follows the country estimated by the host or browser preferences. You can change it. When signed in, administrators see your last sign-in and estimated recent activity. The member area uses Supabase for sign-in, profiles and subscriptions. The website is open to all.|El idioma inicial depende del país estimado o del navegador. Puedes cambiarlo. Al iniciar sesión, los administradores ven tu último acceso y la actividad reciente estimada. Usamos Supabase para cuentas y suscripciones.|Die Sprache richtet sich nach dem vermuteten Land oder dem Browser und ist änderbar. Admins sehen die letzte Anmeldung und geschätzte Aktivität angemeldeter Mitglieder. Konten und Abos laufen über Supabase.|Dil tahmini ülke veya tarayıcıya göre seçilir ve değiştirilebilir. Yöneticiler üyelerin son girişini ve tahmini son etkinliğini görür. Hesaplar ve abonelikler Supabase üzerinden yönetilir.|默认语言根据所在国家或浏览器偏好选择，可以更改。登录后管理员可查看最近登录时间和大致活动状态。账户与订阅由 Supabase 管理。|O idioma inicial depende do país estimado ou do navegador e pode ser alterado. Administradores veem o último acesso e a atividade recente estimada de membros conectados. Contas e assinaturas usam o Supabase.
Your browser keeps your language and translation projects on this device. Automatic tools download their models on demand. Preview voices depend on your browser.|El navegador guarda el idioma y los proyectos en este dispositivo. Los modelos se descargan según el uso.|Der Browser speichert Sprache und Projekte lokal. Modelle werden bei Bedarf geladen.|Tarayıcı dil ve projeleri cihazda saklar. Modeller gerektiğinde indirilir.|语言和项目保存在本机，模型按需下载。|O navegador salva idioma e projetos no aparelho e baixa modelos sob demanda.
External sites operate independently. WhatsApp messages are only sent when you send them in WhatsApp.|Los enlaces externos son independientes. Tú envías los mensajes en WhatsApp.|Externe Seiten sind unabhängig. Du sendest Nachrichten selbst in WhatsApp.|Dış siteler bağımsızdır. Mesajı WhatsApp’ta siz gönderirsiniz.|外部网站独立运营，WhatsApp 消息需由你发送。|Sites externos são independentes. Você envia as mensagens no WhatsApp.
Enter a name and a message.|Escribe tu nombre y mensaje.|Name und Nachricht eingeben.|Ad ve mesaj girin.|请填写姓名和留言。|Informe seu nome e a mensagem.
Listen|Escuchar|Anhören|Dinle|收听|Ouvir
Cancel|Cancelar|Abbrechen|İptal|取消|Cancelar
Copy|Copiar|Kopieren|Kopyala|复制|Copiar
Text|Texto|Text|Metin|文本|Texto
WAV voice|Voz WAV|WAV-Datei|WAV ses|WAV 语音|Voz WAV
Translation and speech models download to this device on first use and may need several hundred MB.|La primera vez se descargan modelos de traducción y voz que pueden ocupar varios cientos de MB.|Beim ersten Mal werden Sprach- und Übersetzungsmodelle geladen. Sie können mehrere Hundert MB benötigen.|İlk kullanımda çeviri ve ses modelleri indirilir. Birkaç yüz MB gerekebilir.|首次使用需下载翻译和语音模型，可能占用数百 MB。|No primeiro uso os modelos de tradução e voz podem exigir centenas de MB.
Languages and audio|Idiomas y audio|Sprachen und Audio|Diller ve ses|语言与音频|Idiomas e áudio
Quick translation|Traducción rápida|Schnellübersetzung|Hızlı çeviri|快速翻译|Tradução rápida
Original language|Idioma original|Ausgangssprache|Kaynak dil|原文语言|Idioma original
Choose audio|Elegir audio|Audio wählen|Ses dosyası seç|选择音频|Escolher áudio
Source text|Texto original|Ausgangstext|Kaynak metin|原文|Texto original
Or paste text here…|O pega el texto aquí…|Oder füge hier Text ein…|Veya buraya metin yapıştırın…|或在此粘贴文字…|Ou cole o texto aqui…
Translate|Traducir|Übersetzen|Çevir|翻译|Traduzir
Translate to|Traducir a|Zielsprache|Hedef dil|目标语言|Traduzir para
Translation|Traducción|Übersetzung|Çeviri|译文|Tradução
Your translation will appear here.|Aquí aparecerá tu traducción.|Hier erscheint deine Übersetzung.|Çeviriniz burada görünecek.|译文将显示在这里。|Sua tradução aparecerá aqui.
Advanced studio|Estudio avanzado|Erweitertes Studio|Gelişmiş stüdyo|高级工作室|Estúdio avançado
Remove|Quitar|Entfernen|Kaldır|移除|Remover
The transcript will appear here.|La transcripción aparecerá aquí.|Hier erscheint das Transkript.|Sesin metni burada görünecek.|转写结果会显示在这里。|A transcrição aparecerá aqui.
Posts|Publicaciones|Beiträge|Yayınlar|发布信息|Publicações
Loading…|Cargando…|Wird geladen…|Yükleniyor…|正在加载…|Carregando…
No messages yet|Aún no hay mensajes|Noch keine Beiträge|Henüz mesaj yok|暂无信息|Nenhuma mensagem ainda
Show more|Ver más|Mehr anzeigen|Daha fazla|查看更多|Ver mais
Posts unavailable.|Publicaciones no disponibles.|Beiträge nicht verfügbar.|Yayınlar kullanılamıyor.|暂时无法加载信息。|Publicações indisponíveis.
Retry|Reintentar|Erneut versuchen|Tekrar dene|重试|Tentar novamente
Original audio|Audio original|Originalaudio|Orijinal ses|原始音频|Áudio original
Translate audio|Traducir audio|Audio übersetzen|Sesi çevir|翻译音频|Traduzir áudio
Download original|Descargar original|Original laden|Orijinali indir|下载原件|Baixar original
Document|Documento|Dokument|Belge|文档|Documento
Original|Original|Original|Orijinal|原文|Original
Transcribed audio|Audio transcrito|Transkript|Ses dökümü|音频转写|Áudio transcrito
Voice unavailable. Try WAV voice.|Voz no disponible. Prueba la voz WAV.|Keine Stimme verfügbar. Versuche WAV.|Ses yok. WAV seçeneğini deneyin.|无可用语音。请尝试 WAV。|Voz indisponível. Tente WAV.
Stop|Detener|Stopp|Durdur|停止|Parar
Loading translation…|Cargando traducción…|Übersetzung lädt…|Çeviri yükleniyor…|正在翻译…|Carregando tradução…
Preparing…|Preparando…|Vorbereitung…|Hazırlanıyor…|正在准备…|Preparando…
Transcribing speech…|Transcribiendo…|Transkription läuft…|Ses yazıya dönüştürülüyor…|正在转写语音…|Transcrevendo…
Select Translate to activate this language on this device.|Pulsa Traducir para activar este idioma en tu dispositivo.|Klicke auf Übersetzen, um diese Sprache zu aktivieren.|Bu dili cihazınızda etkinleştirmek için Çevir’e dokunun.|点击翻译，在此设备上启用该语言。|Clique em Traduzir para ativar este idioma.
Add some text or audio.|Añade un texto o audio.|Text oder Audio hinzufügen.|Metin veya ses ekleyin.|请添加文字或音频。|Adicione texto ou áudio.
Unable to complete. Check the format, connection and available memory.|Comprueba el formato, la conexión y la memoria disponible.|Prüfe Format, Verbindung und Speicherplatz.|Biçimi, bağlantıyı ve belleği kontrol edin.|请检查文件格式、网络和可用内存。|Verifique o formato, a conexão e a memória.
Text copied|Texto copiado|Text kopiert|Metin kopyalandı|已复制|Texto copiado`)
window.schoolLocale.add(`Sign up|Registrarse|Registrieren|Kayıt ol|注册|Cadastrar
Email link|Enlace por correo|E-Mail-Link|E-posta bağlantısı|邮件链接|Link por e-mail
Forgot password|Olvidé mi contraseña|Passwort vergessen|Şifremi unuttum|忘记密码|Esqueci a senha
Choose a password|Elegir contraseña|Passwort wählen|Şifre seç|设置密码|Escolher senha
Home|Inicio|Start|Anasayfa|首页|Início
Incorrect email or password.|Correo o contraseña incorrectos.|E-Mail oder Passwort falsch.|E-posta veya şifre hatalı.|邮箱或密码错误。|E-mail ou senha incorretos.
Choose a stronger password.|Elige una contraseña más segura.|Wähle ein stärkeres Passwort.|Daha güçlü bir şifre seçin.|请选择更安全的密码。|Escolha uma senha mais forte.
Confirm your email before signing in.|Confirma tu correo antes de entrar.|Bestätige zuerst deine E-Mail.|Önce e-postanızı doğrulayın.|请先验证邮箱。|Confirme o e-mail antes de entrar.
Try signing in or resetting your password.|Inicia sesión o restablece la contraseña.|Anmelden oder Passwort zurücksetzen.|Giriş yapın veya şifrenizi sıfırlayın.|请登录或重设密码。|Entre ou redefina a senha.
Choose a different password.|Elige otra contraseña.|Wähle ein anderes Passwort.|Başka bir şifre seçin.|请选择其他密码。|Escolha outra senha.
Wait before requesting another email.|Espera antes de pedir otro correo.|Warte vor der nächsten Anfrage.|Yeni e-posta istemeden önce bekleyin.|请稍后再申请邮件。|Aguarde antes de pedir outro e-mail.
This link has expired. Request a new one.|Enlace caducado. Pide otro.|Link abgelaufen. Fordere einen neuen an.|Bağlantı süresi doldu. Yenisini isteyin.|链接已过期，请重新申请。|Link expirado. Solicite outro.
Request failed. Check your connection and try again.|Error de conexión. Vuelve a intentarlo.|Verbindung prüfen und erneut versuchen.|Bağlantıyı kontrol edip tekrar deneyin.|请检查网络后重试。|Verifique a conexão e tente novamente.
Confirm password|Confirmar contraseña|Passwort bestätigen|Şifreyi doğrula|确认密码|Confirmar senha
New password|Nueva contraseña|Neues Passwort|Yeni şifre|新密码|Nova senha
Password|Contraseña|Passwort|Şifre|密码|Senha
Full name|Nombre completo|Vollständiger Name|Ad soyad|姓名|Nome completo
Send me school news by email.|Quiero recibir noticias por correo.|Ich möchte Neuigkeiten per E-Mail erhalten.|Okul haberlerini e-postayla almak istiyorum.|我希望通过邮件收到学校动态。|Quero receber notícias por e-mail.
Join the school|Únete a la escuela|Mitglied werden|Okula katılın|加入学校|Participe da escola
Sign in by email|Acceder por correo|Per E-Mail anmelden|E-posta ile giriş|邮箱登录|Entrar por e-mail
Welcome back|Te damos la bienvenida|Willkommen zurück|Tekrar hoş geldiniz|欢迎回来|Boas-vindas
Enter your email to receive a password reset link.|Escribe tu correo para restablecer la contraseña.|Gib deine E-Mail zum Zurücksetzen des Passworts ein.|Şifrenizi sıfırlamak için e-posta adresinizi girin.|输入邮箱以接收重设密码链接。|Informe seu e-mail para redefinir a senha.
Receive a one-time sign-in link in your inbox.|Recibe un enlace de acceso de un solo uso.|Erhalte einen einmaligen Anmeldelink.|Tek kullanımlık giriş bağlantısı alın.|接收一次性登录链接。|Receba um link de acesso de uso único.
Email address|Correo electrónico|E-Mail-Adresse|E-posta adresi|邮箱|E-mail
At least eight characters.|Al menos ocho caracteres.|Mindestens acht Zeichen.|En az sekiz karakter.|至少八个字符。|No mínimo oito caracteres.
Send link|Enviar enlace|Link senden|Bağlantı gönder|发送链接|Enviar link
Return to sign in|Volver a iniciar sesión|Zurück zur Anmeldung|Girişe dön|返回登录|Voltar ao login
Need help?|¿Necesitas ayuda?|Brauchst du Hilfe?|Yardım mı lazım?|需要帮助？|Precisa de ajuda?
Contact the school|Contactar a la escuela|Schule kontaktieren|Okulla iletişim|联系学校|Contatar a escola
Enter your name.|Escribe tu nombre.|Namen eingeben.|Adınızı girin.|请输入姓名。|Digite seu nome.
One moment…|Un momento…|Einen Moment…|Lütfen bekleyin…|请稍候…|Um momento…
Check your inbox to confirm your account. Existing members can sign in.|Confirma tu cuenta por correo. Si ya eres miembro, inicia sesión.|Prüfe dein Postfach zur Bestätigung. Mitglieder können sich anmelden.|Hesabınızı e-postayla doğrulayın. Üyeyseniz giriş yapın.|请查看邮件确认账户。已有账户请登录。|Confirme a conta pelo e-mail. Se já é membro, entre.
If this address matches an account, you will receive a link by email.|Si hay una cuenta, recibirás un enlace.|Bei bestehendem Konto erhältst du einen Link.|Hesabınız varsa bağlantı gönderilecektir.|若账户存在，你将收到邮件链接。|Se houver uma conta, você receberá um link.
Continue with|Continuar con|Weiter mit|Devam et|继续使用|Continuar com
Save password|Guardar contraseña|Passwort speichern|Şifreyi kaydet|保存密码|Salvar senha
Back to profile|Volver al perfil|Zum Profil|Profile dön|返回个人资料|Voltar ao perfil
Passwords do not match.|Las contraseñas no coinciden.|Passwörter stimmen nicht überein.|Şifreler eşleşmiyor.|密码不一致。|As senhas não coincidem.
Your password was updated.|Contraseña actualizada.|Passwort aktualisiert.|Şifre güncellendi.|密码已更新。|Senha atualizada.
Administrator|Administrador|Administrator|Yönetici|管理员|Administrador
My account|Mi cuenta|Mein Konto|Hesabım|我的账户|Minha conta
Welcome|Bienvenido|Willkommen|Hoş geldiniz|欢迎|Boas-vindas
Save preferences|Guardar preferencias|Einstellungen speichern|Tercihleri kaydet|保存设置|Salvar preferências
Your profile could not be loaded.|No se pudo cargar el perfil.|Profil nicht verfügbar.|Profil yüklenemedi.|无法加载个人资料。|Não foi possível carregar o perfil.
Manage members|Gestionar miembros|Mitglieder verwalten|Üyeleri yönet|管理会员|Gerenciar membros
Gatherings|Reuniones|Treffen|Toplantılar|聚会|Encontros
Resources|Recursos|Materialien|Kaynaklar|资源|Recursos
Change password|Cambiar contraseña|Passwort ändern|Şifre değiştir|修改密码|Alterar senha
Sign out|Cerrar sesión|Abmelden|Çıkış yap|退出|Sair
Welcome |Bienvenido |Willkommen |Hoş geldiniz |欢迎 |Boas-vindas 
Your preferences are saved.|Preferencias guardadas.|Gespeichert.|Kaydedildi.|偏好已保存。|Preferências salvas.
Sign-in is currently unavailable. Please contact the school for support.|Acceso no disponible. Contacta a la escuela.|Anmeldung nicht möglich. Kontaktiere die Schule.|Giriş kullanılamıyor. Okulla iletişime geçin.|暂时无法登录，请联系学校。|Login indisponível. Contate a escola.
Connection interrupted|Conexión interrumpida|Verbindung unterbrochen|Bağlantı kesildi|连接中断|Conexão interrompida
We could not verify your session.|No se pudo verificar tu sesión.|Sitzung nicht bestätigt.|Oturum doğrulanamadı.|无法验证会话。|Não foi possível verificar a sessão.
Try again|Reintentar|Erneut versuchen|Yeniden dene|重试|Tente novamente
Service unavailable or insufficient rights.|Servicio no disponible o sin permiso.|Dienst nicht verfügbar oder keine Berechtigung.|Hizmet yok veya yetki yetersiz.|服务不可用或权限不足。|Serviço indisponível ou permissão insuficiente.
Administration|Administración|Verwaltung|Yönetim|管理|Administração
Dashboard|Panel de control|Übersicht|Kontrol paneli|控制面板|Painel
Refresh|Actualizar|Aktualisieren|Yenile|刷新|Atualizar
Add member|Añadir miembro|Mitglied hinzufügen|Üye ekle|添加会员|Adicionar membro
New post|Nueva publicación|Neuer Beitrag|Yeni yayın|新建信息|Nova publicação
Members|Miembros|Mitglieder|Üyeler|会员|Membros
Sign-ins|Accesos|Anmeldungen|Girişler|登录情况|Acessos
Search|Buscar|Suchen|Ara|搜索|Pesquisar
Name or email|Nombre o correo|Name oder E-Mail|Ad veya e-posta|姓名或邮箱|Nome ou e-mail
Filter|Filtrar|Filtern|Filtrele|筛选|Filtrar
All members|Todos los miembros|Alle Mitglieder|Tüm üyeler|所有会员|Todos os membros
Recently active|Actividad reciente|Kürzlich aktiv|Yakın zamanda aktif|最近活跃|Ativos recentemente
Administrators|Administradores|Administratoren|Yöneticiler|管理员|Administradores
Signed in before|Con accesos|Schon angemeldet|Giriş yapanlar|曾登录|Já acessaram
Never signed in|Sin accesos|Nie angemeldet|Hiç giriş yapmamış|从未登录|Nunca acessaram
Suspended|Suspendidos|Gesperrt|Askıya alınmış|已停用|Suspensos
Working…|Procesando…|In Arbeit…|İşleniyor…|处理中…|Processando…
Action failed.|La acción falló.|Aktion fehlgeschlagen.|İşlem başarısız.|操作失败。|Falha na operação.
Loading members…|Cargando miembros…|Mitglieder werden geladen…|Üyeler yükleniyor…|正在加载会员…|Carregando membros…
Cannot load members. Check your administrator access.|No se pudo cargar la lista. Verifica tus permisos.|Liste nicht verfügbar. Prüfe deine Adminrechte.|Liste yüklenemedi. Yetkinizi kontrol edin.|无法加载，请检查权限。|Lista indisponível. Verifique suas permissões.
Sign-in history unavailable. |Historial no disponible. |Verlauf nicht verfügbar. |Geçmiş kullanılamıyor. |无登录记录。|Histórico indisponível. 
Activity estimated over the last 3 minutes while the site is visible or profiles are edited. Dates use your local time.|Actividad estimada en los últimos 3 minutos con la página visible o al editar el perfil. Hora local.|Geschätzte Aktivität der letzten 3 Minuten bei sichtbarer Seite oder Profiländerung. Ortszeit.|Sayfa görünürken veya profil düzenlenirken son 3 dakikadaki tahmini etkinlik. Yerel saat.|显示页面可见或资料修改时最近三分钟的大致活动情况。日期为当地时间。|Atividade estimada nos últimos 3 minutos com o site visível ou edição do perfil. Hora local.
You|Tú|Du|Siz|你|Você
Member|Miembro|Mitglied|Üye|会员|Membro
Last sign-in|Último acceso|Letzte Anmeldung|Son giriş|上次登录|Último acesso
Never|Nunca|Nie|Hiç|从未|Nunca
Last activity|Última actividad|Letzte Aktivität|Son etkinlik|最近活动|Última atividade
Joined|Registro|Beitritt|Kayıt|注册日期|Cadastro
Remove admin|Quitar derechos|Rechte entziehen|Yetkiyi kaldır|移除权限|Retirar direitos
Make admin|Hacer administrador|Zum Admin ernennen|Yönetici yap|设为管理员|Tornar administrador
Reactivate|Reactivar|Freischalten|Etkinleştir|重新启用|Reativar
Suspend|Suspender|Sperren|Askıya al|暂停|Suspender
Delete|Eliminar|Löschen|Sil|删除|Excluir
No results|Sin resultados|Keine Ergebnisse|Sonuç yok|无结果|Sem resultados
A private link will be created. Share it only with this person so they can set their password.|Comparte el enlace privado solo con esta persona para que elija su contraseña.|Teile den privaten Link nur mit dieser Person, damit sie ein Passwort wählt.|Şifre belirleme bağlantısını yalnızca bu kişiye gönderin.|仅向本人提供私密链接，以便设置密码。|Compartilhe o link privado apenas com a pessoa convidada para definir a senha.
Create invitation|Crear invitación|Einladung erstellen|Davet oluştur|创建邀请|Criar convite
Invitation created|Invitación creada|Einladung erstellt|Davet oluşturuldu|邀请已创建|Convite criado
Private link for|Enlace privado para|Privater Link für|Özel bağlantı|私人邀请链接|Link privado para
Copy link|Copiar enlace|Link kopieren|Bağlantıyı kopyala|复制链接|Copiar link
Delete this account|Eliminar esta cuenta|Konto löschen|Hesabı sil|删除此账户|Excluir conta
Remove administrator rights|Quitar derechos de administrador|Adminrechte entziehen|Yönetici yetkisini kaldır|撤销管理权限|Retirar direitos de administrador
Suspend this member|Suspender miembro|Mitglied sperren|Üyeyi askıya al|暂停会员|Suspender membro
Reactivate this member|Reactivar miembro|Mitglied freischalten|Üyeyi etkinleştir|重新启用会员|Reativar membro
Deletion is permanent. Enter this account’s email address to confirm.|La eliminación es definitiva. Escribe el correo de la cuenta para confirmar.|Unwiderruflich. Zur Bestätigung die E-Mail-Adresse des Kontos eingeben.|Silme kalıcıdır. Onaylamak için hesabın e-posta adresini girin.|删除不可撤销。输入此账户邮箱以确认。|Exclusão definitiva. Digite o e-mail da conta para confirmar.
This person will return to member status.|Esta persona volverá a ser miembro.|Diese Person wird wieder Mitglied.|Kişi yeniden üye olacak.|此人将恢复普通会员身份。|Esta pessoa voltará a ser membro.
This person will be able to manage members, administrator roles and site publications.|Podrá gestionar miembros, permisos y publicaciones.|Diese Person kann Mitglieder, Rechte und Beiträge verwalten.|Bu kişi üyeleri, yetkileri ve yayınları yönetebilecek.|此人将能管理会员、权限和信息。|Poderá gerenciar membros, permissões e publicações.
This person will no longer be able to sign in.|No podrá iniciar sesión.|Anmeldung wird gesperrt.|Giriş yapamayacak.|此人将无法登录。|Não poderá entrar.
This person will be able to sign in again.|Podrá volver a entrar.|Anmeldung wieder möglich.|Yeniden giriş yapabilecek.|此人可再次登录。|Poderá voltar a entrar.
Confirm|Confirmar|Bestätigen|Onayla|确认|Confirmar
Email does not match.|El correo no coincide.|E-Mail stimmt nicht überein.|E-posta eşleşmiyor.|邮箱不匹配。|O e-mail não confere.
Published|Publicado|Veröffentlicht|Yayında|已发布|Publicado
Draft|Borrador|Entwurf|Taslak|草稿|Rascunho
Edit|Editar|Bearbeiten|Düzenle|编辑|Editar
No posts|Sin publicaciones|Keine Beiträge|Yayın yok|暂无信息|Sem publicações
Post in French|Publicación en francés|Beitrag auf Französisch|Fransızca yayın|法语信息|Publicação em francês
Title|Título|Titel|Başlık|标题|Título
Message in French|Mensaje en francés|Französischer Text|Fransızca mesaj|法语内容|Mensagem em francês
French audio|Audio en francés|Französische Aufnahme|Fransızca ses|法语音频|Áudio em francês
Audio files have a public URL even in drafts. Only upload files you may share publicly.|El audio tiene una URL pública incluso en borrador. Solo sube material autorizado.|Audio hat auch im Entwurf eine öffentliche URL. Nur freigegebene Dateien hochladen.|Taslaklarda bile sesin adresi herkese açıktır. Yalnız paylaşım izniniz olan sesleri yükleyin.|即使是草稿，音频链接也公开。请只上传有权分享的文件。|O áudio tem URL pública mesmo no rascunho. Envie apenas arquivos autorizados.
Visibility|Visibilidad|Sichtbarkeit|Görünürlük|可见范围|Visibilidade
Publish on website|Publicar en el sitio|Auf der Website veröffentlichen|Sitede yayınla|在网站上发布|Publicar no site
Save|Guardar|Speichern|Kaydet|保存|Salvar
Add a title and a message or audio file.|Añade título y mensaje o audio.|Titel und Text oder Audio hinzufügen.|Başlık ve metin veya ses ekleyin.|添加标题以及文字或音频。|Adicione título e mensagem ou áudio.
Audio upload failed.|Error al subir el audio.|Audio-Upload fehlgeschlagen.|Ses yüklenemedi.|音频上传失败。|Falha ao enviar áudio.
Could not save.|No se pudo guardar.|Speichern fehlgeschlagen.|Kaydedilemedi.|保存失败。|Não foi possível salvar.
Link copied|Enlace copiado|Link kopiert|Bağlantı kopyalandı|链接已复制|Link copiado`)
