export const SITE = {
  name: "Windsurf Tarragona",
  url: "https://windsurftarragona.com",
  phone: "609 874 869",
  phoneIntl: "+34609874869",
  phoneHref: "tel:+34609874869",
  whatsapp: "https://wa.me/34609874869",
  email: "info@windsurftarragona.com",
  instagram: "https://instagram.com/windsurftarragona",
  facebook: "https://facebook.com/windsurftarragona",
  parking: "https://www.google.com/maps/search/?api=1&query=41.129870,1.308356",
  founded: "2004",
} as const;

export type PlaceKey = "playa" | "puerto";
export type PlaceRef = PlaceKey | "ambas";

export const PLACES: Record<
  PlaceKey,
  { street: string; postalCode: string; lat: number; lng: number; maps: string; embed: string; image: string }
> = {
  playa: {
    street: "Ctra. N-340, km 1168, Camping Las Palmeras",
    postalCode: "43007",
    lat: 41.13006,
    lng: 1.3171216,
    maps: "https://www.google.com/maps/place/windsurftarragona/@41.1300896,1.3151239,16.68z/data=!4m6!3m5!1s0x12a3fb3cd930a36b:0xd6adc5684d4fa06d!8m2!3d41.13006!4d1.3171216!16s%2Fg%2F11g6wbz5bk",
    embed: "https://www.google.com/maps?q=41.13006,1.3171216&z=15&output=embed",
    image: "/images/base-playa-larga.jpg",
  },
  puerto: {
    street: "Moll de Costa, amarre 3",
    postalCode: "43004",
    lat: 41.1096568,
    lng: 1.2464933,
    maps: "https://www.google.com/maps/place/Moll+de+la+Costa,+43004,+Tarragona/@41.1096568,1.2464933,17z",
    embed: "https://www.google.com/maps?q=41.1096568,1.2464933&z=15&output=embed",
    image: "/images/actividad-paseos-barco.jpg",
  },
};

export const OPENING_HOURS = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "14:00" },
  { days: ["Saturday", "Sunday"], opens: "11:00", closes: "14:00" },
  { days: ["Saturday", "Sunday"], opens: "16:00", closes: "19:00" },
] as const;
