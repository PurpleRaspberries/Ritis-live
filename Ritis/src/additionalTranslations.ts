import type { AppStrings } from './i18n';
import type { ShapeColorPartKey, Tool } from './types';

const languageNames = { sv: 'Svenska', en: 'English', de: 'Deutsch', da: 'Dansk', es: 'Español', fr: 'Français', zh: '中文' };

function instructions(labels: Record<Tool, string>, template: (name: string) => string, select: string, text: string, pen: string, eraser: string, fill: string, stamp: string): Record<Tool, string> {
  return {
    select, text, freehand: pen, eraser, fill, stamp,
    rect: template(labels.rect), circle: template(labels.circle), line: template(labels.line),
    heart: template(labels.heart), rabbit: template(labels.rabbit), rainbow: template(labels.rainbow),
    cloud: template(labels.cloud), unicorn: template(labels.unicorn), sun: template(labels.sun),
    star: template(labels.star), gingerbread: template(labels.gingerbread), flower: template(labels.flower),
    leaf: template(labels.leaf), spiderweb: template(labels.spiderweb),
  };
}

function parts(names: {
  rays: string; sun: string; body: string; outline: string; eyes: string; redButton: string; greenButton: string;
  petals: string; flower: string; leaf: string; leafOutline: string; veins: string; band: string;
  pink: string; lilac: string; mane: string; horn: string; ear: string; innerEar: string; stripe: string; muzzle: string;
  brown: string; white: string; star: string; eye: string; cheek: string;
}): Record<ShapeColorPartKey, string> {
  return {
    'sun-rays': names.rays, 'sun-center': names.sun,
    'gingerbread-body': names.body, 'gingerbread-outline': names.outline, 'gingerbread-eyes': names.eyes,
    'gingerbread-button-red': names.redButton, 'gingerbread-button-green': names.greenButton,
    'flower-petals': names.petals, 'flower-center': names.flower,
    'leaf-body': names.leaf, 'leaf-outline': names.leafOutline, 'leaf-veins': names.veins,
    'rainbow-band-1': `${names.band} 1`, 'rainbow-band-2': `${names.band} 2`, 'rainbow-band-3': `${names.band} 3`,
    'rainbow-band-4': `${names.band} 4`, 'rainbow-band-5': `${names.band} 5`, 'rainbow-band-6': `${names.band} 6`, 'rainbow-band-7': `${names.band} 7`,
    'rabbit-body': names.body, 'rabbit-pink': names.pink, 'rabbit-lilac': names.lilac, 'rabbit-outline': names.outline,
    'unicorn-pink': names.pink, 'unicorn-body': names.body, 'unicorn-mane': names.mane,
    'unicorn-horn': names.horn, 'unicorn-ear': names.ear, 'unicorn-ear-detail': names.innerEar,
    'unicorn-mane-highlight': names.stripe, 'unicorn-muzzle': names.muzzle,
    'unicorn-brown-details': names.brown, 'unicorn-white-details': names.white,
    'unicorn-star': names.star, 'unicorn-eye': names.eye, 'unicorn-cheek': names.cheek,
  };
}

const esTools: Record<Tool, string> = { select: 'Mover/seleccionar', rect: 'Rectángulo', circle: 'Círculo', line: 'Línea', text: 'Texto', heart: 'Corazón', rabbit: 'Conejo', rainbow: 'Arcoíris', cloud: 'Nube', unicorn: 'Unicornio', sun: 'Sol', star: 'Estrella', gingerbread: 'Galleta de jengibre', flower: 'Flor', leaf: 'Hoja', spiderweb: 'Telaraña', freehand: 'Lápiz', eraser: 'Goma', fill: 'Cubo de pintura', stamp: 'Sello' };
const frTools: Record<Tool, string> = { select: 'Déplacer/sélectionner', rect: 'Rectangle', circle: 'Cercle', line: 'Ligne', text: 'Texte', heart: 'Cœur', rabbit: 'Lapin', rainbow: 'Arc-en-ciel', cloud: 'Nuage', unicorn: 'Licorne', sun: 'Soleil', star: 'Étoile', gingerbread: 'Bonhomme en pain d’épices', flower: 'Fleur', leaf: 'Feuille', spiderweb: 'Toile d’araignée', freehand: 'Crayon', eraser: 'Gomme', fill: 'Pot de peinture', stamp: 'Tampon' };
const zhTools: Record<Tool, string> = { select: '移动/选择', rect: '矩形', circle: '圆形', line: '直线', text: '文字', heart: '爱心', rabbit: '兔子', rainbow: '彩虹', cloud: '云', unicorn: '独角兽', sun: '太阳', star: '星星', gingerbread: '姜饼人', flower: '花', leaf: '叶子', spiderweb: '蜘蛛网', freehand: '画笔', eraser: '橡皮擦', fill: '油漆桶', stamp: '印章' };

export const additionalTranslations: Record<'es' | 'fr' | 'zh', AppStrings> = {
  es: {
    appTitle: 'Ritis', toolLabels: esTools,
    toolInstructions: instructions(esTools, (name) => `Arrastra en el papel para dibujar: ${name}.`, 'Toca un objeto para moverlo.', 'Toca donde quieras escribir.', 'Arrastra en el papel para dibujar con el lápiz.', 'Arrastra sobre lo que quieras borrar.', 'Toca una figura o el fondo para colorearlo.', 'Toca el papel para estampar.'),
    languageAriaLabel: 'Elegir idioma', languageNames, toolsAriaLabel: 'Herramientas de dibujo',
    basicShapes: 'Formas', additionalBasicShapes: 'Formas básicas', figures: 'Figuras', additionalFigures: 'Más figuras',
    moreOptions: 'Más opciones', editing: 'Editar', activeTool: 'Herramienta activa', groupSelected: 'Agrupar selección', ungroupSelected: 'Desagrupar', multiSelect: 'Seleccionar varios', multiSelectHint: 'Toca varios objetos o mantén pulsada la tecla Mayús.', multipleSelected: (count) => `${count} objetos seleccionados`,
    grid: 'Cuadrícula', gridEnabled: 'Activar cuadrícula', gridSpacing: 'Distancia entre puntos',
    copySelected: 'Copiar selección', pasteSelected: 'Pegar', duplicateSelected: 'Duplicar selección', clipboardCopyFailed: 'No se pudo copiar al portapapeles.', clipboardInvalid: 'El portapapeles contiene objetos de Ritis no válidos.', deleteSelected: 'Eliminar selección', undo: 'Deshacer', redo: 'Rehacer',
    restart: 'Empezar de nuevo', restartAriaLabel: 'Empezar de nuevo y borrar todo el dibujo', restartDialogTitle: '¿Quieres empezar de nuevo?',
    confirmRestart: 'Sí', cancelRestart: 'No', confirmRestartAriaLabel: 'Sí, borrar el dibujo', cancelRestartAriaLabel: 'No, conservar el dibujo',
    layer: 'Capa', layerOption: (layer) => `Capa ${layer}`, imageName: 'Nombre del dibujo', backgroundColor: 'Color de fondo',
    backgroundDialogTitle: 'Elegir fondo', transparentBackground: 'Fondo transparente', confirmBackground: 'Confirmar', cancelBackground: 'Cancelar',
    jpegTransparencyNote: 'JPEG usa un fondo blanco. PNG y SVG pueden conservar la transparencia.', feedback: 'Enviar comentarios',
    about: 'Acerca de Ritis', help: 'Ayuda', helpTitle: 'Ayuda y atajos de teclado', helpIntro: 'Selecciona objetos con Mover/seleccionar. Puedes pegar objetos copiados entre pestañas de Ritis.', aboutTitle: 'Acerca de Ritis', aboutDescription: 'Ritis es una aplicación de dibujo para niños. Dibuja con colores y figuras, añade texto, mueve objetos y guarda o exporta tus dibujos.',
    closeAbout: 'Cerrar', newFileName: 'Nuevo', save: 'Guardar dibujo', saveOrExport: 'Guardar / exportar', saveFormatTitle: 'Elegir formato',
    cancelSave: 'Cancelar', saveAsJpeg: 'Exportar JPEG', saveAsPng: 'Exportar PNG', saveAsSvg: 'Exportar SVG', openDrawing: 'Abrir dibujo',
    saveFailed: 'No se pudo guardar el archivo.', unsupportedSaveFormat: 'Elige uno de los formatos disponibles.',
    jsonFileType: 'Dibujo JSON', jpegFileType: 'Imagen JPEG', pngFileType: 'Imagen PNG', svgFileType: 'Imagen SVG',
    colorLabel: 'Color', colorNames: { red: 'Rojo', orange: 'Naranja', yellow: 'Amarillo', green: 'Verde', blue: 'Azul', purple: 'Morado', pink: 'Rosa', black: 'Negro' },
    colorPartLabels: parts({ rays: 'Rayos del sol', sun: 'Centro del sol', body: 'Cuerpo', outline: 'Contorno', eyes: 'Ojos', redButton: 'Botón rojo', greenButton: 'Botón verde', petals: 'Pétalos', flower: 'Centro de la flor', leaf: 'Hoja', leafOutline: 'Contorno de la hoja', veins: 'Nervios de la hoja', band: 'Franja del arcoíris', pink: 'Partes rosas', lilac: 'Detalles lilas', mane: 'Crin y cola moradas', horn: 'Cuerno y pezuñas', ear: 'Oreja', innerEar: 'Interior de la oreja', stripe: 'Crin y cola turquesas', muzzle: 'Hocico', brown: 'Contornos y detalles', white: 'Detalles blancos', star: 'Estrella', eye: 'Ojo', cheek: 'Mejilla' }),
    customColor: 'Color personalizado', adjustObjectColors: 'Colores del objeto', chooseColor: (color) => `Elegir ${color}`, chooseCustomColor: 'Elegir un color personalizado',
    propertiesTitle: 'Propiedades', showAdvancedProperties: 'Mostrar más propiedades', hideAdvancedProperties: 'Ocultar propiedades', noSelection: 'Selecciona un objeto para cambiar sus propiedades.', xPosition: 'Posición X', yPosition: 'Posición Y',
    text: 'Texto', textSize: 'Tamaño del texto', fontFamily: 'Tipo de letra', width: 'Ancho', height: 'Alto', rotation: 'Rotación',
    zoom: 'Zoom', zoomHome: 'Inicio', resetZoom: 'Volver al tamaño normal', penThickness: 'Grosor del lápiz', opacity: 'Transparencia', fullyTransparent: 'Totalmente transparente',
    lineStartPoint: 'Inicio de la línea', lineEndPoint: 'Final de la línea', doubleClickToEditText: 'Haz doble clic para editar el texto', editTextOnCanvas: 'Editar texto en el lienzo',
    invalidDrawing: 'El archivo no parece ser un dibujo válido.', failedToReadDrawing: 'No se pudo leer el archivo. Comprueba que sea un dibujo JSON.',
    missingCanvasForExport: 'No se encontró el área de dibujo.', exportFailed: 'No se pudo exportar la imagen.', invalidCanvasSize: 'El área de dibujo no tiene un tamaño válido.',
    failedToLoadForExport: 'No se pudo cargar el dibujo para exportarlo.', failedToCreateImageSurface: 'No se pudo crear la superficie de imagen.',
    failedToCreateJpeg: 'No se pudo crear el archivo JPEG.', failedToCreatePng: 'No se pudo crear el archivo PNG.',
  },
  fr: {
    appTitle: 'Ritis', toolLabels: frTools,
    toolInstructions: instructions(frTools, (name) => `Fais glisser sur la feuille pour dessiner : ${name}.`, 'Appuie sur un objet pour le déplacer.', 'Appuie à l’endroit où tu veux écrire.', 'Fais glisser sur la feuille pour dessiner au crayon.', 'Fais glisser sur ce que tu veux effacer.', 'Appuie sur une forme ou le fond pour le colorier.', 'Appuie sur la feuille pour tamponner.'),
    languageAriaLabel: 'Choisir la langue', languageNames, toolsAriaLabel: 'Outils de dessin',
    basicShapes: 'Formes', additionalBasicShapes: 'Formes de base', figures: 'Figures', additionalFigures: 'Autres figures',
    moreOptions: 'Plus d’options', editing: 'Modifier', activeTool: 'Outil actif', groupSelected: 'Grouper la sélection', ungroupSelected: 'Dissocier', multiSelect: 'Sélection multiple', multiSelectHint: 'Appuie sur plusieurs objets ou maintiens la touche Maj.', multipleSelected: (count) => `${count} objets sélectionnés`,
    grid: 'Grille', gridEnabled: 'Activer la grille', gridSpacing: 'Espacement des points',
    copySelected: 'Copier la sélection', pasteSelected: 'Coller', duplicateSelected: 'Dupliquer la sélection', clipboardCopyFailed: 'Impossible de copier dans le presse-papiers.', clipboardInvalid: 'Le presse-papiers contient des objets Ritis non valides.', deleteSelected: 'Supprimer la sélection', undo: 'Annuler', redo: 'Rétablir',
    restart: 'Recommencer', restartAriaLabel: 'Recommencer et effacer tout le dessin', restartDialogTitle: 'Veux-tu recommencer ?',
    confirmRestart: 'Oui', cancelRestart: 'Non', confirmRestartAriaLabel: 'Oui, effacer le dessin', cancelRestartAriaLabel: 'Non, garder le dessin',
    layer: 'Calque', layerOption: (layer) => `Calque ${layer}`, imageName: 'Nom du dessin', backgroundColor: 'Couleur de fond',
    backgroundDialogTitle: 'Choisir le fond', transparentBackground: 'Fond transparent', confirmBackground: 'Confirmer', cancelBackground: 'Annuler',
    jpegTransparencyNote: 'JPEG utilise un fond blanc. PNG et SVG peuvent conserver la transparence.', feedback: 'Envoyer un commentaire',
    about: 'À propos de Ritis', help: 'Aide', helpTitle: 'Aide et raccourcis clavier', helpIntro: 'Sélectionne les objets avec Déplacer/sélectionner. Les objets copiés peuvent être collés entre les onglets Ritis.', aboutTitle: 'À propos de Ritis', aboutDescription: 'Ritis est une application de dessin pour enfants. Dessine avec des couleurs et des formes, ajoute du texte, déplace des objets et enregistre ou exporte tes dessins.',
    closeAbout: 'Fermer', newFileName: 'Nouveau', save: 'Enregistrer le dessin', saveOrExport: 'Enregistrer / exporter', saveFormatTitle: 'Choisir le format',
    cancelSave: 'Annuler', saveAsJpeg: 'Exporter en JPEG', saveAsPng: 'Exporter en PNG', saveAsSvg: 'Exporter en SVG', openDrawing: 'Ouvrir un dessin',
    saveFailed: 'Impossible d’enregistrer le fichier.', unsupportedSaveFormat: 'Choisis un des formats disponibles.',
    jsonFileType: 'Dessin JSON', jpegFileType: 'Image JPEG', pngFileType: 'Image PNG', svgFileType: 'Image SVG',
    colorLabel: 'Couleur', colorNames: { red: 'Rouge', orange: 'Orange', yellow: 'Jaune', green: 'Vert', blue: 'Bleu', purple: 'Violet', pink: 'Rose', black: 'Noir' },
    colorPartLabels: parts({ rays: 'Rayons du soleil', sun: 'Centre du soleil', body: 'Corps', outline: 'Contour', eyes: 'Yeux', redButton: 'Bouton rouge', greenButton: 'Bouton vert', petals: 'Pétales', flower: 'Centre de la fleur', leaf: 'Feuille', leafOutline: 'Contour de la feuille', veins: 'Nervures', band: 'Bande de l’arc-en-ciel', pink: 'Parties roses', lilac: 'Détails lilas', mane: 'Crinière et queue violettes', horn: 'Corne et sabots', ear: 'Oreille', innerEar: 'Intérieur de l’oreille', stripe: 'Crinière et queue turquoise', muzzle: 'Museau', brown: 'Contours et détails', white: 'Détails blancs', star: 'Étoile', eye: 'Œil', cheek: 'Joue' }),
    customColor: 'Couleur personnalisée', adjustObjectColors: 'Couleurs de l’objet', chooseColor: (color) => `Choisir ${color}`, chooseCustomColor: 'Choisir une couleur personnalisée',
    propertiesTitle: 'Propriétés', showAdvancedProperties: 'Afficher plus de propriétés', hideAdvancedProperties: 'Masquer les propriétés', noSelection: 'Sélectionne un objet pour modifier ses propriétés.', xPosition: 'Position X', yPosition: 'Position Y',
    text: 'Texte', textSize: 'Taille du texte', fontFamily: 'Police', width: 'Largeur', height: 'Hauteur', rotation: 'Rotation',
    zoom: 'Zoom', zoomHome: 'Accueil', resetZoom: 'Revenir à la taille normale', penThickness: 'Épaisseur du crayon', opacity: 'Transparence', fullyTransparent: 'Entièrement transparent',
    lineStartPoint: 'Début de la ligne', lineEndPoint: 'Fin de la ligne', doubleClickToEditText: 'Double-clique pour modifier le texte', editTextOnCanvas: 'Modifier le texte sur la zone de dessin',
    invalidDrawing: 'Ce fichier ne semble pas être un dessin valide.', failedToReadDrawing: 'Impossible de lire le fichier. Vérifie que c’est un dessin JSON.',
    missingCanvasForExport: 'Zone de dessin introuvable.', exportFailed: 'L’exportation de l’image a échoué.', invalidCanvasSize: 'La zone de dessin n’a pas une taille valide.',
    failedToLoadForExport: 'Impossible de charger le dessin pour l’exportation.', failedToCreateImageSurface: 'Impossible de créer la surface d’image.',
    failedToCreateJpeg: 'Impossible de créer le fichier JPEG.', failedToCreatePng: 'Impossible de créer le fichier PNG.',
  },
  zh: {
    appTitle: 'Ritis', toolLabels: zhTools,
    toolInstructions: instructions(zhTools, (name) => `在纸上拖动画出${name}。`, '点击对象并拖动。', '点击想要输入文字的位置。', '在纸上拖动画笔。', '拖动橡皮擦擦除内容。', '点击图形或背景来填色。', '点击画布添加印章。'),
    languageAriaLabel: '选择语言', languageNames, toolsAriaLabel: '绘画工具',
    basicShapes: '形状', additionalBasicShapes: '基本形状', figures: '图案', additionalFigures: '更多图案',
    moreOptions: '更多选项', editing: '编辑', activeTool: '当前工具', groupSelected: '组合所选对象', ungroupSelected: '取消组合', multiSelect: '多选', multiSelectHint: '依次点击多个对象，或按住 Shift 键。', multipleSelected: (count) => `已选择 ${count} 个对象`,
    grid: '网格', gridEnabled: '启用网格', gridSpacing: '点间距',
    copySelected: '复制所选对象', pasteSelected: '粘贴', duplicateSelected: '创建副本', clipboardCopyFailed: '无法复制到剪贴板。', clipboardInvalid: '剪贴板中的 Ritis 对象无效。', deleteSelected: '删除所选对象', undo: '撤销', redo: '重做',
    restart: '重新开始', restartAriaLabel: '重新开始并清空画作', restartDialogTitle: '要重新开始吗？',
    confirmRestart: '是', cancelRestart: '否', confirmRestartAriaLabel: '是，清空画作', cancelRestartAriaLabel: '否，保留画作',
    layer: '图层', layerOption: (layer) => `图层 ${layer}`, imageName: '画作名称', backgroundColor: '背景颜色',
    backgroundDialogTitle: '选择背景', transparentBackground: '透明背景', confirmBackground: '确认', cancelBackground: '取消',
    jpegTransparencyNote: 'JPEG 使用白色背景，PNG 和 SVG 可以保留透明背景。', feedback: '发送反馈',
    about: '关于 Ritis', help: '帮助', helpTitle: '帮助和键盘快捷键', helpIntro: '使用移动/选择工具选择对象。复制的对象可以在 Ritis 标签页之间粘贴。', aboutTitle: '关于 Ritis', aboutDescription: 'Ritis 是一款儿童绘画应用。使用颜色和图案绘画，添加文字、移动对象并保存或导出画作。',
    closeAbout: '关闭', newFileName: '新画作', save: '保存画作', saveOrExport: '保存 / 导出', saveFormatTitle: '选择文件格式',
    cancelSave: '取消', saveAsJpeg: '导出 JPEG', saveAsPng: '导出 PNG', saveAsSvg: '导出 SVG', openDrawing: '打开画作',
    saveFailed: '无法保存文件。', unsupportedSaveFormat: '请选择可用的文件格式。',
    jsonFileType: 'JSON 画作', jpegFileType: 'JPEG 图像', pngFileType: 'PNG 图像', svgFileType: 'SVG 图像',
    colorLabel: '颜色', colorNames: { red: '红色', orange: '橙色', yellow: '黄色', green: '绿色', blue: '蓝色', purple: '紫色', pink: '粉色', black: '黑色' },
    colorPartLabels: parts({ rays: '太阳光线', sun: '太阳中心', body: '身体', outline: '轮廓', eyes: '眼睛', redButton: '红色纽扣', greenButton: '绿色纽扣', petals: '花瓣', flower: '花心', leaf: '叶子', leafOutline: '叶子轮廓', veins: '叶脉', band: '彩虹色带', pink: '粉色部分', lilac: '淡紫色细节', mane: '紫色鬃毛和尾巴', horn: '角和蹄子', ear: '耳朵', innerEar: '耳朵内部', stripe: '青绿色鬃毛和尾巴', muzzle: '口鼻', brown: '轮廓和细节', white: '白色细节', star: '星星', eye: '眼睛', cheek: '脸颊' }),
    customColor: '自定义颜色', adjustObjectColors: '对象颜色', chooseColor: (color) => `选择${color}`, chooseCustomColor: '选择自定义颜色',
    propertiesTitle: '属性', showAdvancedProperties: '显示更多属性', hideAdvancedProperties: '隐藏更多属性', noSelection: '选择对象以更改其属性。', xPosition: 'X 坐标', yPosition: 'Y 坐标',
    text: '文字', textSize: '文字大小', fontFamily: '字体', width: '宽度', height: '高度', rotation: '旋转',
    zoom: '缩放', zoomHome: '复位', resetZoom: '恢复正常大小', penThickness: '画笔粗细', opacity: '透明度', fullyTransparent: '完全透明',
    lineStartPoint: '线的起点', lineEndPoint: '线的终点', doubleClickToEditText: '双击编辑文字', editTextOnCanvas: '在画布上编辑文字',
    invalidDrawing: '此文件似乎不是有效的画作。', failedToReadDrawing: '无法读取文件，请确认它是 JSON 画作。',
    missingCanvasForExport: '找不到要导出的画布。', exportFailed: '图像导出失败。', invalidCanvasSize: '画布大小无效。',
    failedToLoadForExport: '无法加载画作进行导出。', failedToCreateImageSurface: '无法创建图像绘制区域。',
    failedToCreateJpeg: '无法创建 JPEG 文件。', failedToCreatePng: '无法创建 PNG 文件。',
  },
};
