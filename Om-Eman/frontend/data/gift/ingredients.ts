import type { TMeal } from "./types";

const foods = {
  chicken: "فراخ", thighs: "وراك فراخ", drumsticks: "دبابيس فراخ", wings: "جوانح فراخ", "chicken liver": "كبدة فراخ",
  "chicken breast": "صدور فراخ", gizzards: "قوانص", liver: "كبدة", beef: "لحمة بقري", mince: "لحمة مفرومة",
  sausages: "سجق بلدي", pastrami: "بسطرمة", turkey: "ديك رومي", duck: "بط", pigeon: "حمام", quail: "سمان",
  lamb: "لحمة ضاني", ribs: "ريش ضاني", veal: "بتلو", steak: "ستيك", tenderloin: "عرق فلتو", rabbit: "أرانب",
  "lamb shanks": "موزة ضاني", "lamb leg": "فخدة ضاني", "lamb shoulder": "كتف ضاني", oxtail: "عكاوي",
  trotters: "كوارع", "caul fat": "منديل ضاني", "sausage casings": "ممبار متنضّف", "beef cubes": "لحمة كباب حلة",
  prawns: "جمبري", squid: "سبيط", crab: "كابوريا", tuna: "تونة", sardines: "سردين", tilapia: "بلطي",
  mackerel: "ماكريل", mullet: "بوري", "sea bass": "قاروص", "sea bream": "دنيس", fish: "سمك فيليه",
  clams: "جندوفلي", grouper: "وقار", herring: "رنجة", "red mullet": "بربوني", "sole fish": "موسى",
  eggs: "بيض", milk: "لبن", yoghurt: "زبادي", cheese: "جبنة بيضا", "cottage cheese": "جبنة قريش", mozzarella: "موزاريلا",
  "roumy cheese": "جبنة رومي", cream: "كريمة", "clotted cream": "قشطة بلدي", butter: "زبدة", ghee: "سمنة", oil: "زيت",
  chickpeas: "حمص مسلوق", beans: "فول مدمس", lentils: "عدس بجبة", "red lentils": "عدس أصفر", "white beans": "فاصوليا بيضا مسلوقة",
  "green fava beans": "فول أخضر", "split beans": "فول مدشوش", peas: "بسلة", "black-eyed beans": "لوبيا مسلوقة",
  rice: "رز مصري", basmati: "رز بسمتي", freekeh: "فريك", "ground rice": "رز مطحون", "wheat bran": "ردّة",
  vermicelli: "شعرية", pasta: "مكرونة", spaghetti: "إسباجتي", orzo: "لسان عصفور", "egg noodles": "رشتة",
  yeast: "خميرة", bread: "عيش بلدي", pita: "عيش شامي", rolls: "عيش فينو", flour: "دقيق", breadcrumbs: "بقسماط", "roqaq pastry": "رقاق ناشف",
  filo: "جلاش", potatoes: "بطاطس", taro: "قلقاس", tomatoes: "طماطم", onion: "بصل", carrots: "جزر", celery: "كرفس",
  garlic: "ثوم", leeks: "كرّات", cauliflower: "قرنبيط", cabbage: "كرنب", aubergine: "بتنجان", courgettes: "كوسة",
  peppers: "فلفل رومي", cucumber: "خيار", rocket: "جرجير", lettuce: "خس", spinach: "سبانخ", chard: "سلق", molokhia: "ملوخية",
  okra: "بامية", mushrooms: "مشروم", olives: "زيتون", "green beans": "فاصوليا خضرا", artichokes: "خرشوف",
  lemon: "ليمون", oranges: "برتقال", raisins: "زبيب", nuts: "مكسرات", sesame: "سمسم", tahini: "طحينة", stock: "شوربة",
  vinegar: "خل", pickles: "مخلل", "tomato paste": "صلصة", "green salad": "سلطة بلدي", "vine leaves": "ورق عنب",
  parsley: "بقدونس", dill: "شبت", coriander: "كزبرة", "ground coriander": "كزبرة ناشفة", mint: "نعناع", rosemary: "روزماري",
  "black pepper": "فلفل أسود", cumin: "كمون", paprika: "بابريكا", curry: "كاري", turmeric: "كركم", cinnamon: "قرفة",
  chilli: "شطة", cardamom: "حبهان", "bay leaves": "ورق لورا", "mixed spices": "بهارات لحمة", "flaxseed oil": "زيت حار",
} as const;

export const dish = (ar: string, en: string, ...items: (keyof typeof foods)[]): TMeal =>
  [ar, en, items.map((item) => foods[item]).join("، "), items.join(", ")];
