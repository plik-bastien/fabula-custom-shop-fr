(function(F){
'use strict';
const origins={
 aerien:{label:'aérienne',theme:'Air, vent et tempêtes',page:5},
 aquatique:{label:'aquatique',theme:'Eau, rivières et océans',page:5},
 ardent:{label:'ardente',theme:'Feu, désert et volcans',page:6},
 corrompu:{label:'corrompue',theme:'Ténèbres, poison et maléfices',page:6},
 glacial:{label:'glaciale',theme:'Glace, froid et neige',page:6},
 mecanique:{label:'mécanique',theme:'Machines, métal et mécanismes',page:7},
 spirituel:{label:'spirituelle',theme:'Âmes, lumière et flux de vie',page:7},
 terrestre:{label:'terrestre',theme:'Terre, forêts et nature',page:7}
};
// Libellés courts créés pour l’interface ; effets, prix et astérisques vérifiés dans le PDF.
// Les anciens identifiants bonus0–bonus15 sont conservés pour les fiches existantes.
const rows=[
 ['bonus0','aerien',1,'Vents changeants',800,true,'Après avoir touché au moins une créature avec cette arme, après résolution de l’attaque, vous pouvez effectuer gratuitement l’action Équipement.'],
 ['bonus1','aerien',3,'Protection des cieux',900,false,'Vous résistez à tous les dégâts infligés par des créatures volantes.'],
 ['noel-aerien-5','aerien',5,'Premier souffle',900,true,'Cette arme inflige 5 dégâts supplémentaires au premier round d’un conflit.'],
 ['noel-aerien-7','aerien',7,'Magie des vents lents',1000,false,'Quand vous lancez un sort visant au moins une créature ralentie, son coût total en PM est divisé par deux. Ne s’applique pas aux sorts à cible « Spéciale ».'],
 ['noel-aerien-9','aerien',9,'Bourrasque réactive',1200,false,'Quand vous infligez des dégâts à une ou plusieurs créatures en dehors de votre tour pendant un conflit, infligez 5 dégâts supplémentaires à chacune.'],
 ['noel-aquatique-1','aquatique',1,'Vague protectrice',1500,true,'Après avoir touché au moins une créature avec cette arme, les prochains dégâts que vous subissez dans cette scène sont réduits de la moitié de la VH du test de précision. Ce bonus est cumulable sur le même coup.'],
 ['noel-aquatique-3','aquatique',3,'Courant pénétrant',800,true,'Les attaques de cette arme traitent la Défense de chaque cible comme égale à la taille de son dé de Puissance.'],
 ['bonus2','aquatique',5,'Retour des marées',1000,false,'Après avoir lancé et résolu un sort offensif, récupérez autant de PV que la VH du test de magie.'],
 ['bonus3','aquatique',7,'Attaque silencieuse',1000,true,'Les attaques de cette arme ne provoquent ni contre-attaques ni compétences réactives de leurs cibles.'],
 ['noel-aquatique-9','aquatique',9,'Débordement vital',1200,false,'Après avoir provoqué une restauration de PV pour un ou plusieurs alliés, chacun de ces alliés ayant tous ses PV récupère 5 PM.'],
 ['bonus4','ardent',1,'Chaleur des liens',800,false,'Quand vous invoquez un lien lors d’un test, récupérez 5 PM.'],
 ['noel-ardent-3','ardent',3,'Braise du silence',1300,true,'Quand vous touchez une ou plusieurs créatures avec cette arme, aucune d’entre elles ne peut effectuer une action Sort au cours de son tour.'],
 ['bonus5','ardent',5,'Épreuve du feu',600,true,'Cette arme inflige 1 dégât supplémentaire pour chaque état que vous subissez.'],
 ['noel-ardent-7','ardent',7,'Arsenal ardent',1800,false,'Vous infligez 5 dégâts supplémentaires avec les armes des catégories arc et épée.'],
 ['noel-ardent-9','ardent',9,'Tempête attisée',650,false,'Quand vous utilisez Tempête d’acier (livre de base p. 203), son coût en PM est divisé par deux.'],
 ['bonus7','corrompu',1,'Volonté brisée',1000,false,'Vos sorts offensifs traitent la Défense magique de chaque cible comme égale à la taille de son dé de Volonté.'],
 ['noel-corrompu-3','corrompu',3,'Riposte venimeuse',1500,true,'Quand vous utilisez Contre-attaque (livre de base p. 203) avec cette arme et touchez votre cible, elle subit empoisonné.'],
 ['bonus6','corrompu',5,'Corruption pénétrante',1300,false,'Les dégâts de ténèbres et de poison que vous infligez ignorent les immunités et résistances.'],
 ['noel-corrompu-7','corrompu',7,'Magie de haine',1000,false,'Quand vous lancez un sort visant au moins une créature envers laquelle vous avez un lien de haine, son coût total en PM est divisé par deux. Ne s’applique pas aux sorts à cible « Spéciale ».'],
 ['noel-corrompu-9','corrompu',9,'Rempart des terreurs',1200,false,'Bonus de +1 en Défense et Défense magique contre les attaques et sorts offensifs de créatures traumatisées.'],
 ['noel-glacial-1','glacial',1,'Aura de gel',1000,false,'Au début de votre tour pendant un conflit, toutes les créatures présentes sur la scène et subissant affaibli perdent 5 PV.'],
 ['bonus8','glacial',3,'Froid pénétrant',1000,false,'Les dégâts de glace que vous infligez ignorent les immunités et résistances.'],
 ['bonus9','glacial',5,'Morsure du gel',1800,false,'Quand vous infligez des dégâts de glace à une ou plusieurs créatures, chacune subit ralenti. Une créature déjà ralentie perd à la place 10 PM.'],
 ['noel-glacial-7','glacial',7,'Calme glacial',1000,false,'Bonus de +1 en Défense et Défense magique contre les attaques et sorts offensifs de créatures enragées.'],
 ['noel-glacial-9','glacial',9,'Fragilité du givre',1800,false,'Quand vous infligez des dégâts à une ou plusieurs créatures affaiblies, elles subissent 5 dégâts supplémentaires.'],
 ['noel-mecanique-1','mecanique',1,'Alchimie de précision',800,false,'Quand vous créez une potion avec Gadget (Alchimie), si au moins deux d20 affichent le même nombre, vous pouvez choisir une zone et un effet pour cette potion (livre de base p. 184).'],
 ['noel-mecanique-3','mecanique',3,'Brèche calibrée',600,true,'Quand vous utilisez Brèche (livre de base p. 203) avec cette arme, gagnez +2 au test de précision.'],
 ['bonus10','mecanique',5,'Décharge réactive',1200,false,'Après qu’une créature vous a touché avec une attaque au corps à corps, infligez-lui 5 dégâts de foudre après résolution de son attaque.'],
 ['bonus11','mecanique',7,'Récupération ingénieuse',300,false,'Vous pouvez dépenser une aubaine pour gagner 100 zénits.'],
 ['noel-mecanique-9','mecanique',9,'Brise-métal',100,true,'Cette arme inflige 5 dégâts supplémentaires aux créatures constituées de métal ou équipées d’objets métalliques.'],
 ['bonus12','spirituel',1,'Garde bienveillante',1000,false,'Quand vous effectuez Garde en couvrant un allié, cet allié récupère 5 PV.'],
 ['bonus13','spirituel',3,'Triple protection',1500,false,'Vous résistez aux dégâts de ténèbres, de lumière et de poison.'],
 ['noel-spirituel-5','spirituel',5,'Force de l’affection',800,true,'Cette arme inflige 1 dégât supplémentaire pour chaque lien d’affection que vous possédez.'],
 ['noel-spirituel-7','spirituel',7,'Sorcelame harmonisée',1000,true,'Quand vous utilisez Sorcelame (livre de base p. 191) en choisissant cette arme, tous les bonus qui s’appliqueraient normalement à son test de précision s’appliquent à votre test de magie.'],
 ['noel-spirituel-9','spirituel',9,'Voile spirituel',1000,false,'Tant que vous êtes affecté par au moins un sort de durée « Scène », tous les dégâts que vous subissez ignorent les résistances.'],
 ['noel-terrestre-1','terrestre',1,'Force tellurique',1800,false,'Vous infligez 5 dégâts supplémentaires avec les armes des catégories lourde et lance.'],
 ['bonus14','terrestre',3,'Peau du monde',600,false,'Vous résistez à tous les dégâts causés par l’environnement, par exemple la lave ou les nuages toxiques.'],
 ['bonus15','terrestre',5,'Racines de survie',800,false,'Quand vous récupérez des PV en étant en Crise, récupérez 5 PV supplémentaires.'],
 ['noel-terrestre-7','terrestre',7,'Sève de combat',1000,true,'Quand vous touchez au moins une créature avec cette arme, récupérez autant de PM que la VH du test de précision.'],
 ['noel-terrestre-9','terrestre',9,'Écorce secourable',1000,false,'Quand vous provoquez une restauration de PV pour un ou plusieurs alliés pendant un conflit, chacun gagne une résistance contre les prochains dégâts physiques qu’il subit avant le début du prochain tour. Ce bonus n’est pas cumulable.']
];
F.bonus.splice(0,F.bonus.length,...rows.map(([id,origin,roll,name,price,weaponOnly,effect])=>({id,origin,originLabel:origins[origin].label,theme:origins[origin].theme,roll:roll+'–'+(roll+1),name,price,types:weaponOnly?['weapon']:['weapon','armor','shield','accessory'],weaponOnly,effect,material:'Matériau d’origine '+origins[origin].label,source:'Bonus Noël 2024 · p. '+origins[origin].page})));
F.origins=origins;
})(globalThis.Fabula);
