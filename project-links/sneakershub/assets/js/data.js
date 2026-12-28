/* SneakersHub catalogue — products and prices taken from the SneakersHub mockup.
   Photos are stock stand-ins (Unsplash) until real product shots are supplied. */
window.SH_PRODUCTS = [
  {
    id: "aj1-university-blue",
    name: "Nike Air Jordan 1 University Blue",
    short: "Air Jordan 1 University Blue",
    brand: "Jordan",
    collection: "High Jordan Sneakers",
    price: 173,
    images: ["assets/img/hero-1.jpg", "assets/img/hero-2.jpg", "assets/img/hero-3.jpg", "assets/img/hero-4.jpg"],
    desc: "Introducing Air Jordan University Blue – the epitome of style and sophistication. Experience unrivaled comfort and elevate your sneaker game with these iconic kicks that embody the perfect blend of athletic excellence and timeless fashion.",
    featured: true
  },
  {
    id: "aj-low-pink-gs",
    name: "Air Jordan Low Pink (GS)",
    brand: "Jordan",
    collection: "Air Jordan Summer 2021",
    price: 220,
    images: ["assets/img/aj-low-pink.jpg"],
    desc: "A soft pink take on the Air Jordan Low, sized for grade school. Part of the Air Jordan Summer 2021 collection.",
    trending: true
  },
  {
    id: "nike-air-force",
    name: "Nike Air Force",
    brand: "Nike",
    collection: "Air Force Men Collections",
    price: 130,
    images: ["assets/img/air-force.jpg"],
    desc: "The Air Force in clean tonal leather — the everyday pair from our Air Force Men collection.",
    trending: true
  },
  {
    id: "adidas-yeezy",
    name: "Adidas Yeezy",
    brand: "Adidas",
    collection: "Yeezy Collections",
    price: 454,
    images: ["assets/img/yeezy.jpg"],
    desc: "Primeknit upper, full-length Boost underfoot. From our Yeezy collection.",
    trending: true
  },
  {
    id: "adidas-nmd-r1",
    name: "Adidas NMD_R1",
    brand: "Adidas",
    collection: "NMD_R1 Collections",
    price: 454,
    images: ["assets/img/nmd.jpg"],
    desc: "Sock-like knit, Boost cushioning and the signature midsole plugs. From our NMD_R1 collection.",
    trending: true
  },
  {
    id: "adidas-glide-boost-red",
    name: "Adidas Glide Boost",
    colour: "Red",
    brand: "Adidas",
    collection: "Hot Offers",
    price: 189,
    was: 249, /* TODO: confirm original price — unreadable in mockup */
    images: ["assets/img/glide-red.jpg"],
    desc: "Responsive Boost cushioning in a bold red colourway. Hot offer while stock lasts.",
    offer: true
  },
  {
    id: "adidas-glide-boost-black",
    name: "Adidas Glide Boost",
    colour: "Black",
    brand: "Adidas",
    collection: "Hot Offers",
    price: 250,
    was: 290, /* TODO: confirm original price — unreadable in mockup */
    images: ["assets/img/glide-black.jpg"],
    desc: "Core black upper over a full Boost midsole. Hot offer while stock lasts.",
    offer: true
  }
];

window.SH_DROPS = [
  {
    id: "af1-lv8-panda",
    name: "Nike Air Force 1 Low '07 LV8 Panda",
    image: "assets/img/panda.jpg",
    desc: "Unleash wild style with the Air Force 1 Low '07 LV8 Panda – where sleek design meets untamed flair."
  },
  {
    id: "forum-low-white-black",
    name: "Adidas Forum Low White Black",
    image: "assets/img/forum.jpg",
    desc: "Unleash your style with the Adidas Forum Low White Black – the epitome of iconic sneaker fashion."
  },
  {
    id: "aj1-mid-lakers",
    name: "Air Jordan 1 Mid Lakers",
    image: "assets/img/aj-mid.jpg",
    desc: "Celebrating the legacy of basketball excellence with a touch of iconic Los Angeles flair."
  }
];

/* Release day for the Coming Soon drops (from mockup: 28 April). */
window.SH_DROP_DAY = { month: 3, day: 28 };

window.SH_SIZES = [7, 8, 9, 10, 11, 12];
