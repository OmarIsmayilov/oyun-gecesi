// Word packs for Saxtakar (and Alnındakı Ad). Each entry is "word:similar word" — the similar word is the
// impostor's word in Şübhəli mode and the hint in Klassik mode. A pair must be close enough that the same
// clue can fit both, but never two names for the same thing.
const WORD_PACKS = (() => {
  const p = (id, name, emoji, cat, list) => ({
    id, name, emoji, cat,
    words: list.trim().split(/\s*[\n,]\s*/).filter(Boolean).map((l) => { const [w, s] = l.split(':'); return { w: w.trim(), s: (s || '').trim() }; }),
  });
  return [
    p('places', 'Məkanlar', '🏪', 'daily', `
      Kafe:Restoran, Kitabxana:Kitab mağazası, Həbsxana:Polis bölməsi, Universitet:Məktəb, Bazar:Supermarket
      Ofis:Bank, Yaxta:Kruiz gəmisi, Qatar vağzalı:Avtovağzal, Hava limanı:Dəniz limanı, Opera teatrı:Konsert zalı
      Poçt:Kuryer şirkəti, Kazino:Oyun salonu, Kinoteatr:Teatr, Xəstəxana:Poliklinika, Çimərlik:Hovuz
      Zoopark:Sirk, İdman zalı:Stadion, Bərbərxana:Gözəllik salonu, Kilsə:Məscid, Muzey:Rəsm qalereyası
      Otel:Hostel, Parlament:Məhkəmə, Kosmik stansiya:Rəsədxana, Ferma:Bağ evi, Şadlıq sarayı:Restoran
      Uşaq bağçası:Uşaq evi, Aptek:Kosmetika mağazası, Lunapark:Akvapark, Meşə:Park, Səhra:Çimərlik
      Mağara:Tunel, Ada:Yarımada, Qəbiristanlıq:Muzey, Zavod:Anbar, Avtoyuma:Avtoservis
      Yanacaqdoldurma məntəqəsi:Avtodayanacaq, Diskoteka:Karaoke bar, Hamam:Sauna, Çayxana:Kafe, Qala:Saray
      Körpü:Estakada, Səfirlik:Miqrasiya xidməti, Lift:Eskalator, Dam:Balkon, Zirzəmi:Qaraj`),
    p('objects', 'Əşyalar', '🧸', 'daily', `
      Çətir:Yağış plaşı, Diş fırçası:Daraq, Telefon:Planşet, Saat:Bilərzik, Açar:Qıfıl
      Eynək:Linza, Qayçı:Bıçaq, Yastıq:Yorğan, Güzgü:Pəncərə, Şam:Fənər
      Çaynik:Qazan, Kitab:Jurnal, Kreslo:Divan, Çanta:Cüzdan, Qələm:Karandaş
      Ütü:Fen, Soyuducu:Kondisioner, Pult:Klaviatura, Xalça:Kilim, Stəkan:Fincan
      Top:Şar, Kamera:Durbin, Tozsoran:Süpürgə, Paltaryuyan:Qabyuyan, Çəkic:Balta
      İynə:Sancaq, Sabun:Şampun, Dəsmal:Salfet, Çəngəl:Qaşıq, Kibrit:Alışqan
      Tərəzi:Termometr, Zəng:Siqnal, Nərdivan:Pilləkən, Çarpayı:Beşik, Pərdə:Jalüz
      Vedrə:Ləyən, Mismar:Vint, Lampa:Çilçıraq, Qutu:Çamadan, Üzük:Sırğa
      Oyuncaq ayı:Kukla, Zərf:Bağlama, Təqvim:Gündəlik, Maqnit:Yapışqan, Ətir:Dezodorant`),
    p('jobs', 'Peşələr', '👨‍🍳', 'daily', `
      Həkim:Tibb bacısı, Müəllim:Məktəb direktoru, Aşpaz:Şirniyyatçı, Polis:Əsgər, Pilot:Kosmonavt
      Bərbər:Vizajist, Taksi sürücüsü:Avtobus sürücüsü, Yanğınsöndürən:Xilasedici, Hakim:Vəkil, Proqramçı:Dizayner
      Fotoqraf:Operator, Jurnalist:Aparıcı, Diş həkimi:Göz həkimi, Fermer:Bağban, Dülgər:Bənna
      Rəssam:Heykəltaraş, Müğənni:Bəstəkar, Alim:İxtiraçı, Mühasib:Bankir, Satıcı:Kassir
      Futbolçu:Məşqçi, Kitabxanaçı:Arxivçi, Ofisiant:Barmen, Stüardessa:Bələdçi, Dərzi:Çəkməçi
      Aktyor:Kaskadyor, Sehrbaz:Kloun, Psixoloq:Müəllim, Santexnik:Elektrik, Memar:Mühəndis
      Balıqçı:Ovçu, Çoban:Fermer, Kuryer:Poçtalyon, Mühafizəçi:Polis, Prezident:Kral
      Bloger:Jurnalist, Tərcüməçi:Yazıçı, Baytar:Həkim, DJ:Müğənni, Detektiv:Casus
      Qəssab:Aşpaz, Zərgər:Saatsaz, Dalğıc:Üzgüçü, Model:Aktrisa, Dirijor:Bəstəkar`),
    p('easy', 'Asan', '🍎', 'daily', `
      Alma:Armud, Pişik:İt, Günəş:Ay, Ev:Bina, Maşın:Avtobus
      Su:Süd, Çörək:Lavaş, Ağac:Kol, Dəniz:Göl, Qar:Yağış
      Ayaqqabı:Corab, Uşaq:Körpə, Qapı:Pəncərə, Balıq:Qurbağa, Dondurma:Tort
      Yatmaq:Dincəlmək, Dərs:İmtahan, Yay:Yaz, Pul:Kart, Ulduz:Planet
      Gül:Yarpaq, Quş:Kəpənək, Əl:Ayaq, Göz:Qulaq, Ata:Baba
      Bacı:Qardaş, Səhər:Axşam, Od:İşıq, Dağ:Təpə, Çay:Dəniz
      Papaq:Şərf, Masa:Stul, Kitab:Dəftər, Top:Şar, Yumurta:Pendir
      Qaçmaq:Tullanmaq, Gülmək:Ağlamaq, Mahnı:Rəqs, Təyyarə:Qatar, Bulud:Duman`),
    p('animals', 'Heyvanlar', '🐘', 'daily', `
      Fil:Begemot, Şir:Pələng, Zürafə:Dəvə, Meymun:Qorilla, Pinqvin:Qağayı
      Dəvəquşu:Tovuz quşu, Delfin:Balina, Köpəkbalığı:Timsah, İlan:Kərtənkələ, Tısbağa:İlbiz
      Dovşan:Dələ, Ayı:Panda, Canavar:Tülkü, At:Eşşək, İnək:Camış
      Qoyun:Keçi, Arı:Milçək, Kəpənək:İynəcə, Bayquş:Qartal, Toyuq:Hinduşka
      Kenquru:Koala, Yarasa:Bayquş, Pişik:Vaşaq, Kirpi:Oxlu kirpi, Ahtapot:Meduza
      Xərçəng:Əqrəb, Qarışqa:Tarakan, Hörümçək:Əqrəb, Tutuquşu:Bülbül, Ördək:Qaz
      Zebra:At, Kərgədan:Begemot, Siçan:Hamster, Bukələmun:İquana, Suiti:Morj
      Qarğa:Sağsağan, Leylək:Flaminqo, Gepard:Bəbir, Maral:Ceyran, Ağcaqanad:Arı`),
    p('food', 'Yeməklər', '🍕', 'daily', `
      Pizza:Lahmacun, Burger:Hot-doq, Suşi:Balıq, Makaron:Əriştə, Mərci şorbası:Toyuq şorbası
      Sezar salatı:Paytaxt salatı, Kartof fri:Çips, Pankek:Vafli, Şokolad:Konfet, Pendir:Kəsmik
      Yumurta:Omlet, Plov:Paella, Kabab:Steyk, Dönər:Şaurma, Paxlava:Tort
      Qəhvə:Çay, Limonad:Kompot, Bal:Mürəbbə, Qarpız:Yemiş, Popkorn:Çips
      Dondurma:Yoqurt, Alma:Armud, Banan:Ananas, Limon:Portağal, Çiyələk:Moruq
      Nar:Üzüm, Şaftalı:Ərik, Pomidor:Bibər, Xiyar:Balqabaq, Soğan:Sarımsaq
      Kartof:Kök, Göbələk:Badımcan, Qoz:Fındıq, Ketçup:Mayonez, Kolbasa:Sosis
      Peçenye:Kruassan, Kola:Qazlı su, Süd:Ayran, Kərə yağı:Pendir, Düyü:Qarabaşaq
      Donat:Keks, Saqqız:Konfet, Toyuq qanadı:Nagets, Sendviç:Tost, Halva:Lokum`),
    p('countries', 'Ölkələr', '🗺️', 'daily', `
      Türkiyə:Gürcüstan, Rusiya:Belarus, Almaniya:Avstriya, Fransa:Belçika, İtaliya:İspaniya
      Yaponiya:Koreya, Çin:Monqolustan, Hindistan:Pakistan, Braziliya:Argentina, ABŞ:Kanada
      Meksika:Kuba, Misir:Mərakeş, İran:İraq, İngiltərə:İrlandiya, Avstraliya:Yeni Zelandiya
      Qazaxıstan:Özbəkistan, İsveç:Norveç, Yunanıstan:Kipr, BƏƏ:Qətər, Hollandiya:Danimarka
      Ukrayna:Polşa, Portuqaliya:İspaniya, İsveçrə:Avstriya, Səudiyyə Ərəbistanı:Küveyt, Tailand:Vyetnam
      İndoneziya:Malayziya, Maldiv adaları:Seyşel adaları, İslandiya:Finlandiya, Macarıstan:Rumıniya, Azərbaycan:Türkmənistan
      Əfqanıstan:Tacikistan, İsrail:İordaniya, Keniya:Tanzaniya, Çexiya:Slovakiya, Xorvatiya:Serbiya`),
    p('cities', 'Şəhərlər', '🗼', 'daily', `
      Paris:London, İstanbul:Ankara, Moskva:Sankt-Peterburq, Dubay:Abu-Dabi, Nyu-York:Los-Anceles
      Tokio:Seul, Roma:Milan, Barselona:Madrid, Berlin:Münhen, Tbilisi:Batumi
      Praqa:Vyana, Amsterdam:Brüssel, Qahirə:İsgəndəriyyə, Pekin:Şanxay, Rio-de-Janeyro:San-Paulu
      Antalya:Bodrum, Venesiya:Florensiya, Las-Veqas:Mayami, Bakı:Tbilisi, Afina:Roma
      Budapeşt:Praqa, Doha:Dubay, Məkkə:Mədinə, Sinqapur:Honq-Konq, Sidney:Melburn
      Lissabon:Barselona, Kiyev:Minsk, Təbriz:Tehran, Daşkənd:Səmərqənd, Hollivud:Las-Veqas`),
    p('clothes', 'Geyim və aksesuar', '👗', 'daily', `
      Köynək:Futbolka, Şalvar:Şort, Cins şalvar:İdman şalvarı, Palto:Gödəkçə, Kostyum:Smokinq
      Qalstuk:Kəpənək qalstuk, Gəlinlik:Ziyafət paltarı, Ətək:Don, Çəkmə:Uzunboğaz, Kedi:Tufli
      Dikdaban:Balet ayaqqabısı, Başmaq:Sandal, Corab:Kolqotka, Əlcək:Şərf, Kepka:Şlyapa
      Pijama:Xalat, Çimərlik geyimi:İdman forması, Kəmər:Qalstuk, Sırğa:Boyunbağı, Üzük:Bilərzik
      Günəş eynəyi:Çətir, Bel çantası:Məktəbli çantası, Sviter:Jilet, Plaş:Palto, Papaq:Kapüşon
      Qol saatı:Bilərzik, Maska:Eynək, Zəncir:Broş`),
    p('transport', 'Nəqliyyat', '🚗', 'daily', `
      Taksi:Limuzin, Avtobus:Mikroavtobus, Metro:Qatar, Tramvay:Trolleybus, Velosiped:Samokat
      Motosiklet:Moped, Təyyarə:Vertolyot, Raket:Peyk, Gəmi:Bərə, Qayıq:Sal
      Yaxta:Kater, Sualtı qayıq:Gəmi, Yük maşını:Avtobus, Traktor:Kombayn, Təcili yardım:Polis maşını
      Yanğınsöndürən maşın:Su maşını, Hava şarı:Paraşüt, At arabası:Fayton, Kanat yolu:Lift, Tank:Traktor
      Yarış maşını:İdman maşını, Skeytbord:Roliklər, Kran:Ekskavator, Zibil maşını:Yük maşını, Elektrik samokatı:Skuter`),
    p('az_food', 'Azərbaycan mətbəxi', '🍲', 'az', `
      Şah plov:Səbzi plov, Yarpaq dolması:Kələm dolması, Dovğa:Ayran, Qutab:Kətə, Düşbərə:Xəngəl
      Piti:Bozbaş, Lülə kabab:Tikə kabab, Paxlava:Şəkərbura, Şorqoğal:Fəsəli, Şəkər çörəyi:Badambura
      Lavaş:Təndir çörəyi, Kükü:Çığırtma, Saciçi:Qovurma, Şəki halvası:Paxlava, Mürəbbə:Doşab
      Xaş:Kəllə-paça, Ləvəngi:Toyuq çığırtması, Sumax:Narşərab, Armudu stəkan:Samovar, Qatıq:Xama
      Badımcan dolması:Mangal salatı, Kələm turşusu:Xiyar turşusu, Cız-bız:Qovurma, Küftə:Kotlet, Şərbət:Kompot
      Motal pendiri:Ağ pendir, Umac aşı:Əriştə aşı, Ovdux:Dovğa, Qazmaq:Lavaş, Qutabxana:Kababxana`),
    p('az_cities', 'Azərbaycan şəhərləri', '🏞️', 'az', `
      Bakı:Sumqayıt, Gəncə:Mingəçevir, Şəki:Qəbələ, Quba:Qusar, Lənkəran:Astara
      Naxçıvan:Ordubad, Şuşa:Xankəndi, Yevlax:Bərdə, Şamaxı:İsmayıllı, Zaqatala:Balakən
      Qax:Oğuz, Şirvan:Salyan, Füzuli:Ağdam, Masallı:Lerik, Kəlbəcər:Laçın
      Göygöl:Daşkəsən, Naftalan:Tərtər, Xaçmaz:Şabran, Gədəbəy:Tovuz, Qazax:Ağstafa
      Zəngilan:Qubadlı, Cəbrayıl:Füzuli, Göyçay:Ağdaş, Sabirabad:İmişli, Yardımlı:Lerik
      Xızı:Siyəzən, Neftçala:Salyan, Kürdəmir:Ucar`),
    p('baku', 'Bakı məkanları', '🔥', 'az', `
      Qız qalası:Şirvanşahlar sarayı, Alov qüllələri:Televiziya qülləsi, Dənizkənarı bulvar:Dağüstü park, İçərişəhər:Qala kəndi, Heydər Əliyev Mərkəzi:Xalça muzeyi
      Nizami küçəsi:Fəvvarələr meydanı, Yanardağ:Atəşgah, Şəhidlər xiyabanı:Fəxri xiyaban, Gənclik Mall:28 Mall, Dəniz Mall:Port Baku
      Bakı metrosu:Bakı avtobusu, Olimpiya stadionu:Tofiq Bəhramov stadionu, Qobustan:Palçıq vulkanları, Mərdəkan:Şüvəlan, Kristal zal:Heydər Əliyev Sarayı
      Dəniz vağzalı:Dəmir yolu vağzalı, Yaşıl bazar:Təzə bazar, Funikulyor:Metro, Kiçik Venesiya:Bulvar karuseli, Bilgəh:Novxanı
      Bakı zooparkı:Dənizkənarı bulvar, Opera və balet teatrı:Dram teatrı, Əhmədli:Günəşli, Yasamal:Nərimanov, Bibiheybət:Mərdəkan`),
    p('traditions', 'Bayram və adətlər', '🌾', 'az', `
      Novruz:Yeni il, Səməni:Xonça, Tonqal:Fişəng, Elçilik:Nişan, Toy:Xınayaxdı
      Papaq atma:Qulaq falı, Kosa:Keçəl, Muğam:Meyxana, Tar:Kamança, Yallı:Vağzalı
      Xalça:Kilim, Kəlağayı:Şal, Su çərşənbəsi:Od çərşənbəsi, Yumurta döyüşdürmək:Qoz oyunu, Çay süfrəsi:Ehsan süfrəsi
      Qurban bayramı:Ramazan bayramı, Bəy tərifi:Gəlin gətirmə, Cehiz:Xonça, Tamada:Aparıcı, Üzərlik:Göz muncuğu
      Zurna:Balaban, Papaq:Çuxa, Çovqan:At yarışı, Zorxana:Güləş, Şirin çay:Acı çay
      Zəfər günü:Respublika günü, Su atmaq:Duz-çörək, Uşağa ad qoymaq:Ad günü`),
    p('nature', 'Təbiət', '🌋', 'daily', `
      Vulkan:Qeyzer, Zəlzələ:Sunami, İldırım:Fişəng, Göy qurşağı:Qütb parıltısı, Şəlalə:Fəvvarə
      Meşə:Cəngəllik, Okean:Dəniz, Səhra:Çöl, Buzlaq:Aysberq, Dolu:Qar
      Tufan:Qasırğa, Duman:Tüstü, Ada:Qaya, Mağara:Quyu, Ay:Günəş
      Kometa:Meteorit, Kaktus:Kirpi, Palma:Banan ağacı, Qızılgül:Lalə, Günəbaxan:Çobanyastığı
      Göbələk:Mamır, Yarpaq:Budaq, Payız:Yaz, Şeh:Yağış, Bataqlıq:Göl
      Qum:Torpaq, Almaz:Mərcan, Dalğa:Çay axını, Kölgə:Qaranlıq, Qürub:Günəşin doğması`),
    p('sports', 'İdman', '⚽', 'fun', `
      Futbol:Reqbi, Basketbol:Voleybol, Tennis:Badminton, Boks:Kikboksinq, Güləş:Cüdo
      Üzgüçülük:Dalğıclıq, Şahmat:Dama, Qolf:Bilyard, Xokkey:Fiqurlu konkisürmə, Xizək:Snoubord
      Velosiped yarışı:Motosiklet yarışı, Formula 1:Ralli, Gimnastika:Akrobatika, Marafon:Estafet, Yoqa:Pilates
      Oxatma:Atıcılıq, Sörfinq:Yelkənli qayıq, Karate:Taekvondo, Ağır atletika:Bodibildinq, Qılıncoynatma:Oxatma
      Boulinq:Bilyard, Beysbol:Kriket, Paraşütlə tullanma:Bancicampinq, Alpinizm:Qayaya dırmaşma, Armrestlinq:Güləş
      Hündürlüyə tullanma:Uzunluğa tullanma, Çovqan:At yarışı, Su polosu:Həndbol, Stolüstü tennis:Tennis, Dart:Oxatma`),
    p('music', 'Musiqi', '🎸', 'fun', `
      Gitara:Ukulele, Piano:Sintezator, Skripka:Violonçel, Baraban:Nağara, Tar:Saz
      Kamança:Skripka, Tütək:Fleyta, Balaban:Zurna, Saksafon:Truba, Qarmon:Akkordeon
      Arfa:Qanun, Mikrofon:Dinamik, Ksilofon:Piano, Qaval:Dəf, Opera:Balet
      Rep:Meyxana, Karaoke:Konsert, Xor:Orkestr, DJ:Dirijor, Vals:Tanqo
      Rok:Metal, Klip:Film, Himn:Marş, Layla:Nağıl, Caz:Blüz`),
    p('tales', 'Nağıl və cizgi filmləri', '🧞', 'fun', `
      Cırtdan:Barmaq boyda oğlan, Məlikməmməd:Koroğlu, Göyçək Fatma:Zoluşka, Keçəl:Kosa, Molla Nəsrəddin:Bəhlul Danəndə
      Əlibaba:Ələddin, Sehrli lampa:Sehrli çubuq, Uçan xalça:Uçan süpürgə, Qırmızı papaq:Zoluşka, Qızıl balıq:Su pərisi
      Yatmış gözəl:Ağbəniz, Div:Əjdaha, Simurq quşu:Əjdaha, Küpəgirən qarı:Cadugər, Şəngülüm Şüngülüm Məngülüm:Üç donuz balası
      Pinokkio:Buratino, Tom və Cerri:Bakş Banni, Şrek:Div, Simba:Bembi, Mikki Maus:Donald Dak
      Sponcbob:Nemo, Betmen:Supermen, Hörümçək Adam:Dəmir Adam, Maşa və Ayı:Vinni Pux, Piter Pen:Pinokkio
      Rapunzel:Elza, Harri Potter:Merlin, Şahzadə:Kraliça, Sehrli güzgü:Sehrli lampa, Karlson:Piter Pen`),
    p('school', 'Məktəb', '🎒', 'fun', `
      Lövhə:Proyektor, Gündəlik:Dəftər, İmtahan:Yoxlama yazı, Tənəffüs:Tətil, Riyaziyyat:Həndəsə
      Fizika:Kimya, Coğrafiya:Tarix, Bədən tərbiyəsi:Rəqs dərsi, Direktor:Müavin, Sinif rəhbəri:Psixoloq
      Məktəbli forması:İdman forması, Son zəng:Buraxılış, Ev tapşırığı:Referat, Yeməkxana:Bufet, Parta:Stul
      Çanta:Qələmqabı, Təbaşir:Marker, Pozan:Yonan, Xətkeş:Pərgar, Əla qiymət:Medal
      Kəsilmək:Gecikmək, Köçürmək:Pıçıldamaq, Valideyn iclası:Dərs, Olimpiada:İmtahan, Ekskursiya:Piknik
      Diplom:Attestat, Repetitor:Müəllim, Kitabxana:Oxu zalı, Qlobus:Xəritə, Sinif otağı:Akt zalı`),
    p('tech', 'Texnologiya', '💻', 'fun', `
      Noutbuk:Planşet, Ağıllı saat:Fitnes qolbağı, Qulaqlıq:Dinamik, Robot:Dron, Oyun konsolu:Kompüter
      Wi-Fi:Bluetooth, Selfi çubuğu:Ştativ, Powerbank:Adapter, Virtual reallıq eynəyi:3D eynək, Elektromobil:Hibrid maşın
      Printer:Skaner, Fleşkart:Yaddaş kartı, Smart televizor:Proyektor, Mesaj:E-poçt, Sosial şəbəkə:Forum
      Instagram:TikTok, YouTube:Netflix, WhatsApp:Telegram, Google:Vikipediya, Süni intellekt:Robot
      Parol:PIN kod, Barmaq izi:Üz tanıma, Naviqator:Xəritə, Emoji:Stiker, Videozəng:Səsli mesaj
      Kompüter siçanı:Klaviatura, Veb-kamera:Müşahidə kamerası, Virus:Haker, Layk:Şərh, Selfi:Videobloq`),
  ];
})();

const WORD_CATS = [
  { id: 'popular', name: 'Populyar', emoji: '🏆', packs: ['places', 'food', 'animals', 'az_food', 'jobs', 'objects', 'tales', 'transport', 'sports'] },
  { id: 'daily', name: 'Gündəlik', emoji: '🏠' },
  { id: 'az', name: 'Azərbaycan', emoji: '🇦🇿' },
  { id: 'fun', name: 'Əyləncə', emoji: '🎉' },
];

// Word packs for Saxta Rəssam: only things people can actually draw with a few strokes.
const DRAW_PACKS = (() => {
  const p = (id, name, emoji, list) => ({ id, name, emoji, words: list.trim().split(/\s*[\n,]\s*/).map((w) => ({ w })) });
  return [
    p('animals', 'Heyvanlar', '🐘', `
      Fil, Zürafə, Pişik, İt, Dovşan, İlan, Balıq, Tısbağa, Ahtapot, Kəpənək, Hörümçək, İlbiz
      Pinqvin, Ördək, Xoruz, At, Dəvə, Timsah, Siçan, Kirpi, Xərçəng, Balina, Köpəkbalığı, Bayquş
      Yarasa, Meymun, Qoyun, İnək, Donuz, Arı, Qarışqa, Tırtıl, Dəniz ulduzu, Flaminqo, Şir, Ayı
      Kenquru, Qurbağa, Tovuz quşu, Əqrəb`),
    p('objects', 'Əşyalar', '🧸', `
      Çətir, Eynək, Qayçı, Açar, Saat, Şam, Lampa, Çaynik, Fincan, Telefon, Kitab, Qələm
      Güzgü, Nərdivan, Çəkic, Mişar, Süpürgə, Çanta, Çarpayı, Stul, Televizor, Zəng, Üzük, Daraq
      Diş fırçası, Qıfıl, Qılınc, Ox və kaman, Maqnit, Gitara, Skripka, Nağara, Mikrofon, Kamera, Teleskop, Butulka
      Şar, Hədiyyə qutusu, Qum saatı, Bayraq`),
    p('food', 'Yeməklər', '🍕', `
      Pizza, Dondurma, Tort, Alma, Armud, Banan, Ananas, Üzüm, Qarpız, Nar, Limon, Çiyələk
      Albalı, Göbələk, Yerkökü, Xiyar, Qarğıdalı, Kartof fri, Burger, Hot-doq, Şiş kabab, Qızardılmış yumurta, Çörək, Pendir
      Donat, Konfet, Dolma, Paxlava, Makaron, Popkorn, Balqabaq, Bibər, Badımcan, Şokolad plitkası, Çupa-çups, Kruassan`),
    p('transport', 'Nəqliyyat', '🚗', `
      Maşın, Avtobus, Velosiped, Motosiklet, Qatar, Təyyarə, Vertolyot, Raket, Gəmi, Yelkənli qayıq, Sualtı qayıq, Hava şarı
      Traktor, Yük maşını, Tank, Samokat, Skeytbord, Təcili yardım, Paraşüt, Uçan boşqab, Kran, Araba, Kanat yolu, Xizək`),
    p('nature', 'Təbiət', '🌋', `
      Günəş, Ay, Ulduz, Bulud, Göy qurşağı, İldırım, Vulkan, Dağ, Şəlalə, Ağac, Palma, Kaktus
      Qızılgül, Lalə, Günəbaxan, Yarpaq, Qar dənəciyi, Qar adamı, Dalğa, Ada, Küknar ağacı, Aysberq, Tonqal, Saturn planeti
      Yağış, Qasırğa, Mağara, Yonca`),
    p('buildings', 'Tikililər və məkanlar', '🏰', `
      Ev, Qala, Eyfel qülləsi, Piramida, Qız qalası, Alov qüllələri, Körpü, Dəniz feneri, Yel dəyirmanı, Çadır, Kilsə, Məscid
      Göydələn, Stadion, Fəvvarə, Quyu, İqlo, Karusel, Yelləncək, Sirk çadırı, Futbol qapısı, Svetofor, Yol, Dəmir yolu
      Piza qülləsi, Azadlıq heykəli, Hovuz, Quş yuvası`),
    p('people', 'İnsan və geyim', '👒', `
      Göz, Əl, Ayaq, Burun, Dodaq, Qulaq, Diş, Bığ, Ürək, Skelet, Papaq, Tac
      Ayaqqabı, Dikdaban, Corab, Əlcək, Şalvar, Köynək, Gəlinlik, Qalstuk, Çimərlik paltarı, Kəmər, Boyunbağı, Üz maskası
      Körpə, Kloun, Pirat, Balerina, Kral, Kosmonavt, Aşpaz, Sehrbaz`),
    p('tales', 'Nağıl və fantaziya', '🐉', `
      Əjdaha, Ruh, Su pərisi, Tək buynuzlu at, Vampir, Robot, Yadplanetli, Sehrli lampa, Uçan xalça, Cadugər, Mələk, Zombi
      Pinokkio, Şrek, Hörümçək Adam, Betmen, Mikki Maus, Sponcbob, Şaxta baba, Qırmızı papaq, Xəzinə sandığı, Kristal kürə, Mumiya, Div`),
  ];
})();
