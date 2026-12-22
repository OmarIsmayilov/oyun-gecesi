# Bunker: çox telefonlu oyun — dizayn

Status: təsdiqlənib, kod yazılıb və əsl Firebase ilə yoxlanıb · 22 dekabr 2026

## Nə və niyə

Bunker hazırda kağız kartlarla oynanır (511 kart, 60 A4 səhifə). Məqsəd eyni oyunu Oyun Gecəsi tətbiqində, **bir otaqda oturan 4–16 nəfərin hər biri öz telefonundan** çap və aparıcı olmadan oynamasıdır. Quraşdırma ən asan yolla olur: link açılır, kod yazılır.

**Uğur:** linki ilk dəfə açan adam bir dəqiqədən tez otağa düşür; 8 nəfərlik oyun kağızdakı qaydalarla əvvəldən axıra gedir; heç kim kart paylamır və səs saymır.

## Hədəflər

- Oyunu tətbiq aparır: kart, növbə, vaxt, səs, qovulma, final.
- **Aparıcı özü də oynayır** və heç bir üstünlüyü olmur (aşağıda ayrıca bölmə).
- Gizli olan gizli qalır: açılmamış kart və Xüsusi kartlar yalnız sahibinin telefonunda görünür.
- Telefon sönsə, səhifə yenilənsə və ya internet kəsilsə, oyunçu yerinə qayıdır.
- Digər 9 oyun əvvəlki kimi internetsiz işləyir.

**Bu versiyada yoxdur:** səsli zəng, çat, hesab və qeydiyyat, statistika, tanımadığın adamlarla oyun, öz kartını yazmaq, App Store.

**Olmamalıdır:** hamının telefona baxıb susduğu oyun. Bunker danışıq oyunudur, ekran sözü adamlara verməlidir.

## Yanaşmalar

| | Üstünlük | Çatışmazlıq |
|---|---|---|
| **A. Firebase Realtime Database (təklif)** | Pulsuz, öz serverimiz yoxdur, sayt GitHub Pages-də qalır | Eyni anda 100 qoşulma (təxminən 12 otaq × 8 nəfər) |
| B. Supabase | Pulsuz, 200 qoşulma | Bir həftə az istifadədə layihə dayanır, arabir oynanan oyuna uyğun deyil |
| C. Telefondan telefona (WebRTC) | Hesab lazım deyil | Mobil şəbəkədə etibarsız; quran telefon sönəndə oyun kəsilir |

Seçim: A. Söhbətdə təklif olunub, bu sənədin təsdiqi ilə qəti olur.

## Oyunçunun gördüyü

**1. Giriş.** Ana ekranda "Bunker" kartı → "Otaq yarat" və ya "Qoşul". Yaradanda 4 rəqəmli kod, QR və "Paylaş" düyməsi çıxır. Linkdən gələn yalnız adını yazır.

**2. Gözləmə otağı.** Qoşulanların siyahısı. Otağı quran sıranı (stolda oturduğunuz sıra) düzəldir, 18+ kartları (standart: sönülü), müzakirə vaxtını (2 və ya 3 dəq, standart 3) seçir və başladır. Başlayandan sonra yeni adam qoşula bilmir.

**3. Hazırlıq.** Hamıda eyni ekran: fəlakət, 5 bunker kartı, yer sayı. Hərə öz 2 Xüsusi kartına baxır.

**4. Raund (1–8).**

```
┌──────────────────────────────┐
│ Raund 4 · Hobbi     Yer: 4/8 │
│ ⚠️ Təhlükə: Yanğın            │
│                              │
│   Leyla danışır       0:47   │
│   🎣 Balıqçılıq               │
│                              │
│ [Mənim kartlarım] [Hamı] [🏚] │
└──────────────────────────────┘
```

- Kart hamıya eyni anda paylanır, hərə öz kartını gizli oxuyur. Növbəsi çatan "Kartımı aç" basır, kart hamıda açılır və 1 dəqiqə başlayır. Tez bitirsə, "Bitdi" basır.
- İlk danışan hər raundda bir nəfər sola keçir, qovulanlar ötürülür.
- Sonra ümumi müzakirə taymeri. "Hamı" bölməsində hər kəsin açıq kartları, "🏚" bölməsində fəlakət, bunker və təhlükələr var.
- 4-cü və 7-ci raundun əvvəlində Təhlükə kartı açılır.

**5. Səsvermə.** Hərə telefonunda bir nəfər seçir (özünə olmaz). Hamı seçənə qədər yalnız kimin səs verdiyi görünür, kimə verdiyi yox. Sonra kimin kimə səs verdiyi hamıda birdən açılır, kağız oyunda barmaqla göstərmək kimi. Bərabərlikdə 30 saniyə müdafiə, yalnız onlar arasında yenidən səs, yenə bərabərdirsə, püşk. Qovulanın 30 saniyə son sözü var və bütün kartları açılır.

**6. Final.** 3-cü Təhlükə açılır, komandanın 3 dəqiqəsi var. Qovulanlar telefonda "Bacardılar / Bacarmadılar" səsi verir, sonra "Yeni həyat qura bilərlərmi?" sualı. Nəticə ekranı: qalib, hamının kartları, "Yenidən oyna" (eyni otaq, yeni kartlar).

Səs siqnalı yalnız otağı quranın telefonundan çıxır, yoxsa 10 telefon birdən səslənər. Oyun boyu ekran sönmür (dəstəkləyən telefonlarda).

## Aparıcı da oyunçudur

Otağı quran adam aparıcıdır və oyunçu sayına daxildir. O da kart alır, özünü müdafiə edir, səs verir, Xüsusi kart işlədir və qovula bilir.

- Kartları tətbiq paylayır, səsləri tətbiq sayır. Başqalarının açılmamış kartı və səsi aparıcının ekranında da görünmür.
- Onda əlavə yalnız idarə düymələri var: başlat, növbəti mərhələ, fasilə, +30 saniyə. Bu düymələr öz kartlarının yanında kiçik zolaqdır, ayrıca "aparıcı ekranı" yoxdur.
- "Ötür" və "Oyundan çıxar" yalnız əlaqəsi 30 saniyədən çox kəsilmiş oyunçuya işləyir, yəni aparıcı bunu rəqibinə qarşı istifadə edə bilməz. "Növbəti" düyməsi də danışanın vaxtını yarımçıq kəsmir və hamı səs verməmiş səsverməni bağlamır.
- Qovulsa, digər qovulanlar kimi hakim olur, idarə düymələri onda qalır. İstəsə, idarəni başqasına verə bilər.

## Qaydaların dəqiqləşdirilməsi

**Səsvermə nə vaxt olur.** Bir düstur: raundun sonunda `oyundakılar − yer sayı > 8 − raund` olduqca səsvermə keçirilir. 4–16 oyunçunun hamısında kağızdakı cədvəllə eynidir (yoxlanıb). Yer sayını və ya adam sayını dəyişən kartlar (Əlavə yer, Təxribat, Qisas, Qayıdış) da əlavə qaydasız düzgün işləyir. Yer sayı = oyunçuların yarısı, aşağı yuvarlaqlaşdırılır.

Kağızda açıq qalan yerlər üçün **mənim qərarlarım**:

- Finalda qovulanların səsi bərabərdirsə, "bacarmadılar" sayılır, çünki qayda səs çoxluğu istəyir.
- Qalibi Təhlükə səsi müəyyən edir, "Gələcək" sualı yalnız hekayənin sonudur.
- Yerə çatmaq üçün bir raundda iki nəfər çıxmalıdırsa, ardıcıl iki səsvermə olur.
- Yaşı azaldan kart 18-dən aşağı düşmür. Rəqəmi olmayan təcrübəyə ("? il", "yoxdur") sadəcə "+10 il" yazılır.
- Fəlakət müddəti iki dəfə azalanda yarım il qala bilər (5 il → 2,5 il).
- "Möcüzə" üçün mənfi sayılan bunker kartları: Xarab ventilyasiya, Siçovullar, Su sızması, Dar bunker, Boş anbar, Xarab qapı, Qaz sızması.
- Yer sayı 1-dən az və oyundakılardan çox ola bilməz.

## Xüsusi kartlar (47)

Hər kart bir dəfə, raundda ən çox bir kart, 1-ci raundda heç biri. Vaxtı çatmayan kartın düyməsi sönük olur və səbəbi yazılır. Kart işlənəndə hamının ekranında kim nə etdi görünür.

| Nə vaxt | Kartlar (nömrə ilə) |
|---|---|
| Öz növbəsində | Dəyişmə 1–8, 39 · Yeni kart 9–12, 27, 28 · Karusel və qarışdırma 13, 14, 35 · Kartı atmaq və ya dəyişdirmək 15, 26, 29, 32, 34, 40 · Baxmaq 21, 22, 37, 42 · Bunker və yer 23, 24, 25, 36, 43, 45 · Oyunçuya təsir 30, 33 · Sual 46 |
| Səsvermədən əvvəl, 15 saniyəlik pəncərə | 16 Toxunulmazlıq, 17 İkiqat səs, 18 Səsi ləğv et, 38 Kabus, 41 İttifaq, 47 Qalmaqal |
| Səslər açılandan sonra, 15 saniyəlik pəncərə | 31 Günahı başqasına at, 19 Veto, 44 Seçilmiş (yalnız bərabərlikdə) |
| Qovulanda | 20 Qisas |

45 kartın nəticəsini tətbiq özü tətbiq edir. İkisi söhbətə bağlıdır:

- **Sərxoş etiraf (46):** sual hamıda çıxır, cavab ağızdan verilir.
- **Şantaj (42):** kart gizli göstərilir və tələb olunan ad seçilir. Səs başqasına getsə, kart avtomatik hamıya açılır.

Dəyişmə və qarışdırma yalnız oyundakılara və açılmış kart növlərinə aiddir. Ard-arda pəncərələrdə eyni oyunçu yenə raundda bir kart işlədir. "Sükut" yalnız hələ danışmamış oyunçuya verilə bilər.

## Necə işləyir

**Kim idarə edir.** Otağı quranın telefonu "aparıcı telefon"dur: dəstələri qarışdırır, hərəkətləri yoxlayır, nəticəni yazır. Sahibi adi oyunçudur, ekranında heç kimin gizli kartı göstərilmir. Aparıcı telefon 15 saniyədən çox itsə, qalanlarda "Oyunu mən davam etdirim" düyməsi çıxır və idarə ona keçir. Bütün vəziyyət bazada olduğu üçün heç nə itmir.

**Məlumat** (`rooms/{kod}`):

| Yer | Kim oxuyur | Kim yazır |
|---|---|---|
| `public`: raund, növbə, açıq kartlar, taymerin bitmə vaxtı, nəticələr | otaqdakılar | aparıcı telefon |
| `hands/{oyunçu}`: onun gizli kartları | yalnız o və aparıcı telefon | aparıcı telefon |
| `secret`: dəstələr, açılmamış səslər | aparıcı telefon | aparıcı telefon |
| `actions`: "kartımı aç", "səs verirəm", "kart işlədirəm" | aparıcı telefon | hər oyunçu yalnız öz adından |
| `members`: ad, qoşulub, ya yox | otaqdakılar | hərə özününkünü |

Giriş Firebase-in anonim girişidir, istifadəçi heç nə yazmır. Yalnız oyunda yazılan ad saxlanır. Bitən otaq silinir; yarımçıq qalan otağın kodu 24 saatdan sonra yenidən istifadə oluna bilər.

**Məhdudiyyət:** texniki bilikli adam aparıcı telefonda gizli kartları tapa bilər. Dostlar arasındakı oyun üçün qəbul olunandır; tam qorunma öz serverimizi tələb edərdi.

**Fayllar.** `bunker-cards.json` (kartlar), `bunker-logic.js` (yalnız qaydalar: ekran və şəbəkə yoxdur, ayrıca test olunur), `bunker-net.js` (Firebase), `bunker.js` (ekranlar). Firebase kitabxanası və kartlar yalnız Bunker açılanda yüklənir.

**Diqqət:** indiki `sw.js` bütün GET sorğularını yaddaşa yazır. Firebase-in canlı sorğuları buna düşməməlidir, ona görə yaddaş yalnız öz saytımızın faylları ilə məhdudlaşdırılacaq.

## Nasazlıqlar

- Oyunçu qoşulmur: adının yanında işarə çıxır. Növbəsi və ya səsi gözlənilirsə, 30 saniyədən sonra aparıcı "Ötür" basa bilər (səsi "boş" sayılır).
- Oyunçu həmişəlik gedib: aparıcı onu oyundan çıxara bilər, düstur qalan səsvermələri özü düzəldir.
- Eyni ad: ikinci adama başqa ad yazmaq təklif olunur.
- Kod səhvdir, otaq doludur, oyun başlayıb: hər biri üçün aydın mesaj.
- İnternet yoxdur: Bunker "internet lazımdır" deyir, digər oyunlar işləyir.

## Yoxlama

- Qaydalar: 4–16 oyunçu üçün minlərlə təsadüfi oyun simulyasiyası. Hər dəfə bunkerdə düzgün sayda adam qalmalı, heç bir kart təkrarlanmamalı və itməməlidir.
- 47 Xüsusi kartın hər biri üçün ayrıca test.
- Giriş qaydaları: başqasının gizli kartını oxumaq cəhdi rədd olunmalıdır.
- Aparıcı üçün ayrıca test: kart alır, səs verir, qovulur, qovulandan sonra oyun davam edir, ekranında başqasının gizli məlumatı çıxmır.
- Brauzerdə 4 pəncərə ilə tam oyun, o cümlədən aparıcı telefonun itməsi.
- Sonda real telefonlarda sınaq: bunu sən və dostların edəcəksiniz.

## Səndən lazım olan

1. Google hesabınla pulsuz Firebase layihəsi (Spark planı, kart tələb olunmur), Realtime Database və Anonymous girişi yandırmaq. Addımları yazacağam.
2. Saytın repo-su açıqdır, ona görə kart mətnləri də hamıya açıq olacaq.

## Quran şəxsin öhdəsinə qalan

Rənglər, animasiyalar, düymə yerləri və səslər: tətbiqin indiki görünüşünə uyğun.
