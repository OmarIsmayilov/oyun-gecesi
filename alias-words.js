// Word packs for Söz İzahı. Each line is "word: five forbidden words" — the forbidden ones are
// what people would say first when explaining the word.
const ALIAS_PACKS = (() => {
  const p = (id, name, emoji, list) => ({
    id, name, emoji,
    words: list.trim().split(/\s*\n\s*/).map((l) => {
      const [w, t] = l.split(':');
      return { w: w.trim(), taboo: t.split(',').map((x) => x.trim()) };
    }),
  });
  return [
    p('objects', 'Ev və əşyalar', '🛋️', `
      Çətir: yağış, islanmaq, açmaq, hava, əl
      Güzgü: baxmaq, üz, əks, şüşə, görmək
      Yastıq: yatmaq, baş, yumşaq, çarpayı, yuxu
      Soyuducu: mətbəx, yemək, buz, saxlamaq, ərzaq
      Tozsoran: təmizlik, xalça, ev, səs, süpürmək
      Açar: qapı, qıfıl, bağlamaq, ev, cib
      Qayçı: kəsmək, kağız, saç, iti, bərbər
      Ütü: paltar, isti, qırış, köynək, buxar
      Lampa: işıq, qaranlıq, yandırmaq, tavan, elektrik
      Pərdə: pəncərə, günəş, asmaq, parça, bağlamaq
      Xalça: yer, toxumaq, naxış, döşəmə, ayaq
      Sabun: yumaq, əl, köpük, su, təmiz
      Dəsmal: qurulamaq, hamam, su, üz, silmək
      Diş fırçası: ağız, macun, səhər, təmizləmək, yumaq
      Zəngli saat: oyanmaq, səhər, səs, vaxt, yatmaq
      Şam: yandırmaq, işıq, mum, tort, alov
      Çaynik: dəmləmək, su, qaynamaq, stəkan, isti
      Nərdivan: qalxmaq, pillə, hündür, düşmək, bina
      Zibil qabı: atmaq, tullantı, iy, mətbəx, torba
      Divan: oturmaq, yumşaq, qonaq otağı, televizor, uzanmaq
      Balkon: ev, hava, mərtəbə, çıxmaq, paltar
      Kibrit: yandırmaq, od, qutu, çöp, siqaret
      İynə: sap, tikmək, dərzi, batmaq, iti
      Çəkic: mismar, vurmaq, alət, usta, taxta
      Cüzdan: pul, cib, kart, oğru, dəri
      Eynək: göz, görmək, taxmaq, şüşə, günəş
      Tərəzi: çəki, kilo, ölçmək, arıq, bazar
      Termometr: hərarət, dərəcə, xəstə, ölçmək, qızdırma
      Yorğan: örtmək, yatmaq, isti, çarpayı, soyuq
      Lift: mərtəbə, düymə, bina, qalxmaq, pilləkən
      Tava: qızartmaq, mətbəx, yağ, yumurta, isti
      Süpürgə: təmizlik, yer, toz, zibil, cadugər
      Pult: televizor, düymə, kanal, dəyişmək, batareya
      Fen: saç, qurutmaq, isti, hava, bərbər
      Kondisioner: soyuq, yay, hava, otaq, sərin
      Zərf: məktub, kağız, poçt, göndərmək, pul
      Maqnit: dəmir, çəkmək, soyuducu, yapışmaq, qütb
      Durbin: uzaq, baxmaq, göz, böyütmək, görmək
      Paltaryuyan maşın: toz, su, çirkli, fırlanmaq, təmiz
      Çarpayı: yatmaq, yastıq, otaq, yorğan, yuxu
      Ətir: iy, sıxmaq, şüşə, xoş, hədiyyə
      Daraq: saç, diş, düzəltmək, bərbər, qıvrım
      Fənər: işıq, qaranlıq, gecə, batareya, tutmaq
      Yapışqan: birləşdirmək, kağız, sınmaq, əl, maye
      Oyuncaq: uşaq, kukla, maşın, almaq, sevinmək`),
    p('food', 'Yemək və içki', '🍽️', `
      Dondurma: soyuq, yay, şirin, yalamaq, vafli
      Pizza: İtaliya, pendir, dilim, dairəvi, xəmir
      Plov: düyü, qazmaq, zəfəran, toy, ət
      Dolma: yarpaq, kələm, ət, bükmək, qatıq
      Qutab: göyərti, xəmir, sac, qatıq, ət
      Kabab: manqal, ət, şiş, köz, lülə
      Paxlava: Novruz, qoz, şirin, romb, bayram
      Yumurta: toyuq, qabıq, sarı, qırmaq, omlet
      Limon: turş, sarı, çay, meyvə, sıxmaq
      Qarpız: yay, qırmızı, tum, yaşıl, böyük
      Soğan: ağlamaq, göz, doğramaq, iy, acı
      Sarımsaq: iy, vampir, ağız, diş, qatıq
      Bal: arı, şirin, pətək, sarı, səhər yeməyi
      Çörək: un, təndir, bişirmək, kəsmək, süfrə
      Popkorn: kino, qarğıdalı, partlamaq, baxmaq, duz
      Şokolad: şirin, kakao, qəhvəyi, plitka, hədiyyə
      Qəhvə: oyanmaq, səhər, fincan, kofein, acı
      Ayran: qatıq, su, duz, içmək, ağ
      Tort: ad günü, şam, krem, kəsmək, şirin
      Kartof: qızartmaq, fri, püre, torpaq, soymaq
      Pomidor: qırmızı, salat, xiyar, tərəvəz, sous
      Banan: meymun, sarı, soymaq, uzun, meyvə
      Nar: dənə, qırmızı, Göyçay, sıxmaq, payız
      Duz: şor, ağ, yemək, dəniz, istiot
      Makaron: İtaliya, qaynatmaq, uzun, sous, spagetti
      Burger: kotlet, fastfud, çörək, McDonald's, kartof
      Şorba: qaşıq, isti, maye, kasa, toyuq
      Saqqız: çeynəmək, şişirtmək, ağız, nanə, yapışmaq
      Suşi: Yaponiya, balıq, düyü, çubuq, çiy
      Mürəbbə: meyvə, şəkər, çay, banka, bişirmək
      Lavaş: nazik, çörək, sac, bükmək, un
      Şəkərbura: Novruz, fındıq, maqqaş, bayram, şirin
      Düşbərə: xəmir, kiçik, sup, ət, sirkə
      Dönər: çörək, ət, toyuq, sous, fırlanmaq
      Kartof fri: qızartmaq, ketçup, McDonald's, uzun, duz
      Pendir: süd, ağ, çörək, siçan, səhər yeməyi
      Portağal: narıncı, sitrus, şirə, soymaq, qış
      Üzüm: salxım, şərab, kişmiş, tənək, yaşıl
      Ananas: tikan, tropik, sarı, pizza, konserv
      Çiyələk: qırmızı, giləmeyvə, qaymaq, yay, tum
      Omlet: yumurta, tava, səhər yeməyi, çalmaq, qızartmaq
      Ketçup: qırmızı, pomidor, sous, kartof, sıxmaq
      İstiot: acı, qara, duz, asqırmaq, ədviyyat
      Kola: qaz, qara, şüşə, Pepsi, içmək
      Zəfəran: plov, sarı, bahalı, ədviyyat, çiçək`),
    p('animals', 'Heyvanlar', '🐾', `
      Fil: xortum, böyük, boz, Afrika, qulaq
      Zürafə: boyun, uzun, hündür, Afrika, xal
      Dəvə: səhra, hörgüc, su, qum, ərəb
      Pinqvin: buz, soyuq, uçmaq, ağ-qara, Antarktida
      Pişik: miyav, siçan, ev, süd, it
      Kirpi: tikan, iynə, yumaq, meşə, batmaq
      Tısbağa: yavaş, çanaq, dovşan, yaşıl, qoca
      Dovşan: yerkökü, qulaq, tullanmaq, sürətli, ağ
      Xoruz: səhər, banlamaq, toyuq, pipik, kənd
      İlan: zəhər, sürünmək, uzun, sancmaq, ayaq
      Arı: bal, sancmaq, çiçək, pətək, vızıldamaq
      Kəpənək: qanad, tırtıl, rəngli, uçmaq, çiçək
      Tutuquşu: danışmaq, təkrar, qəfəs, rəngli, quş
      Bayquş: gecə, göz, quş, müdrik, baş
      Yarasa: gecə, mağara, uçmaq, Betmen, qan
      Timsah: diş, çay, yaşıl, dəri, ağız
      Köpəkbalığı: dəniz, diş, qorxulu, üzgəc, hücum
      Ahtapot: qol, səkkiz, dəniz, mürəkkəb, yapışmaq
      Delfin: ağıllı, dəniz, tullanmaq, üzmək, şou
      Meymun: banan, ağac, insan, quyruq, zoopark
      Kenquru: Avstraliya, kisə, tullanmaq, bala, boks
      Zebra: zolaq, ağ-qara, at, Afrika, piyada
      Eşşək: tərs, yük, qulaq, anqırmaq, at
      Qoyun: yun, bayram, mələmək, çoban, sürü
      Ağcaqanad: qan, sancmaq, yay, gecə, qaşınmaq
      Qarışqa: kiçik, işləmək, yuva, torpaq, güclü
      Hörümçək: tor, səkkiz, ayaq, qorxmaq, həşərat
      Buqələmun: rəng, dəyişmək, dil, kərtənkələ, gizlənmək
      Dəvəquşu: böyük, yumurta, qaçmaq, baş, qum
      Ayı: bal, meşə, qış, yatmaq, böyük
      Şir: kral, yal, Afrika, nərildəmək, pişik
      Pələng: zolaq, narıncı, vəhşi, şir, Asiya
      Canavar: ulamaq, meşə, qoyun, boz, sürü
      Tülkü: hiyləgər, narıncı, quyruq, toyuq, nağıl
      At: minmək, çapmaq, nal, yəhər, cıdır
      İnək: süd, buynuz, ot, sağmaq, kənd
      Qurbağa: yaşıl, tullanmaq, gölməçə, vaqqıldamaq, şahzadə
      Panda: bambuk, Çin, ağ-qara, ayı, şirin
      Balina: böyük, okean, su, nəhəng, püskürmək
      Tovuz quşu: lələk, quyruq, rəngli, açmaq, gözəl
      Qartal: quş, dağ, hündür, ov, caynaq
      Milçək: vızıldamaq, zibil, yay, qovmaq, qanad
      İlbiz: yavaş, qabıq, yağış, sürünmək, bağ
      Siçan: pendir, pişik, kiçik, tələ, dəlik
      Əqrəb: zəhər, quyruq, sancmaq, bürc, səhra`),
    p('jobs', 'Peşələr', '👷', `
      Həkim: xəstə, xəstəxana, dərman, müalicə, ağ xalat
      Müəllim: məktəb, şagird, dərs, öyrətmək, lövhə
      Aşpaz: yemək, mətbəx, bişirmək, restoran, papaq
      Pilot: təyyarə, uçmaq, səma, kapitan, sürmək
      Bərbər: saç, kəsmək, qayçı, saqqal, kişi
      Yanğınsöndürən: od, su, maşın, xilas, qırmızı
      Polis: oğru, cinayət, maşın, forma, cərimə
      Vəkil: məhkəmə, müdafiə, qanun, hakim, müştəri
      Diş həkimi: ağız, ağrı, plomb, qorxmaq, çürük
      Fotoqraf: şəkil, kamera, çəkmək, toy, obyektiv
      Dərzi: paltar, tikmək, iynə, ölçü, parça
      Jurnalist: xəbər, müsahibə, qəzet, televiziya, sual
      Proqramçı: kod, kompüter, yazmaq, sayt, tətbiq
      Memar: bina, layihə, çəkmək, ev, plan
      Ofisiant: restoran, sifariş, gətirmək, çaypulu, yemək
      Kuryer: çatdırmaq, sifariş, moped, yemək, qapı
      Çoban: qoyun, sürü, it, dağ, çubuq
      Balıqçı: dəniz, tor, qayıq, tutmaq, tilov
      Kosmonavt: raket, Ay, uçmaq, ulduz, skafandr
      Sehrbaz: fokus, papaq, dovşan, sirk, çubuq
      Kloun: sirk, gülmək, burun, qırmızı, makiyaj
      Baytar: heyvan, həkim, pişik, xəstə, müalicə
      Hakim: məhkəmə, qərar, futbol, fit, qanun
      Mühasib: pul, hesab, maaş, vergi, rəqəm
      Tərcüməçi: dil, ingilis, söz, danışmaq, xarici
      Dalğıc: su, dəniz, balon, dərin, üzmək
      Bloger: izləyici, video, Instagram, paylaşmaq, məşhur
      Psixoloq: dərd, danışmaq, beyin, seans, problem
      Santexnik: su, kran, boru, təmir, axmaq
      Tamada: toy, sağlıq, mikrofon, qonaq, aparıcı
      Müğənni: mahnı, səhnə, səs, konsert, mikrofon
      Aktyor: film, rol, səhnə, oynamaq, məşhur
      Rəssam: şəkil, fırça, boya, çəkmək, kətan
      Kassir: pul, mağaza, çek, ödəmək, supermarket
      Mühafizəçi: qapı, qorumaq, bank, dayanmaq, mağaza
      Əsgər: ordu, silah, forma, vətən, komandir
      Prezident: ölkə, seçki, rəhbər, dövlət, səs
      Dirijor: orkestr, çubuq, musiqi, idarə, əl
      Stüardessa: təyyarə, sərnişin, qadın, xidmət, səma
      Bağban: ağac, çiçək, sulamaq, əkmək, qayçı
      Detektiv: cinayət, iz, lupa, tapmaq, Şerlok
      Qəssab: ət, bıçaq, kəsmək, dükan, qan
      Kapitan: gəmi, dəniz, komanda, sükan, futbol
      Arxeoloq: qazmaq, qədim, sümük, tapıntı, tarix
      Repetitor: dərs, imtahan, pul, hazırlaşmaq, müəllim`),
    p('places', 'Məkanlar', '📍', `
      Hava limanı: təyyarə, uçuş, pasport, çamadan, reys
      Kinoteatr: film, popkorn, ekran, bilet, baxmaq
      Xəstəxana: həkim, palata, tibb bacısı, müalicə, əməliyyat
      Kitabxana: oxumaq, roman, sakit, rəf, tələbə
      Çimərlik: dəniz, qum, günəş, üzmək, yay
      Zoopark: heyvan, qəfəs, şir, uşaq, bilet
      Həbsxana: cinayət, polis, məhbus, barmaqlıq, qaçmaq
      Muzey: tarix, eksponat, bələdçi, qədim, baxmaq
      Otel: qalmaq, otaq, ulduz, səyahət, gecə
      Aptek: dərman, resept, xəstə, həkim, almaq
      Metro: qatar, stansiya, yeraltı, vaqon, tıxac
      Bazar: almaq, satıcı, meyvə, tərəvəz, ucuz
      Stadion: futbol, azarkeş, oyun, komanda, qapı
      Məktəb: dərs, şagird, müəllim, zəng, sinif
      Səhra: qum, dəvə, isti, su, kaktus
      Ada: dəniz, su, ətraf, palma, tək
      Meşə: ağac, heyvan, yaşıl, canavar, itmək
      Mağara: qaranlıq, daş, dağ, yarasa, qədim
      Bank: pul, kredit, kart, faiz, hesab
      Teatr: aktyor, səhnə, tamaşa, pərdə, bilet
      Sirk: kloun, heyvan, akrobat, sehrbaz, uşaq
      İdman zalı: məşq, əzələ, trenajor, arıqlamaq, qantel
      Kosmos: ulduz, planet, raket, Ay, qara
      Qəbiristanlıq: ölü, daş, qorxulu, dəfn, torpaq
      Körpü: çay, keçmək, su, yol, üst
      Dəniz feneri: işıq, gəmi, sahil, qüllə, gecə
      Lunapark: karusel, uşaq, əylənmək, bilet, yelləncək
      Gömrük: sərhəd, yoxlamaq, ölkə, mal, vergi
      Hamam: yuyunmaq, su, isti, sabun, duş
      Kazino: qumar, pul, udmaq, rulet, kart
      Restoran: yemək, ofisiant, menyu, masa, sifariş
      Supermarket: almaq, səbət, kassa, ərzaq, araba
      Universitet: tələbə, mühazirə, diplom, ali, dekan
      Hovuz: üzmək, su, mavi, tullanmaq, xlor
      Park: ağac, gəzmək, skamya, uşaq, təmiz
      Vağzal: qatar, bilet, gözləmək, sərnişin, avtobus
      Məhkəmə: hakim, vəkil, qərar, qanun, cinayət
      Yanacaqdoldurma məntəqəsi: benzin, maşın, SOCAR, dizel, litr
      Parkinq: maşın, yer, saxlamaq, ödəniş, qoymaq
      Göydələn: hündür, bina, mərtəbə, lift, Dubay
      Qala: qədim, divar, kral, müdafiə, daş
      Uşaq bağçası: balaca, tərbiyəçi, yatmaq, oyuncaq, valideyn
      Zirzəmi: aşağı, qaranlıq, bina, köhnə, rütubət
      Səfirlik: viza, ölkə, xarici, bayraq, diplomat
      Kənd: şəhər, inək, nənə, sakit, təbiət`),
    p('sports', 'İdman və oyunlar', '⚽', `
      Futbol: top, qapı, Messi, komanda, qol
      Basketbol: səbət, top, hündür, NBA, atmaq
      Şahmat: fiqur, mat, taxta, düşünmək, at
      Nərd: zər, daş, atmaq, taxta, şeş-beş
      Boks: yumruq, əlcək, rinq, döyüş, nokaut
      Üzgüçülük: su, hovuz, dəniz, qol, balıq
      Tennis: raket, top, tor, kort, Vimbldon
      Voleybol: tor, top, əl, komanda, çimərlik
      Güləş: kürək, xalça, yıxmaq, idmançı, tutmaq
      Marafon: qaçmaq, uzun, kilometr, məsafə, yorulmaq
      Qapıçı: futbol, top, əlcək, tutmaq, qol
      Penalti: qapı, vurmaq, hakim, on bir metr, futbol
      Qırmızı kart: hakim, futbol, çıxmaq, sarı, qayda
      Olimpiada: medal, dörd il, ölkə, halqa, yarış
      Qızıl medal: birinci, qalib, gümüş, boyun, yarış
      Yoqa: sakit, nəfəs, dartınmaq, poza, xalça
      Velosiped: təkər, sürmək, pedal, iki, uşaq
      Skeytbord: təkər, taxta, sürmək, ayaq, yeniyetmə
      Xizək: qar, dağ, Şahdağ, sürüşmək, qış
      Bilyard: şar, masa, kiy, vurmaq, dəlik
      Boulinq: şar, kegli, yıxmaq, yol, atmaq
      Domino: daş, nöqtə, düzmək, yıxılmaq, ağ-qara
      Gizlənpaç: tapmaq, saymaq, uşaq, göz, yer
      Pazl: şəkil, parça, yığmaq, birləşdirmək, uşaq
      Karate: zərbə, qara kəmər, Yaponiya, döyüş, ağ
      Formula 1: maşın, yarış, sürət, Bakı, pilot
      Paraşüt: tullanmaq, təyyarə, açılmaq, hava, qorxu
      Estafet: qaçmaq, çubuq, komanda, ötürmək, yarış
      Azarkeş: komanda, stadion, bağırmaq, futbol, dəstək
      Məşqçi: komanda, öyrətmək, idmançı, futbol, fit
      Reqbi: top, oval, güclü, Amerika, toqquşmaq
      Badminton: raket, tor, lələk, tennis, vurmaq
      Konki: buz, sürüşmək, ayaq, qış, rəqs
      Sörfinq: dalğa, taxta, okean, sahil, Avstraliya
      Samokat: təkər, sürmək, elektrik, ayaq, icarə
      Ştanqa: ağır, qaldırmaq, əzələ, idman zalı, dəmir
      Qantel: əl, ağır, əzələ, qaldırmaq, kilo
      Loto: rəqəm, kart, daş, çıxarmaq, nənə
      Mafiya oyunu: gecə, şəhər, öldürmək, həkim, aparıcı
      Monopoliya: pul, küçə, zər, almaq, stolüstü
      Rubik kubu: rəng, fırlatmaq, yığmaq, tərəf, kvadrat
      Yelləncək: uşaq, park, itələmək, yuxarı, oturmaq
      Uçurtma: külək, ip, göy, uçmaq, kağız
      Oyun kartları: qumar, durak, tuz, kral, əl
      Hakim fiti: çalmaq, səs, futbol, dayanmaq, ağız`),
    p('tech', 'Texnologiya', '📱', `
      Telefon: zəng, danışmaq, ekran, mobil, nömrə
      İnternet: sayt, Wi-Fi, şəbəkə, axtarmaq, onlayn
      Selfi: şəkil, özün, telefon, çəkmək, kamera
      Parol: gizli, giriş, hesab, yazmaq, unutmaq
      Klaviatura: yazmaq, hərf, düymə, kompüter, barmaq
      Qulaqlıq: musiqi, dinləmək, telefon, səs, simsiz
      Televizor: baxmaq, ekran, kanal, pult, serial
      Robot: dəmir, maşın, süni, insan, gələcək
      Dron: uçmaq, kamera, pult, hava, pərvanə
      Emoji: üz, gülmək, mesaj, sarı, yazmaq
      Bildiriş: telefon, səs, mesaj, gəlmək, ekran
      YouTube: video, kanal, izləmək, abunə, reklam
      TikTok: video, rəqs, qısa, trend, telefon
      Google: axtarmaq, internet, sual, sayt, tapmaq
      Printer: kağız, çap, mürəkkəb, kompüter, rəngli
      Batareya: enerji, bitmək, telefon, faiz, doldurmaq
      Şarj: telefon, kabel, bitmək, batareya, taxmaq
      Virus: xəstə, kompüter, yoluxmaq, proqram, korona
      Haker: kompüter, sındırmaq, parol, oğurlamaq, gizli
      Naviqator: yol, xəritə, maşın, GPS, göstərmək
      Süni intellekt: robot, ChatGPT, kompüter, ağıllı, sual
      Kompüter: ekran, klaviatura, siçan, oyun, işləmək
      Peyk: kosmos, orbit, Yer, siqnal, antena
      Mikrofon: səs, danışmaq, mahnı, səhnə, əl
      Proyektor: ekran, işıq, divar, film, təqdimat
      Veb-sayt: internet, səhifə, ünvan, açmaq, brauzer
      Ekran görüntüsü: telefon, şəkil, çəkmək, skrinşot, saxlamaq
      Canlı yayım: Instagram, indi, video, izləmək, efir
      Kalkulyator: hesablamaq, rəqəm, riyaziyyat, toplamaq, düymə
      Mikrodalğalı soba: qızdırmaq, yemək, mətbəx, dəqiqə, düymə
      Kamera: şəkil, video, çəkmək, obyektiv, telefon
      Noutbuk: kompüter, daşımaq, ekran, açmaq, işləmək
      Ağıllı saat: qol, Apple, addım, bildiriş, taxmaq
      Bluetooth: simsiz, qulaqlıq, qoşulmaq, mavi, cihaz
      Wi-Fi: internet, parol, modem, qoşulmaq, simsiz
      WhatsApp: mesaj, yaşıl, yazmaq, zəng, qrup
      Instagram: şəkil, izləyici, stori, paylaşmaq, layk
      Layk: ürək, bəyənmək, şəkil, basmaq, paylaşmaq
      Stori: Instagram, 24 saat, paylaşmaq, baxmaq, şəkil
      Netflix: film, serial, baxmaq, abunə, ekran
      Barmaq izi: telefon, polis, açmaq, əl, kilid
      QR kod: skan, kamera, kvadrat, ödəmək, menyu
      Bankomat: pul, kart, çıxarmaq, PIN, nağd
      Fleşkart: yaddaş, kompüter, fayl, taxmaq, kiçik
      Elektromobil: Tesla, benzin, batareya, maşın, səssiz`),
    p('az', 'Azərbaycan', '🇦🇿', `
      Novruz: bayram, yaz, səməni, tonqal, mart
      Səməni: Novruz, buğda, yaşıl, bayram, göyərtmək
      Tonqal: tullanmaq, od, çərşənbə, yandırmaq, Novruz
      Kosa: Keçəl, Novruz, saqqal, oyun, bayram
      Qız qalası: Bakı, qədim, İçərişəhər, qüllə, əfsanə
      İçərişəhər: Bakı, qədim, divar, turist, qala
      Alov qüllələri: Bakı, üç, bina, işıq, od
      Bulvar: Bakı, dəniz, gəzmək, sahil, park
      Xəzər: dəniz, Bakı, göl, su, neft
      Neft: qara, benzin, quyu, Bakı, qazmaq
      Qarabağ: Şuşa, müharibə, at, torpaq, zəfər
      Şuşa: Qarabağ, Cıdır düzü, şəhər, qala, Xarıbülbül
      Xarıbülbül: çiçək, Şuşa, Qarabağ, simvol, zəfər
      Muğam: oxumaq, musiqi, tar, xanəndə, milli
      Tar: musiqi, alət, sim, çalmaq, muğam
      Meyxana: qafiyə, söz, demək, toy, deyişmə
      Yallı: rəqs, əl, toy, halay, sıra
      Kəlağayı: baş, ipək, qadın, örtük, Basqal
      Armudu stəkan: çay, içmək, forma, nazik, nəlbəki
      Samovar: çay, qaynatmaq, su, qədim, kömür
      Təndir: çörək, bişirmək, isti, kənd, od
      Şəki: halva, şəhər, Xan sarayı, piti, lətifə
      Qobustan: qaya, rəsm, qədim, palçıq vulkanı, daş
      Yanardağ: od, qaz, yanmaq, Abşeron, sönmək
      Göygöl: su, dağ, Gəncə, təbiət, mavi
      Xınayaxdı: toy, gəlin, əl, qız, gecə
      Elçilik: qız, evlənmək, şirin çay, ata, istəmək
      Molla Nəsrəddin: lətifə, eşşək, gülməli, jurnal, ağıllı
      Manat: pul, qəpik, almaq, valyuta, kağız
      Şahdağ: qar, xizək, Qusar, qış, kurort
      Sumqayıt: Bakı, şəhər, zavod, bulvar, qonşu
      Gəncə: Nizami, şəhər, ikinci, xəmir, çinar
      Naxçıvan: muxtar, Əshabi-Kəhf, duz, təyyarə, ayrı
      Lənkəran: çay, sitrus, cənub, ləvəngi, Talış
      Qəbələ: Tufandağ, istirahət, radar, kanat yolu, dağ
      Naftalan: neft, vanna, müalicə, sanatoriya, qara
      Atəşgah: od, məbəd, Suraxanı, qədim, sitayiş
      Xınalıq: kənd, dağ, qədim, dil, hündür
      Kür: çay, uzun, axmaq, Mingəçevir, balıq
      Nərə balığı: kürü, Xəzər, qara, bahalı, nadir
      Papaq atmaq: Novruz, qapı, uşaq, şirniyyat, gizlənmək
      Kamança: musiqi, sim, tar, muğam, çalmaq
      Dovğa: qatıq, göyərti, düyü, soyuq, toy
      Dədə Qorqud: dastan, qopuz, Oğuz, kitab, ağsaqqal
      Fəvvarələr meydanı: Bakı, su, Torqovı, gəzmək, mərkəz`),
    p('nature', 'Təbiət və hava', '🌋', `
      Göy qurşağı: yağış, rəng, yeddi, günəş, səma
      İldırım: şimşək, yağış, göy, səs, elektrik
      Zəlzələ: silkələnmək, yer, ev, bal, dağılmaq
      Vulkan: lava, dağ, püskürmək, isti, od
      Qar: ağ, qış, soyuq, yağmaq, adam
      Qar adamı: qış, yerkökü, burun, ağ, düzəltmək
      Günəş: isti, işıq, sarı, səma, yay
      Ay: gecə, səma, dairəvi, ulduz, işıq
      Ulduz: gecə, səma, parlamaq, uzaq, saymaq
      Duman: görmək, ağ, maşın, səhər, bulud
      Külək: əsmək, Bakı, hava, güclü, saç
      Şəlalə: su, tökülmək, hündür, dağ, axmaq
      Okean: su, böyük, dəniz, dalğa, balina
      Dalğa: dəniz, sörf, su, külək, sahil
      Kaktus: tikan, səhra, su, yaşıl, batmaq
      Palma: ağac, kokos, ada, isti, çimərlik
      Qızılgül: çiçək, tikan, sevgi, qırmızı, iy
      Göbələk: meşə, yağış, zəhərli, papaq, yığmaq
      Payız: yarpaq, sarı, fəsil, sentyabr, tökülmək
      Yaz: fəsil, mart, çiçək, Novruz, isti
      Sel: su, yağış, basmaq, daşmaq, ev
      Buz: soyuq, su, donmaq, sürüşmək, şəffaf
      Aysberq: buz, Titanik, dəniz, su, soyuq
      Bulud: ağ, göy, yağış, səma, pambıq
      Kölgə: günəş, qara, arxa, sərin, adam
      Qürub: günəş, batmaq, axşam, qırmızı, dəniz
      Qum: çimərlik, səhra, sarı, dəniz, saat
      Almaz: daş, üzük, bahalı, parlamaq, bərk
      Yarpaq: ağac, yaşıl, payız, tökülmək, budaq
      Şaxta: soyuq, qış, donmaq, buz, baba
      Yağış: çətir, islanmaq, bulud, damcı, su
      Dağ: hündür, zirvə, qalxmaq, qar, daş
      Çay daşı: hamar, su, atmaq, yumru, sahil
      Göl: su, balıq, dairə, şirin, dəniz
      Bataqlıq: palçıq, batmaq, qurbağa, yaşıl, Şrek
      Dolu: yağmaq, buz, maşın, vurmaq, yumru
      Meteorit: kosmos, düşmək, daş, dinozavr, yer
      Saturn: halqa, planet, kosmos, Yupiter, böyük
      Kəhkəşan: ulduz, kosmos, planet, böyük, Süd yolu
      Günəbaxan: tum, sarı, çiçək, dönmək, yağ
      Lalə: qırmızı, çiçək, yaz, Hollandiya, tarla
      Küknar: Yeni il, bəzəmək, iynə, yaşıl, ağac
      Budaq: ağac, yarpaq, qırılmaq, quş, nazik
      Tufan: külək, güclü, yağış, dəniz, uçurmaq
      Qızıl: sarı, bahalı, üzük, metal, zərgər`),
    p('feelings', 'Hiss və anlayışlar', '💭', `
      Sevgi: ürək, hiss, qız, oğlan, evlənmək
      Qısqanclıq: sevgi, başqası, hirs, ər, arvad
      Utanmaq: qızarmaq, üz, söz, ayıb, sıxılmaq
      Qorxu: qaranlıq, film, titrəmək, bağırmaq, cəsarət
      Xoşbəxtlik: gülmək, sevinc, yaxşı, hiss, kədər
      Darıxmaq: uzaq, sevmək, tək, görmək, ürək
      Yuxu: gecə, yatmaq, görmək, kabus, gerçək
      Yalan: doğru, demək, aldatmaq, Pinokkio, burun
      Sirr: demək, gizli, bilmək, heç kim, saxlamaq
      Dost: yaxın, sevmək, birlikdə, yoldaş, etibar
      Düşmən: dost, pis, müharibə, nifrət, qarşı
      Şans: bəxt, udmaq, lotereya, yonca, təsadüf
      Azadlıq: quş, həbs, sərbəst, Amerika, istəmək
      Müharibə: sülh, əsgər, silah, ölkə, ölmək
      Sülh: müharibə, göyərçin, sakit, dünya, ağ
      Səbir: gözləmək, dözmək, vaxt, sakit, tələsmək
      Tənbəllik: yatmaq, işləmək, divan, etmək, istəmək
      Dedi-qodu: danışmaq, başqası, qonşu, arxa, söz
      Zarafat: gülmək, ciddi, məzəli, lətifə, etmək
      Sürpriz: ad günü, gözləmək, hədiyyə, gizli, birdən
      Nostalji: keçmiş, uşaqlıq, köhnə, xatırlamaq, darıxmaq
      Stress: əsəb, iş, imtahan, gərgin, sakit
      Xəyal: arzu, düşünmək, gerçək, yuxu, gələcək
      Vicdan: əzab, içəri, pis, səs, günah
      Borc: pul, vermək, qaytarmaq, kredit, almaq
      Gecikmək: vaxt, tıxac, gözləmək, saat, dərs
      Unutmaq: yadda, xatırlamaq, beyin, yaddaş, qoca
      Moda: geyim, dəb, paltar, Paris, model
      Karma: pis, yaxşı, qayıtmaq, etmək, tale
      Tale: yazı, alın, dəyişmək, gələcək, qismət
      Hirs: qışqırmaq, qırmızı, əsəb, sakit, dava
      Təəccüb: göz, gözləmək, ağız, açılmaq, heyrət
      Peşmanlıq: keçmiş, səhv, etmək, üzr, kaş
      Paxıllıq: başqası, istəmək, göz, qonşu, pis
      Cəsarət: qorxmaq, igid, şir, ürək, qəhrəman
      Tənhalıq: tək, ev, dost, kədər, heç kim
      Etibar: inanmaq, dost, aldatmaq, sirr, söz
      Üzr: istəmək, səhv, bağışlamaq, demək, küsmək
      Küsmək: danışmaq, barışmaq, dost, inciklik, uşaq
      Romantika: şam, sevgi, gül, film, axşam
      İlham: şair, fikir, gəlmək, yaratmaq, pəri
      Ədalət: məhkəmə, düz, bərabər, tərəzi, haqq
      Xəsislik: pul, vermək, xərcləmək, varlı, qıymaq
      Maraq: bilmək, sual, pişik, istəmək, öyrənmək
      Eqoist: özü, mən, başqası, düşünmək, sevmək`),
    p('life', 'Gündəlik həyat', '🏙️', `
      Tıxac: maşın, yol, gözləmək, Bakı, gecikmək
      Toy: gəlin, bəy, rəqs, evlənmək, nişan
      Ad günü: tort, şam, hədiyyə, doğulmaq, yaş
      İmtahan: sual, tələbə, bal, kəsilmək, hazırlaşmaq
      Tətil: istirahət, yay, iş, səyahət, dəniz
      Maaş: pul, iş, ay, almaq, kart
      Endirim: ucuz, faiz, mağaza, qiymət, almaq
      Növbə: gözləmək, sıra, adam, dayanmaq, bank
      Çamadan: səyahət, paltar, yığmaq, təyyarə, təkər
      Pasport: şəkil, ölkə, sərhəd, sənəd, xarici
      Viza: ölkə, səfirlik, xarici, icazə, pasport
      Sürücülük vəsiqəsi: maşın, imtahan, polis, sürmək, sənəd
      Benzin: maşın, yanacaq, doldurmaq, neft, bahalı
      Taksi: maşın, sürücü, sifariş, Bolt, pul
      Avtobus: dayanacaq, sürücü, sərnişin, kart, yol
      Cərimə: polis, pul, sürət, maşın, ödəmək
      Qonaq: gəlmək, ev, çay, süfrə, qarşılamaq
      Qonşu: bina, ev, yan, səs-küy, qapı
      Qaynana: gəlin, ər, ana, dava, toy
      Körpə: ağlamaq, uşaq, süd, kiçik, bez
      Yuxusuzluq: gecə, yatmaq, qəhvə, yorğun, göz
      Pəhriz: arıqlamaq, yemək, çəki, kilo, salat
      Diyirlənmək: yuxarı, aşağı, yer, top, fırlanmaq
      Xoruldamaq: yatmaq, səs, burun, gecə, ər
      Asqırmaq: burun, sağlam ol, xəstə, hapşu, toz
      Hıçqırıq: su, nəfəs, qorxutmaq, səs, tutmaq
      Rəqs: musiqi, oynamaq, toy, hərəkət, əl
      Alış-veriş: mağaza, pul, almaq, mall, paltar
      Bəxşiş: ofisiant, pul, vermək, restoran, əlavə
      Kommunal: işıq, qaz, su, ödəmək, ev
      Bayram: tətil, təbrik, süfrə, Novruz, hədiyyə
      Nişan: üzük, toy, qız, oğlan, xonça
      Subay: evlənmək, tək, toy, ər, arvad
      Pensiya: qoca, pul, yaş, iş, dövlət
      Kredit: bank, pul, faiz, ay, borc
      Zəng etmək: telefon, danışmaq, nömrə, açmaq, səs
      Piknik: təbiət, manqal, ot, yemək, dostlar
      Çimmək: su, sabun, duş, dəniz, isti
      Məşq: idman, zal, tərləmək, əzələ, etmək
      Peyvənd: iynə, həkim, xəstə, qol, uşaq
      Qrip: burun, qızdırma, xəstə, öskürək, qış
      Şəkil çəkdirmək: kamera, gülümsəmək, poza, telefon, toy
      Köçmək: ev, əşya, yük maşını, dəyişmək, yeni
      Təmir: usta, ev, boya, uzun, divar
      Metro kartı: BakıKart, basmaq, pul, turniket, balans`),
    p('people', 'Məşhurlar və qəhrəmanlar', '⭐', `
      Betmen: yarasa, maska, Coker, qara, maşın
      Hörümçək Adam: tor, divar, Marvel, qırmızı, dırmaşmaq
      Supermen: uçmaq, S hərfi, plaş, güclü, kripton
      Harri Potter: sehr, eynək, çubuq, Hoqvarts, çapıq
      Şrek: yaşıl, bataqlıq, eşşək, Fiona, nəhəng
      Pinokkio: burun, yalan, taxta, uzanmaq, oğlan
      Zoluşka: ayaqqabı, bal, şahzadə, gecə yarısı, ögey ana
      Qırmızı papaq: canavar, nənə, meşə, səbət, qız
      Şaxta baba: hədiyyə, Yeni il, saqqal, qış, qırmızı
      Cırtdan: div, kiçik, nağıl, ağıllı, meşə
      Tom və Cerri: pişik, siçan, qaçmaq, cizgi filmi, tutmaq
      Mikki Maus: Disney, siçan, qulaq, cizgi filmi, əlcək
      Şerlok Holms: detektiv, Vatson, London, lupa, cinayət
      Drakula: vampir, qan, diş, gecə, Transilvaniya
      Zorro: maska, Z hərfi, qılınc, qara, at
      Robin Qud: ox, kasıb, varlı, oğurlamaq, meşə
      Tarzan: cəngəllik, meymun, bağırmaq, ağac, lian
      Coker: Betmen, gülmək, makiyaj, kloun, pis
      Messi: futbol, Argentina, Barselona, on, Ronaldo
      Ronaldo: futbol, Portuqaliya, yeddi, Messi, Real Madrid
      Elon Musk: Tesla, varlı, SpaceX, raket, Tvitter
      Eynşteyn: alim, nisbilik, saç, dil, fizika
      Napoleon: Fransa, qısa, imperator, tort, müharibə
      Kleopatra: Misir, kraliça, Sezar, gözəl, piramida
      Çarli Çaplin: səssiz, bığ, papaq, əsa, film
      Maykl Cekson: ay yerişi, rəqs, mahnı, pop, əlcək
      Mona Liza: Da Vinçi, təbəssüm, rəsm, Luvr, qadın
      Koroğlu: Qırat, at, Nigar, Çənlibel, qəhrəman
      Nizami Gəncəvi: şair, Xəmsə, Leyli, Məcnun, şeir
      Üzeyir Hacıbəyov: bəstəkar, himn, opera, Arşın mal alan, musiqi
      Dəmir Adam: Toni Stark, Marvel, kostyum, uçmaq, qırmızı
      Hulk: yaşıl, hirslənmək, güclü, Marvel, əzələ
      Darth Vader: Ulduz müharibələri, qara, maska, ata, nəfəs
      Cek Sperrou: pirat, gəmi, Conni Depp, Karib, rom
      Ceyms Bond: agent, 007, casus, İngiltərə, silah
      Elza: buz, Disney, bacı, şahzadə, mahnı
      Simba: şir, kral, Afrika, Mufasa, Disney
      Sponcbob: sarı, dəniz, Patrik, şalvar, ananas
      Vinni Pux: bal, ayı, Pyatoçok, sarı, dost
      Ələddin: lampa, cin, xalça, Yasəmən, arzu
      Mister Bin: komediya, ayı, İngiltərə, danışmaq, mini maşın
      Məhəmməd Əli: boks, kəpənək, arı, çempion, Amerika
      Stiv Cobs: Apple, iPhone, alma, eynək, telefon
      Şekspir: Romeo, Hamlet, yazıçı, İngiltərə, pyes
      Rəşid Behbudov: Arşın mal alan, müğənni, film, Şuşa, mahnı`),
  ];
})();
