// Çok dilli altyapı. Türkçe tüyolar data.js'te elle yazılı; diğer diller aşağıdaki kodları kendi şablonlarıyla metne çevirir.
const L10N = {};
const parseLines = s => Object.fromEntries(s.trim().split("\n").map(l => { const i = l.indexOf("|"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
function addLang(code, o) {
  L10N[code] = { ...o, code, t: parseLines(o.t), units: o.units ? o.units.trim().split("\n").map(l => l.split("|").map(x => x.trim())) : null, q: o.q ? o.q.trim().split("\n").map(x => x.trim()) : null };
}

const CASE_RU = ["Именительный", "Родительный", "Дательный", "Винительный", "Творительный", "Предложный"];

// Kural kartı tabloları: [etiketler, isim, sıfat]
const RULES = {
  cins: [["m", "хлеб, чай", "новый"], ["f", "-а, -я: вода", "новая"], ["n", "-о, -е: молоко", "новое"]],
  cogul: [["m f", "-ы, -и: машины, книги", "новые"], ["n", "-а, -я: письма", "новые"]],
  vin: [["f", "-у, -ю: книгу", "новую"], ["m inan", "дом", "новый"], ["n", "яблоко", "новое"], ["m anim", "-а, -я: брата", "старого"]],
  pred: [["m n", "-е: столе", "большом"], ["f", "-е: школе", "новой"]],
  rod: [["m n", "-а, -я: брата, молока", "нового"], ["f", "-ы, -и: мамы, книги", "новой"]],
  dat: [["m n", "-у, -ю: брату, морю", "новому"], ["f", "-е: маме", "новой"]],
  tvor: [["m n", "-ом, -ем: другом, чаем", "старым"], ["f", "-ой, -ей: мамой", "новой"]]
};

// Her soru için tüyo kodları, data.js ile aynı sırada. kod,parametre,... ; birden fazlası | ile ayrılır
const TIPS = `
g_m
g_f|uo
g_n|uo
g_n
g_mj
g_f
g_m
g_n
agree,хлеб,m,свежий|spell7
agree,вода,f,холодная
agree,молоко,n,горячее|spellee
agree,яблоко,n,вкусное
agree,чай,m,чёрный
agree,рыба,f,свежая
agree,сыр,m,вкусный
agree,мясо,n,свежее|spellee
eto|agree,хлеб,m,свежий
zero|agree,чай,m,горячий|spell7
zero|agree,вода,f,холодная
agree,молоко,n,свежее|spellee
agree,яблоко,n,моё
agree,чай,m,мой
agree,рыба,f,вкусная|inv,очень
agree,суп,m,твой
g_f
g_m
g_n|uo
g_m
g_f|spell7
g_sf
g_n
g_sf
agree,машина,f,красивая
agree,яблоко,n,жёлтое
agree,дом,m,новый
agree,окно,n,большое
agree,книга,f,старая
agree,дверь,f,белая
plural,книга,книги|spell7|agree,книги,pl,новые
plural,машина,машины|agree,машины,pl,красные
agree,дом,m,этот … большой|zero
agree,машина,f,эта … новая|zero
agree,окно,n,это … маленькое|zero
agree,машина,f,моя … старая
eto|agree,книги,pl,мои
agree,дом,m,наш … красивый|inv,очень
plural,письмо,письма|agree,письма,pl,эти … старые
agree,тетрадь,f,твоя … новая|inton
inf,читать,я читаю
inf,хотеть,я хочу|irr
inf,видеть,я вижу
inf,пить,я пью|irr
inf,есть,я ем|irr
inf,любить,я люблю
inf,покупать,я покупаю
inf,знать,я знаю
r_obj|c3,книга,книгу
r_obj|c3,вода,воду
r_obj|c3,рыба,рыбу
acc_same|c3,чай,чай
r_obj|c3,новая машина,новую машину
acc_same|c3,дом,дом
acc_anim|c3,брат,брата
r_obj|c3,музыка,музыку
acc_same|c3,жёлтое яблоко,жёлтое яблоко
r_obj|c3,холодная вода,холодную воду
r_obj|c3,интересная книга,интересную книгу
acc_same|c3,новый дом,новый дом
r_obj|c3,мама,маму
r_obj|c3,ты,тебя
r_obj|c3,эта машина,эту машину|inton
acc_anim|c3,старый друг,старого друга
g_m|devo,д,т
g_f
g_f
g_m
g_m
g_f
g_f
g_n
r_where|c5,город,городе
r_where|c5,школа,школе
r_na,работа|c5,работа,работе
r_where|c5,стол,столе
r_na,улица|c5,улица,улице
r_where|c5,магазин,магазине
r_where|c5,большой город,большом городе
r_where|c5,новая школа,новой школе
zero|r_na,работа|c5,работа,работе
r_where|c5,стол,столе
r_where|inf,жить,я живу|c5,Москва,Москве
r_where|c5,магазин,магазине
r_where|c5,парк,парке
inf,жить,мы живём|c5,большой город,большом городе
r_learn|c5,школа,школе
r_about|c5,ты,тебе
g_f
g_f
g_papa
g_m
g_f
g_pl
g_mya
g_m|devo,г,к
r_own|c1,мама,мамы
r_own|c1,брат,брата
r_qty|c1,вода,воды
r_qty|c1,чай,чая
r_without|c1,молоко,молока
r_without|c1,сахар,сахара
r_from|c1,дом,дома
r_num|c1,книга,книги
r_have|c1,я,меня
r_no|c1,время,времени|irr
r_no|c1,деньги,денег|irr
r_own|c1,сестра,сестры
r_without|c1,молоко,молока|inv,кофе
r_from|c1,Турция,Турции
r_no|c1,сестра,сестры|r_him
r_home|r_no|c1,хлеб,хлеба
g_m
g_sm
g_m
g_sf
g_m
g_m|uo
g_m|uo
g_m|devo,д,т
r_to|c2,мама,маме
r_to|c2,брат,брату
r_to|c2,сестра,сестре
r_to|c2,друг,другу
r_k|c2,врач,врачу
r_k|c2,море,морю
r_po|c2,улица,улице
r_to|c2,папа,папе
r_age|c2,я,мне
r_like|c2,я,мне
r_feel|c2,я,мне
r_help|c2,мама,маме
r_k|r_into|c2,врач,врачу
r_to|c2,брат,брату|acc_same
r_need|agree,помощь,f,нужна|c2,ты,тебе
r_to|c2,друг,другу|acc_same
g_f|devo,ж,ш
g_f
g_m|devo,ж,ш
g_f
g_m
g_m|devo,д,т
g_m
g_m
r_tool|c4,ложка,ложкой
r_tool|c4,нож,ножом
r_tool|c4,ручка,ручкой
r_with|c4,молоко,молоком
r_with|c4,сахар,сахаром
r_with|c4,друг,другом
r_with|c4,мама,мамой
r_so|c4,старый друг,старым другом
r_with|c4,молоко,молоком|inv,кофе
r_with|c4,друг,другом
r_tool|c4,ручка,ручкой
r_with|c4,сахар,сахаром
r_inf|r_with|c4,ты,тобой
r_with|c4,мама,мамой|r_into
r_job|c4,врач,врачом
r_deal|c4,спорт,спортом`.trim().split("\n").map(l => l.split("|").map(c => c.split(",")));

// Karıştırılan harf çiftleri -> şablon
const PAIR_TIPS = { "ао": ["uo"], "еи": ["ei"], "иы": ["spell7"], "дт": ["devo", "д", "т"], "гк": ["devo", "г", "к"], "жш": ["devo", "ж", "ш"] };
for (const p of ["шщ", "ъь", "еэ", "ий", "ую", "ая", "сц", "цч", "чш", "зс", "бп", "вф"]) PAIR_TIPS[p] = ["similar", ...p];

if (typeof module !== "undefined") Object.assign(globalThis, { L10N, addLang, RULES, TIPS, PAIR_TIPS, CASE_RU });
