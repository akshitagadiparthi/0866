/* ─────────────────────────────────────────────────────────────
   ARRIVALS. Update this every 15 days.
   On the board: origin up to 12 letters, type up to 9, status up to 8.
   colour: pick one of  tangerine, caramel, monsoon, mango, red, bronze
   ───────────────────────────────────────────────────────────── */

window.ARRIVALS = {
  drop: "002",                   // this set's number
  landed: "6 december",          // when this set arrived, e.g. "1 november"
  next: "around 21 december",    // when the next set is due, e.g. "15 november"

  beans: [
    {
      origin: "RATNAGIRI",
      type: "THERMAL",
      status: "LANDED",
      name: "ratnagiri estate, thermal shock",
      colour: "tangerine",
      region: "ratnagiri estate, chikkamagaluru, karnataka",
      process: "thermal shock: fermented without air, then moved between hot and cold water baths, dried on raised beds",
      roast: "light to medium",
      altitude: "1,000–1,200 m",
      tasting: "tropical fruit, berry sweetness, honey, bright acidity",
      roaster: "toffee coffee roasters",
      link: "https://toffeecoffeeroasters.com/products/thermal-shock-ratnagiri-estate",
      note: "a family estate in the chikkamagaluru hills, farmed since 1927. the cherries ferment without air, then get shocked between hot and cold water, which locks the fruit in. bright, juicy and clean. lovely as a pour over, and just as good iced."
    },
    {
      origin: "CABERNET",
      type: "BARREL",
      status: "LANDED",
      name: "cabernet sauvignon, wine barrel aged",
      colour: "red",
      region: "the high hills of karnataka",
      process: "aged in a cabernet sauvignon wine barrel",
      roast: "medium",
      altitude: "",
      tasting: "red grapes, a wine-like aroma, smooth",
      roaster: "toffee coffee roasters",
      link: "https://toffeecoffeeroasters.com/products/cabernet-sauvignon-wine-barrel-aged-coffee",
      note: "the beans rest in a barrel that once held cabernet sauvignon, and come out smelling of red grapes. there's no alcohol in it, only what the barrel remembers. smooth and gentle, a good one for christmas evenings."
    }
  ]
};
