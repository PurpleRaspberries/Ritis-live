import type { Language } from './i18n';

interface CreativeStrings {
  brush: string;
  plain: string;
  dots: string;
  rainbow: string;
  glitter: string;
  stamp: string;
  heart: string;
  star: string;
  paw: string;
  rabbit: string;
  cat: string;
  dog: string;
  unicorn: string;
  balloon: string;
  hat: string;
  symmetry: string;
  coloring: string;
  tracing: string;
  clearTracing: string;
  flower: string;
  house: string;
  rocket: string;
  butterfly: string;
  fish: string;
  car: string;
  dinosaur: string;
}

export const creativeTranslations: Record<Language, CreativeStrings> = {
  sv: { brush: 'Pensel', plain: 'Vanlig', dots: 'Prickar', rainbow: 'Regnbåge', glitter: 'Glitter', stamp: 'Välj stämpel', heart: 'Hjärta', star: 'Stjärna', paw: 'Tass', rabbit: 'Kanin', cat: 'Katt', dog: 'Hund', unicorn: 'Enhörning', balloon: 'Ballong', hat: 'Hatt', symmetry: 'Spegla ritningen', coloring: 'Målarbilder', tracing: 'Rita efter streck', clearTracing: 'Ta bort hjälpstrecken', flower: 'Blomma', house: 'Hus', rocket: 'Raket', butterfly: 'Fjäril', fish: 'Fisk', car: 'Bil', dinosaur: 'Dinosaurie' },
  en: { brush: 'Brush', plain: 'Plain', dots: 'Dots', rainbow: 'Rainbow', glitter: 'Glitter', stamp: 'Choose a stamp', heart: 'Heart', star: 'Star', paw: 'Paw', rabbit: 'Rabbit', cat: 'Cat', dog: 'Dog', unicorn: 'Unicorn', balloon: 'Balloon', hat: 'Hat', symmetry: 'Mirror drawing', coloring: 'Coloring pictures', tracing: 'Trace a picture', clearTracing: 'Remove guide lines', flower: 'Flower', house: 'House', rocket: 'Rocket', butterfly: 'Butterfly', fish: 'Fish', car: 'Car', dinosaur: 'Dinosaur' },
  de: { brush: 'Pinsel', plain: 'Einfach', dots: 'Punkte', rainbow: 'Regenbogen', glitter: 'Glitzer', stamp: 'Stempel wählen', heart: 'Herz', star: 'Stern', paw: 'Pfote', rabbit: 'Kaninchen', cat: 'Katze', dog: 'Hund', unicorn: 'Einhorn', balloon: 'Luftballon', hat: 'Hut', symmetry: 'Zeichnung spiegeln', coloring: 'Malbilder', tracing: 'Linien nachzeichnen', clearTracing: 'Hilfslinien entfernen', flower: 'Blume', house: 'Haus', rocket: 'Rakete', butterfly: 'Schmetterling', fish: 'Fisch', car: 'Auto', dinosaur: 'Dinosaurier' },
  da: { brush: 'Pensel', plain: 'Almindelig', dots: 'Prikker', rainbow: 'Regnbue', glitter: 'Glimmer', stamp: 'Vælg stempel', heart: 'Hjerte', star: 'Stjerne', paw: 'Pote', rabbit: 'Kanin', cat: 'Kat', dog: 'Hund', unicorn: 'Enhjørning', balloon: 'Ballon', hat: 'Hat', symmetry: 'Spejl tegningen', coloring: 'Malebilleder', tracing: 'Tegn efter streger', clearTracing: 'Fjern hjælpestreger', flower: 'Blomst', house: 'Hus', rocket: 'Raket', butterfly: 'Sommerfugl', fish: 'Fisk', car: 'Bil', dinosaur: 'Dinosaur' },
  es: { brush: 'Pincel', plain: 'Normal', dots: 'Puntos', rainbow: 'Arcoíris', glitter: 'Purpurina', stamp: 'Elegir sello', heart: 'Corazón', star: 'Estrella', paw: 'Huella', rabbit: 'Conejo', cat: 'Gato', dog: 'Perro', unicorn: 'Unicornio', balloon: 'Globo', hat: 'Sombrero', symmetry: 'Reflejar dibujo', coloring: 'Dibujos para colorear', tracing: 'Repasar líneas', clearTracing: 'Quitar líneas guía', flower: 'Flor', house: 'Casa', rocket: 'Cohete', butterfly: 'Mariposa', fish: 'Pez', car: 'Coche', dinosaur: 'Dinosaurio' },
  fr: { brush: 'Pinceau', plain: 'Normal', dots: 'Points', rainbow: 'Arc-en-ciel', glitter: 'Paillettes', stamp: 'Choisir un tampon', heart: 'Cœur', star: 'Étoile', paw: 'Patte', rabbit: 'Lapin', cat: 'Chat', dog: 'Chien', unicorn: 'Licorne', balloon: 'Ballon', hat: 'Chapeau', symmetry: 'Dessiner en miroir', coloring: 'Coloriages', tracing: 'Suivre les pointillés', clearTracing: 'Effacer les lignes guides', flower: 'Fleur', house: 'Maison', rocket: 'Fusée', butterfly: 'Papillon', fish: 'Poisson', car: 'Voiture', dinosaur: 'Dinosaure' },
  zh: { brush: '画笔', plain: '普通', dots: '圆点', rainbow: '彩虹', glitter: '闪亮', stamp: '选择印章', heart: '爱心', star: '星星', paw: '爪印', rabbit: '兔子', cat: '猫', dog: '狗', unicorn: '独角兽', balloon: '气球', hat: '帽子', symmetry: '镜像绘画', coloring: '涂色画', tracing: '沿线描画', clearTracing: '移除辅助线', flower: '花', house: '房子', rocket: '火箭', butterfly: '蝴蝶', fish: '鱼', car: '汽车', dinosaur: '恐龙' },
  pt: { brush: 'Pincel', plain: 'Simples', dots: 'Pontos', rainbow: 'Arco-íris', glitter: 'Brilhantes', stamp: 'Escolher carimbo', heart: 'Coração', star: 'Estrela', paw: 'Pata', rabbit: 'Coelho', cat: 'Gato', dog: 'Cão', unicorn: 'Unicórnio', balloon: 'Balão', hat: 'Chapéu', symmetry: 'Espelhar desenho', coloring: 'Desenhos para colorir', tracing: 'Contornar desenho', clearTracing: 'Remover linhas-guia', flower: 'Flor', house: 'Casa', rocket: 'Foguetão', butterfly: 'Borboleta', fish: 'Peixe', car: 'Carro', dinosaur: 'Dinossauro' },
};
