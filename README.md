# Kadr

Kadr React və Vite ilə hazırlanmış film kataloqudur. İnterfeys Azərbaycan, rus və ingilis dillərində işləyir. İlk açılışda Azərbaycan dili və tünd mövzu seçilir. Dil, mövzu və qonağın sevimliləri brauzerdə qalır. Hesaba daxil olanların sevimliləri serverdə ayrıca saxlanılır.

## Vercel-də yayımlanan sayt

[Kadr](https://kadr-ten-tau.vercel.app) · [Admin paneli](https://kadr-ten-tau.vercel.app/#admin) · [Vercel layihəsi](https://vercel.com/zs-5d64/kadr)

- Vercel və yerli versiyanın hesabları ayrıdır. Vercel-də ilk admin hələ yaradılmayıbsa, layihə qovluğunda `npm run admin:cloud` əmrini işlət. Terminalda görünən şəxsi keçidi aç, qeydiyyatdan keç və ya saytın onlayn versiyasında mövcud hesabına daxil ol. Bu keçidi paylaşma. Keçid bir dəfə işləyir və 30 dəqiqədən sonra qüvvədən düşür. İlk admin təyin olunanda yeni keçid yaradılması bağlanır.
- Layihə Vercel CLI ilə bağlanıb. Kodu yenilədikdən sonra `npx vercel deploy --prod` ilə yenidən yayımla. Git vasitəsilə avtomatik yayım qurulmayıb. Yalnız `dist/` faylları hesablar üçün kifayət etmir.
- `api/kadr.js` Vercel funksiyası hesab sorğularını qəbul edir. Yalnız Production mühitindəki məxfi `kadr-private` Blob yaddaşına server vasitəsilə müraciət olunur. `BLOB_READ_WRITE_TOKEN` dəyərini müştəri koduna əlavə etmə. `scripts/initialize-store.js` yalnız tamamilə yeni, boş yaddaşın ilkin qurulması üçündür.
- Bu quruluş kiçik kataloq üçün nəzərdə tutulub. Sorğu zamanı SQLite bazasının tam nüsxəsi yaddaşa oxunur. Yazı zamanı versiya dəyişibsə əməliyyat təkrar edilir. İstifadəçi sayı və yazma tezliyi artdıqda ayrıca verilənlər bazasına keçmək məqsədəuyğundur.

## Profil və şifrə bərpası

- Profil menyusundan adını və ya **Hesab ayarları** düyməsini seç. **Şəkil seç** ilə 15 MB-a qədər şəkil yüklə və **Yadda saxla** düyməsinə bas. Brauzer şəklin ortasını kvadrat şəklində kəsir. Server yalnız 192 × 192 ölçülü JPEG nüsxəsini saxlayır.
- Qeydiyyatdan sonra göstərilən bərpa kodunu endir və təhlükəsiz yerdə saxla. Mövcud hesabda **Hesab ayarları → Bərpa kodu yarat** bölməsində hazırkı şifrəni daxil etməklə yeni kod ala bilərsən. Yeni kod əvvəlkini ləğv edir.
- **Daxil ol → Şifrəni unutmusan?** bölməsində e-poçt, saxladığın kod və yeni şifrəni daxil et. Bütün açıq sessiyalar bağlanır. Bərpadan və ya şifrə dəyişikliyindən sonra yeni kodu saxla. E-poçtla kod göndərilmir. Şifrəni və kodu birlikdə itirsən, saytdan hesabı bərpa edə bilməyəcəksən.

## İşə salmaq

Node.js 24 və npm ilə sınaqdan keçirilib. Layihə qovluğunda bu əmrləri işlət.

```sh
npm ci
npm run dev
```

[Kadr-ı aç](http://127.0.0.1:5173/). Vite hesablar üçün Node.js API-sini də işə salır. Cinemeta üçün açar lazım deyil.

## Hesablar və admin paneli

1. Adi hesab üçün **Daxil ol** düyməsini, sonra **Qeydiyyatdan keç** keçidini seç. Ad, e-poçt və 10–128 simvolluq şifrə daxil et. Bu versiyada e-poçt ünvanı giriş üçündür. Təsdiq və şifrə bərpası üçün məktub göndərilmir.
2. Yerli versiyada ilk admin hesabı üçün server işləyərkən layihə qovluğunda ikinci terminal aç və `npm run admin` əmrini işə sal. Yaranan şəxsi keçidi yalnız öz brauzerində aç. Yeni hesab yarat və ya mövcud hesabına daxil ol. Keçid 30 dəqiqə ərzində bir dəfə işləyir. Yenisi yaradıldıqda əvvəlki keçid qüvvədən düşür.
3. Profil menyusundan [Admin paneli](http://127.0.0.1:5173/#admin) bölməsini aç. İstifadəçiləri axtara, bloklaya, blokdan çıxara və admin rolunu dəyişə bilərsən. Öz hesabını bloklamaq və öz admin rolunu silmək mümkün deyil. Rol və giriş hüququ dəyişdikdə həmin istifadəçinin sessiyaları bağlanır.
4. **Kadr seçimi** bölməsində film seçəndə ana səhifədə yeni sıra görünür. Seçimi ləğv etmək üçün həmin filmə yenidən bas.

Hesab məlumatları `.local/private/kadr.sqlite` faylında qalır. Bu qovluğu paylaşma. Şifrələr scrypt ilə heşlənir. Sessiyalar 7 günədək aktiv qalır. Şifrə dəyişdiriləndə digər sessiyalar bağlanır. Testlər ayrıca bazadan istifadə edir.

`npm run dev` və `npm run preview` hesab API-sini işlədir. Təkcə `dist/` qovluğunu statik hosta yükləyəndə giriş və admin paneli işləməyəcək. Fərqli ünvan üçün `KADR_ORIGIN` dəyişənini tam sayt ünvanına, `KADR_DB` dəyişənini davamlı SQLite faylının yoluna təyin edə bilərsən. İnternetə açıq xidmət üçün HTTPS və ayrıca tətbiq serveri nəzərdə tut.

| Əmr | Nəticə |
| --- | --- |
| `npm run build` | Yayıma hazır faylları `dist/` qovluğuna yığır |
| `npm run preview` | Son yığımı lokal serverdə göstərir |
| `npm test` | Kataloq, dil, axtarış və API məlumatlarının emalını yoxlayır |
| `npm run test:e2e` | Quraşdırılmış Google Chrome ilə Playwright sınaqlarını başladır |

## Qovluqlar

| Yol | Təyinat |
| --- | --- |
| `server/` | SQLite, sessiyalar, qeydiyyat, giriş və admin əməliyyatları |
| `src/components/account/` | Giriş, qeydiyyat və hesab menyusu |
| `src/components/admin/` | İstifadəçilərin və ana səhifə seçiminin idarəsi |
| `src/components/layout/` | Naviqasiya, dil seçimi və axtarış |
| `src/components/home/` | Əsas slaydlar və film sıraları |
| `src/components/movies/` | Film kartı, məlumat pəncərəsi, video və sevimlilər düyməsi |
| `src/pages/` | Ana səhifə, kataloq, janrlar, sevimlilər və axtarış nəticələri |
| `src/services/` | Cinemeta sorğuları və cavabların emalı |
| `src/hooks/` | Sorğular, brauzer yaddaşı və səhifələrarası keçid |
| `src/context/` | Dil, mövzu, açıq film və sevimlilərin ortaq vəziyyəti |
| `src/data/` | Əsas film seçimi, janrlar, səssiz kino və qısametrajlı filmlər |
| `src/i18n/` | Üç dilin interfeys mətnləri, axtarış üçün adlar və film təsvirləri |
| `src/styles/` | Ümumi, menyu, slayd, kataloq və dialoq üslubları |
| `src/utils/` | Adların müqayisəsi, təkrarlanan nəticələrin çıxarılması və müddət formatı |
| `public/images/` | Yerli afişalar, filmlərin ad qrafikası və fon şəkilləri |
| `tests/` | Node.js və Playwright sınaqları |

## Kataloq və video

Film pəncərəsi və video pleyerinin altındakı bölmə süjeti, əsas obrazları və aktyorları göstərir. Yerli filmlərdə `src/data/characters.js` faylındakı adların sırası aktyorların sırasına uyğundur. Onlayn nəticələrdə [Wikidata](https://www.wikidata.org/wiki/Property:P453) sorğusu IMDb identifikatoruna görə obrazları tapır. Uyğunluq yoxdursa, yalnız Cinemeta-nın verdiyi aktyor adları göstərilir.

- Yerli kataloqda 48 treylerli film, 6 qısametrajlı film və 6 səssiz klassik film var. Bu filmlərin məlumatları, afişaları və təsvirləri API müvəqqəti əlçatmaz olanda da görünür. Video və əlavə onlayn nəticələr üçün internet tələb olunur.
- [Cinemeta](https://github.com/Stremio/stremio-addons/blob/master/docs/tutorial/using-cinemeta.md) onlayn kataloqu, film axtarışını və əlavə məlumatları təmin edir. Nəticələr IMDb identifikatoruna görə birləşdirilir. Axtarışda adın orijinalını, yerli filmlər üçün isə tərcüməsini, rejissorun və ya aktyorun adını yazmaq olar. Əlavə API nəticələrinin təsvirləri mənbədəki dildə göstərilir.
- Populyar filmlərin treylerləri YouTube pleyerində açılır. Tam baxış üçün `Janrlar` menyusundan [Qısametrajlı filmlər](http://localhost:5173/#shorts) və ya [Səssiz kino](http://localhost:5173/#classics) bölməsini seç. Videolar müvafiq olaraq [Blender Studio](https://studio.blender.org/films/) və [Wikimedia Commons](https://commons.wikimedia.org/) serverlərindən yayımlanır. Səssiz filmlərdə səs kanalı yoxdur. İnterfeys dili videonun audio dilini dəyişmir.
- Film məlumatlarının və afişaların mənbələri Cinemeta və MetaHub-dır. Qısametrajlı filmlər və onların şəkilləri Blender Foundation-a məxsusdur. Səssiz filmlərin ayrıca mənbə keçidləri `src/data/classics.js` faylında və filmin məlumat pəncərəsindədir. Dune fonu [Fotogramas](https://www.fotogramas.es/noticias-cine/a38082953/dune-2-trailer-fotos-sinopsis-reparto/) səhifəsindəki [promosyon kadrıdır](https://hips.hearstapps.com/hmg-prod/images/dune-2-timothee-chalamet-65e1cae83958d.jpg).
- Yeni yerli film üçün məlumatları `src/data/films.json` faylına, afişanı `public/images/posters/` qovluğuna, tərcümələri isə eyni IMDb identifikatoru ilə `src/i18n/stories.js` faylına əlavə et.
