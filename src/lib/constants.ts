export const ADDIS_ABABA_AREAS = [
  "Bole",
  "Kirkos",
  "Arada",
  "Yeka",
  "Lideta",
  "Nifas Silk-Lafto",
  "Kolfe Keranio",
  "Gullele",
  "Addis Ketema",
  "Akaky Kaliti",
  "Lemi Kura",
  "Sarbet / Old Airport",
  "Kazanchis",
  "Megenagna",
  "Piassa",
  "Mexico / Tor Hailoch"
];

export const TASK_CATEGORIES = [
  {
    slug: "errands-delivery",
    name: "Everyday Errands & Delivery",
    nameAm: "የዕለት ተዕለት ጉዳዮች እና መልእክት",
    icon: "Truck",
    description: "Document pickup/dropoff, local package courier, small grocery or market buying."
  },
  {
    slug: "office-admin",
    name: "Office & Administrative Errands",
    nameAm: "የቢሮ እና አስተዳደራዊ ጉዳዮች",
    icon: "Briefcase",
    description: "Permitted document submissions, printing/copying runs, bank queuing, bill settlements."
  },
  {
    slug: "queuing-waiting",
    name: "Queuing & Line Holding",
    nameAm: "ሰልፍ መያዝ እና መጠበቅ",
    icon: "Clock",
    description: "Standing in queues for tickets, appointments, or administrative service slots."
  },
  {
    slug: "shopping-purchases",
    name: "Market Shopping & Sourcing",
    nameAm: "የገበያ ግብይት እና ዕቃ ፍለጋ",
    icon: "ShoppingBag",
    description: "Finding specific spare parts, Mercato supplies, fabric, hardware, or gift pickup."
  },
  {
    slug: "home-assistance",
    name: "Practical Home Assistance",
    nameAm: "የቤት ውስጥ ድጋፍ እና እገዛ",
    icon: "Home",
    description: "Furniture moving help, minor handyperson checks, technician appointment accompaniment."
  },
  {
    slug: "tech-device",
    name: "Tech & Device Errands",
    nameAm: "የቴክኖሎጂ እና ዕቃ ጥገና ጉዳዮች",
    icon: "Cpu",
    description: "Taking laptops or phones to trusted repair shops, cable/adapter sourcing, printer setup."
  }
];

export interface ProhibitedRuleItem {
  title: string;
  titleAm: string;
  description: string;
  descriptionAm: string;
}

export const PROHIBITED_RULES: ProhibitedRuleItem[] = [
  {
    title: "No Unlawful Document Procurement or Forgery",
    titleAm: "ህገ-ወጥ ሰነዶችን ማዘጋጀት ወይም ማጭበርበር በጥብቅ የተከለከለ ነው",
    description: "Procuring fake government stamps, counterfeiting certificates, or bypassing statutory verification is strictly banned.",
    descriptionAm: "የመንግስት ማህተም፣ ሀሰተኛ ሰነድ ማዘጋጀት ወይም ህጋዊ መስፈርቶችን ማለፍ በፍጹም አይፈቀድም።"
  },
  {
    title: "No Bribery or Official Impersonation",
    titleAm: "ጉቦ መስጠት ወይም የመንግስት ሰራተኛ መስሎ መቅረብ የተከለከለ ነው",
    description: "Users cannot ask providers to bribe public officials or misrepresent identity in official proceedings.",
    descriptionAm: "በመንግስት መስሪያ ቤት ጉቦ መስጠት ወይም ሰራተኛ መስሎ ማጭበርበር አይፈቀድም።"
  },
  {
    title: "No Prohibited Substances or Dangerous Goods",
    titleAm: "የተከለከሉ እጾች ወይም አደገኛ ነገሮችን ማጓጓዝ የተከለከለ ነው",
    description: "Transport of controlled narcotics, firearms, explosive materials, or contraband is illegal and immediately reported.",
    descriptionAm: "አደገኛ እጾች፣ የጦር መሳሪያዎች ወይም ህገ-ወጥ እቃዎችን ማስተላለፍ የተከለከለ ነው።"
  },
  {
    title: "Direct Physical Harassment or Surveillance Banned",
    titleAm: "ሰዎችን መከታተል፣ መሰለል ወይም ማስፈራራት የተከለከለ ነው",
    description: "Stalking individuals, clandestine private spying, or aggressive debt collection is not permitted.",
    descriptionAm: "የሰዎችን ግላዊነት መንካት ወይም ማስፈራራት በህግ ያስቀጣል።"
  }
];
