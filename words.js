// Word packs for Saxtakar. Each entry is "word:similar word" — the similar word is the
// impostor's word in Şübhəli mode and the hint in Klassik mode.
const WORD_PACKS = (() => {
  const p = (id, name, emoji, cat, list) => ({
    id, name, emoji, cat,
    words: list.trim().split(/\s*\n\s*/).map((l) => { const [w, s] = l.split(':'); return { w: w.trim(), s: (s || '').trim() }; }),
  });
  return [
    p('places', 'Məkanlar', '🏪', 'daily', `
      Kafe:Restoran
      Kitabxana:Kitab mağazası
      Həbsxana:Polis bölməsi
      Universitet:Məktəb
      Bazar:Supermarket
      Ofis:Bank
      Yaxta:Gəmi
      Qatar vağzalı:Avtovağzal
      Hava limanı:Vertolyot meydançası
      Opera teatrı:Konsert zalı
      Bank:Poçt
      Oyun salonu:Kazino
      Kinoteatr:Teatr
      Xəstəxana:Aptek
      Çimərlik:Hovuz
      Zoopark:Sirk
      İdman zalı:Stadion
      Bərbərxana:Gözəllik salonu
      Kilsə:Məscid
      Muzey:Qalereya
      Otel:Kirayə ev
      Parlament:Məhkəmə
      Kosmik stansiya:Rəsədxana
      Ferma:Bağ evi
      Toy salonu:Ad günü məclisi`),
    p('objects', 'Əşyalar', '🧸', 'daily', `
      Çətir:Yağış plaşı
      Diş fırçası:Daraq
      Telefon:Planşet
      Saat:Bilərzik
      Açar:Qıfıl
      Eynək:Linza
      Qayçı:Bıçaq
      Yastıq:Yorğan
      Güzgü:Pəncərə
      Şam:Fənər
      Çaynik:Qazan
      Kitab:Jurnal
      Velosiped:Samokat
      Kreslo:Divan
      Çanta:Cüzdan
      Qələm:Karandaş
      Ütü:Fen
      Soyuducu:Dondurucu
      Pult:Klaviatura
      Xalça:Kilim
      Stəkan:Fincan
      Papaq:Şərf
      Top:Şar
      Kamera:Durbin`),
    p('jobs', 'Peşələr', '👨‍🍳', 'daily', `
      Həkim:Tibb bacısı
      Müəllim:Məktəb direktoru
      Aşpaz:Ofisiant
      Polis:Əsgər
      Pilot:Stüardessa
      Bərbər:Stilist
      Sürücü:Taksi sürücüsü
      Yanğınsöndürən:Xilasedici
      Hakim:Vəkil
      Proqramçı:Dizayner
      Fotoqraf:Operator
      Jurnalist:Aparıcı
      Diş həkimi:Göz həkimi
      Fermer:Bağban
      Dülgər:Bənna
      Rəssam:Heykəltaraş
      Müğənni:Bəstəkar
      Astronavt:Alim
      Mühasib:Bankir
      Satıcı:Kassir
      Futbolçu:Məşqçi
      Kitabxanaçı:Arxivçi`),
    p('easy', 'Asan', '🍎', 'daily', `
      Alma:Armud
      Pişik:İt
      Günəş:Ay
      Ev:Bina
      Maşın:Avtobus
      Su:Çay
      Çörək:Lavaş
      Ağac:Gül
      Dəniz:Göl
      Qar:Yağış
      Ayaqqabı:Corab
      Uşaq:Körpə
      Qapı:Pəncərə
      Balıq:Qurbağa
      Dondurma:Tort
      Yatmaq:Dincəlmək
      Dərs:İmtahan
      Yay:Qış
      Pul:Kart
      Ulduz:Planet`),
    p('animals', 'Heyvanlar', '🐘', 'daily', `
      Fil:Begemot
      Şir:Pələng
      Zürafə:Dəvə
      Meymun:Qorilla
      Pinqvin:Qağayı
      Dəvəquşu:Tovuz quşu
      Delfin:Balina
      Köpəkbalığı:Timsah
      İlan:Kərtənkələ
      Tısbağa:İlbiz
      Dovşan:Dələ
      Ayı:Panda
      Canavar:Tülkü
      At:Eşşək
      İnək:Camış
      Qoyun:Keçi
      Arı:Milçək
      Kəpənək:İynəcə
      Bayquş:Qartal
      Toyuq:Hinduşka
      Kenquru:Koala
      Yarasa:Siçan`),
    p('food', 'Yeməklər', '🍕', 'daily', `
      Pizza:Lahmacun
      Burger:Hot-doq
      Sushi:Roll
      Makaron:Əriştə
      Şorba:Bozbaş
      Salat:Vineqret
      Kartof fri:Çips
      Pancake:Vafli
      Şokolad:Konfet
      Pendir:Kəsmik
      Yumurta:Omlet
      Plov:Düyü
      Kabab:Tikə
      Dolma:Kələm dolması
      Paxlava:Şəkərbura
      Qəhvə:Çay
      Limonad:Kompot
      Bal:Mürəbbə
      Qarpız:Yemiş
      Popkorn:Qarğıdalı`),
    p('countries', 'Ölkələr', '🗺️', 'daily', `
      Türkiyə:Gürcüstan
      Rusiya:Ukrayna
      Almaniya:Avstriya
      Fransa:Belçika
      İtaliya:İspaniya
      Yaponiya:Koreya
      Çin:Monqolustan
      Hindistan:Pakistan
      Braziliya:Argentina
      ABŞ:Kanada
      Meksika:Kuba
      Misir:Mərakeş
      İran:İraq
      İngiltərə:İrlandiya
      Avstraliya:Yeni Zelandiya
      Qazaxıstan:Özbəkistan
      İsveç:Norveç
      Yunanıstan:Kipr
      BƏƏ:Qətər
      Hollandiya:Danimarka`),
    p('cities', 'Şəhərlər', '🗼', 'daily', `
      Paris:London
      İstanbul:Ankara
      Moskva:Sankt-Peterburq
      Dubay:Abu-Dabi
      Nyu-York:Los-Anceles
      Tokio:Seul
      Roma:Milan
      Barselona:Madrid
      Berlin:Münhen
      Tbilisi:Batumi
      Praqa:Vyana
      Amsterdam:Brüssel
      Qahirə:İsgəndəriyyə
      Pekin:Şanxay
      Rio-de-Janeyro:San-Paulu
      Antalya:Bodrum
      Venesiya:Florensiya
      Las-Veqas:Mayami`),
    p('az_food', 'Azərbaycan mətbəxi', '🍲', 'az', `
      Plov:Şüyüd plov
      Dolma:Yarpaq dolması
      Dövğa:Ayran
      Qutab:Kətə
      Düşbərə:Xəngəl
      Piti:Bozbaş
      Lülə kabab:Tikə kabab
      Paxlava:Şəkərbura
      Qoğal:Fəsəli
      Şəkər çörəyi:Badambura
      Lavaş:Təndir çörəyi
      Kükü:Çığırtma
      Saj içi:Qovurma
      Səməni:Halva
      Mürəbbə:Bəkməz
      Xaş:Kəllə-paça
      Ləvəngi:Toyuq çığırtma
      Sumax:Narşərab
      Armudu stəkan:Samovar
      Kəşkə:Qatıq`),
    p('az_cities', 'Azərbaycan şəhərləri', '🏞️', 'az', `
      Bakı:Sumqayıt
      Gəncə:Naftalan
      Şəki:Qəbələ
      Quba:Qusar
      Lənkəran:Astara
      Naxçıvan:Ordubad
      Şuşa:Xankəndi
      Mingəçevir:Yevlax
      Şamaxı:İsmayıllı
      Zaqatala:Balakən
      Qax:Oğuz
      Şirvan:Salyan
      Füzuli:Ağdam
      Masallı:Lerik
      Kəlbəcər:Laçın
      Göygöl:Daşkəsən`),
    p('baku', 'Bakı məkanları', '🔥', 'az', `
      Qız qalası:Şirvanşahlar sarayı
      Alov qüllələri:Bakı qülləsi
      Dənizkənarı bulvar:Fəvvarələr meydanı
      İçərişəhər:Köhnə şəhər
      Heydər Əliyev Mərkəzi:Kristal zal
      Nizami küçəsi:Torqovı
      Yanardağ:Atəşgah
      Dağüstü park:Şəhidlər xiyabanı
      Gənclik Mall:Port Baku
      Metro:Avtobus dayanağı
      Bakı limanı:Dəniz vağzalı
      Olimpiya stadionu:İdman sarayı
      Qobustan:Palçıq vulkanları
      Mərdəkan:Şüvəlan
      Xalça muzeyi:Tarix muzeyi`),
    p('traditions', 'Bayram və adətlər', '🌾', 'az', `
      Novruz:Yeni il
      Səməni:Şəkərbura
      Tonqal:Fişəng
      Elçilik:Nişan
      Toy:Xınayaxdı
      Papaq atma:Qulaq falı
      Kosa:Keçəl
      Muğam:Meyxana
      Tar:Kamança
      Yallı:Halay
      Xalça:Kilim
      Kəlağayı:Şal
      Çərşənbə:Bayram axşamı
      Yumurta döyüşdürmək:Qoz oyunu
      Çay süfrəsi:Qonaqlıq`),
    p('sports', 'İdman', '⚽', 'fun', `
      Futbol:Futzal
      Basketbol:Voleybol
      Tennis:Stolüstü tennis
      Boks:Kikboksinq
      Güləş:Cüdo
      Üzgüçülük:Dalğıclıq
      Şahmat:Dama
      Qolf:Bilyard
      Xokkey:Konkisürmə
      Xizək:Snoubord
      Velosiped yarışı:Motosiklet yarışı
      Formula 1:Ralli
      Gimnastika:Akrobatika
      Qaçış:Marafon
      Yoga:Pilates
      Okçuluq:Atıcılıq
      Sörfinq:Yelkənli qayıq
      Karate:Taekvondo`),
    p('music', 'Musiqi alətləri', '🎸', 'fun', `
      Gitara:Bas gitara
      Piano:Sintezator
      Skripka:Violonçel
      Baraban:Nağara
      Tar:Saz
      Kamança:Skripka
      Tütək:Fleyta
      Balaban:Zurna
      Saksafon:Truba
      Qarmon:Akkordeon
      Arfa:Qanun
      Mikrofon:Dinamik
      Ksilofon:Zəng
      Def:Qaval`),
    p('tales', 'Nağıllar', '🧞', 'fun', `
      Cırtdan:Div
      Məlikməmməd:Simurq quşu
      Göyçək Fatma:Külqızı
      Tıq-tıq xanım:Siçan
      Keçəl Həmzə:Koroğlu
      Molla Nəsrəddin:Bəhlul Danəndə
      Qırx quldur:Əlibaba
      Sehrli lampa:Cin
      Uçan xalça:Sehrli çubuq
      Qırmızı papaq:Boz qurd
      Qızıl balıq:Su pərisi
      Yatmış gözəl:Qar qız
      Ağ dovşan:Tülkü
      Şəngülüm Şüngülüm Məngülüm:Keçi`),
    p('school', 'Məktəb', '🎒', 'fun', `
      Lövhə:Təbaşir
      Gündəlik:Dəftər
      İmtahan:Yoxlama yazı
      Tənəffüs:Dərs
      Riyaziyyat:Həndəsə
      Fizika:Kimya
      Coğrafiya:Tarix
      Bədən tərbiyəsi:İdman zalı
      Direktor:Müavin
      Sinif rəhbəri:Müəllim
      Məktəbli forması:Qalstuk
      Son zəng:Buraxılış
      Ev tapşırığı:Referat
      Kantin:Yeməkxana
      Parta:Stul
      Ranets:Çanta`),
    p('tech', 'Texnologiya', '💻', 'fun', `
      Noutbuk:Kompüter
      Ağıllı saat:Fitnes qolbağı
      Qulaqlıq:Dinamik
      Robot:Dron
      Oyun konsolu:Joystik
      Wi-Fi:Bluetooth
      Selfi çubuğu:Ştativ
      Powerbank:Adapter
      Virtual reallıq:Artırılmış reallıq
      Elektromobil:Hibrid maşın
      Printer:Skaner
      Fleşkart:Yaddaş kartı
      Smart TV:Proyektor
      Mesajlaşma:E-poçt
      Sosial şəbəkə:Forum`),
  ];
})();

const WORD_CATS = [
  { id: 'popular', name: 'Populyar', emoji: '🏆', packs: ['places', 'food', 'animals', 'az_food', 'sports', 'objects'] },
  { id: 'daily', name: 'Gündəlik', emoji: '🏠' },
  { id: 'az', name: 'Azərbaycan', emoji: '🇦🇿' },
  { id: 'fun', name: 'Əyləncə', emoji: '🎉' },
];
