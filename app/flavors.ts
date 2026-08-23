export type Ingredient = {
  src: string;
  x: number;
  y: number;
  width: number;
  rotate?: number;
  blur?: number;
  front?: boolean;
  depth: number;
  float: number;
};

export type Flavor = {
  id: string;
  name: string;
  number: string;
  can: string;
  accent: string;
  accentSoft: string;
  descriptor: string;
  flavor: string;
  heroLine: string;
  performance: string;
  benefit: string;
  sensory: string;
  ingredients: Ingredient[];
};

const A = (name: string) => `/ingredients/${name}.png`;

export const FLAVORS: Flavor[] = [
  {
    id: "pulso",
    name: "PULSO",
    number: "01",
    can: "/cans/pulso.png",
    accent: "#ff2436",
    accentSoft: "#7a111b",
    descriptor: "ORIGINAL ENERGY",
    flavor: "Original",
    heroLine: "Precision in motion.",
    performance: "Foco imediato",
    benefit: "Resposta rápida para entrar no ritmo e manter intenção em cada movimento.",
    sensory: "Clássico · limpo · vibrante",
    ingredients: [],
  },
  {
    id: "aurea",
    name: "ÁUREA",
    number: "02",
    can: "/cans/aurea.png",
    accent: "#e4aa2a",
    accentSoft: "#6e4c0d",
    descriptor: "CAJU · CAPIM-SANTO",
    flavor: "Caju + Capim-santo",
    heroLine: "Energy with balance.",
    performance: "Constância natural",
    benefit: "Uma leitura mais leve de energia, pensada para sustentar ritmo sem perder precisão.",
    sensory: "Solar · herbal · fresco",
    ingredients: [
      { src: A("aurea-1"), x: 15, y: 28, width: 260, rotate: -12, depth: 28, float: 7.2 },
      { src: A("aurea-2"), x: 87, y: 25, width: 220, rotate: 12, depth: 31, float: 6.8 },
      { src: A("aurea-3"), x: 12, y: 85, width: 270, rotate: 16, blur: 4, front: true, depth: 46, float: 8.9 },
    ],
  },
  {
    id: "impeto",
    name: "ÍMPETO",
    number: "03",
    can: "/cans/impeto.png",
    accent: "#e7f400",
    accentSoft: "#626900",
    descriptor: "MARACUJÁ · GENGIBRE",
    flavor: "Maracujá + Gengibre",
    heroLine: "Intensity, directed.",
    performance: "Acelera seu ritmo",
    benefit: "Acidez tropical e calor especiado para uma sensação de energia mais imediata e intensa.",
    sensory: "Cítrico · intenso · especiado",
    ingredients: [
      { src: A("impeto-1"), x: 12, y: 26, width: 250, rotate: -12, depth: 28, float: 7.2 },
      { src: A("impeto-2"), x: 86, y: 24, width: 235, rotate: 16, depth: 32, float: 6.4 },
      { src: A("impeto-3"), x: 72, y: 74, width: 210, rotate: -8, depth: 36, float: 8.0 },
      { src: A("impeto-4"), x: 18, y: 82, width: 290, rotate: 18, blur: 4, front: true, depth: 47, float: 9.3 },
      { src: A("impeto-5"), x: 92, y: 86, width: 260, rotate: -14, blur: 5, front: true, depth: 45, float: 8.7 },
    ],
  },
  {
    id: "brisa",
    name: "BRISA",
    number: "04",
    can: "/cans/brisa.png",
    accent: "#16d5e4",
    accentSoft: "#075560",
    descriptor: "CAMBUCI · HORTELÃ",
    flavor: "Cambuci + Hortelã",
    heroLine: "Clarity in motion.",
    performance: "Frescor que clareia",
    benefit: "Perfil verde e refrescante para uma sensação de clareza, leveza e controle.",
    sensory: "Verde · ácido · refrescante",
    ingredients: [
      { src: A("brisa-1"), x: 13, y: 25, width: 230, rotate: -8, depth: 26, float: 7.2 },
      { src: A("brisa-2"), x: 87, y: 30, width: 220, rotate: 10, depth: 30, float: 7.7 },
      { src: A("brisa-3"), x: 20, y: 68, width: 190, rotate: -20, depth: 34, float: 6.6 },
      { src: A("brisa-4"), x: 82, y: 70, width: 205, rotate: 18, depth: 36, float: 7.1 },
      { src: A("brisa-5"), x: 13, y: 88, width: 300, rotate: 10, blur: 5, front: true, depth: 48, float: 9.1 },
      { src: A("brisa-7"), x: 90, y: 86, width: 230, rotate: -12, blur: 4, front: true, depth: 44, float: 8.5 },
    ],
  },
  {
    id: "rubra",
    name: "RUBRA",
    number: "05",
    can: "/cans/rubra.png",
    accent: "#ef1d92",
    accentSoft: "#6f0d46",
    descriptor: "PITANGA · PIMENTA-ROSA",
    flavor: "Pitanga + Pimenta-rosa",
    heroLine: "Presence under control.",
    performance: "Endurance & controle",
    benefit: "Aromática, viva e precisa — uma assinatura mais longa, criada para marcar presença.",
    sensory: "Frutado · aromático · seco",
    ingredients: [
      { src: A("rubra-1"), x: 12, y: 24, width: 240, rotate: -11, depth: 28, float: 7.0 },
      { src: A("rubra-2"), x: 87, y: 27, width: 225, rotate: 13, depth: 31, float: 7.6 },
      { src: A("rubra-3"), x: 78, y: 72, width: 225, rotate: -10, depth: 35, float: 7.8 },
      { src: A("rubra-4"), x: 16, y: 70, width: 190, rotate: 18, depth: 34, float: 6.8 },
      { src: A("rubra-5"), x: 12, y: 88, width: 290, rotate: 12, blur: 5, front: true, depth: 48, float: 9.2 },
      { src: A("rubra-6"), x: 88, y: 88, width: 280, rotate: -13, blur: 4, front: true, depth: 46, float: 8.6 },
    ],
  },
];

export const flavorAt = (index: number) =>
  FLAVORS[((index % FLAVORS.length) + FLAVORS.length) % FLAVORS.length];
