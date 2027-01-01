'use strict'
// These are interface translations, distinct from the voices, OCR and translation engines.
window.lexicon=(()=>{
 const base={fr:'Français',en:'English',de:'Deutsch',es:'Español',tr:'Türkçe',zh:'中文',pt:'Português',ru:'Русский'}
 const catalogue={},packs={},languages={...base}
 const add=(zone,rows)=>rows.trim().split('\n').forEach(line=>{
  const [code,name,alias='']=line.split('|')
  catalogue[code]={name,alias,zone}
 })
 add('cm',`ff|Fulfulde|Peul Fula Fufuldé Adamawa
ha|Hausa|Haoussa
wes|Kamtok|Pidgin English du Cameroun Cameroon Pidgin
ewo|Ewondo|Ewondo Kóló Wondo Beti Yaoundé
dua|Duala|Douala
bas|Bàsàa|Basaa Bassa Cameroun
bum|Bulu|Boulou Beti
bbj|Ghomálá’|Ghomala Bamiléké Bandjoun Baham
byv|Mə̀dʉ̂mbɑ̀|Medumba Bamiléké Bangangté
ybb|Yemba|Bamiléké Dschang Yémba
fmp|Fe’efe’e|Fe'efe'e Feefe Nufi Bamiléké Bafang
bax|Shüpamom|Bamoun Bamum Foumban
eto|Éton|Eton Beti
fan|Fang|Beti
lns|Lamnso’|Lamnso Nso Banso
ksf|Rikpa|Bafia
bkm|Kom|Laikom
mgo|Meta’|Meta
agq|Aghem|Wum
bss|Akoose|Bakossi
azo|Awing
bbk|Babanki|Kejom
bkh|Bakoko
bri|Mokpwe|Bakweri
bmv|Bum
ken|Kenyang|Bayang
ngj|Ngie
nge|Mankon|Ngemba
nmg|Kwasio|Ngumba
nnh|Ngiemboon|Bamiléké
jgo|Ngomba|Bamiléké
nla|Ngombale|Bamiléké
yas|Nugunu|Gunu
oku|Oku
pny|Pinyin
tvu|Tunen
tui|Tupuri|Toupouri
vut|Vute
weh|Weh
yat|Yambeta
mcn|Massa|Massana
maf|Mafa|Matakam
mif|Mofu-Gudur
kvj|Psikye|Kapsiki
giz|Guiziga du Sud
etu|Ejagham|Ekoi
gid|Guidar|Gidar
dur|Dii|Duru
dow|Doyayo|Dowayo
gya|Gbaya du Nord-Ouest
mnf|Mundani
jbu|Jukun Takum
tiv|Tiv
mua|Mundang|Moundang
knc|Kanouri central|Kanuri
yav|Yangben
bbi|Barombi
mcp|Makaa
mug|Mousgoum
gis|Guiziga du Nord`)
 add('central',`ln|Lingála|Lingala Congo RDC
sg|Sängö|Sango Centrafrique
kg|Kikongo|Kongo Angola
ktu|Kituba|Kikongo ya leta
lu|Kiluba|Luba Katanga
lua|Tshiluba|Luba Kasai
rw|Kinyarwanda|Rwanda
rn|Kirundi|Burundi`)
 add('west',`yo|Yorùbá|Yoruba Nigeria Bénin
ig|Igbo|Ibo Nigeria
wo|Wolof|Sénégal
bm|Bamanankan|Bambara Mali
ak|Akan|Twi Ghana
ee|Eʋegbe|Ewe Éwé Ghana Togo
kri|Krio|Sierra Leone
gaa|Gã|Ga Ghana
fon|Fɔ̀ngbè|Fon Bénin
mos|Mooré|Mossi Burkina Faso
dyu|Jula|Dioula Côte d’Ivoire
snk|Soninké
mnk|Mandinka|Mandingue
dyo|Joola|Diola
pcm|Naijá|Pidgin nigérian Nigeria
srr|Seereer|Sérère Sénégal
tem|Temne|Sierra Leone
gur|Farefare|Gurene Ghana`)
 add('east',`sw|Kiswahili|Swahili Kenya Tanzanie Congo
am|አማርኛ|Amharique Éthiopie Amharic
so|Soomaali|Somali Somalie
om|Afaan Oromoo|Oromo Éthiopie
ti|ትግርኛ|Tigrigna Tigrinya Érythrée
nyn|Runyankore|Nyankole
lg|Luganda|Ganda Ouganda
mg|Malagasy|Malgache Madagascar
ki|Gĩkũyũ|Kikuyu Kenya
luo|Dholuo|Luo Kenya
ach|Acholi|Acoli Ouganda
alz|Alur|Ouganda
cgg|Rukiga|Kiga Ouganda
nus|Thok Nath|Nuer Soudan
din|Thuɔŋjäŋ|Dinka Soudan
crs|Kreol Seselwa|Créole seychellois
mfe|Kreol Morisien|Créole mauricien
aa|Afar`)
 add('south',`zu|isiZulu|Zoulou Afrique du Sud
xh|isiXhosa|Xhosa Afrique du Sud
af|Afrikaans|Namibie
sn|chiShona|Shona Zimbabwe
ny|Chichewa|Chinyanja Malawi
st|Sesotho|Sotho du Sud Lesotho
tn|Setswana|Tswana Botswana
ts|Xitsonga|Tsonga
ss|siSwati|Swati Eswatini
nr|isiNdebele|Ndébélé du Sud
nso|Sepedi|Sotho du Nord
bem|Ichibemba|Bemba Zambie
nd|isiNdebele saseNyakatho|Ndébélé du Nord
ve|Tshivenda|Venda
umb|Umbundu|Angola
kmb|Kimbundu|Angola
loz|Silozi|Lozi Zambie`)
 add('north',`ar|العربية|Arabe Arabic Maroc Égypte Algérie Tunisie Cameroun
kab|Taqbaylit|Kabyle Algérie
tzm|Tamaziɣt|Amazigh Atlas Maroc
zgh|ⵜⴰⵎⴰⵣⵉⵖⵜ|Tamazight marocain standard Tifinagh
shi|Tachelhit|Chleuh
taq|Tamasheq|Touareg
arz|مصرى|Arabe égyptien
ary|الدارجة|Arabe marocain Darija`)
 const keys=`Home|Our school|Posts|Media|Resources|Contact|Teaching|Gatherings|Gallery|Member area|Search|Site language|Discover the school|Our gatherings|Our vision|School|Translate|Sign in|Close|Next gathering|Global School of the|Word of God|Learn · Understand · Share|Study the Scriptures, grow in faith and share the Word of God from Yaoundé to the nations.`.split('|')
 function pack(code,words){
  const values=words.split('|')
  if(!catalogue[code]||values.length!==keys.length)throw Error('locale '+code)
  packs[code]=Object.fromEntries(keys.map((k,n)=>[k,values[n]]))
 }

 pack('ff','Jaɓɓorgo|Duuɗal amen|Binndi|Mediya|Kuutorɗe|Jokkondiral|Jannde|Kawrite|Nate|Nokku njeyaaɓe|Yiɗlo|Ɗemngal lowre|Anndu duuɗal ngal|Kawrite amen|Yiilaare amen|Duuɗal|Fir|Naat|Uddu|Kawrital aroowal|Duuɗal winndere nde|Haala Alla|Janŋude · Faamde · Lollinde|En janŋa Deftere, en ɓeyda gomɗinal, en lollina Haala Alla gila Yaoundé haa e leƴƴi fof.')
 pack('ha','Farko|Makarantarmu|Saƙonni|Kafofin watsa labarai|Kayan karatu|Tuntuɓa|Koyarwa|Taruka|Hotuna|Wurin mambobi|Bincika|Harshen shafin|San makarantar|Tarukanmu|Burinmu|Makaranta|Fassara|Shiga|Rufe|Taro na gaba|Makarantar Duniya ta|Kalmar Allah|Koya · Fahimta · Yaɗawa|Mu yi nazarin Littafi Mai Tsarki, mu ƙaru cikin bangaskiya, mu kuma yaɗa Kalmar Allah daga Yaoundé zuwa ga dukan al’ummai.')
 pack('wes','Home|Wi skul|Mesij dem|Midia|Tin dem fo lan|Tok wit wi|Tichin|Mitin dem|Picha dem|Memba dem|Fain|Langwej|Kam sabi wi skul|Wi mitin dem|Wetin wi wan du|Skul|Tönam|Enta|Lok|Di nes mitin|Skul fo di hol wol fo|God yi Wod|Lan · Ondastan · Tich|Mek wi stodi Baibul, mek wi bilif strong, an mek wi sher God yi Wod frɔm Yaoundé go fo ol di kontri dem.')
 pack('sw','Mwanzo|Shule yetu|Machapisho|Midia|Nyenzo|Mawasiliano|Mafundisho|Mikutano|Picha|Eneo la wanachama|Tafuta|Lugha ya tovuti|Ifahamu shule|Mikutano yetu|Maono yetu|Shule|Tafsiri|Ingia|Funga|Mkutano ujao|Shule ya Kimataifa ya|Neno la Mungu|Jifunze · Elewa · Shiriki|Tujifunze Maandiko, tukue katika imani na kushiriki Neno la Mungu kutoka Yaoundé hadi kwa mataifa yote.')
 pack('ln','Ebandeli|Eteyelo na biso|Mikanda|Médias|Bisaleli|Bokutana na biso|Mateya|Makita|Bililingi|Esika ya bandimi|Luká|Monɔkɔ ya site|Yebá eteyelo|Makita na biso|Emonaneli na biso|Eteyelo|Bongolá|Kɔtá|Kangá|Likita oyo ekoya|Eteyelo ya mokili mobimba ya|Liloba ya Nzambe|Koyekola · Kososola · Kokabola|Tóyekola Makomami, tókola na kondima mpe tókabolaka Liloba ya Nzambe banda na Yaoundé tii na bikólo nyonso.')
 pack('yo','Ìbẹ̀rẹ̀|Ilé ẹ̀kọ́ wa|Àwọn ìtẹ̀jáde|Mídíà|Ohun èlò|Kàn sí wa|Ẹ̀kọ́|Ìpàdé|Àwòrán|Agbègbè ọmọ ẹgbẹ́|Ṣàwárí|Èdè ojú òpó|Mọ ilé ẹ̀kọ́ wa|Àwọn ìpàdé wa|Ìran wa|Ilé ẹ̀kọ́|Túmọ̀|Wọlé|Pa dé|Ìpàdé tó kàn|Ilé Ẹ̀kọ́ Àgbáyé fún|Ọ̀rọ̀ Ọlọ́run|Kọ́ · Lóye · Pín|Ẹ jẹ́ kí a kẹ́kọ̀ọ́ Ìwé Mímọ́, kí a dàgbà nínú ìgbàgbọ́, kí a sì pín Ọ̀rọ̀ Ọlọ́run láti Yaoundé dé gbogbo orílẹ̀-èdè.')
 pack('ig','Mbido|Ụlọ akwụkwọ anyị|Mbipụta|Mgbasa ozi|Ngwa ọmụmụ|Kpọtụrụ anyị|Nkuzi|Nzukọ|Foto|Ndị otu|Chọọ|Asụsụ saịtị|Mara ụlọ akwụkwọ anyị|Nzukọ anyị|Ọhụụ anyị|Ụlọ akwụkwọ|Tụgharịa|Banye|Mechie|Nzukọ na-abịa|Ụlọ Akwụkwọ Ụwa Maka|Okwu Chineke|Mụta · Ghọta · Kekọrịta|Ka anyị mụọ Akwụkwọ Nsọ, too n’okwukwe ma kesaa Okwu Chineke site na Yaoundé ruo mba niile.')
 pack('wo','Kër|Sunu daara|Mbind yi|Médias|Jumtukaay yi|Jokkoo|Njàngale yi|Ndaje yi|Nataal yi|Bérébu way-bokk yi|Seet|Làkku dal bi|Xam daara bi|Sunu ndaje yi|Sunu peeñu|Daara|Tekki|Dugg|Tëj|Ndaje biy ñëw|Daara àddina bi ci|Kàddug Yàlla|Jàng · Dégg · Séddoo|Nanu gëna jàng Mbind mu sell mi, yokku ci ngëm te séddoo Kàddug Yàlla, dale ko Yaoundé ba ci xeet yépp.')
 pack('rw','Ahabanza|Ishuri ryacu|Inyandiko|Itangazamakuru|Imfashanyigisho|Twandikire|Inyigisho|Amateraniro|Amafoto|Abanyamuryango|Shakisha|Ururimi|Menya ishuri|Amateraniro yacu|Icyerekezo cyacu|Ishuri|Hindura ururimi|Injira|Funga|Iteraniro ritaha|Ishuri Mpuzamahanga ry’|Ijambo ry’Imana|Kwiga · Gusobanukirwa · Gusangiza|Twige Ibyanditswe, dukure mu kwizera kandi dusangize abandi Ijambo ry’Imana kuva i Yaoundé kugera mu mahanga yose.')
 pack('rn','Ahabanza|Ishure ryacu|Ivyanditswe|Ibiganiro|Ibikoresho|Twandikire|Inyigisho|Amakoraniro|Amafoto|Abanywanyi|Rondera|Ururimi|Menya ishure|Amakoraniro yacu|Intumbero yacu|Ishure|Hindura ururimi|Injira|Ugara|Ikoraniro rikurikira|Ishure Mpuzamakungu ry’|Ijambo ry’Imana|Kwiga · Gutahura · Gusangira|Twige Ivyanditswe, dukure mu kwizera kandi dusangire Ijambo ry’Imana kuva i Yaoundé gushika ku mahanga yose.')
 pack('ar','الرئيسية|مدرستنا|المنشورات|الوسائط|الموارد|اتصل بنا|التعاليم|اللقاءات|الصور|مساحة الأعضاء|بحث|لغة الموقع|اكتشف المدرسة|لقاءاتنا|رؤيتنا|المدرسة|ترجمة|تسجيل الدخول|إغلاق|اللقاء القادم|المدرسة العالمية لدراسة|كلمة الله|نتعلّم · نفهم · نشارك|نتعمّق في دراسة الكتاب المقدّس، وننمو في الإيمان، ونشارك كلمة الله من ياوندي إلى جميع الأمم.')
 pack('am','መነሻ|ትምህርት ቤታችን|ህትመቶች|ሚዲያ|ግብዓቶች|ያግኙን|ትምህርቶች|ስብሰባዎች|ፎቶዎች|የአባላት ክፍል|ፈልግ|የድረ ገጹ ቋንቋ|ትምህርት ቤቱን ይወቁ|ስብሰባዎቻችን|ራዕያችን|ትምህርት ቤት|ተርጉም|ግባ|ዝጋ|ቀጣዩ ስብሰባ|ዓለም አቀፍ የእግዚአብሔር ቃል|ትምህርት ቤት|መማር · መረዳት · ማካፈል|ቅዱሳት መጻሕፍትን በጥልቀት እናጠና፣ በእምነት እናድግ፣ ከያውንዴ እስከ ሁሉም ሕዝቦች የእግዚአብሔርን ቃል እናካፍል።')
 pack('mg','Fandraisana|Ny sekolinay|Lahatsoratra|Haino aman-jery|Fitaovana|Fifandraisana|Fampianarana|Fivoriana|Sary|Mpikambana|Hikaroka|Fiteny|Fantaro ny sekoly|Ny fivorianay|Ny vinanay|Sekoly|Handika|Hiditra|Akatona|Fivoriana manaraka|Sekoly Maneran-tany momba ny|Tenin’Andriamanitra|Mianatra · Mahatakatra · Mizara|Handalina ny Soratra Masina, hitombo amin’ny finoana ary hizara ny Tenin’Andriamanitra avy eto Yaoundé hatrany amin’ny firenena rehetra.')
 pack('so','Bilow|Dugsigeenna|Qoraallo|Warbaahinta|Agabka|Nala soo xiriir|Casharro|Kulammo|Sawirro|Xubnaha|Raadi|Luqadda bogga|Baro dugsiga|Kulamadeenna|Himiladeenna|Dugsiga|Turjun|Gal|Xir|Kulanka xiga|Dugsiga Caalamiga ah ee|Erayga Ilaah|Baro · Faham · La wadaag|Aan si qoto dheer u baranno Qorniinka, iimaanka ku korno oo Erayga Ilaah ka gaarsiinno Yaoundé ilaa quruumaha oo dhan.')
 pack('om','Seensa|Mana barumsaa keenya|Barreeffamoota|Miidiyaa|Meeshaalee|Nu quunnamaa|Barumsa|Walgaʼii|Suuraawwan|Miseensota|Barbaadi|Afaan marsariitii|Mana barumsaa bari|Walgaʼii keenya|Mulʼata keenya|Mana barumsaa|Hiiki|Seeni|Cufi|Walgaʼii itti aanu|Mana Barumsaa Addunyaa kan|Dubbii Waaqayyoo|Baradhu · Hubadhu · Qoodi|Caaffata Qulqullaaʼoo haa qorannu, amantiidhaan haa guddannu, Dubbii Waaqayyoos Yaawundee irraa hamma saboota hundaatti haa qoodnu.')
 pack('zu','Ekhaya|Isikole sethu|Okushicilelwe|Imidiya|Izinsiza|Xhumana nathi|Izimfundiso|Imihlangano|Izithombe|Amalungu|Sesha|Ulimi|Yazi isikole|Imihlangano yethu|Umbono wethu|Isikole|Humusha|Ngena|Vala|Umhlangano olandelayo|Isikole Somhlaba Wonke se|Zwi likaNkulunkulu|Funda · Qonda · Yabelana|Masifunde imiBhalo ngokujulile, sikhule okholweni futhi sabelane ngeZwi likaNkulunkulu kusukela eYaoundé kuye kuzo zonke izizwe.')
 pack('xh','Ekhaya|Isikolo sethu|Izithuba|Imidiya|Izixhobo|Qhagamshelana nathi|Iimfundiso|Iintlanganiso|Imifanekiso|Amalungu|Khangela|Ulwimi|Yazi isikolo|Iintlanganiso zethu|Umbono wethu|Isikolo|Guqulela|Ngena|Vala|Intlanganiso elandelayo|Isikolo Sehlabathi se|Lizwi likaThixo|Funda · Qonda · Yabelana|Masifunde iZibhalo nzulu, sikhule elukholweni size sabelane ngeLizwi likaThixo ukusuka eYaoundé ukuya kuzo zonke iintlanga.')
 pack('af','Tuis|Ons skool|Plasings|Media|Hulpbronne|Kontak|Onderrig|Byeenkomste|Galery|Ledegebied|Soek|Webwerftaal|Ontdek die skool|Ons byeenkomste|Ons visie|Skool|Vertaal|Meld aan|Sluit|Volgende byeenkoms|Wêreldskool vir die|Woord van God|Leer · Verstaan · Deel|Verdiep jou in die Skrif, groei in geloof en deel die Woord van God vanaf Yaoundé met al die nasies.')
 pack('sn','Musha|Chikoro chedu|Zvinyorwa|Midhiya|Zvokushandisa|Taura nesu|Dzidziso|Misangano|Mifananidzo|Nhengo|Tsvaga|Mutauro|Ziva chikoro|Misangano yedu|Chiono chedu|Chikoro|Shandura|Pinda|Vhara|Musangano unotevera|Chikoro chePasi Rose che|Shoko raMwari|Dzidza · Nzwisisa · Goverana|Ngatidzidzei Magwaro, tikure mukutenda uye tigoverane Shoko raMwari kubva kuYaoundé kusvika kumarudzi ose.')
 pack('ny','Poyambira|Sukulu yathu|Zofalitsa|Zoulutsira|Zothandiza|Lankhulani nafe|Maphunziro|Misonkhano|Zithunzi|Mamembala|Fufuzani|Chilankhulo|Dziwani sukulu|Misonkhano yathu|Masomphenya athu|Sukulu|Masulirani|Lowani|Tsekani|Msonkhano wotsatira|Sukulu ya Padziko Lonse ya|Mawu a Mulungu|Phunzirani · Mvetsetsani · Gawanani|Tiphunzire Malemba mozama, tikule m’chikhulupiriro ndi kugawana Mawu a Mulungu kuchokera ku Yaoundé kufikira mitundu yonse.')
 pack('st','Qalo|Sekolo sa rona|Lingoliloeng|Mecha ea litaba|Lisebelisoa|Ikopanye le rona|Lithuto|Likopano|Litšoantšo|Litho|Batla|Puo|Tseba sekolo|Likopano tsa rona|Pono ea rona|Sekolo|Fetolela|Kena|Koala|Kopano e latelang|Sekolo sa Lefatše sa|Lentsoe la Molimo|Ithute · Utloisisa · Arolelana|A re ithuteng Mangolo, re hōle tumelong ’me re arolelane Lentsoe la Molimo ho tloha Yaoundé ho isa lichabeng tsohle.')
 pack('tn','Tshimologo|Sekolo sa rona|Dikgatiso|Metswedi|Didirisiwa|Ikgolaganye le rona|Dithuto|Diphuthego|Ditshwantsho|Maloko|Batla|Puo|Itse sekolo|Diphuthego tsa rona|Ponatshegelo ya rona|Sekolo|Ranola|Tsena|Tswala|Phuthego e e latelang|Sekolo sa Lefatshe sa|Lefoko la Modimo|Ithute · Tlhaloganya · Abelana|A re ithuteng Dikwalo, re gole mo tumelong mme re abelane Lefoko la Modimo go tswa Yaoundé go ya ditšhabeng tsotlhe.')
 pack('lg','Awaka|Essomero lyaffe|Ebiwandiiko|Emikutu|Ebikozesebwa|Tukirire|Enjigiriza|Enkuŋŋaana|Ebifaananyi|Bammemba|Noonya|Olulimi|Manya essomero|Enkuŋŋaana zaffe|Okwolesebwa kwaffe|Essomero|Vvuunula|Yingira|Ggalawo|Olukuŋŋaana oluddako|Essomero ly’Ensi Yonna ery’|Ekigambo kya Katonda|Yiga · Tegeera · Gabana|Tuyige Ebyawandiikibwa, tukule mu kukkiriza era tubuulire amawanga gonna Ekigambo kya Katonda okuva e Yaoundé.')
 pack('ak','Fie|Yɛn sukuu|Nkyerɛwee|Nsɛm|Nneɛma|Di yɛn ho nkɔmmɔ|Nkyerɛkyerɛ|Nhyiam|Mfonini|Asɔremma|Hwehwɛ|Kasa|Hu sukuu no|Yɛn nhyiam|Yɛn anisoadehu|Sukuu|Kyerɛ ase|Hyɛn mu|To mu|Nhyiam a edi hɔ|Wiase Nyinaa Sukuu a Yɛsua|Onyankopɔn Asɛm|Sua · Te ase · Kyɛ|Momma yɛnsua Kyerɛwnsɛm no yiye, nyin wɔ gyidi mu na yɛnka Onyankopɔn Asɛm mfi Yaoundé nkɔ aman nyinaa mu.')
 pack('bm','So|An ka lakɔli|Sɛbɛnw|Kunnafoni|Baarakɛminɛnw|An kunbɛn|Kalan|Lajɛw|Jaw|Tɔndenw|Ɲini|Kan|Lakɔli dɔn|An ka lajɛw|An ka laɲini|Lakɔli|Bayɛlɛma|Don|Datugu|Lajɛ nata|Duniya bɛɛ ka lakɔli|Ala ka kuma|Kalan · Faamu · Tilatila|An ka Kitabu senumaw kalan ka an ka dannaya bonya, ka Ala ka kuma lase siyaw bɛɛ ma ka bɔ Yaoundé.')
 pack('sg','Pandô|Da-kodoro ti e|Mbeti|Sango|Yâ ti manda|Tene na e|Manda|Kodikua|Foto|Zo ti e|Gi|Yângâ|Hinga da ti manda|Kodikua ti e|Ngia ti e|Da ti manda|Gbiân|Lî|Kanga|Kodikua so ayeke ga|Da ti manda ti dunia kûê ti|Tënë ti Nzapa|Manda · Hinga · Fa|E manda Mbeti ti Nzapa, e kono na mabe, e fa Tënë ti Nzapa na Yaoundé na akodoro kûê.')
 pack('ee','Aƒe|Míaƒe suku|Agbalẽwo|Nyadzɔdzɔwo|Dɔwɔnuwo|Te ɖe mía ŋu|Nufiafiawo|Kpekpewo|Nɔnɔmewo|Hameviwo|Di|Gbe|Dze si suku la|Míaƒe kpekpewo|Míaƒe ŋutega|Suku|Ɖe egɔme|Ge ɖe eme|Tu|Kpekpe si gbɔna|Xexeme katã ƒe suku na|Mawu ƒe Nya|Srɔ̃ nu · Se egɔme · Ma|Mina míasrɔ̃ Ŋɔŋlɔ Kɔkɔewo, míatsi ɖe edzi le xɔse me eye míama Mawu ƒe Nya tso Yaoundé yi dukɔwo katã me.')
 // Short, provisional terminology. French remains visible for missing passages.
 const terms={
  ewo:['Nkòbò','Dzeng','Bikoan','Ayegè Bibel','Bibel','Zamba','Minsili','Bivoe','Bifia bi Zamba'],
  dua:['Bwambo','Muwaso','Ndongame̱n','Jokwa Bibe̱l','Bibe̱l','Loba','Malabe̱','Myango','Bwambo bwa Loba'],
  bas:['Hilémb','Yéñ','Makoda','Yigil i Bibel','Bibel','Djob','Mambadga','Miñañ','Hop Djob'],
  bum:['Nkobô','Jeñe','Bisulan','Ayé’é Kalate Zambe','Kalate Zambe','Zambe','Minsili','Mefoé','Mejô me Zambe'],
  byv:['Ntshob','Diag','Ntsede','Ziʼde Ñwaʼni Nsi','Ñwaʼni Nsi','Nsi','Mbètte','Ñwaʼni','Ntshob Nsi'],
  ybb:['Shoung-nè','Tsa’a','Métchou’té','Mézi’né Biible','Biible','Ndem','','Mékèté',''],
  bbj:['Ghôm','Ne tcheng','Mtchouʼte','Jiʼte Bible','Bible','','','Mŋwaʼgne','']
 }
 for(const [id,[lang,search,meet,study,bible,god,questions,posts,word]] of Object.entries(terms)){
  packs[id]={'Site language':lang,Search:search,Gatherings:meet,'Our gatherings':meet,'Study the Bible':study,
   'Teaching':study,'Bible':bible,Posts:posts,God:god,Questions:questions,'Word of God':word||'Parole de Dieu'}
 }
 Object.assign(packs.ybb,{Home:'Zhè léshi’',Resources:'Méthou mékèté',Video:'Mévideo',Close:'Tsètè'})
 Object.assign(packs.bbj,{Home:'Ne thoʼ',Resources:'Twôʼ',Video:'Mvidéo',Close:'Lôk'})
 Object.assign(packs.dua,{'Sign in':'Ingea','Show more':'Ombwa pe̱ owan',Video:'Sinima'})
 Object.assign(packs.bas,{'Sign in':'Lijubul','Show more':'Kônde tehe',Teaching:'Biniigana'})
 Object.assign(packs.bum,{'Sign in':'E Yoé','Show more':'Mam mefe',Teaching:'Miñye’elane'})
 Object.assign(packs.ewo,{'Show more':'Ayem mam mefe'})
 const extra=`Study the Bible|together|Our mission|Add to calendar|Cameroon time|Directions|Explore|Explore GSWG|Multilingual posts|School life|GSWG community|Your member area|Create account|Praise and worship|Translation|Translation studio|Quick translation|Read and translate|View posts|Listen|Text|See more|My location|Automatic|Notifications|Email address|Password|Sign up|Our school|A school in Yaoundé, open to the world|Spread the knowledge of the Word, here and throughout the world.|From Happi, Odza, to Africa and all nations.|Thursdays and Fridays, 5 to 6 pm|Information and privacy`.split('|')
 function more(id,words){
  const values=words.split('|')
  if(values.length!==extra.length)throw Error('extra '+id)
  extra.forEach((key,i)=>packs[id][key]=values[i])
 }
 more('ff','Janngude Deftere|e nder kawtal|Golle amen|Ɓeydu to kalandiriye|Waktu Kamerun|Laawol|Yiytu|Anndu EMPD|Binndi e ɗemɗe keewɗe|Ngurndam duuɗal|Dental EMPD|Nokku maa|Sos konte|Jettooje e dewal|Firugol|Nokku firugol|Firugol ko yaawi|Janŋu kadi fir|Yiy binndi|Heɗo|Binndi|Yiy ko ɓuri|Nokku am|E hoore mum|Tintine|Iimeel|Finnde|Winndito|Duuɗal amen|Duuɗal e Yaoundé udditiiɗal winndere|En lollina anndal Haala Alla ɗoo e nokkuuji fof.|Gila Happi, Odza, haa Afrik e leƴƴi fof.|Alkamiisa e Aljuma, 17:00–18:00|Humpito e suturo')
 more('ha','Nazarin Littafi Mai Tsarki|tare|Aikinmu|Ƙara a kalanda|Lokacin Kamaru|Hanyar zuwa|Bincika|San GSWG|Saƙonni a harsuna da yawa|Rayuwar makaranta|Al’ummar GSWG|Wurin mambobi|Buɗe asusu|Yabo da sujada|Fassara|Ɗakin fassara|Fassara cikin sauri|Karanta ka fassara|Duba saƙonni|Saurara|Rubutu|Duba ƙari|Wurina|Ta atomatik|Sanarwa|Adireshin imel|Kalmar sirri|Yi rajista|Makarantarmu|Makaranta a Yaoundé ga kowa a duniya|Mu yaɗa sanin Kalmar Allah a nan da ko’ina a duniya.|Daga Happi, Odza, zuwa Afirka da dukan al’ummai.|Alhamis da Juma’a, 17:00–18:00|Bayani da sirri')
 more('wes','Stodi Baibul|togeda|Wi wok|Put fo kalenda|Kamerun taim|Hau fo kam|Fain aut|Sabi GSWG|Mesij dem fo plenti langwej|Laif fo skul|GSWG pipul|Yu memba ples|Open akaunt|Preiz an woship|Transleshon|Transleshon rum|Kwik transleshon|Rid an tönam|Si mesij dem|Hia|Tekst|Si moa|Wusai A de|Otomatik|Nius|Imel|Paswod|Regista|Wi skul|Skul fo Yaoundé we i opin fo ol man|Mek ol man sabi God yi Wod fo hia an fo di hol wol.|Frɔm Happi, Odza, go fo Afrika an ol kontri dem.|Tosde an Fraide, 5–6 fo ivnin|Infomeshon an praivasi')
 more('sw','Jifunze Biblia|pamoja|Dhamira yetu|Ongeza kwenye kalenda|Saa za Kamerun|Maelekezo|Gundua|Ifahamu GSWG|Machapisho kwa lugha mbalimbali|Maisha ya shule|Jumuiya ya GSWG|Eneo lako la mwanachama|Fungua akaunti|Sifa na ibada|Tafsiri|Studio ya tafsiri|Tafsiri ya haraka|Soma na utafsiri|Tazama machapisho|Sikiliza|Maandishi|Ona zaidi|Mahali nilipo|Kiotomatiki|Arifa|Barua pepe|Nenosiri|Jisajili|Shule yetu|Shule iliyoko Yaoundé, iliyo wazi kwa ulimwengu|Kueneza maarifa ya Neno la Mungu hapa na kote ulimwenguni.|Kutoka Happi, Odza, hadi Afrika na mataifa yote.|Alhamisi na Ijumaa, 17:00–18:00|Maelezo na faragha')
 more('ar','ندرس الكتاب المقدس|معًا|رسالتنا|أضف إلى التقويم|توقيت الكاميرون|الاتجاهات|استكشف|اكتشف المدرسة|منشورات بلغات متعددة|الحياة المدرسية|مجتمع المدرسة|مساحة عضويتك|إنشاء حساب|التسبيح والعبادة|الترجمة|استوديو الترجمة|ترجمة سريعة|اقرأ وترجم|عرض المنشورات|استمع|نص|المزيد|موقعي|تلقائي|الإشعارات|البريد الإلكتروني|كلمة المرور|التسجيل|مدرستنا|مدرسة في ياوندي مفتوحة للعالم|نشر معرفة كلمة الله هنا وفي العالم أجمع.|من هابي، أودزا، إلى إفريقيا وجميع الأمم.|الخميس والجمعة من الخامسة إلى السادسة مساءً|المعلومات والخصوصية')
 // Keep both halves of the school's name together when only a few terms exist.
 function heading(code,translate){
  const part=approved[code]||{}
  const original=['École Mondiale de la','Parole de Dieu']
  const a='Global School of the',b='Word of God'
  if(catalogue[code]){
   if(part[a]&&part[b])return [part[a],part[b]]
   if(!packs[code]?.[a])return original
   if(code==='am')return ['የእግዚአብሔር ቃል','ዓለም አቀፍ ትምህርት ቤት']
   if(code==='zu')return ['Isikole Somhlaba Wonke','seZwi likaNkulunkulu']
   if(code==='xh')return ['Isikolo Sehlabathi','seLizwi likaThixo']
  }
  return [translate(original[0],a),translate(original[1],b)]
 }
 Object.assign(packs.am,{'Global School of the':'ዓለም አቀፍ ትምህርት ቤት','Word of God':'የእግዚአብሔር ቃል'})
 packs.zu['Word of God']='iZwi likaNkulunkulu'
 packs.xh['Word of God']='iLizwi likaThixo'
 const titles=Object.keys(packs)
 for(const code of titles)languages[code]=catalogue[code].name
 const automatic=new Set(titles.filter(c=>!terms[c]&&!['wes'].includes(c)))
 const approved={},missing=new Map()
 function lookup(fr,en,code){
  if(!catalogue[code])return
  const value=approved[code]?.[en]||packs[code]?.[en]
  if(value)return value
  if(fr&&en&&fr!==en&&!/^(fr|en)$/.test(fr))missing.set(fr,en)
  return fr
 }
 function apply(code,items){
  if(!catalogue[code]||!items||typeof items!=='object')return
  // In translations used in attribute contexts, refuse markup, quotes and control characters.
  const data=Object.create(null)
  for(const [key,val] of Object.entries(items)){
   if(typeof val==='string'&&val.trim()&&val.length<=1700&&!/[<>&"\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(val))data[key]=val.trim().replaceAll("'",'’')
  }
  if(!Object.keys(data).length)return
  approved[code]=data
  languages[code]=catalogue[code].name
 }
 // Keep only settings that the school has actually published.
 let db
 function connect(client){
  if(!client)return
  db=client
  ;(async()=>{
   const {data,error}=await db.from('site_settings').select('setting_key,setting_value').like('setting_key','page:lang-%').limit(180).abortSignal(AbortSignal.timeout(7000))
   if(error||!data)return
   for(const row of data)apply(row.setting_key.slice(10),row.setting_value?.labels)
   const current=window.schoolLocale.active
   if(approved[current]||window.schoolLocale.waiting)window.dispatchEvent(new CustomEvent('school:packs'))
   window.dispatchEvent(new Event('gswg:glossary'))
  })().catch(()=>{})
 }
 return {heading,languages,catalogue,lookup,connect,packs,terms,missing,automatic,approved,apply,keys,extra,base}
})()
