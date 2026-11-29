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
  symmetry: string;
  coloring: string;
  flower: string;
  house: string;
  rocket: string;
  idea: string;
  nextIdea: string;
  ideas: string[];
}

export const creativeTranslations: Record<Language, CreativeStrings> = {
  sv: { brush: 'Pensel', plain: 'Vanlig', dots: 'Prickar', rainbow: 'Regnbåge', glitter: 'Glitter', stamp: 'Välj stämpel', heart: 'Hjärta', star: 'Stjärna', paw: 'Tass', symmetry: 'Spegla ritningen', coloring: 'Målarbilder', flower: 'Blomma', house: 'Hus', rocket: 'Raket', idea: 'Ritidé', nextIdea: 'En annan idé', ideas: ['Rita ett glatt monster!', 'Rita ett djur på månen!', 'Rita ett hus för en drake!', 'Rita din favoritmat med armar och ben!', 'Rita en magisk trädgård!', 'Rita en ubåt bland fiskar!'] },
  en: { brush: 'Brush', plain: 'Plain', dots: 'Dots', rainbow: 'Rainbow', glitter: 'Glitter', stamp: 'Choose a stamp', heart: 'Heart', star: 'Star', paw: 'Paw', symmetry: 'Mirror drawing', coloring: 'Coloring pictures', flower: 'Flower', house: 'House', rocket: 'Rocket', idea: 'Drawing idea', nextIdea: 'Another idea', ideas: ['Draw a happy monster!', 'Draw an animal on the moon!', 'Draw a house for a dragon!', 'Draw your favorite food with arms and legs!', 'Draw a magical garden!', 'Draw a submarine among fish!'] },
  de: { brush: 'Pinsel', plain: 'Einfach', dots: 'Punkte', rainbow: 'Regenbogen', glitter: 'Glitzer', stamp: 'Stempel wählen', heart: 'Herz', star: 'Stern', paw: 'Pfote', symmetry: 'Zeichnung spiegeln', coloring: 'Malbilder', flower: 'Blume', house: 'Haus', rocket: 'Rakete', idea: 'Malidee', nextIdea: 'Andere Idee', ideas: ['Male ein fröhliches Monster!', 'Male ein Tier auf dem Mond!', 'Male ein Haus für einen Drachen!', 'Male dein Lieblingsessen mit Armen und Beinen!', 'Male einen Zaubergarten!', 'Male ein U-Boot zwischen Fischen!'] },
  da: { brush: 'Pensel', plain: 'Almindelig', dots: 'Prikker', rainbow: 'Regnbue', glitter: 'Glimmer', stamp: 'Vælg stempel', heart: 'Hjerte', star: 'Stjerne', paw: 'Pote', symmetry: 'Spejl tegningen', coloring: 'Malebilleder', flower: 'Blomst', house: 'Hus', rocket: 'Raket', idea: 'Tegneidé', nextIdea: 'En anden idé', ideas: ['Tegn et glad monster!', 'Tegn et dyr på månen!', 'Tegn et hus til en drage!', 'Tegn din yndlingsmad med arme og ben!', 'Tegn en magisk have!', 'Tegn en ubåd blandt fisk!'] },
  es: { brush: 'Pincel', plain: 'Normal', dots: 'Puntos', rainbow: 'Arcoíris', glitter: 'Purpurina', stamp: 'Elegir sello', heart: 'Corazón', star: 'Estrella', paw: 'Huella', symmetry: 'Reflejar dibujo', coloring: 'Dibujos para colorear', flower: 'Flor', house: 'Casa', rocket: 'Cohete', idea: 'Idea para dibujar', nextIdea: 'Otra idea', ideas: ['¡Dibuja un monstruo feliz!', '¡Dibuja un animal en la Luna!', '¡Dibuja una casa para un dragón!', '¡Dibuja tu comida favorita con brazos y piernas!', '¡Dibuja un jardín mágico!', '¡Dibuja un submarino entre peces!'] },
  fr: { brush: 'Pinceau', plain: 'Normal', dots: 'Points', rainbow: 'Arc-en-ciel', glitter: 'Paillettes', stamp: 'Choisir un tampon', heart: 'Cœur', star: 'Étoile', paw: 'Patte', symmetry: 'Dessiner en miroir', coloring: 'Coloriages', flower: 'Fleur', house: 'Maison', rocket: 'Fusée', idea: 'Idée de dessin', nextIdea: 'Une autre idée', ideas: ['Dessine un monstre joyeux !', 'Dessine un animal sur la Lune !', 'Dessine une maison pour un dragon !', 'Dessine ton plat préféré avec des bras et des jambes !', 'Dessine un jardin magique !', 'Dessine un sous-marin parmi les poissons !'] },
  zh: { brush: '画笔', plain: '普通', dots: '圆点', rainbow: '彩虹', glitter: '闪亮', stamp: '选择印章', heart: '爱心', star: '星星', paw: '爪印', symmetry: '镜像绘画', coloring: '涂色画', flower: '花', house: '房子', rocket: '火箭', idea: '绘画点子', nextIdea: '换一个点子', ideas: ['画一个快乐的怪兽！', '画一只在月球上的动物！', '给龙画一座房子！', '给你最喜欢的食物画上手和脚！', '画一座魔法花园！', '画一艘在鱼群中的潜水艇！'] },
};
