export interface Outlet {
  name: string;
  address: string;
  phone: string;
  phoneHref: string;
}

export const site = {
  name: "CREMABONN",
  shortName: "Cremabonn",
  tagline: "The cream that you dream.",
  description:
    "CREMABONN is a premium bakery and cafe in Kolkata. Browse our cakes, pastries, savouries, breads and cookies, then place your order directly at the counter.",
  phone: "+91 99039 77778",
  phoneHref: "tel:+919903977778",
  email: "info@cremabonn.in",
  whatsapp: "https://api.whatsapp.com/send?phone=919903977778",
  socials: {
    instagram: "https://www.instagram.com/cremabonn",
    facebook: "https://www.facebook.com/share/1Gj86D1jiN/",
  },
  orderNote: "Browse the menu here, then place your order directly at our counter.",
  hoursNote:
    "Opening hours vary by outlet. Please call your nearest branch to confirm timings.",
  outlets: [
    {
      name: "Salt Lake",
      address:
        "Infinity Benchmark, EC-27, GP Block, Sector V, Salt Lake, Bidhannagar, Kolkata 700091 (opposite RDB Cinemas)",
      phone: "+91 90075 56765",
      phoneHref: "tel:+919007556765",
    },
    {
      name: "Jodhpur Park",
      address:
        "432/1, Prince Anwar Shah Road, Jodhpur Park, Kolkata 700068 (beside EEDF Hospital)",
      phone: "+91 70039 16009",
      phoneHref: "tel:+917003916009",
    },
    {
      name: "Ambuja, Santoshpur",
      address:
        "UNS 58, Unnayan Commercial Complex, 1050/1, Survey Park, Santoshpur, Kolkata 700099",
      phone: "+91 90073 32732",
      phoneHref: "tel:+919007332732",
    },
    {
      name: "Agarpara",
      address:
        "Tetultala Bus Stop, 168, Barrackpore Trunk Road, Kamarhati, Agarpara, Kolkata 700058",
      phone: "+91 98301 50241",
      phoneHref: "tel:+919830150241",
    },
    {
      name: "Madhyamgram",
      address:
        "Chowmatha More, 380/1, Jessore Road, Purbalaya, South Bankimpally, Madhyamgram, Kolkata 700129",
      phone: "+91 90072 26570",
      phoneHref: "tel:+919007226570",
    },
    {
      name: "Star Mall",
      address: "1st Floor, Star Mall, Madhyamgram, Jessore Road, Kolkata 700127",
      phone: "+91 93303 24005",
      phoneHref: "tel:+919330324005",
    },
  ] satisfies Outlet[],
};
