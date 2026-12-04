// Contenu du musée.
// Les entrées 2006–2026 sont des faits réels ; 2027–2046 sont des « souvenirs du futur » (fiction).

export const NOW = 2026

export const timeline = [
  { y: 2006, t: 'Pluton devient planète naine', d: "L'Union astronomique internationale redéfinit ce qu'est une planète : le Système solaire se réorganise sur le papier.", room: 'explorer' },
  { y: 2008, t: 'Le LHC démarre', d: "Le plus grand accélérateur de particules du monde, au CERN près de Genève, envoie ses premiers faisceaux.", room: 'explorer' },
  { y: 2012, t: 'Les ciseaux génétiques CRISPR-Cas9', d: "Emmanuelle Charpentier et Jennifer Doudna décrivent un outil pour modifier l'ADN avec précision. Prix Nobel de chimie 2020.", room: 'soigner' },
  { y: 2012, t: 'Le boson de Higgs observé', d: "Les expériences ATLAS et CMS confirment une particule prédite près de cinquante ans plus tôt.", room: 'explorer' },
  { y: 2014, t: 'Philae se pose sur une comète', d: "La mission Rosetta dépose un atterrisseur sur la comète 67P, une première dans l'histoire spatiale.", room: 'explorer' },
  { y: 2015, t: "L'Accord de Paris", d: "Lors de la COP21, presque tous les pays du monde s'engagent à limiter le réchauffement climatique.", room: 'habiter' },
  { y: 2016, t: 'On entend les ondes gravitationnelles', d: "LIGO annonce la première détection directe de ces vibrations de l'espace-temps, prédites par Einstein.", room: 'explorer' },
  { y: 2018, t: "L'explorateur du Namib", d: "La Nuit de l'Info 2018 invite les étudiants à concevoir l'assistant numérique d'un explorateur seul dans le désert du Namib : cockpit, check-lists, alertes et suivi de vigilance.", room: 'relier' },
  { y: 2019, t: "Première image d'un trou noir", d: "Un réseau mondial de radiotélescopes photographie l'ombre du trou noir de la galaxie M87.", room: 'explorer' },
  { y: 2020, t: 'Les vaccins à ARN messager', d: "Des décennies de recherche aboutissent en moins d'un an à des vaccins contre la COVID-19.", room: 'soigner' },
  { y: 2020, t: 'AlphaFold prédit les protéines', d: "Une IA prédit la forme 3D des protéines avec une précision proche de l'expérience, accélérant la biologie.", room: 'relier' },
  { y: 2021, t: 'Le télescope James Webb décolle', d: "Lancé depuis Kourou, il observe les premières galaxies de l'Univers.", room: 'explorer' },
  { y: 2022, t: 'Un astéroïde dévié', d: "La mission DART percute un astéroïde et modifie son orbite : la défense planétaire devient réelle.", room: 'explorer' },
  { y: 2022, t: "L'ignition de la fusion", d: "Au NIF, une réaction de fusion produit plus d'énergie que celle apportée par les lasers.", room: 'habiter' },
  { y: 2024, t: 'Notre-Dame rouvre', d: "Cinq ans après l'incendie, des centaines d'artisans rendent la cathédrale au public.", room: 'partager' },
  // ---- souvenirs du futur (fiction) ----
  { y: 2028, t: 'Le droit universel à réparer', d: "Tout objet vendu doit pouvoir être ouvert, réparé et mis à jour pendant vingt ans. Les tiroirs à câbles disparaissent.", room: 'habiter', f: true },
  { y: 2030, t: "L'école des mille langues", d: "Des écouteurs traduisent en direct les langues des signes et les langues rares. Plus personne n'est exclu d'une conversation.", room: 'relier', f: true },
  { y: 2032, t: 'Les enzymes mangeuses de plastique', d: "Des usines biologiques transforment les déchets plastiques en matière neuve. Les océans commencent à respirer.", room: 'habiter', f: true },
  { y: 2035, t: 'Le vaccin universel contre la grippe', d: "Une seule dose protège contre toutes les souches. L'hiver redevient une saison comme une autre.", room: 'soigner', f: true },
  { y: 2037, t: 'Les villes-forêts', d: "Les toits et les parkings deviennent des jardins ; l'été en ville perd quatre degrés.", room: 'habiter', f: true },
  { y: 2039, t: 'Premiers pas sur Mars', d: "Une équipe internationale de six personnes marche sur Mars et y cultive une salade, en direct pour toutes les écoles.", room: 'explorer', f: true },
  { y: 2041, t: 'La bibliothèque commune', d: "Le savoir scientifique mondial devient libre d'accès, traduit et lisible par tout le monde.", room: 'partager', f: true },
  { y: 2043, t: 'La fusion alimente le réseau', d: "La première centrale à fusion commerciale livre de l'électricité à une région entière.", room: 'habiter', f: true },
  { y: 2046, t: 'Ce musée ouvre ses portes', d: "Pour se souvenir que chaque réussite a commencé par une nuit de travail, souvent à plusieurs.", room: 'partager', f: true },
]

export const rooms = [
  { id: 'soigner', name: 'Soigner', tag: 'Salle 1', color: '#e8637f', pitch: "Ce qui nous a gardés en vie, du laboratoire à la pharmacie du coin." },
  { id: 'habiter', name: 'Habiter', tag: 'Salle 2', color: '#2fb488', pitch: "Comment l'Humanité a appris à vivre sur sa planète sans l'épuiser." },
  { id: 'relier', name: 'Relier', tag: 'Salle 3', color: '#e6b04a', pitch: "Les machines et les idées qui ont rapproché les gens." },
  { id: 'explorer', name: 'Explorer', tag: 'Salle 4', color: '#6f8cf0', pitch: "Du cœur de l'atome au bord de l'Univers observable." },
  { id: 'partager', name: 'Partager', tag: 'Salle 5', color: '#a97ee8', pitch: "Les réussites qui ne valent rien si elles ne profitent qu'à quelques-uns." },
]

export const tour = [
  { stop: 'Hall', text: "Bienvenue ! Je suis Lumen, votre guide. Je reviens de 2046, et mes souvenirs s'effacent un peu. Visitez, cliquez, explorez : chaque découverte les ravive." },
  { stop: 'La frise', text: "Faites glisser le curseur des années. Jusqu'en 2026, ce sont des archives vérifiées. Après, ce sont des souvenirs du futur : à vous de les rendre vrais." },
  { stop: 'Salle Soigner', text: "Ici, les ciseaux CRISPR. Une découverte faite en étudiant les défenses des bactéries. Comme souvent, la curiosité pure a précédé l'utilité." },
  { stop: 'Salle Habiter', text: "L'Accord de Paris n'a pas tout réglé. Mais il a donné un cap commun à presque toute la planète, et c'est rare." },
  { stop: 'Salle Explorer', text: "Cette image floue d'un anneau orange, c'est un trou noir. Des télescopes sur quatre continents ont dû travailler comme un seul." },
  { stop: 'Cabinet des curiosités', text: "Ces objets n'ont pas tous marché. Le musée garde aussi les échecs : ce sont eux qui ont appris le plus." },
  { stop: 'Roulette du Futur', text: "Tout au bout, ma salle de jeu : la roulette, qui apprend vos goûts, et le blackjack, où vous jouez contre moi avec Ada et Turing. Misez les jetons gagnés pendant la visite. Aucun argent réel, promis." },
  { stop: 'Sortie', text: "Merci pour votre visite. Le futur que j'ai vu n'est pas garanti. Il se construit, une nuit après l'autre." },
]

// Inventions « concours Lépine » du futur : fiction assumée.
export const oddities = [
  { n: 'Cat. 0412', t: 'Le parapluie qui prévient', d: "Vibre dans votre sac vingt minutes avant l'averse. Retiré en 2033 : trop de gens s'en servaient comme réveil.", y: 2031 },
  { n: 'Cat. 0587', t: 'La chaussette jumelle', d: "Une puce minuscule retrouve sa sœur perdue dans la machine. L'invention la plus aimée du siècle selon un sondage de 2040.", y: 2034 },
  { n: 'Cat. 0733', t: "L'horloge à sieste", d: "Calcule la sieste idéale selon votre fatigue. Interdite dans les amphithéâtres dès sa sortie.", y: 2036 },
  { n: 'Cat. 0901', t: 'Le pot de fleurs bavard', d: "Traduit la soif des plantes en phrases polies. Les cactus, eux, ne disent jamais rien.", y: 2038 },
  { n: 'Cat. 1066', t: 'La valise qui suit', d: "Vous suit à 80 cm, monte les escaliers, attend sagement aux feux rouges. Perd encore parfois son propriétaire.", y: 2040 },
  { n: 'Cat. 1204', t: "Le stylo qui se souvient", d: "Rejoue à voix haute tout ce qu'il a écrit. Les lettres d'amour ont dû être repensées.", y: 2042 },
]

// ---- Défi « Pitch » : collez ici le lien de la vidéo (YouTube, Drive, PeerTube…) ----
export const PITCH = {
 url: 'https://drive.google.com/drive/u/0/folders/1pK06Ug7OeF0E17JOSsphLZ71rtfw8cJx',
  duration: '3:00',
  format: 'Vidéo-montage avec son',
  description: "Une IA obscure nous a projetés en 2046… et nous sommes revenus avec un musée. En 180 secondes, nous racontons notre voyage : quarante ans de réussites humaines, des souvenirs du futur qui s'effacent, et pourquoi nous avons choisi d'en faire un musée ouvert à toutes et tous. Pas de diaporama : un récit, des images, et une seule envie, donner envie de construire l'avenir que nous avons aperçu.",
}
