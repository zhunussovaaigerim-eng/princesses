/* ============================================================
   ✨ ВСЕ ДАННЫЕ САЙТА ЖИВУТ ЗДЕСЬ ✨
   Менять разметку не нужно: правим только этот файл.

   • Пустое поле ( [] / null / '' ) на сайте автоматически
     показывается как «скоро заполним ✨».
   • Раз в год (1 декабря) добавьте в массив measurements
     у каждой девочки новую строку:
        { year: 2027, height: 0, weight: 0, foot: 0 },
     height — рост в см, weight — вес в кг, foot — длина стопы в см.
     Сайт сам построит график и значки «+X см за год».
   • Мультяшные портреты: файлы лежат в папке images/ (WebP 600x800,
     anisa.webp, aisha.webp, maryam.webp). Заменить портрет — просто положить файл с тем же именем.
     Если файла нет, показывается запасная SVG-принцесса.
   • Если у девочки заполнен birthday (ГГГГ-ММ-ДД), возраст
     считается автоматически. Пока даты нет, берётся поле age.
   ============================================================ */

window.SITE_DATA = {
  title: "Королевство принцесс",
  welcomeKz: "Қош келдіңіз!",
  welcomeRu: "Добро пожаловать в наше волшебное королевство",

  /* День ежегодного замера: 1 декабря */
  measure: { month: 12, day: 1 },

  girls: [
    {
      id: "anisa",
      name: "Аниса",
      nicknames: [],
      birthday: "2014-11-19",
      age: 12,
      grade: "6 класс",
      portrait: "images/anisa.webp",
      hairStyle: "long",
      theme: {
        main: "#2fae6b", light: "#dcf5e6", dark: "#1b7448", soft: "#f0fbf4",
        dress1: "#7fd6a0", dress2: "#2e9a62", hair: "#3b2418"
      },
      books: { count: null, list: [] },
      hobbies: [],
      loves: [],
      dislikes: [],
      languagesKnown: [],
      languagesWant: [],
      gifts: [],
      fears: [],
      favorites: { color: "зелёный", food: "", cartoon: "" },
      measurements: [
        { year: 2026, height: null, weight: null, foot: 24.5 }
      ]
    },
    {
      id: "aisha",
      name: "Аиша",
      nicknames: [],
      birthday: null,
      age: 8,
      grade: "",
      portrait: "images/aisha.webp",
      hairStyle: "braid",
      theme: {
        main: "#9b5de5", light: "#eadcff", dark: "#5f2fa8", soft: "#f6efff",
        dress1: "#c39bff", dress2: "#7b47d1", hair: "#3b2418"
      },
      books: { count: null, list: [] },
      hobbies: [],
      loves: [],
      dislikes: [],
      languagesKnown: [],
      languagesWant: [],
      gifts: [],
      fears: [],
      favorites: { color: "фиолетовый", food: "", cartoon: "" },
      measurements: [
        { year: 2026, height: null, weight: null, foot: null }
      ]
    },
    {
      id: "maryam",
      name: "Марьям",
      nicknames: ["Мария", "Марьянка"],
      birthday: null,
      age: 6,
      grade: "",
      portrait: "images/maryam.webp",
      hairStyle: "pigtails",
      theme: {
        main: "#ff8a1f", light: "#ffe6cc", dark: "#b85500", soft: "#fff6ec",
        dress1: "#ffc07a", dress2: "#ff8a3d", hair: "#3b2418"
      },
      books: { count: null, list: [] },
      hobbies: [],
      loves: [],
      dislikes: [],
      languagesKnown: [],
      languagesWant: [],
      gifts: [],
      fears: [],
      favorites: { color: "оранжевый", food: "", cartoon: "" },
      measurements: [
        { year: 2026, height: null, weight: null, foot: null }
      ]
    }
  ],

  /* Гостьи сада — оригинальные героини (не диснеевские персонажи). Только для живого мира. */
  guestPrincesses: [
    { id: "zlata", name: "Рапунцель", about: "с очень длинной золотой косой" },
    { id: "zarina", name: "Жасмин", about: "восточная принцесса в бирюзовом платье" },
    { id: "elina", name: "Эльза", about: "в бледно-голубом бальном платье, в хрустальных туфельках" },
    { id: "tomiris", name: "Мулан", about: "принцесса-воительница" }
  ]
};
