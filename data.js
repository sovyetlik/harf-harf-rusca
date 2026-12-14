// Soru biçimi: [Türkçe, Rusça, tüyo]
// Rusçada vurgu, vurgulu ünlüden sonra ' ile yazılır (я'блоко). ё her zaman vurguludur.
const UNITS = [
  {
    id: "cins", name: "Üç cinsiyet", ru: "Именительный", topic: "Yiyecek ve içecek", color: "#d3262f",
    rule: "Rusçada her ismin cinsiyeti vardır ve bunu genelde son harf söyler.<br><b>Eril:</b> sessiz harf veya -й (хлеб, чай)<br><b>Dişil:</b> -а / -я (вода)<br><b>Orta:</b> -о / -е (молоко)<br>Sıfat isme uyar: нов<b>ый</b> (eril), нов<b>ая</b> (dişil), нов<b>ое</b> (orta).",
    levels: [
      [
        ["ekmek", "хлеб", "Sessiz harfle bitiyor, yani eril: он."],
        ["su", "вода'", "-а ile bitiyor, yani dişil: она. Vurgusuz о, «a» gibi okunur: «vada»."],
        ["süt", "молоко'", "-о ile bitiyor, yani orta cins: оно. İlk iki о vurgusuz, «malako» gibi okunur ama о yazılır."],
        ["elma", "я'блоко", "-о ile bitiyor, yani orta cins: оно."],
        ["çay", "чай", "-й sessiz sayılır, yani eril: он."],
        ["balık", "ры'ба", "-а ile bitiyor, yani dişil: она."],
        ["peynir", "сыр", "Sessiz harfle bitiyor, yani eril: он."],
        ["et", "мя'со", "-о ile bitiyor, yani orta cins: оно."]
      ],
      [
        ["taze ekmek", "све'жий хлеб", "Хлеб eril. Ж harfinden sonra ы yazılmaz, bu yüzden -ый değil -ий: свежий."],
        ["soğuk su", "холо'дная вода'", "Вода dişil, sıfat -ая alır: холодная."],
        ["sıcak süt", "горя'чее молоко'", "Молоко orta cins. Ч harfinden sonra vurgusuz -ое yerine -ее gelir: горячее."],
        ["lezzetli elma", "вку'сное я'блоко", "Яблоко orta cins, sıfat -ое alır: вкусное."],
        ["siyah çay", "чёрный чай", "Чай eril, sıfat -ый alır: чёрный."],
        ["taze balık", "све'жая ры'ба", "Рыба dişil, sıfat -ая alır: свежая."],
        ["lezzetli peynir", "вку'сный сыр", "Сыр eril, sıfat -ый alır: вкусный."],
        ["taze et", "све'жее мя'со", "Мясо orta cins. Ж harfinden sonra vurgusuz -ое yerine -ее gelir: свежее."]
      ],
      [
        ["Bu, taze ekmek.", "Э'то све'жий хлеб.", "«Bu, ...» diye tanıtırken eşyanın cinsiyeti ne olursa olsun hep это kullanılır. Sıfat ise хлеб'e uyar: свежий."],
        ["Çay sıcak.", "Чай горя'чий.", "Чай eril. Ч harfinden sonra ы yazılmaz, bu yüzden -ий: горячий."],
        ["Su soğuk.", "Вода' холо'дная.", "Rusçada şimdiki zamanda «-dir» söylenmez. Вода dişil: холодная."],
        ["Süt taze.", "Молоко' све'жее.", "Молоко orta cins; ж'den sonra -ее: свежее."],
        ["Bu benim elmam.", "Э'то моё я'блоко.", "«Benim» de isme uyar: мой (eril), моя (dişil), моё (orta). Яблоко orta cins."],
        ["Bu benim çayım.", "Э'то мой чай.", "Чай eril olduğu için мой."],
        ["Balık çok lezzetli.", "Ры'ба о'чень вку'сная.", "Рыба dişil: вкусная. Очень (çok) hiç değişmez."],
        ["Senin çorban nerede?", "Где твой суп?", "Суп eril olduğu için твой. Dişil olsa твоя, orta cins olsa твоё olurdu."]
      ]
    ]
  },
  {
    id: "cogul", name: "Renkler ve çoğul", ru: "Множественное число", topic: "Eşyalar", color: "#1f8f4d",
    rule: "<b>Çoğul:</b> eril ve dişil isimler genelde -ы / -и, orta cins -а / -я alır: машина → машин<b>ы</b>, книга → книг<b>и</b>, письмо → письм<b>а</b>.<br>Г, к, х, ж, ш, ч, щ harflerinden sonra ы yazılmaz, и yazılır.<br>Çoğulda sıfat için cinsiyet önemsizdir: нов<b>ые</b>.",
    levels: [
      [
        ["kitap", "кни'га", "-а ile bitiyor, yani dişil: она."],
        ["masa", "стол", "Sessiz harfle bitiyor, yani eril: он."],
        ["pencere", "окно'", "-о ile bitiyor, yani orta cins. İlk о vurgusuz, «akno» gibi okunur."],
        ["ev", "дом", "Sessiz harfle bitiyor, yani eril: он."],
        ["araba", "маши'на", "-а ile bitiyor, yani dişil. Ш harfinden sonra ы duyulur ama и yazılır."],
        ["kapı", "дверь", "-ь ile bitenler eril de dişil de olabilir, ezberlenir. Дверь dişildir."],
        ["mektup", "письмо'", "-о ile bitiyor, yani orta cins. С'den sonraki ь inceltme işaretidir."],
        ["defter", "тетра'дь", "-ь ile bitiyor ve dişildir: она."]
      ],
      [
        ["güzel araba", "краси'вая маши'на", "Машина dişil, sıfat -ая alır: красивая."],
        ["sarı elma", "жёлтое я'блоко", "Яблоко orta cins, sıfat -ое alır: жёлтое."],
        ["yeni ev", "но'вый дом", "Дом eril, sıfat -ый alır: новый."],
        ["büyük pencere", "большо'е окно'", "Окно orta cins, sıfat -ое alır: большое."],
        ["eski kitap", "ста'рая кни'га", "Книга dişil, sıfat -ая alır: старая."],
        ["beyaz kapı", "бе'лая дверь", "Дверь -ь ile bitse de dişildir, bu yüzden белая."],
        ["yeni kitaplar", "но'вые кни'ги", "Çoğulda sıfat -ые alır. Г harfinden sonra ы yazılmaz: книги."],
        ["kırmızı arabalar", "кра'сные маши'ны", "Çoğulda sıfat -ые, dişil isim -ы alır: машины."]
      ],
      [
        ["Bu ev büyük.", "Э'тот дом большо'й.", "«Bu ev» derken işaret sözcüğü isme uyar: этот (eril). Большой'da vurgu sonda olduğu için -ой."],
        ["Bu araba yeni.", "Э'та маши'на но'вая.", "Машина dişil: эта ve новая."],
        ["Bu pencere küçük.", "Э'то окно' ма'ленькое.", "Окно orta cins: это ve маленькое."],
        ["Benim arabam eski.", "Моя' маши'на ста'рая.", "Машина dişil: моя ve старая."],
        ["Bunlar benim kitaplarım.", "Э'то мои' кни'ги.", "Tanıtırken çoğulda bile это kullanılır. «Benim» ise çoğul olur: мои."],
        ["Bizim evimiz çok güzel.", "Наш дом о'чень краси'вый.", "Дом eril: наш ve красивый. Dişil olsa наша, красивая olurdu."],
        ["Bu mektuplar eski.", "Э'ти пи'сьма ста'рые.", "Orta cins çoğulda -а alır: письмо → письма. Çoğul işaret sözcüğü: эти."],
        ["Senin defterin yeni mi?", "Твоя' тетра'дь но'вая?", "Тетрадь dişildir: твоя ve новая. Soru yalnızca tonlamayla yapılır, «mi» yoktur."]
      ]
    ]
  },
  {
    id: "vin", name: "Neyi? Kimi?", ru: "Винительный", topic: "İstemek, görmek, yemek", color: "#1c62c9",
    rule: "Belirtme hali, eylemin etkilediği şeyi gösterir: <b>что? кого?</b><br><b>Dişil:</b> -а → -у, -я → -ю (книгу). Sıfat: -ую (новую)<br><b>Eril cansız ve orta cins:</b> değişmez (дом, яблоко)<br><b>Eril canlı:</b> -а / -я alır (брата). Sıfat: -ого (старого)",
    levels: [
      [
        ["okuyorum", "чита'ю", "Читать (okumak). Я çekimi: читаю."],
        ["istiyorum", "хочу'", "Хотеть (istemek) düzensizdir: я хочу, ты хочешь, мы хотим."],
        ["görüyorum", "ви'жу", "Видеть (görmek). Я çekiminde д → ж olur: вижу, ama ты видишь."],
        ["içiyorum", "пью", "Пить (içmek): я пью, ты пьёшь."],
        ["yiyorum", "ем", "Есть (yemek) düzensizdir: я ем, ты ешь, он ест."],
        ["seviyorum", "люблю'", "Любить (sevmek). Я çekiminde araya л girer: люблю."],
        ["satın alıyorum", "покупа'ю", "Покупать (satın almak). Я çekimi: покупаю."],
        ["biliyorum", "зна'ю", "Знать (bilmek). Я çekimi: знаю."]
      ],
      [
        ["kitap okuyorum", "чита'ю кни'гу", "Neyi okuyorum? Belirtme hali. Dişil -а → -у: книга → книгу."],
        ["su içiyorum", "пью во'ду", "Belirtme hali: вода → воду. Vurgu da başa kayar: во́ду."],
        ["balık yiyorum", "ем ры'бу", "Belirtme hali, dişil -а → -у: рыба → рыбу."],
        ["çay istiyorum", "хочу' чай", "Чай eril ve cansız, belirtme halinde değişmez."],
        ["yeni araba istiyorum", "хочу' но'вую маши'ну", "Dişilde sıfat -ую, isim -у alır: новую машину."],
        ["ev görüyorum", "ви'жу дом", "Дом eril ve cansız, belirtme halinde değişmez."],
        ["erkek kardeşi görüyorum", "ви'жу бра'та", "Брат eril ama canlı. Canlı eriller -а alır: брата."],
        ["müziği seviyorum", "люблю' му'зыку", "Belirtme hali, dişil -а → -у: музыка → музыку."]
      ],
      [
        ["Ben sarı elma yiyorum.", "Я ем жёлтое я'блоко.", "Orta cins belirtme halinde değişmez: жёлтое яблоко."],
        ["Ben soğuk su içiyorum.", "Я пью холо'дную во'ду.", "Dişilde sıfat -ую, isim -у alır: холодную воду."],
        ["Ben ilginç bir kitap okuyorum.", "Я чита'ю интере'сную кни'гу.", "Dişilde sıfat -ую, isim -у alır: интересную книгу."],
        ["Ben yeni bir ev satın alıyorum.", "Я покупа'ю но'вый дом.", "Дом eril ve cansız, ne sıfat ne isim değişir."],
        ["Ben annemi seviyorum.", "Я люблю' ма'му.", "Мама dişil: -а → -у. «Annem» derken моя genelde söylenmez."],
        ["Ben seni seviyorum.", "Я люблю' тебя'.", "Ты zamirinin belirtme hali тебя."],
        ["Sen bu arabayı görüyor musun?", "Ты ви'дишь э'ту маши'ну?", "Эта da değişir: эта машина → эту машину. Ты çekimi -ишь ile biter."],
        ["Ben eski arkadaşı görüyorum.", "Я ви'жу ста'рого дру'га.", "Друг eril ve canlı: sıfat -ого, isim -а alır."]
      ]
    ]
  },
  {
    id: "pred", name: "Nerede?", ru: "Предложный", topic: "Şehir", color: "#c26a00",
    rule: "Yer bildirirken <b>где?</b> sorusuna в (içinde) veya на (üstünde, -de) ile cevap verilir, isim çoğunlukla <b>-е</b> alır: в школе, на столе.<br>О (hakkında) ile de bu hal gelir.<br><b>Sıfat:</b> eril ve orta -ом (большом), dişil -ой (новой).",
    levels: [
      [
        ["şehir", "го'род", "Sessiz harfle bitiyor, eril. Sondaki д «t» gibi okunur ama д yazılır."],
        ["okul", "шко'ла", "-а ile bitiyor, yani dişil."],
        ["iş (çalışılan)", "рабо'та", "-а ile bitiyor, yani dişil. İlk а vurgusuzdur."],
        ["park", "парк", "Sessiz harfle bitiyor, yani eril."],
        ["mağaza", "магази'н", "Türkçesi -a ile bitse de Rusçada sessizle biter, yani erildir."],
        ["sokak, cadde", "у'лица", "-а ile bitiyor, yani dişil. Ц harfinden sonra burada и yazılır."],
        ["ülke", "страна'", "-а ile bitiyor, yani dişil."],
        ["deniz", "мо'ре", "-е ile bitiyor, yani orta cins."]
      ],
      [
        ["şehirde", "в го'роде", "Где? (nerede) → -е: город → в городе."],
        ["okulda", "в шко'ле", "Где? → dişil -а yerine -е: школа → в школе."],
        ["işte", "на рабо'те", "Работа в ile değil на ile kullanılır: на работе."],
        ["masanın üstünde", "на столе'", "На (üstünde) + -е: стол → на столе."],
        ["sokakta", "на у'лице", "Улица на ile kullanılır: на улице. «Dışarıda» anlamına da gelir."],
        ["mağazada", "в магази'не", "Где? → -е: магазин → в магазине."],
        ["büyük şehirde", "в большо'м го'роде", "Eril sıfat bu halde -ом alır: в большом городе."],
        ["yeni okulda", "в но'вой шко'ле", "Dişil sıfat bu halde -ой alır: в новой школе."]
      ],
      [
        ["Ben işteyim.", "Я на рабо'те.", "Работа на ile kullanılır ve -е alır. «-yim» için ayrı kelime yoktur."],
        ["Kitap masanın üstünde.", "Кни'га на столе'.", "Книга özne, değişmez. Стол yer bildiriyor: на столе."],
        ["Ben Moskova'da yaşıyorum.", "Я живу' в Москве'.", "Жить (yaşamak): я живу. Москва → в Москве."],
        ["Anne mağazada.", "Ма'ма в магази'не.", "Где? → -е: в магазине."],
        ["Çocuklar parkta.", "Де'ти в па'рке.", "Где? → -е: в парке. Дети, ребёнок (çocuk) kelimesinin çoğuludur."],
        ["Biz büyük bir şehirde yaşıyoruz.", "Мы живём в большо'м го'роде.", "Мы çekimi: живём. Eril sıfat -ом, isim -е alır."],
        ["Erkek kardeş okulda okuyor (öğrenci).", "Брат у'чится в шко'ле.", "Öğrenim görmek учиться'dir, kitap okumak читать. Он çekimi: учится (ь yok)."],
        ["Ben seni düşünüyorum.", "Я ду'маю о тебе'.", "«Seni düşünmek» Rusçada «senin hakkında düşünmek»tir: о + тебе."]
      ]
    ]
  },
  {
    id: "rod", name: "Kimin? Yok!", ru: "Родительный", topic: "Aile ve sahiplik", color: "#7a3db8",
    rule: "Tamlayan hali: <b>чего? кого?</b><br>Kullanıldığı yerler: sahiplik (дом мамы), нет (yok), без (-sız), из (-den), у (-de), 2-3-4 sayıları.<br><b>Eril ve orta:</b> -а / -я (брата, молока)<br><b>Dişil:</b> -ы / -и (мамы, книги)",
    levels: [
      [
        ["aile", "семья'", "-я ile bitiyor, yani dişil. М'den sonraki ь ayırma işaretidir."],
        ["anne", "ма'ма", "Dişil: она."],
        ["baba", "па'па", "-а ile bitse de erkek bildirdiği için erildir: мой папа. Ama ekleri dişil gibi alır."],
        ["erkek kardeş", "брат", "Sessiz harfle bitiyor, eril."],
        ["kız kardeş", "сестра'", "-а ile bitiyor, dişil. İlk е vurgusuz, «i» gibi okunur."],
        ["para", "де'ньги", "Her zaman çoğul kullanılır. Н'den sonra ь var."],
        ["zaman", "вре'мя", "-я ile bitse de orta cinstir! -мя ile biten isimler (имя, время) hep orta cinstir."],
        ["arkadaş (erkek)", "друг", "Eril. Sondaki г «k» gibi okunur ama г yazılır."]
      ],
      [
        ["annenin evi", "дом ма'мы", "Sahip sonra gelir ve tamlayan halindedir: мама → мамы."],
        ["erkek kardeşin arabası", "маши'на бра'та", "Sahip sonra gelir. Eril tamlayan hali -а: брат → брата."],
        ["bir bardak su", "стака'н воды'", "Miktardan sonra tamlayan hali gelir: вода → воды."],
        ["bir fincan çay", "ча'шка ча'я", "Miktardan sonra tamlayan hali. -й yerine -я: чай → чая."],
        ["sütsüz", "без молока'", "Без (-sız) hep tamlayan hali ister: молоко → молока."],
        ["şekersiz", "без са'хара", "Без + tamlayan hali: сахар → сахара."],
        ["evin içinden", "из до'ма", "Из (-in içinden) + tamlayan hali: дом → дома."],
        ["iki kitap", "две кни'ги", "2, 3, 4'ten sonra tekil tamlayan hali gelir. Dişil isimle два değil две."]
      ],
      [
        ["Benim arabam var.", "У меня' есть маши'на.", "Sahip olmak: у меня есть. Sahip olunan şey yalın halde kalır: машина."],
        ["Benim zamanım yok.", "У меня' нет вре'мени.", "Нет tamlayan hali ister. Время düzensizdir: времени."],
        ["Benim param yok.", "У меня' нет де'нег.", "Нет tamlayan hali ister. Çoğul tamlayan: деньги → денег."],
        ["Bu, kız kardeşin kitabı.", "Э'то кни'га сестры'.", "Önce eşya, sonra sahibi: сестра → сестры."],
        ["Ben sütsüz kahve içiyorum.", "Я пью ко'фе без молока'.", "Кофе hiç değişmez. Без + tamlayan hali: молока."],
        ["Ben Türkiye'denim.", "Я из Ту'рции.", "Из + tamlayan hali. -ия ile bitenler -ии alır: Турция → Турции."],
        ["Onun (erkeğin) kız kardeşi yok.", "У него' нет сестры'.", "Edattan sonra его başına н alır: у него. Нет + tamlayan: сестры."],
        ["Evde ekmek yok.", "До'ма нет хле'ба.", "«Evde» tek kelimeyle дома. Нет + tamlayan hali: хлеб → хлеба."]
      ]
    ]
  },
  {
    id: "dat", name: "Kime?", ru: "Дательный", topic: "Vermek, yardım etmek", color: "#0a8a96",
    rule: "Yönelme hali: <b>кому? чему?</b><br>Verilen, yardım edilen kişi, к (-e doğru) ve по (boyunca) ile kullanılır. «Üşüyorum, hoşuma gidiyor, yaşım» da bu halle söylenir: мне.<br><b>Eril ve orta:</b> -у / -ю (брату, морю)<br><b>Dişil:</b> -е (маме)",
    levels: [
      [
        ["doktor", "врач", "Sessiz harfle bitiyor, eril. Ekler vurguyu üstüne çeker: врачу́."],
        ["öğretmen (erkek)", "учи'тель", "-ь ile bitiyor, erildir. Meslek bildiren -тель hep erildir."],
        ["hediye", "пода'рок", "Eril. Ek alınca sondaki о düşer: подарок → подарка."],
        ["yardım", "по'мощь", "-щь ile biten isimler dişildir."],
        ["telefon", "телефо'н", "Sessiz harfle bitiyor, eril."],
        ["soru", "вопро'с", "Sessiz harfle bitiyor, eril. İlk о vurgusuzdur."],
        ["cevap", "отве'т", "Sessiz harfle bitiyor, eril. Vurgusuz о, «a» gibi okunur."],
        ["yıl", "год", "Eril. 1 год, 2-3-4 года, 5 ve sonrası лет."]
      ],
      [
        ["anneye", "ма'ме", "Кому? (kime) → dişil -е: мама → маме."],
        ["erkek kardeşe", "бра'ту", "Кому? → eril -у: брат → брату."],
        ["kız kardeşe", "сестре'", "Кому? → dişil -е: сестра → сестре."],
        ["arkadaşa", "дру'гу", "Кому? → eril -у: друг → другу."],
        ["doktora (doğru)", "к врачу'", "Bir kişiye gitmek к + yönelme haliyle söylenir: к врачу."],
        ["denize doğru", "к мо'рю", "К + yönelme hali. -е yerine -ю: море → морю."],
        ["cadde boyunca", "по у'лице", "По (boyunca, üzerinde) + yönelme hali: улица → улице."],
        ["babaya hediye", "пода'рок па'пе", "Папа ekleri dişil gibi alır: папа → папе."]
      ],
      [
        ["Ben yirmi yaşındayım.", "Мне два'дцать лет.", "Yaş yönelme haliyle söylenir: «bana yirmi yıl». 5 ve sonrası: лет."],
        ["Bu evi beğeniyorum.", "Мне нра'вится э'тот дом.", "«Bana hoş geliyor bu ev». Ev özne olduğu için yalın halde: этот дом."],
        ["Üşüyorum.", "Мне хо'лодно.", "«Bana soğuk» denir: мне + холодно. Я холодный «ben soğuk biriyim» demektir."],
        ["Ben anneye yardım ediyorum.", "Я помога'ю ма'ме.", "Помогать yönelme hali ister: кому? → маме."],
        ["Ben doktora gidiyorum.", "Я иду' к врачу'.", "Kişiye giderken к + yönelme hali, yere giderken в / на + belirtme hali."],
        ["Ben erkek kardeşe mektup yazıyorum.", "Я пишу' письмо' бра'ту.", "Neyi? письмо (belirtme, orta cins değişmez). Kime? брату (yönelme)."],
        ["Sana yardım lazım mı?", "Тебе' нужна' по'мощь?", "Kime lazım? тебе. Нужен isme uyar; помощь dişil olduğu için нужна."],
        ["Ben arkadaşa hediye satın alıyorum.", "Я покупа'ю пода'рок дру'гу.", "Neyi? подарок (cansız eril, değişmez). Kime? другу (yönelme)."]
      ]
    ]
  },
  {
    id: "tvor", name: "Kiminle? Neyle?", ru: "Творительный", topic: "Araçlar ve birliktelik", color: "#b3246f",
    rule: "Araç hali: <b>чем? с кем?</b><br>Alet için edatsız (пишу ручкой), birliktelik için с ile (с другом). Meslek için de bu hal kullanılır (работает врачом).<br><b>Eril ve orta:</b> -ом / -ем (другом, молоком)<br><b>Dişil:</b> -ой / -ей (мамой). Eril sıfat: -ым (старым)",
    levels: [
      [
        ["kaşık", "ло'жка", "-а ile bitiyor, dişil. Ж burada «ş» gibi okunur ama ж yazılır."],
        ["çatal", "ви'лка", "-а ile bitiyor, dişil."],
        ["bıçak", "нож", "Sessiz harfle bitiyor, eril. Sondaki ж «ş» gibi okunur."],
        ["tükenmez kalem", "ру'чка", "-а ile bitiyor, dişil. «Küçük el» ve «kulp» anlamı da vardır."],
        ["şeker (toz)", "са'хар", "Sessiz harfle bitiyor, eril. Tane şekerleme ise конфета."],
        ["tren", "по'езд", "Eril. Sondaki д «t» gibi okunur ama д yazılır."],
        ["otobüs", "авто'бус", "Sessiz harfle bitiyor, eril."],
        ["uçak", "самолёт", "Сам (kendi) + лёт (uçuş). Eril. Ё hep vurguludur."]
      ],
      [
        ["kaşıkla", "ло'жкой", "Alet, edatsız araç haliyle söylenir: ложка → ложкой."],
        ["bıçakla", "ножо'м", "Eril araç hali -ом: нож → ножом."],
        ["tükenmez kalemle", "ру'чкой", "Alet bildirirken с kullanılmaz: ручка → ручкой."],
        ["sütlü", "с молоко'м", "С (ile) + araç hali: молоко → молоком."],
        ["şekerli", "с са'харом", "С (ile) + araç hali: сахар → сахаром."],
        ["arkadaşla", "с дру'гом", "Birliktelik: с + araç hali: друг → другом."],
        ["anneyle", "с ма'мой", "Birliktelik: с + araç hali: мама → мамой."],
        ["eski arkadaşla", "со ста'рым дру'гом", "С, ст ile başlayan kelimeden önce со olur. Eril sıfat -ым, isim -ом alır."]
      ],
      [
        ["Ben sütlü kahve içiyorum.", "Я пью ко'фе с молоко'м.", "Кофе hiç değişmez. С + araç hali: молоком."],
        ["Ben arkadaşla çalışıyorum.", "Я рабо'таю с дру'гом.", "Kiminle? с + araç hali: другом."],
        ["Ben tükenmez kalemle yazıyorum.", "Я пишу' ру'чкой.", "Neyle? Alet olduğu için с olmadan araç hali: ручкой."],
        ["Ben şekerli çay seviyorum.", "Я люблю' чай с са'харом.", "Чай cansız eril, belirtme halinde değişmez. С + araç hali: сахаром."],
        ["Ben seninle konuşmak istiyorum.", "Я хочу' говори'ть с тобо'й.", "Хочу'dan sonra fiil mastar kalır: говорить. Ты'nın araç hali: тобой."],
        ["Ben anneyle mağazaya gidiyorum.", "Я иду' с ма'мой в магази'н.", "Kiminle? с мамой (araç). Nereye? в магазин (belirtme, değişmez)."],
        ["O (erkek) doktor olarak çalışıyor.", "Он рабо'тает врачо'м.", "Meslek «olarak» araç haliyle söylenir: врач → врачом."],
        ["Ben spor yapıyorum.", "Я занима'юсь спо'ртом.", "Заниматься (uğraşmak) araç hali ister: спорт → спортом."]
      ]
    ]
  }
];

// --- Yanlış biçimi tanımak için çekim tabloları ---
const CASES = ["yalın hal", "tamlayan hali", "yönelme hali", "belirtme hali", "araç hali", "yer hali", "çoğul yalın hal"];
const NOUNS = `книга книги книге книгу книгой книге книги
машина машины машине машину машиной машине машины
вода воды воде воду водой воде воды
рыба рыбы рыбе рыбу рыбой рыбе рыбы
музыка музыки музыке музыку музыкой музыке -
школа школы школе школу школой школе школы
работа работы работе работу работой работе работы
улица улицы улице улицу улицей улице улицы
страна страны стране страну страной стране страны
мама мамы маме маму мамой маме мамы
папа папы папе папу папой папе папы
сестра сестры сестре сестру сестрой сестре сёстры
ручка ручки ручке ручку ручкой ручке ручки
ложка ложки ложке ложку ложкой ложке ложки
вилка вилки вилке вилку вилкой вилке вилки
чашка чашки чашке чашку чашкой чашке чашки
Москва Москвы Москве Москву Москвой Москве -
Турция Турции Турции Турцию Турцией Турции -
дом дома дому дом домом доме дома
стол стола столу стол столом столе столы
город города городу город городом городе города
парк парка парку парк парком парке парки
магазин магазина магазину магазин магазином магазине магазины
сахар сахара сахару сахар сахаром сахаре -
хлеб хлеба хлебу хлеб хлебом хлебе -
чай чая чаю чай чаем чае -
нож ножа ножу нож ножом ноже ножи
спорт спорта спорту спорт спортом спорте -
подарок подарка подарку подарок подарком подарке подарки
брат брата брату брата братом брате братья
друг друга другу друга другом друге друзья
врач врача врачу врача врачом враче врачи
молоко молока молоку молоко молоком молоке -
яблоко яблока яблоку яблоко яблоком яблоке яблоки
окно окна окну окно окном окне окна
письмо письма письму письмо письмом письме письма
море моря морю море морем море моря
время времени времени время временем времени времена
я меня мне меня мной мне -
ты тебя тебе тебя тобой тебе -`.split("\n").map(l => l.split(" "));

const ADJ_LABELS = ["eril yalın hal", "dişil yalın hal", "orta cins yalın hal", "çoğul yalın hal", "eril/orta tamlayan hali", "eril/orta yönelme hali", "eril/orta araç hali", "eril/orta yer hali", "dişil tamlayan, yönelme, araç veya yer hali", "dişil belirtme hali"];
const ADJ_ENDS = {
  a: "ый ая ое ые ого ому ым ом ой ую".split(" "),
  b: "ий ая ое ие ого ому им ом ой ую".split(" "),
  c: "ий ая ее ие его ему им ем ей ую".split(" "),
  d: "ой ая ое ие ого ому им ом ой ую".split(" ")
};
const ADJ = { нов: "a", стар: "a", красив: "a", вкусн: "a", холодн: "a", чёрн: "a", жёлт: "a", бел: "a", красн: "a", интересн: "a", маленьк: "b", свеж: "c", горяч: "c", больш: "d" };
const DET = `мой моя моё мои
твой твоя твоё твои
наш наша наше наши
этот эта это эти`.split("\n").map(l => l.split(" "));

const PARADIGMS = [
  ...NOUNS.map(f => f.map((w, i) => [w, CASES[i]]).filter(x => x[0] !== "-")),
  ...Object.entries(ADJ).map(([s, t]) => ADJ_ENDS[t].map((e, i) => [s + e, ADJ_LABELS[i]])),
  ...DET.map((f, i) => [...f.map((w, j) => [w, ADJ_LABELS[j]]), ...(i === 3 ? [["эту", "dişil belirtme hali"]] : [])])
];

if (typeof module !== "undefined") module.exports = { UNITS, PARADIGMS };
