export type AssetKey =
  | "ext_day" |
  "ext_wide" |
  "ext_dusk" |
  "ext_night" |
  "dining" |
  "living" |
  "living2" |
  "bed" |
  "bath" |
  "roof" |
  "roof2" |
  "wardrobe" |
  "bed2" |
  "gym" |
  "plan" |
  "logo_yumn" |
  "logo_saleel" |
  "master" |
  "p_diriyah" |
  "p_mishraq" |
  "p_alrajhi" |
  "p_alramz" |
  "p_mena" |
  "founder" |
  "logo_yumn_white" |
  "contact_map" |
  "partnership_hero" |
  "about_hero" |
  "about_methodology" |
  "about_who_we_are" |
  "about_leadership" |
  "sector_mixed" |
  "sector_hospitality" |
  "sector_commercial" |
  "sector_residential" |
  "news_featured" |
  "news_card_1" |
  "news_card_2" |
  "news_card_3" |
  "news_card_4" |
  "news_card_5" |
  "news_detail_hero" |
  "news_detail_inline" |
  "home_hero" |
  "home_saleel_1" |
  "home_saleel_2" |
  "home_saleel_3" |
  "home_sector_residential" |
  "home_sector_commercial" |
  "home_sector_hospitality" |
  "home_sector_mixed" |
  "home_about_1" |
  "home_about_2" |
  "home_city_banner";

export interface AssetMeta {
  src: string;
  width: number;
  height: number;
}

export const ASSETS: Record<AssetKey, AssetMeta> = {
  "ext_day": { src: "/images/ext_day.webp", width: 1196, height: 767 },
  "ext_wide": { src: "/images/ext_wide.webp", width: 1196, height: 833 },
  "ext_dusk": { src: "/images/ext_dusk.webp", width: 907, height: 1280 },
  "ext_night": { src: "/images/ext_night.webp", width: 1196, height: 741 },
  "dining": { src: "/images/dining.webp", width: 882, height: 1246 },
  "living": { src: "/images/living.webp", width: 1196, height: 767 },
  "living2": { src: "/images/living2.webp", width: 907, height: 1280 },
  "bed": { src: "/images/bed.webp", width: 907, height: 1280 },
  "bath": { src: "/images/bath.webp", width: 907, height: 1280 },
  "roof": { src: "/images/roof.webp", width: 1196, height: 859 },
  "roof2": { src: "/images/roof2.webp", width: 906, height: 1280 },
  "wardrobe": { src: "/images/wardrobe.webp", width: 907, height: 1280 },
  "bed2": { src: "/images/bed2.webp", width: 907, height: 1280 },
  "gym": { src: "/images/gym.webp", width: 907, height: 1280 },
  "plan": { src: "/images/plan.webp", width: 559, height: 667 },
  "logo_yumn": { src: "/images/logo_yumn.png", width: 640, height: 141 },
  "logo_saleel": { src: "/images/logo_saleel.webp", width: 700, height: 201 },
  "master": { src: "/images/master.webp", width: 1598, height: 1392 },
  "p_diriyah": { src: "/images/p_diriyah.webp", width: 220, height: 220 },
  "p_mishraq": { src: "/images/p_mishraq.webp", width: 420, height: 153 },
  "p_alrajhi": { src: "/images/p_alrajhi.webp", width: 420, height: 143 },
  "p_alramz": { src: "/images/p_alramz.webp", width: 420, height: 138 },
  "p_mena": { src: "/images/p_mena.webp", width: 420, height: 127 },
  "founder": { src: "/images/founder.webp", width: 400, height: 400 },
  "logo_yumn_white": { src: "/images/logo_yumn_white.webp", width: 1731, height: 398 },
  "contact_map": { src: "/images/contact_map.webp", width: 995, height: 781 },
  "partnership_hero": { src: "/images/partnership_hero.webp", width: 1920, height: 800 },
  "about_hero": { src: "/images/about_hero.webp", width: 2048, height: 1152 },
  "about_methodology": { src: "/images/about_methodology.webp", width: 1200, height: 800 },
  "about_who_we_are": { src: "/images/about_who_we_are.webp", width: 1373, height: 2048 },
  "about_leadership": { src: "/images/about_leadership.webp", width: 1920, height: 1080 },
  "sector_mixed": { src: "/images/sector_mixed.webp", width: 1448, height: 1086 },
  "sector_hospitality": { src: "/images/sector_hospitality.webp", width: 1000, height: 667 },
  "sector_commercial": { src: "/images/sector_commercial.webp", width: 1448, height: 1086 },
  "sector_residential": { src: "/images/sector_residential.webp", width: 1536, height: 1024 },
  "news_featured": { src: "/images/news_featured.webp", width: 1080, height: 1080 },
  "news_card_1": { src: "/images/news_card_1.webp", width: 1448, height: 1086 },
  "news_card_2": { src: "/images/news_card_2.webp", width: 1672, height: 941 },
  "news_card_3": { src: "/images/news_card_3.webp", width: 1920, height: 1080 },
  "news_card_4": { src: "/images/news_card_4.webp", width: 1448, height: 1086 },
  "news_card_5": { src: "/images/news_card_5.webp", width: 2048, height: 1365 },
  "news_detail_hero": { src: "/images/news_detail_hero.webp", width: 1536, height: 1024 },
  "news_detail_inline": { src: "/images/news_detail_inline.webp", width: 1400, height: 933 },
  "home_hero": { src: "/images/home_hero.webp", width: 1672, height: 941 },
  "home_saleel_1": { src: "/images/home_saleel_1.webp", width: 1536, height: 1024 },
  "home_saleel_2": { src: "/images/home_saleel_2.webp", width: 674, height: 846 },
  "home_saleel_3": { src: "/images/home_saleel_3.webp", width: 358, height: 260 },
  "home_sector_residential": { src: "/images/home_sector_residential.webp", width: 960, height: 1280 },
  "home_sector_commercial": { src: "/images/home_sector_commercial.webp", width: 960, height: 1280 },
  "home_sector_hospitality": { src: "/images/home_sector_hospitality.webp", width: 960, height: 1280 },
  "home_sector_mixed": { src: "/images/home_sector_mixed.webp", width: 960, height: 1280 },
  "home_about_1": { src: "/images/home_about_1.webp", width: 1080, height: 720 },
  "home_about_2": { src: "/images/home_about_2.webp", width: 898, height: 599 },
  "home_city_banner": { src: "/images/home_city_banner.webp", width: 1942, height: 809 },
};
