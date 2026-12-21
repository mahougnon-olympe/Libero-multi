/* QG d'entrainement : banque de questions (tiree du Fichier du Directeur CORRIGE, verifiee le 21 dec. 2026).
   Charge a la demande par qg.js (premiere ouverture de l'ecran). Voir VERIFICATION-FICHIER-DIRECTEUR.md (fichier local, hors depot).
   tag 'live' = donnee d'actualite : qg.js la masque seule apres 90 jours sans re-verification (VERIFIED_ISO).
   tag 'maj'  = donnee corrigee ou mise a jour par rapport au fichier d'origine.
   Pour mettre a jour : corriger la question, puis changer VERIFIED_ISO / VERIFIED_FR / VERIFIED_EN. */
(function () {
'use strict';
const VERIFIED_FR = '21 déc. 2026', VERIFIED_EN = 'Dec 21, 2026';

function Q(qf, qe, a, w, nf, ne, tag) { return { q: [qf, qe], a: a, w: w, n: [nf, ne], tag: tag || '' }; }

const ROOMS = {
  nations:  { t: ['Salle des Nations', 'Hall of Nations'],   h: ['Le monde, ses pays et ses règles', 'The world, its countries and rules'], d: ['pays', 'orgs', 'unesco'] },
  trophees: { t: ['Salle des Trophées', 'Trophy room'],      h: ['Les prix qui font l’histoire', 'The prizes that make history'], d: ['nobel', 'oscars', 'ballon'] },
  arts:     { t: ['Atelier et bibliothèque', 'Studio and library'], h: ['Toiles et livres à connaître', 'Paintings and books to know'], d: ['peintures', 'litt'] },
  gym:      { t: ['Le gymnase', 'The gym'],                  h: ['Records, finales et légendes', 'Records, finals and legends'], d: ['mondial', 'jo', 'sportifs', 'nba'] },
  labo:     { t: ['Le laboratoire', 'The lab'],              h: ['Les idées qui ont tout changé', 'The ideas that changed everything'], d: ['inventions'] },
  cartes:   { t: ['Cartes et archives', 'Maps and archives'], h: ['La Terre et son histoire', 'The Earth and its history'], d: ['geo', 'guerres'] }
};

const DOS = [
  { id: 'pays',      n: '01', grp: 'monde',   room: 'nations',  ic: 'globe',   col: '#ffe169', t: ['Pays du monde', 'World countries'],                 s: ['Capitales, monnaies et dirigeants', 'Capitals, currencies and leaders'] },
  { id: 'nobel',     n: '02', grp: 'culture', room: 'trophees', ic: 'atom',    col: '#d4bfff', t: ['Prix Nobel', 'Nobel Prizes'],                       s: ['Lauréats et découvertes, de 1901 à 2026', 'Laureates and discoveries, 1901 to 2026'] },
  { id: 'oscars',    n: '03', grp: 'culture', room: 'trophees', ic: 'star',    col: '#ffe169', t: ['Oscars', 'Academy Awards'],                         s: ['Films, acteurs et actrices primés', 'Winning films, actors and actresses'] },
  { id: 'peintures', n: '04', grp: 'culture', room: 'arts',     ic: 'palette', col: '#ffb3c1', t: ['Peintures célèbres', 'Famous paintings'],           s: ['Œuvres, peintres et musées', 'Works, painters and museums'] },
  { id: 'litt',      n: '05', grp: 'culture', room: 'arts',     ic: 'book',    col: '#a9d4ff', t: ['Classiques de la littérature', 'Literature classics'], s: ['Livres et auteurs, de l’Afrique au monde', 'Books and authors, from Africa to the world'] },
  { id: 'ballon',    n: '06', grp: 'sport',   room: 'trophees', ic: 'ball',    col: '#ffc999', t: ['Ballon d’Or', 'Ballon d’Or'],              s: ['Les lauréats de 1956 à 2026', 'Winners from 1956 to 2026'] },
  { id: 'mondial',   n: '07', grp: 'sport',   room: 'gym',      ic: 'cup',     col: '#a7e8bd', t: ['Coupe du monde FIFA', 'FIFA World Cup'],            s: ['Vainqueurs, finales et buteurs, jusqu’en 2026', 'Winners, finals and scorers, up to 2026'] },
  { id: 'jo',        n: '08', grp: 'sport',   room: 'gym',      ic: 'rings',   col: '#a9d4ff', t: ['Jeux olympiques', 'Olympic Games'],                 s: ['Villes hôtes, été et hiver', 'Host cities, summer and winter'] },
  { id: 'sportifs',  n: '09', grp: 'sport',   room: 'gym',      ic: 'medal',   col: '#ffb3c1', t: ['Grands sportifs', 'Sports legends'],                s: ['Records et palmarès par discipline', 'Records and honours by discipline'] },
  { id: 'nba',       n: '10', grp: 'sport',   room: 'gym',      ic: 'hoop',    col: '#ffc999', t: ['NBA', 'NBA'],                                       s: ['Champions, MVP et records', 'Champions, MVPs and records'] },
  { id: 'inventions',n: '11', grp: 'culture', room: 'labo',     ic: 'bulb',    col: '#a7e8bd', t: ['Inventions et inventeurs', 'Inventions and inventors'], s: ['Ce qui a changé le monde', 'What changed the world'] },
  { id: 'geo',       n: '12', grp: 'monde',   room: 'cartes',   ic: 'peak',    col: '#ffc999', t: ['Géographie physique', 'Physical geography'],        s: ['Sommets, fleuves, lacs, déserts', 'Peaks, rivers, lakes, deserts'] },
  { id: 'orgs',      n: '13', grp: 'monde',   room: 'nations',  ic: 'hall',    col: '#a9d4ff', t: ['Organisations internationales', 'International organisations'], s: ['Sigles, sièges et missions', 'Acronyms, headquarters and missions'] },
  { id: 'guerres',   n: '14', grp: 'monde',   room: 'cartes',   ic: 'shield',  col: '#ffb3c1', t: ['Guerres et conflits', 'Wars and conflicts'],        s: ['Dates, traités et tournants de l’histoire', 'Dates, treaties and turning points'] },
  { id: 'unesco',    n: '15', grp: 'monde',   room: 'nations',  ic: 'arch',    col: '#a7e8bd', t: ['Patrimoine mondial', 'World Heritage'],             s: ['Les sites classés par l’UNESCO', 'UNESCO-listed sites'] }
];

const BANK = {
  /* ---------- 01 PAYS ---------- */
  pays: { items: [
    Q('Quelle est la capitale officielle du Bénin ?', 'What is the official capital of Benin?', 'Porto-Novo', ['Cotonou', 'Abomey', 'Parakou'],
      'Cotonou est le centre économique du pays, mais la capitale officielle est Porto-Novo.', 'Cotonou is the economic hub, but the official capital is Porto-Novo.'),
    Q('Quelle est la capitale officielle de la Côte d’Ivoire ?', 'What is the official capital of Côte d’Ivoire?', 'Yamoussoukro', ['Abidjan', 'Bouaké', 'Korhogo'],
      'Abidjan est la capitale économique, Yamoussoukro la capitale officielle.', 'Abidjan is the economic capital, Yamoussoukro the official one.'),
    Q('Quelle est la capitale du Nigéria ?', 'What is the capital of Nigeria?', 'Abuja', ['Lagos', 'Kano', 'Port Harcourt'],
      'Lagos est la plus grande ville, mais la capitale est Abuja depuis 1991.', 'Lagos is the biggest city, but the capital has been Abuja since 1991.'),
    Q('Quelle est la capitale de l’Australie ?', 'What is the capital of Australia?', 'Canberra', ['Sydney', 'Melbourne', 'Perth'],
      'Sydney et Melbourne sont plus grandes, mais Canberra est la capitale.', 'Sydney and Melbourne are bigger, but Canberra is the capital.'),
    Q('Quelle est la capitale officielle de la Tanzanie ?', 'What is the official capital of Tanzania?', 'Dodoma', ['Dar es Salaam', 'Arusha', 'Zanzibar'],
      'Dar es Salaam reste la plus grande ville, Dodoma est la capitale officielle.', 'Dar es Salaam is still the biggest city, Dodoma is the official capital.'),
    Q('Quelle est la capitale officielle du Burundi ?', 'What is the official capital of Burundi?', 'Gitega', ['Bujumbura', 'Ngozi', 'Rumonge'],
      'Bujumbura reste la capitale économique, Gitega est la capitale officielle.', 'Bujumbura remains the economic capital, Gitega is the official one.'),
    Q('Quelle est la monnaie du Ghana ?', 'What is the currency of Ghana?', ['Le cedi', 'The cedi'], [['Le naira', 'The naira'], ['Le rand', 'The rand'], ['Le shilling', 'The shilling']],
      'Le naira est la monnaie du Nigéria voisin.', 'The naira is the currency of neighbouring Nigeria.'),
    Q('Quelle est la monnaie de l’Éthiopie ?', 'What is the currency of Ethiopia?', ['Le birr', 'The birr'], [['Le shilling', 'The shilling'], ['Le kwacha', 'The kwacha'], ['Le dinar', 'The dinar']],
      'Le birr est la monnaie de l’Éthiopie, siège de l’Union africaine.', 'The birr is the currency of Ethiopia, home of the African Union.'),
    Q('Qui fut le premier président du Ghana indépendant ?', 'Who was the first president of independent Ghana?', 'Kwame Nkrumah', ['Jomo Kenyatta', 'Julius Nyerere', 'Félix Houphouët-Boigny'],
      'Le Ghana est le premier pays d’Afrique subsaharienne à devenir indépendant, en 1957.', 'Ghana was the first sub-Saharan African country to become independent, in 1957.'),
    Q('Qui est président du Bénin depuis le 24 mai 2026 ?', 'Who has been president of Benin since 24 May 2026?', 'Romuald Wadagni', ['Patrice Talon', 'Boni Yayi', 'Mathieu Kérékou'],
      'Élu le 12 avril 2026 avec 94,27 % des voix, il succède à Patrice Talon, au pouvoir depuis 2016.', 'Elected on 12 April 2026 with 94.27% of the vote, he succeeds Patrice Talon, in power since 2016.', 'live'),
    Q('Qui préside la Bolivie depuis novembre 2025 ?', 'Who has been president of Bolivia since November 2025?', 'Rodrigo Paz', ['Luis Arce', 'Evo Morales', 'Jorge Quiroga'],
      'Investi le 8 novembre 2025, il succède à Luis Arce.', 'Sworn in on 8 November 2025, he succeeded Luis Arce.', 'maj'),
    Q('Qui est présidente du Pérou depuis le 28 juillet 2026 ?', 'Who has been president of Peru since 28 July 2026?', 'Keiko Fujimori', ['José Balcázar', 'Pedro Castillo', 'Dina Boluarte'],
      'Elle succède au président par intérim José Balcázar, après un second tour très serré.', 'She succeeded interim president José Balcázar after a very tight runoff.', 'live'),
    Q('Qui est Premier ministre du Royaume-Uni depuis juillet 2026 ?', 'Who has been UK Prime Minister since July 2026?', 'Andy Burnham', ['Keir Starmer', 'Boris Johnson', 'Rishi Sunak'],
      'Keir Starmer avait annoncé sa démission le 22 juin 2026.', 'Keir Starmer had announced his resignation on 22 June 2026.', 'live')
  ],
  pairs: [
    { l: ['Bénin', 'Benin'], r: 'Porto-Novo' }, { l: 'Côte d’Ivoire', r: 'Yamoussoukro' }, { l: ['Nigéria', 'Nigeria'], r: 'Abuja' },
    { l: ['Tanzanie', 'Tanzania'], r: 'Dodoma' }, { l: 'Burundi', r: 'Gitega' }, { l: ['Australie', 'Australia'], r: 'Canberra' }
  ] },


  /* ---------- 02 NOBEL ---------- */
  nobel: { items: [
    Q('Qui a reçu le tout premier prix Nobel de physique (1901) pour la découverte des rayons X ?', 'Who received the very first Nobel Prize in Physics (1901) for discovering X-rays?', 'Wilhelm Röntgen', ['Marie Curie', 'Henri Becquerel', 'Max Planck'],
      'Röntgen découvre les rayons X en 1895 et reçoit le premier Nobel de physique.', 'Röntgen discovered X-rays in 1895 and received the first Nobel Prize in Physics.'),
    Q('Marie Curie a reçu deux prix Nobel. Dans quelles disciplines ?', 'Marie Curie received two Nobel Prizes. In which fields?', ['Physique et chimie', 'Physics and chemistry'],
      [['Physique et médecine', 'Physics and medicine'], ['Chimie et paix', 'Chemistry and peace'], ['Médecine et chimie', 'Medicine and chemistry']],
      'Physique en 1903, chimie en 1911 : elle est la seule personne récompensée dans deux disciplines scientifiques différentes.', 'Physics in 1903, chemistry in 1911: she is the only person honoured in two different scientific fields.'),
    Q('Pour quelle découverte Albert Einstein a-t-il reçu le Nobel de physique 1921 ?', 'What discovery earned Albert Einstein the 1921 Nobel Prize in Physics?', ['L’effet photoélectrique', 'The photoelectric effect'],
      [['La relativité générale', 'General relativity'], ['La formule E = mc²', 'The formula E = mc²'], ['La radioactivité', 'Radioactivity']],
      'Le prix ne cite pas la relativité, jugée alors trop débattue.', 'The prize does not mention relativity, which was then still debated.'),
    Q('Qui est le premier Africain à recevoir le Nobel de littérature (1986) ?', 'Who was the first African to receive the Nobel Prize in Literature (1986)?', 'Wole Soyinka', ['Naguib Mahfouz', 'Chinua Achebe', 'Nadine Gordimer'],
      'Le Nigérian Wole Soyinka est suivi par l’Égyptien Naguib Mahfouz en 1988.', 'The Nigerian Wole Soyinka was followed by the Egyptian Naguib Mahfouz in 1988.'),
    Q('Quelle Kényane a reçu le Nobel de la paix en 2004 pour son action pour l’environnement ?', 'Which Kenyan woman received the 2004 Nobel Peace Prize for her environmental work?', 'Wangari Maathai', ['Ellen Johnson Sirleaf', 'Leymah Gbowee', 'Malala Yousafzai'],
      'Elle a fondé le Mouvement de la ceinture verte, qui a fait planter des millions d’arbres.', 'She founded the Green Belt Movement, which had millions of trees planted.'),
    Q('Quel duo a reçu le Nobel de chimie 2020 pour CRISPR-Cas9, les « ciseaux génétiques » ?', 'Which duo received the 2020 Nobel Prize in Chemistry for CRISPR-Cas9, the "genetic scissors"?', ['Emmanuelle Charpentier et Jennifer Doudna', 'Emmanuelle Charpentier and Jennifer Doudna'],
      [['Katalin Karikó et Drew Weissman', 'Katalin Karikó and Drew Weissman'], ['Marie Curie et Irène Joliot-Curie', 'Marie Curie and Irène Joliot-Curie'], ['Barbara McClintock et Dorothy Hodgkin', 'Barbara McClintock and Dorothy Hodgkin']],
      'Karikó et Weissman ont eu le Nobel de médecine 2023, pour l’ARN messager.', 'Karikó and Weissman won the 2023 Nobel Prize in Medicine, for messenger RNA.'),
    Q('Qui a reçu le Nobel de la paix en 2025 ?', 'Who received the 2025 Nobel Peace Prize?', 'María Corina Machado', ['Narges Mohammadi', 'Maria Ressa', 'Abiy Ahmed'],
      'L’opposante vénézuélienne est distinguée pour la défense des droits démocratiques.', 'The Venezuelan opposition leader was honoured for defending democratic rights.'),
    Q('Qui a reçu le Nobel de la paix en 2026 ?', 'Who received the 2026 Nobel Peace Prize?', 'Navi Pillay', ['Narges Mohammadi', 'María Corina Machado', 'Greta Thunberg'],
      'Juriste sud-africaine, distinguée pour son engagement en faveur du droit international et des droits humains.', 'A South African jurist, honoured for her commitment to international law and human rights.', 'maj'),
    Q('Qui a reçu le Nobel de littérature 2026 ?', 'Who received the 2026 Nobel Prize in Literature?', 'Anne Carson', ['Han Kang', 'László Krasznahorkai', 'Annie Ernaux'],
      'Poétesse canadienne. Han Kang (2024) et Krasznahorkai (2025) sont les deux lauréats précédents.', 'A Canadian poet. Han Kang (2024) and Krasznahorkai (2025) are the two previous laureates.', 'maj'),
    Q('Quel scientifique a reçu en 2026 le Nobel de physique pour l’observatoire de neutrinos IceCube ?', 'Which scientist received the 2026 Nobel Prize in Physics for the IceCube neutrino observatory?', 'Francis Halzen', ['Peter Higgs', 'Roger Penrose', 'Serge Haroche'],
      'IceCube utilise la glace du pôle Sud pour détecter des neutrinos venus du cosmos.', 'IceCube uses South Pole ice to detect neutrinos from the cosmos.', 'maj')
  ],
  chrono: [
    { t: ['Röntgen, rayons X (physique)', 'Röntgen, X-rays (physics)'], y: 1901 },
    { t: ['Marie Curie, 2e Nobel (chimie)', 'Marie Curie, 2nd Nobel (chemistry)'], y: 1911 },
    { t: ['Einstein, effet photoélectrique', 'Einstein, photoelectric effect'], y: 1921 },
    { t: ['Fleming, Chain et Florey, pénicilline', 'Fleming, Chain and Florey, penicillin'], y: 1945 },
    { t: ['Mandela et De Klerk (paix)', 'Mandela and De Klerk (peace)'], y: 1993 },
    { t: ['Charpentier et Doudna, CRISPR', 'Charpentier and Doudna, CRISPR'], y: 2020 },
    { t: ['Anne Carson (littérature)', 'Anne Carson (literature)'], y: 2026 }
  ] },

  /* ---------- 03 OSCARS ---------- */
  oscars: { items: [
    Q('Quel film a remporté l’Oscar du meilleur film en mars 2026 (98e cérémonie) ?', 'Which film won Best Picture in March 2026 (the 98th ceremony)?', 'One Battle After Another', ['Sinners', 'Hamnet', 'Anora'],
      'Réalisé par Paul Thomas Anderson, qui reçoit aussi l’Oscar du meilleur réalisateur.', 'Directed by Paul Thomas Anderson, who also won Best Director.', 'maj'),
    Q('Pour quel film Michael B. Jordan a-t-il reçu l’Oscar du meilleur acteur en 2026 ?', 'For which film did Michael B. Jordan win Best Actor in 2026?', 'Sinners', ['Creed', 'Black Panther', 'Fruitvale Station'],
      'C’est son premier Oscar.', 'It is his first Oscar.', 'maj'),
    Q('Quelle actrice a reçu l’Oscar de la meilleure actrice 2026 pour Hamnet ?', 'Which actress won Best Actress in 2026 for Hamnet?', 'Jessie Buckley', ['Emma Stone', 'Mikey Madison', 'Cate Blanchett'],
      'L’actrice irlandaise succède à Mikey Madison (Anora, 2025).', 'The Irish actress succeeds Mikey Madison (Anora, 2025).', 'maj'),
    Q('Quel film de James Cameron a remporté 11 Oscars, dont meilleur film, à la cérémonie de 1998 ?', 'Which James Cameron film won 11 Oscars, including Best Picture, at the 1998 ceremony?', 'Titanic', ['Gladiator', 'Avatar', 'Forrest Gump'],
      'Il égale Ben-Hur (1960) ; Le Retour du roi fera de même en 2004.', 'It tied Ben-Hur (1960); The Return of the King would do the same in 2004.'),
    Q('Quel acteur détient le record de 3 Oscars du meilleur acteur ?', 'Which actor holds the record of 3 Best Actor Oscars?', 'Daniel Day-Lewis', ['Tom Hanks', 'Jack Nicholson', 'Marlon Brando'],
      'My Left Foot, There Will Be Blood et Lincoln.', 'My Left Foot, There Will Be Blood and Lincoln.'),
    Q('Quelle actrice a reçu 4 Oscars de la meilleure actrice, un record ?', 'Which actress won 4 Best Actress Oscars, a record?', 'Katharine Hepburn', ['Meryl Streep', 'Frances McDormand', 'Ingrid Bergman'],
      'Frances McDormand en compte 3 dans cette catégorie.', 'Frances McDormand has 3 in this category.'),
    Q('Quel film sud-coréen a été en 2020 le premier film non anglophone Oscar du meilleur film ?', 'Which South Korean film was in 2020 the first non-English-language Best Picture winner?', 'Parasite', ['Oldboy', 'Memories of Murder', 'Burning'],
      'Réalisé par Bong Joon-ho.', 'Directed by Bong Joon-ho.'),
    Q('Qui est la première actrice afro-américaine à avoir reçu l’Oscar de la meilleure actrice (2002) ?', 'Who was the first African-American actress to win Best Actress (2002)?', 'Halle Berry', ['Whoopi Goldberg', 'Viola Davis', 'Lupita Nyong’o'],
      'Pour Monster’s Ball.', 'For Monster’s Ball.'),
    Q('Quel acteur a gagné en 2025 son 2e Oscar du meilleur acteur, pour The Brutalist ?', 'Which actor won his 2nd Best Actor Oscar in 2025, for The Brutalist?', 'Adrien Brody', ['Cillian Murphy', 'Timothée Chalamet', 'Rami Malek'],
      'Il avait gagné à 29 ans pour Le Pianiste, plus jeune lauréat de la catégorie.', 'He won at 29 for The Pianist, the youngest winner in the category.')
  ],
  chrono: [
    { t: 'Titanic', y: 1998, yl: ['cérémonie 1998', '1998 ceremony'] },
    { t: 'Gladiator', y: 2001, yl: ['cérémonie 2001', '2001 ceremony'] },
    { t: 'The Hurt Locker', y: 2010, yl: ['cérémonie 2010', '2010 ceremony'] },
    { t: 'Parasite', y: 2020, yl: ['cérémonie 2020', '2020 ceremony'] },
    { t: 'Oppenheimer', y: 2024, yl: ['cérémonie 2024', '2024 ceremony'] },
    { t: 'Anora', y: 2025, yl: ['cérémonie 2025', '2025 ceremony'] },
    { t: 'One Battle After Another', y: 2026, yl: ['cérémonie 2026', '2026 ceremony'] }
  ] },

  /* ---------- 04 PEINTURES ---------- */
  peintures: { items: [
    Q('Qui a peint La Joconde, exposée au Louvre ?', 'Who painted the Mona Lisa, shown at the Louvre?', ['Léonard de Vinci', 'Leonardo da Vinci'], [['Michel-Ange', 'Michelangelo'], 'Raphaël', 'Botticelli'],
      'Peinte entre environ 1503 et 1519.', 'Painted between about 1503 and 1519.'),
    Q('Qui a peint La Nuit étoilée (1889), conservée au MoMA de New York ?', 'Who painted The Starry Night (1889), kept at the MoMA in New York?', 'Vincent van Gogh', ['Claude Monet', 'Paul Cézanne', 'Edvard Munch'],
      'Il l’a peinte depuis sa chambre de l’asile de Saint-Rémy.', 'He painted it from his room at the Saint-Rémy asylum.'),
    Q('Quel peintre norvégien a peint Le Cri (1893) ?', 'Which Norwegian painter made The Scream (1893)?', 'Edvard Munch', ['Vincent van Gogh', 'Gustav Klimt', 'Paul Gauguin'],
      'Le tableau est conservé au Musée national d’Oslo.', 'The painting is kept at the National Museum in Oslo.'),
    Q('Quelle œuvre de Picasso (1937) évoque un bombardement pendant la guerre d’Espagne ?', 'Which Picasso work (1937) depicts a bombing during the Spanish Civil War?', 'Guernica', [['Les Demoiselles d’Avignon', 'Les Demoiselles d’Avignon'], ['Portrait de Dora Maar', 'Portrait of Dora Maar'], ['La Femme qui pleure', 'The Weeping Woman']],
      'Elle est conservée au musée Reina Sofía, à Madrid.', 'It is kept at the Reina Sofía museum in Madrid.'),
    Q('Quelle toile de Monet (1872) a donné son nom à l’impressionnisme ?', 'Which Monet painting (1872) gave impressionism its name?', ['Impression, soleil levant', 'Impression, Sunrise'], [['Les Nymphéas', 'Water Lilies'], ['Le Déjeuner sur l’herbe', 'Luncheon on the Grass'], ['La Liberté guidant le peuple', 'Liberty Leading the People']],
      'Elle est au musée Marmottan, à Paris.', 'It is at the Marmottan museum in Paris.'),
    Q('Qui a peint La Liberté guidant le peuple (1830) ?', 'Who painted Liberty Leading the People (1830)?', 'Eugène Delacroix', ['Théodore Géricault', 'Édouard Manet', 'Jean-François Millet'],
      'Elle est au musée du Louvre.', 'It is at the Louvre.'),
    Q('Quel peintre surréaliste a peint La Persistance de la mémoire (1931), aux montres molles ?', 'Which surrealist painted The Persistence of Memory (1931), with its soft watches?', 'Salvador Dalí', ['René Magritte', 'Pablo Picasso', 'Marcel Duchamp'],
      'Elle est conservée au MoMA, à New York.', 'It is kept at the MoMA in New York.'),
    Q('Où est conservée La Jeune Fille à la perle, de Vermeer ?', 'Where is Vermeer’s Girl with a Pearl Earring kept?', ['Mauritshuis, à La Haye', 'Mauritshuis, The Hague'], [['Rijksmuseum, à Amsterdam', 'Rijksmuseum, Amsterdam'], ['Musée du Louvre, à Paris', 'Louvre, Paris'], ['National Gallery, à Londres', 'National Gallery, London']],
      'Peinte vers 1665.', 'Painted around 1665.'),
    Q('Qui a peint La Trahison des images (1929), avec la phrase « Ceci n’est pas une pipe » ?', 'Who painted The Treachery of Images (1929), with the sentence "This is not a pipe"?', 'René Magritte', ['Salvador Dalí', 'Marc Chagall', 'Joan Miró'],
      'Elle est conservée au LACMA, à Los Angeles.', 'It is kept at LACMA in Los Angeles.')
  ],
  pairs: [
    { l: 'La Joconde', r: ['Léonard de Vinci', 'Leonardo da Vinci'] }, { l: ['Le Cri', 'The Scream'], r: 'Edvard Munch' }, { l: 'Guernica', r: 'Pablo Picasso' },
    { l: ['Les Nymphéas', 'Water Lilies'], r: 'Claude Monet' }, { l: ['La Ronde de nuit', 'The Night Watch'], r: 'Rembrandt' }, { l: ['Le Baiser', 'The Kiss'], r: 'Gustav Klimt' },
    { l: 'Las Meninas', r: ['Diego Vélasquez', 'Diego Velázquez'] }, { l: 'Nighthawks', r: 'Edward Hopper' }
  ],
  chrono: [
    { t: ['La Création d’Adam (Michel-Ange)', 'The Creation of Adam (Michelangelo)'], y: 1508 },
    { t: ['La Ronde de nuit (Rembrandt)', 'The Night Watch (Rembrandt)'], y: 1642 },
    { t: ['La Liberté guidant le peuple (Delacroix)', 'Liberty Leading the People (Delacroix)'], y: 1830 },
    { t: ['Impression, soleil levant (Monet)', 'Impression, Sunrise (Monet)'], y: 1872 },
    { t: ['Le Cri (Munch)', 'The Scream (Munch)'], y: 1893 },
    { t: ['Guernica (Picasso)', 'Guernica (Picasso)'], y: 1937 },
    { t: ['Campbell’s Soup Cans (Warhol)', 'Campbell’s Soup Cans (Warhol)'], y: 1962 }
  ] },

  /* ---------- 05 LITTERATURE ---------- */
  litt: { items: [
    Q('Qui a écrit Le Petit Prince (1943) ?', 'Who wrote The Little Prince (1943)?', 'Antoine de Saint-Exupéry', ['Jules Verne', 'Albert Camus', 'Victor Hugo'],
      'C’est l’un des livres les plus traduits au monde.', 'It is one of the most translated books in the world.'),
    Q('Qui est l’auteur des Misérables (1862) ?', 'Who wrote Les Misérables (1862)?', 'Victor Hugo', ['Émile Zola', 'Alexandre Dumas', 'Honoré de Balzac'],
      'Victor Hugo a aussi écrit Notre-Dame de Paris (1831).', 'Victor Hugo also wrote The Hunchback of Notre-Dame (1831).'),
    Q('Quel écrivain nigérian a publié Things Fall Apart (Le Monde s’effondre) en 1958 ?', 'Which Nigerian writer published Things Fall Apart in 1958?', 'Chinua Achebe', ['Wole Soyinka', 'Ousmane Sembène', 'Camara Laye'],
      'C’est l’un des romans africains les plus lus au monde.', 'It is one of the most widely read African novels in the world.'),
    Q('Qui a écrit Une si longue lettre (1979) ?', 'Who wrote So Long a Letter (1979)?', 'Mariama Bâ', ['Aminata Sow Fall', 'Calixthe Beyala', 'Maryse Condé'],
      'Écrivaine sénégalaise, elle y raconte la vie d’une veuve sous forme de lettre.', 'The Senegalese writer tells a widow’s story in the form of a letter.'),
    Q('Quel écrivain guinéen a publié L’Enfant noir (1953) ?', 'Which Guinean writer published The Dark Child (1953)?', 'Camara Laye', ['Ahmadou Kourouma', 'Ousmane Sembène', 'Cheikh Hamidou Kane'],
      'Un récit d’enfance en Guinée.', 'A childhood memoir set in Guinea.'),
    Q('Qui a écrit 1984 (1949), roman sur la surveillance de masse ?', 'Who wrote 1984 (1949), a novel about mass surveillance?', 'George Orwell', ['Aldous Huxley', 'Ray Bradbury', 'H. G. Wells'],
      'Orwell a aussi écrit La Ferme des animaux (1945).', 'Orwell also wrote Animal Farm (1945).'),
    Q('Quel écrivain colombien a publié Cent ans de solitude (1967) ?', 'Which Colombian writer published One Hundred Years of Solitude (1967)?', 'Gabriel García Márquez', ['Mario Vargas Llosa', 'Pablo Neruda', 'Jorge Luis Borges'],
      'Il a reçu le Nobel de littérature en 1982.', 'He received the Nobel Prize in Literature in 1982.'),
    Q('Qui a écrit Les Bouts de bois de Dieu (1960) ?', 'Who wrote God’s Bits of Wood (1960)?', 'Ousmane Sembène', ['Chinua Achebe', 'Camara Laye', 'Mongo Beti'],
      'Écrivain et cinéaste sénégalais.', 'Senegalese writer and filmmaker.'),
    Q('Qui a écrit Crime et Châtiment (1866) ?', 'Who wrote Crime and Punishment (1866)?', ['Fiodor Dostoïevski', 'Fyodor Dostoevsky'], [['Léon Tolstoï', 'Leo Tolstoy'], ['Anton Tchekhov', 'Anton Chekhov'], ['Ivan Tourgueniev', 'Ivan Turgenev']],
      'Tolstoï a écrit Guerre et Paix (1869).', 'Tolstoy wrote War and Peace (1869).')
  ],
  pairs: [
    { l: ['Le Petit Prince', 'The Little Prince'], r: 'Antoine de Saint-Exupéry' }, { l: ['Les Misérables', 'Les Misérables'], r: 'Victor Hugo' }, { l: 'Madame Bovary', r: 'Gustave Flaubert' },
    { l: 'Germinal', r: 'Émile Zola' }, { l: 'Candide', r: 'Voltaire' }, { l: 'Frankenstein', r: 'Mary Shelley' }, { l: 'Moby Dick', r: 'Herman Melville' }, { l: ['L’Étranger', 'The Stranger'], r: 'Albert Camus' }
  ],
  chrono: [
    { t: 'Don Quichotte', y: 1605 }, { t: 'Candide', y: 1759 }, { t: 'Frankenstein', y: 1818 },
    { t: ['Les Misérables', 'Les Misérables'], y: 1862 }, { t: ['L’Étranger', 'The Stranger'], y: 1942 }, { t: '1984', y: 1949 }
  ] },

  /* ---------- 06 BALLON D'OR ---------- */
  ballon: { items: [
    Q('Qui détient le record de Ballons d’Or masculins ?', 'Who holds the record for men’s Ballon d’Or awards?', 'Lionel Messi', ['Cristiano Ronaldo', 'Michel Platini', 'Johan Cruyff'],
      'Messi en compte 8 ; Cristiano Ronaldo 5.', 'Messi has 8; Cristiano Ronaldo has 5.'),
    Q('Qui a remporté le tout premier Ballon d’Or, en 1956 ?', 'Who won the very first Ballon d’Or, in 1956?', 'Stanley Matthews', ['Alfredo Di Stéfano', 'Raymond Kopa', 'Lev Yachine'],
      'L’Anglais de Blackpool avait 41 ans.', 'The Englishman from Blackpool was 41.'),
    Q('Qui est le premier Africain à avoir reçu le Ballon d’Or (1995) ?', 'Who was the first African to win the Ballon d’Or (1995)?', 'George Weah', ['Samuel Eto’o', 'Didier Drogba', 'Abedi Pelé'],
      'Le Libérien jouait à l’AC Milan.', 'The Liberian played for AC Milan.'),
    Q('Quel gardien de but est le seul à avoir reçu le Ballon d’Or (1963) ?', 'Which goalkeeper is the only one to have won the Ballon d’Or (1963)?', 'Lev Yachine', ['Gianluigi Buffon', 'Oliver Kahn', 'Manuel Neuer'],
      'Il jouait pour le Dynamo Moscou.', 'He played for Dynamo Moscow.'),
    Q('Qui a remporté le Ballon d’Or 2025 ?', 'Who won the 2025 Ballon d’Or?', 'Ousmane Dembélé', ['Lamine Yamal', 'Kylian Mbappé', 'Raphinha'],
      'Il jouait au Paris Saint-Germain.', 'He played for Paris Saint-Germain.'),
    Q('Qui a remporté le Ballon d’Or 2026, remis à Londres le 26 octobre ?', 'Who won the 2026 Ballon d’Or, presented in London on 26 October?', 'Harry Kane', ['Kylian Mbappé', 'Lamine Yamal', 'Ousmane Dembélé'],
      'L’attaquant du Bayern Munich devance Kylian Mbappé de 28 points.', 'The Bayern Munich striker edged Kylian Mbappé by 28 points.', 'maj'),
    Q('En quelle année le Ballon d’Or n’a-t-il pas été décerné, à cause de la pandémie ?', 'In which year was the Ballon d’Or not awarded because of the pandemic?', '2020', ['2019', '2021', '2018'],
      'Lionel Messi a gagné en 2019, puis en 2021.', 'Lionel Messi won in 2019, then in 2021.'),
    Q('Quel Français a gagné trois Ballons d’Or consécutifs (1983, 1984, 1985) ?', 'Which Frenchman won three consecutive Ballons d’Or (1983, 1984, 1985)?', 'Michel Platini', ['Zinedine Zidane', 'Raymond Kopa', 'Jean-Pierre Papin'],
      'Il jouait à la Juventus.', 'He played for Juventus.')
  ],
  chrono: [
    { t: ['Stanley Matthews, premier lauréat', 'Stanley Matthews, first winner'], y: 1956 },
    { t: ['George Weah, premier Africain', 'George Weah, first African'], y: 1995 },
    { t: 'Zinedine Zidane', y: 1998 }, { t: 'Ronaldinho', y: 2005 }, { t: ['Luka Modrić', 'Luka Modrić'], y: 2018 },
    { t: ['Ousmane Dembélé', 'Ousmane Dembélé'], y: 2025 }, { t: 'Harry Kane', y: 2026 }
  ] },

  /* ---------- 07 COUPE DU MONDE ---------- */
  mondial: { items: [
    Q('Qui a gagné la Coupe du monde 2026 ?', 'Who won the 2026 World Cup?', ['L’Espagne', 'Spain'], [['L’Argentine', 'Argentina'], ['L’Angleterre', 'England'], ['La France', 'France']],
      '1-0 après prolongation contre l’Argentine, le 19 juillet 2026 au MetLife Stadium, but de Ferran Torres.', '1-0 after extra time against Argentina on 19 July 2026 at MetLife Stadium, goal by Ferran Torres.', 'maj'),
    Q('Quels pays ont organisé ensemble la Coupe du monde 2026 ?', 'Which countries co-hosted the 2026 World Cup?', ['Canada, États-Unis et Mexique', 'Canada, United States and Mexico'],
      [['États-Unis, Mexique et Costa Rica', 'United States, Mexico and Costa Rica'], ['Espagne, Portugal et Maroc', 'Spain, Portugal and Morocco'], ['Argentine, Uruguay et Paraguay', 'Argentina, Uruguay and Paraguay']],
      'Première édition à trois pays hôtes et à 48 équipes.', 'First edition with three host countries and 48 teams.', 'maj'),
    Q('Qui a reçu le Soulier d’or de la Coupe du monde 2026 ?', 'Who won the 2026 World Cup Golden Boot?', 'Kylian Mbappé', ['Lionel Messi', 'Erling Haaland', 'Harry Kane'],
      '10 buts. Avec 22 buts au total, il devient le meilleur buteur de l’histoire du Mondial.', '10 goals. With 22 in total, he becomes the all-time World Cup top scorer.', 'maj'),
    Q('Qui a gagné la Coupe du monde 2022 au Qatar ?', 'Who won the 2022 World Cup in Qatar?', ['L’Argentine', 'Argentina'], [['La France', 'France'], ['La Croatie', 'Croatia'], ['Le Maroc', 'Morocco']],
      '3-3, puis 4-2 aux tirs au but contre la France.', '3-3, then 4-2 on penalties against France.'),
    Q('Quel pays a gagné le plus de Coupes du monde ?', 'Which country has won the most World Cups?', ['Le Brésil (5)', 'Brazil (5)'], [['L’Allemagne (4)', 'Germany (4)'], ['L’Italie (4)', 'Italy (4)'], ['L’Argentine (3)', 'Argentina (3)']],
      'Le Brésil a gagné en 1958, 1962, 1970, 1994 et 2002.', 'Brazil won in 1958, 1962, 1970, 1994 and 2002.'),
    Q('Qui a marqué 13 buts en une seule Coupe du monde (1958), un record jamais battu ?', 'Who scored 13 goals in a single World Cup (1958), a record never beaten?', 'Just Fontaine', ['Gerd Müller', 'Pelé', 'Miroslav Klose'],
      'L’attaquant français a marqué 13 buts en 6 matchs.', 'The French striker scored 13 goals in 6 games.'),
    Q('Quel pays a organisé et gagné la toute première Coupe du monde, en 1930 ?', 'Which country hosted and won the very first World Cup, in 1930?', ['L’Uruguay', 'Uruguay'], [['Le Brésil', 'Brazil'], ['L’Argentine', 'Argentina'], ['L’Italie', 'Italy']],
      'Finale 4-2 contre l’Argentine, à Montevideo.', 'The final was 4-2 against Argentina, in Montevideo.'),
    Q('Quel pays n’a gagné qu’une Coupe du monde, en 1966, à domicile ?', 'Which country won a single World Cup, in 1966, at home?', ['L’Angleterre', 'England'], [['Les Pays-Bas', 'The Netherlands'], ['La Hongrie', 'Hungary'], ['Le Portugal', 'Portugal']],
      '4-2 après prolongation contre l’Allemagne de l’Ouest.', '4-2 after extra time against West Germany.')
  ],
  chrono: [
    { t: ['L’Uruguay, premier champion', 'Uruguay, first champion'], y: 1930 }, { t: ['L’Angleterre gagne à domicile', 'England win at home'], y: 1966 },
    { t: ['La France gagne à Paris', 'France win in Paris'], y: 1998 }, { t: ['L’Espagne, premier titre', 'Spain, first title'], y: 2010 },
    { t: ['L’Argentine gagne au Qatar', 'Argentina win in Qatar'], y: 2022 }, { t: ['L’Espagne, deuxième titre', 'Spain, second title'], y: 2026 }
  ],
  nums: [ { title: ['Titres de champion du monde', 'World Cup titles'], unit: ['titres', 'titles'], prompt: ['Lequel a le plus de titres ?', 'Which has more titles?'], items: [
    { n: ['Brésil', 'Brazil'], v: 5 }, { n: ['Allemagne', 'Germany'], v: 4 }, { n: ['Italie', 'Italy'], v: 4 }, { n: ['Argentine', 'Argentina'], v: 3 },
    { n: 'France', v: 2 }, { n: 'Uruguay', v: 2 }, { n: ['Espagne', 'Spain'], v: 2 }, { n: ['Angleterre', 'England'], v: 1 } ] } ] },

  /* ---------- 08 JEUX OLYMPIQUES ---------- */
  jo: { items: [
    Q('Dans quelle ville ont eu lieu les premiers Jeux olympiques modernes, en 1896 ?', 'In which city were the first modern Olympic Games held, in 1896?', ['Athènes', 'Athens'], ['Paris', ['Londres', 'London'], ['Rome', 'Rome']],
      'Le baron Pierre de Coubertin est à l’origine de leur renaissance.', 'Baron Pierre de Coubertin was behind their revival.'),
    Q('Quelle ville accueille les Jeux olympiques d’été de 2028 ?', 'Which city hosts the 2028 Summer Olympics?', 'Los Angeles', ['Brisbane', 'Paris', 'Tokyo'],
      'Brisbane suit en 2032.', 'Brisbane follows in 2032.'),
    Q('Quelle ville a accueilli les Jeux d’été en 1900, en 1924 et en 2024 ?', 'Which city hosted the Summer Games in 1900, 1924 and 2024?', 'Paris', [['Londres', 'London'], 'Los Angeles', ['Athènes', 'Athens']],
      'Londres les a eus en 1908, 1948 et 2012 ; Los Angeles en 1932, 1984 et 2028.', 'London hosted in 1908, 1948 and 2012; Los Angeles in 1932, 1984 and 2028.'),
    Q('Où se sont déroulés les Jeux olympiques d’hiver de 2026 ?', 'Where were the 2026 Winter Olympics held?', ['Milan et Cortina d’Ampezzo (Italie)', 'Milan and Cortina d’Ampezzo (Italy)'],
      [['Pékin (Chine)', 'Beijing (China)'], ['Salt Lake City (États-Unis)', 'Salt Lake City (United States)'], ['Sotchi (Russie)', 'Sochi (Russia)']],
      'Les Alpes françaises accueilleront ceux de 2030, Salt Lake City ceux de 2034.', 'The French Alps will host 2030, Salt Lake City 2034.'),
    Q('Quel continent n’a encore jamais accueilli les Jeux olympiques, d’été ou d’hiver ?', 'Which continent has never hosted the Olympic Games, summer or winter?', ['L’Afrique', 'Africa'], [['L’Asie', 'Asia'], ['L’Amérique du Sud', 'South America'], ['L’Océanie', 'Oceania']],
      'Rio de Janeiro (2016) a accueilli les premiers Jeux en Amérique du Sud.', 'Rio de Janeiro (2016) hosted the first Games in South America.'),
    Q('Quelle ville a accueilli en 2016 les premiers Jeux d’été d’Amérique du Sud ?', 'Which city hosted the first South American Summer Games in 2016?', 'Rio de Janeiro', ['Buenos Aires', 'São Paulo', 'Lima'],
      'Le Brésil a aussi accueilli la Coupe du monde 2014.', 'Brazil also hosted the 2014 World Cup.'),
    Q('Quelle ville a accueilli les Jeux « de 2020 », finalement tenus en 2021 ?', 'Which city hosted the "2020" Games, finally held in 2021?', ['Tokyo', 'Tokyo'], [['Pékin', 'Beijing'], ['Séoul', 'Seoul'], ['Sydney', 'Sydney']],
      'Ils ont été reportés d’un an à cause de la pandémie.', 'They were postponed by a year because of the pandemic.')
  ],
  pairs: [
    { l: ['Athènes', 'Athens'], r: '1896' }, { l: 'Berlin', r: '1936' }, { l: 'Tokyo', r: '1964' }, { l: ['Moscou', 'Moscow'], r: '1980' }, { l: ['Séoul', 'Seoul'], r: '1988' }, { l: ['Pékin', 'Beijing'], r: '2008' }
  ],
  chrono: [
    { t: ['Athènes', 'Athens'], y: 1896 }, { t: ['Paris (2e fois)', 'Paris (2nd time)'], y: 1924 }, { t: 'Berlin', y: 1936 }, { t: ['Tokyo (1re fois)', 'Tokyo (1st time)'], y: 1964 },
    { t: ['Los Angeles (2e fois)', 'Los Angeles (2nd time)'], y: 1984 }, { t: ['Pékin', 'Beijing'], y: 2008 }, { t: 'Rio de Janeiro', y: 2016 }
  ] },

  /* ---------- 09 SPORTIFS ---------- */
  sportifs: { items: [
    Q('Combien de médailles olympiques Michael Phelps a-t-il remportées, un record ?', 'How many Olympic medals did Michael Phelps win, a record?', '28', ['23', '18', '32'],
      'Dont 23 en or.', 'Of which 23 were gold.'),
    Q('Quel sprinteur détient les records du monde du 100 m (9"58) et du 200 m (19"19) ?', 'Which sprinter holds the 100 m (9.58) and 200 m (19.19) world records?', 'Usain Bolt', ['Carl Lewis', 'Justin Gatlin', 'Yohan Blake'],
      'Le Jamaïcain compte 8 titres olympiques.', 'The Jamaican has 8 Olympic titles.'),
    Q('Combien de titres du Grand Chelem Novak Djokovic a-t-il remportés ?', 'How many Grand Slam titles has Novak Djokovic won?', '24', ['22', '23', '25'],
      'C’est le record masculin. Il n’a gagné aucun tournoi du Grand Chelem en 2026.', 'It is the men’s record. He won no Grand Slam in 2026.'),
    Q('Combien de Tours de France Tadej Pogačar a-t-il gagnés après l’édition 2026 ?', 'How many Tours de France has Tadej Pogačar won after the 2026 edition?', '5', ['3', '4', '6'],
      '2020, 2021, 2024, 2025 et 2026 : il égale le record de victoires.', '2020, 2021, 2024, 2025 and 2026: he ties the record.', 'maj'),
    Q('Qui détient le record de victoires en Coupe du monde de ski alpin ?', 'Who holds the record for alpine skiing World Cup wins?', 'Mikaela Shiffrin', ['Ingemar Stenmark', 'Marcel Hirscher', 'Lindsey Vonn'],
      '110 victoires en mars 2026, contre 86 pour Ingemar Stenmark.', '110 wins in March 2026, against 86 for Ingemar Stenmark.', 'maj'),
    Q('Qui a couru un marathon en moins de 2 h (1 h 59 min 40 s, Vienne 2019), hors homologation ?', 'Who ran a marathon in under 2 hours (1:59:40, Vienna 2019), unofficially?', 'Eliud Kipchoge', ['Kelvin Kiptum', 'Haile Gebrselassie', 'Mo Farah'],
      'Le Kényan est aussi double champion olympique du marathon.', 'The Kenyan is also a two-time Olympic marathon champion.'),
    Q('Combien de médailles olympiques Simone Biles a-t-elle gagnées après Paris 2024 ?', 'How many Olympic medals has Simone Biles won after Paris 2024?', '11', ['7', '9', '14'],
      'Dont 7 en or. Avec les Mondiaux, la gymnaste dépasse 40 médailles.', 'Of which 7 gold. Counting Worlds, the gymnast tops 40 medals.', 'maj'),
    Q('Quel judoka français a 3 titres olympiques individuels et 2 par équipes mixtes ?', 'Which French judoka has 3 individual Olympic titles and 2 mixed-team ones?', 'Teddy Riner', ['David Douillet', 'Clarisse Agbégnénou', 'Cyrille Maret'],
      'Titres individuels en 2012, 2016 et 2024 : 5 médailles d’or olympiques au total.', 'Individual titles in 2012, 2016 and 2024: 5 Olympic gold medals in total.'),
    Q('Quelle nageuse artistique détient le record de 7 titres olympiques ?', 'Which artistic swimmer holds the record of 7 Olympic titles?', 'Svetlana Romashina', ['Anastasia Davydova', 'Natalia Ishchenko', 'Virginie Dedieu'],
      'Davydova et Ishchenko en comptent 5.', 'Davydova and Ishchenko have 5.', 'maj'),
    Q('Combien de titres du Grand Chelem Serena Williams a-t-elle remportés ?', 'How many Grand Slam titles did Serena Williams win?', '23', ['20', '22', '24'],
      'Steffi Graf en a 22.', 'Steffi Graf has 22.')
  ],
  nums: [
    { title: ['Médailles olympiques', 'Olympic medals'], unit: ['médailles', 'medals'], prompt: ['Qui a le plus de médailles olympiques ?', 'Who has more Olympic medals?'], items: [
      { n: 'Michael Phelps', v: 28 }, { n: 'Larisa Latynina', v: 18 }, { n: 'Katie Ledecky', v: 14 }, { n: 'Simone Biles', v: 11 }, { n: 'Teddy Riner', v: 7 } ] },
    { title: ['Titres du Grand Chelem', 'Grand Slam titles'], unit: ['titres', 'titles'], prompt: ['Qui a le plus de titres du Grand Chelem ?', 'Who has more Grand Slam titles?'], items: [
      { n: 'Novak Djokovic', v: 24 }, { n: 'Serena Williams', v: 23 }, { n: 'Rafael Nadal', v: 22 }, { n: 'Roger Federer', v: 20 }, { n: 'Martina Navratilova', v: 18 } ] }
  ] },

  /* ---------- 10 NBA ---------- */
  nba: { items: [
    Q('Quelle équipe a gagné le titre NBA en juin 2026 ?', 'Which team won the NBA title in June 2026?', 'New York Knicks', ['San Antonio Spurs', 'Oklahoma City Thunder', 'Boston Celtics'],
      '4-1 contre les Spurs, premier titre des Knicks depuis 1973 : ils comptent maintenant 3 titres.', '4-1 against the Spurs, the Knicks’ first title since 1973: they now have 3.', 'maj'),
    Q('Qui a été élu MVP des Finales NBA 2026 ?', 'Who was named 2026 NBA Finals MVP?', 'Jalen Brunson', ['Victor Wembanyama', 'Shai Gilgeous-Alexander', 'Karl-Anthony Towns'],
      '32,6 points de moyenne pendant la finale.', '32.6 points per game in the Finals.', 'maj'),
    Q('Qui a été élu MVP de la saison régulière NBA 2025-26 ?', 'Who was named 2025-26 NBA regular-season MVP?', 'Shai Gilgeous-Alexander', ['Nikola Jokić', 'Victor Wembanyama', 'Luka Dončić'],
      'Son deuxième MVP d’affilée ; Jokić finit 2e et Wembanyama 3e.', 'His second straight MVP; Jokić finished 2nd and Wembanyama 3rd.', 'maj'),
    Q('Quelle franchise a remporté le plus de titres NBA ?', 'Which franchise has won the most NBA titles?', 'Boston Celtics', ['Los Angeles Lakers', 'Chicago Bulls', 'Golden State Warriors'],
      'Boston compte 18 titres, les Lakers 17.', 'Boston has 18 titles, the Lakers 17.'),
    Q('Qui a marqué 100 points dans un match NBA, en 1962 ?', 'Who scored 100 points in an NBA game, in 1962?', 'Wilt Chamberlain', ['Kobe Bryant', 'Michael Jordan', 'Bam Adebayo'],
      'Deuxième total de l’histoire : Bam Adebayo, 83 points, le 10 mars 2026.', 'Second-highest total ever: Bam Adebayo, 83 points, on 10 March 2026.'),
    Q('Qui est le meilleur marqueur de l’histoire de la NBA en saison régulière ?', 'Who is the NBA all-time regular-season scoring leader?', 'LeBron James', ['Kareem Abdul-Jabbar', 'Karl Malone', 'Michael Jordan'],
      'Plus de 43 000 points, contre 38 387 pour Kareem Abdul-Jabbar.', 'More than 43,000 points, against 38,387 for Kareem Abdul-Jabbar.'),
    Q('Qui a été le premier joueur à marquer 4 000 tirs à 3 points en carrière (mars 2025) ?', 'Who was the first player to make 4,000 career three-pointers (March 2025)?', 'Stephen Curry', ['Ray Allen', 'Klay Thompson', 'James Harden'],
      'Il a dépassé le record de Ray Allen en décembre 2021.', 'He passed Ray Allen’s record in December 2021.'),
    Q('Quelle franchise a gagné son seul titre en 1958, sous le nom de St. Louis Hawks ?', 'Which franchise won its only title in 1958, as the St. Louis Hawks?', 'Atlanta Hawks', ['Sacramento Kings', 'Washington Wizards', 'Philadelphia 76ers'],
      'La franchise a déménagé à Atlanta en 1968.', 'The franchise moved to Atlanta in 1968.', 'maj'),
    Q('Combien de titres NBA Michael Jordan a-t-il gagnés avec les Bulls ?', 'How many NBA titles did Michael Jordan win with the Bulls?', '6', ['5', '7', '8'],
      '6 finales jouées, 6 titres, 6 fois MVP des Finales.', '6 Finals played, 6 titles, 6 Finals MVPs.'),
    Q('Quelle équipe a battu les Pacers en 7 matchs pour le titre NBA 2025 ?', 'Which team beat the Pacers in 7 games for the 2025 NBA title?', 'Oklahoma City Thunder', ['Boston Celtics', 'New York Knicks', 'Denver Nuggets'],
      'Shai Gilgeous-Alexander est élu MVP des Finales.', 'Shai Gilgeous-Alexander was named Finals MVP.')
  ],
  chrono: [
    { t: ['Wilt Chamberlain marque 100 points', 'Wilt Chamberlain scores 100 points'], y: 1962 }, { t: ['Premier titre des Bulls de Jordan', 'First title for Jordan’s Bulls'], y: 1991 },
    { t: ['Premier titre des Spurs', 'First title for the Spurs'], y: 1999 }, { t: ['Premier titre du Heat', 'First title for the Heat'], y: 2006 },
    { t: ['Premier titre des Raptors', 'First title for the Raptors'], y: 2019 }, { t: ['Premier titre d’Oklahoma City', 'First title for Oklahoma City'], y: 2025 },
    { t: ['Les Knicks champions', 'The Knicks are champions'], y: 2026 }
  ],
  nums: [ { title: ['Titres NBA', 'NBA titles'], unit: ['titres', 'titles'], prompt: ['Quelle équipe a le plus de titres ?', 'Which team has more titles?'], items: [
    { n: 'Boston Celtics', v: 18 }, { n: 'Los Angeles Lakers', v: 17 }, { n: 'Golden State Warriors', v: 7 }, { n: 'Chicago Bulls', v: 6 }, { n: 'San Antonio Spurs', v: 5 },
    { n: 'Miami Heat', v: 3 }, { n: 'New York Knicks', v: 3 }, { n: 'Milwaukee Bucks', v: 2 }, { n: 'Atlanta Hawks', v: 1 } ] } ] },

  /* ---------- 11 INVENTIONS ---------- */
  inventions: { items: [
    Q('Qui a inventé l’imprimerie à caractères mobiles, vers 1450 ?', 'Who invented movable-type printing, around 1450?', 'Johannes Gutenberg', ['Léonard de Vinci', 'Galilée', 'Louis Pasteur'],
      'Elle a bouleversé la diffusion du savoir en Europe.', 'It transformed the spread of knowledge in Europe.'),
    Q('Qui a déposé le brevet du téléphone en 1876 ?', 'Who patented the telephone in 1876?', 'Alexander Graham Bell', ['Thomas Edison', 'Samuel Morse', 'Guglielmo Marconi'],
      'Morse avait inventé le télégraphe électrique, en 1837.', 'Morse had invented the electric telegraph, in 1837.'),
    Q('Qui a découvert la pénicilline, premier antibiotique, en 1928 ?', 'Who discovered penicillin, the first antibiotic, in 1928?', 'Alexander Fleming', ['Louis Pasteur', 'Robert Koch', 'Edward Jenner'],
      'Fleming, Chain et Florey reçoivent le Nobel de médecine en 1945.', 'Fleming, Chain and Florey received the Nobel Prize in Medicine in 1945.'),
    Q('Quels frères ont réalisé le premier vol motorisé à Kitty Hawk, en 1903 ?', 'Which brothers made the first powered flight at Kitty Hawk, in 1903?', ['Les frères Wright', 'The Wright brothers'], [['Les frères Montgolfier', 'The Montgolfier brothers'], ['Les frères Lumière', 'The Lumière brothers'], ['Les frères Michelin', 'The Michelin brothers']],
      'Orville et Wilbur Wright, aux États-Unis.', 'Orville and Wilbur Wright, in the United States.'),
    Q('Qui a inventé le World Wide Web, au CERN, en 1989 ?', 'Who invented the World Wide Web, at CERN, in 1989?', 'Tim Berners-Lee', ['Bill Gates', 'Steve Jobs', 'Vint Cerf'],
      'Le Web n’est pas l’internet : il fonctionne sur ce réseau.', 'The Web is not the internet: it runs on that network.'),
    Q('Quels frères ont présenté le cinématographe en 1895 ?', 'Which brothers presented the cinématographe in 1895?', ['Les frères Lumière', 'The Lumière brothers'], [['Les frères Wright', 'The Wright brothers'], ['Les frères Pathé', 'The Pathé brothers'], ['Les frères Grimm', 'The Brothers Grimm']],
      'Premier film public : La Sortie de l’usine Lumière à Lyon.', 'First public film: Workers Leaving the Lumière Factory in Lyon.'),
    Q('Quel est le premier satellite artificiel de l’histoire (1957) ?', 'What is the first artificial satellite in history (1957)?', 'Spoutnik 1', ['Explorer 1', 'Vostok 1', 'Apollo 11'],
      'Lancé par l’URSS, il ouvre l’ère spatiale.', 'Launched by the USSR, it opened the space age.'),
    Q('Qui a mis au point le vaccin contre la variole, en 1796 ?', 'Who developed the smallpox vaccine, in 1796?', 'Edward Jenner', ['Louis Pasteur', 'Robert Koch', 'Alexander Fleming'],
      'Il est considéré comme le fondateur de l’immunologie.', 'He is regarded as the founder of immunology.'),
    Q('Quelle invention de 1971 (l’Intel 4004) a placé un processeur sur une seule puce ?', 'Which 1971 invention (the Intel 4004) put a processor on a single chip?', ['Le microprocesseur', 'The microprocessor'], [['Le transistor', 'The transistor'], ['Le circuit intégré', 'The integrated circuit'], ['Le laser', 'The laser']],
      'Le transistor date de 1947, le circuit intégré de 1958, le laser de 1960.', 'The transistor dates from 1947, the integrated circuit from 1958, the laser from 1960.')
  ],
  pairs: [
    { l: ['Imprimerie', 'Printing press'], r: 'Gutenberg' }, { l: ['Téléphone', 'Telephone'], r: 'Alexander Graham Bell' }, { l: ['Pénicilline', 'Penicillin'], r: 'Alexander Fleming' },
    { l: ['Premier avion', 'First airplane'], r: ['Frères Wright', 'Wright brothers'] }, { l: 'World Wide Web', r: 'Tim Berners-Lee' }, { l: 'Dynamite', r: 'Alfred Nobel' }, { l: ['Vaccin contre la variole', 'Smallpox vaccine'], r: 'Edward Jenner' }
  ],
  chrono: [
    { t: ['Imprimerie à caractères mobiles', 'Movable-type printing'], y: 1450, yl: ['vers 1450', 'c. 1450'] }, { t: ['Vaccin contre la variole', 'Smallpox vaccine'], y: 1796 },
    { t: ['Téléphone', 'Telephone'], y: 1876 }, { t: ['Premier vol motorisé', 'First powered flight'], y: 1903 }, { t: ['Spoutnik 1', 'Sputnik 1'], y: 1957 },
    { t: 'World Wide Web', y: 1989 }, { t: 'iPhone', y: 2007 }
  ] },

  /* ---------- 12 GEOGRAPHIE ---------- */
  geo: { items: [
    Q('Quel est le plus haut sommet du monde ?', 'What is the highest mountain in the world?', ['L’Everest', 'Mount Everest'], ['K2', 'Kangchenjunga', 'Lhotse'],
      'Il culmine à 8 849 m, à la frontière du Népal et de la Chine, dans l’Himalaya.', 'It rises to 8,849 m, on the border of Nepal and China, in the Himalayas.'),
    Q('Quel est le deuxième plus haut sommet du monde (8 611 m), entre le Pakistan et la Chine ?', 'What is the second-highest mountain in the world (8,611 m), between Pakistan and China?', 'K2', ['Kangchenjunga', 'Makalu', 'Annapurna'],
      'Il se trouve dans le massif du Karakoram.', 'It lies in the Karakoram range.'),
    Q('Quel est le plus haut sommet d’Afrique ?', 'What is the highest mountain in Africa?', ['Le Kilimandjaro', 'Mount Kilimanjaro'], [['Le mont Kenya', 'Mount Kenya'], ['Le mont Cameroun', 'Mount Cameroon'], ['Le Toubkal', 'Toubkal']],
      'Il culmine à 5 895 m, en Tanzanie.', 'It rises to 5,895 m, in Tanzania.'),
    Q('Quel est le plus grand désert chaud du monde ?', 'What is the largest hot desert in the world?', ['Le Sahara', 'The Sahara'], [['Le Gobi', 'The Gobi'], ['Le Kalahari', 'The Kalahari'], ['Le désert Arabique', 'The Arabian Desert']],
      'Le plus grand désert, tous types confondus, est l’Antarctique.', 'The largest desert of any type is Antarctica.'),
    Q('Quel est le plus long fleuve d’Europe ?', 'What is the longest river in Europe?', ['La Volga', 'The Volga'], [['Le Danube', 'The Danube'], ['Le Rhin', 'The Rhine'], ['La Loire', 'The Loire']],
      'Elle mesure environ 3 692 km et se jette dans la mer Caspienne.', 'It is about 3,692 km long and flows into the Caspian Sea.'),
    Q('Quel est le lac le plus profond du monde (1 642 m) ?', 'What is the deepest lake in the world (1,642 m)?', ['Le lac Baïkal', 'Lake Baikal'], [['Le lac Tanganyika', 'Lake Tanganyika'], ['Le lac Victoria', 'Lake Victoria'], ['Le lac Titicaca', 'Lake Titicaca']],
      'Il se trouve en Russie, en Sibérie.', 'It is in Russia, in Siberia.'),
    Q('Quelle est l’altitude officielle du mont Blanc selon la mesure de septembre 2026 ?', 'What is the official height of Mont Blanc according to the September 2026 measurement?', '4 807 m', ['4 805 m', '4 810 m', '4 792 m'],
      '4 807,47 m, soit 1,88 m de plus qu’en 2023. On mesure la neige : le rocher est à 4 792 m.', '4,807.47 m, 1.88 m more than in 2023. The snow is measured: the rock is at 4,792 m.', 'maj'),
    Q('Quel fleuve africain est souvent classé comme le plus long du monde (environ 6 650 km) ?', 'Which African river is often ranked the longest in the world (about 6,650 km)?', ['Le Nil', 'The Nile'], [['Le Congo', 'The Congo'], ['Le Niger', 'The Niger'], ['Le Zambèze', 'The Zambezi']],
      'Le classement avec l’Amazone dépend de la méthode de mesure.', 'The ranking against the Amazon depends on the measuring method.'),
    Q('Quel est le plus haut sommet d’Amérique du Sud ?', 'What is the highest mountain in South America?', ['L’Aconcagua', 'Aconcagua'], ['Chimborazo', 'Huascarán', 'Ojos del Salado'],
      'Il culmine à 6 961 m, en Argentine, dans les Andes.', 'It rises to 6,961 m, in Argentina, in the Andes.')
  ],
  pairs: [
    { l: ['Everest', 'Everest'], r: ['Asie', 'Asia'] }, { l: ['Kilimandjaro', 'Kilimanjaro'], r: ['Afrique', 'Africa'] }, { l: 'Aconcagua', r: ['Amérique du Sud', 'South America'] },
    { l: 'Denali', r: ['Amérique du Nord', 'North America'] }, { l: 'Puncak Jaya', r: ['Océanie', 'Oceania'] }
  ],
  nums: [
    { title: ['Altitudes', 'Heights'], unit: 'm', prompt: ['Lequel est le plus haut ?', 'Which is higher?'], items: [
      { n: 'Everest', v: 8849 }, { n: 'K2', v: 8611 }, { n: 'Kangchenjunga', v: 8586 }, { n: 'Lhotse', v: 8516 }, { n: 'Aconcagua', v: 6961 }, { n: 'Denali', v: 6190 },
      { n: ['Kilimandjaro', 'Kilimanjaro'], v: 5895 }, { n: ['Mont Blanc', 'Mont Blanc'], v: 4807 } ] },
    { title: ['Longueurs de fleuves', 'River lengths'], unit: 'km', prompt: ['Lequel est le plus long ?', 'Which is longer?'], items: [
      { n: ['Nil', 'Nile'], v: 6650 }, { n: ['Amazone', 'Amazon'], v: 6400 }, { n: ['Yangtsé', 'Yangtze'], v: 6300 }, { n: 'Congo', v: 4700 }, { n: 'Niger', v: 4184 },
      { n: 'Volga', v: 3692 }, { n: 'Danube', v: 2860 }, { n: ['Sénégal', 'Senegal'], v: 1790 } ] }
  ] },

  /* ---------- 13 ORGANISATIONS ---------- */
  orgs: { items: [
    Q('Où se trouve le siège de l’ONU ?', 'Where is the UN headquarters?', 'New York', [['Genève', 'Geneva'], 'Paris', ['Bruxelles', 'Brussels']],
      'L’ONU compte 193 États membres.', 'The UN has 193 member states.'),
    Q('Où se trouve le siège de l’Union africaine ?', 'Where is the African Union headquarters?', ['Addis-Abeba (Éthiopie)', 'Addis Ababa (Ethiopia)'],
      [['Abuja (Nigéria)', 'Abuja (Nigeria)'], 'Nairobi (Kenya)', ['Dakar (Sénégal)', 'Dakar (Senegal)']],
      'L’UA a succédé à l’OUA en 2002.', 'The AU succeeded the OAU in 2002.'),
    Q('Combien d’États membres compte l’Union européenne ?', 'How many member states does the European Union have?', '27', ['25', '28', '30'],
      'Le Royaume-Uni l’a quittée en 2020 (Brexit).', 'The United Kingdom left it in 2020 (Brexit).'),
    Q('Combien de membres compte l’OTAN ?', 'How many members does NATO have?', '32', ['28', '30', '35'],
      'La Suède est devenue le 32e membre en 2024.', 'Sweden became the 32nd member in 2024.'),
    Q('Où se trouvent les sièges de l’OMS et de l’OMC ?', 'Where are the headquarters of the WHO and the WTO?', ['Genève', 'Geneva'], ['New York', 'Washington D.C.', ['Vienne', 'Vienna']],
      'Genève abrite de nombreuses organisations internationales.', 'Geneva hosts many international organisations.'),
    Q('Où se trouve le siège de l’UEMOA, dont le Bénin est membre ?', 'Where is the headquarters of the UEMOA (WAEMU), of which Benin is a member?', 'Ouagadougou', ['Dakar', 'Abidjan', 'Lomé'],
      'L’UEMOA a été créée en 1994 et partage le franc CFA ouest-africain.', 'The UEMOA was created in 1994 and shares the West African CFA franc.'),
    Q('Où se trouve le siège de la CEDEAO ?', 'Where is the headquarters of ECOWAS?', 'Abuja', ['Accra', 'Dakar', 'Lagos'],
      'Fondée à Lagos en 1975. Le Mali, le Burkina Faso et le Niger l’ont quittée le 29 janvier 2025.', 'Founded in Lagos in 1975. Mali, Burkina Faso and Niger left it on 29 January 2025.', 'maj'),
    Q('Où siège la Cour pénale internationale ?', 'Where does the International Criminal Court sit?', ['La Haye', 'The Hague'], [['Genève', 'Geneva'], 'New York', ['Bruxelles', 'Brussels']],
      'Son statut a été adopté à Rome en 1998.', 'Its statute was adopted in Rome in 1998.'),
    Q('Où se trouvent les sièges du FMI et de la Banque mondiale ?', 'Where are the headquarters of the IMF and the World Bank?', 'Washington D.C.', ['New York', ['Genève', 'Geneva'], ['Londres', 'London']],
      'Ils sont nés à Bretton Woods, en 1944.', 'They were born at Bretton Woods, in 1944.'),
    Q('Où se trouve le siège de l’OPEP ?', 'Where is the OPEC headquarters?', ['Vienne', 'Vienna'], [['Genève', 'Geneva'], ['Bagdad', 'Baghdad'], ['Riyad', 'Riyadh']],
      'Elle a été créée en 1960 à Bagdad, puis installée à Vienne (Autriche).', 'It was created in 1960 in Baghdad, then moved to Vienna (Austria).')
  ],
  pairs: [
    { l: ['ONU', 'UN'], r: 'New York' }, { l: ['OMS', 'WHO'], r: ['Genève', 'Geneva'] }, { l: 'UNESCO', r: 'Paris' }, { l: ['CEDEAO', 'ECOWAS'], r: 'Abuja' },
    { l: ['UA', 'AU'], r: ['Addis-Abeba', 'Addis Ababa'] }, { l: ['OPEP', 'OPEC'], r: ['Vienne', 'Vienna'] }, { l: ['CPI', 'ICC'], r: ['La Haye', 'The Hague'] }, { l: ['FMI', 'IMF'], r: 'Washington D.C.' }
  ] },

  /* ---------- 14 GUERRES ---------- */
  guerres: { items: [
    Q('Quelle date marque l’armistice de la Première Guerre mondiale ?', 'Which date marks the armistice of the First World War?', ['11 novembre 1918', '11 November 1918'], [['8 mai 1945', '8 May 1945'], ['28 juin 1919', '28 June 1919'], ['2 septembre 1945', '2 September 1945']],
      'Le traité de Versailles est signé le 28 juin 1919.', 'The Treaty of Versailles was signed on 28 June 1919.'),
    Q('Quelle date marque la fin de la guerre en Europe en 1945 ?', 'Which date marks the end of the war in Europe in 1945?', ['8 mai 1945', '8 May 1945'], [['11 novembre 1945', '11 November 1945'], ['6 juin 1945', '6 June 1945'], ['2 septembre 1945', '2 September 1945']],
      'Dans le Pacifique, la reddition du Japon est du 2 septembre 1945.', 'In the Pacific, Japan’s surrender was on 2 September 1945.'),
    Q('Combien d’années a duré la guerre de Cent Ans (1337-1453) ?', 'How many years did the Hundred Years’ War (1337-1453) last?', ['116 ans', '116 years'], [['100 ans', '100 years'], ['99 ans', '99 years'], ['125 ans', '125 years']],
      'C’est un nom symbolique : elle a duré plus d’un siècle.', 'The name is symbolic: it lasted more than a century.'),
    Q('Quels traités de 1648 ont mis fin à la guerre de Trente Ans ?', 'Which 1648 treaties ended the Thirty Years’ War?', ['Les traités de Westphalie', 'The Peace of Westphalia'], [['Les traités d’Utrecht', 'The Treaties of Utrecht'], ['Le traité de Versailles', 'The Treaty of Versailles'], ['Le congrès de Vienne', 'The Congress of Vienna']],
      'Ils fondent l’idée d’États souverains.', 'They laid the foundation of sovereign states.'),
    Q('Quelle défaite de Napoléon, en 1815, a mis fin aux guerres napoléoniennes ?', 'Which defeat of Napoleon, in 1815, ended the Napoleonic Wars?', 'Waterloo', ['Austerlitz', 'Trafalgar', 'Leipzig'],
      'Elle a lieu en Belgique, le 18 juin 1815.', 'It took place in Belgium, on 18 June 1815.'),
    Q('Quels accords de 1962 ont mené à l’indépendance de l’Algérie ?', 'Which 1962 agreements led to Algeria’s independence?', ['Les accords d’Évian', 'The Evian Accords'], [['Les accords de Camp David', 'The Camp David Accords'], ['Les accords d’Oslo', 'The Oslo Accords'], ['Les accords de Genève', 'The Geneva Accords']],
      'La guerre d’Algérie a duré de 1954 à 1962.', 'The Algerian War lasted from 1954 to 1962.'),
    Q('Quelle bataille de 1859 a inspiré à Henry Dunant l’idée de la Croix-Rouge ?', 'Which 1859 battle inspired Henry Dunant to create the Red Cross?', 'Solférino', ['Waterloo', 'Sébastopol', 'Verdun'],
      'Le Comité international de la Croix-Rouge est fondé à Genève en 1863, pas pendant la guerre de Crimée.', 'The International Committee of the Red Cross was founded in Geneva in 1863, not during the Crimean War.', 'maj'),
    Q('Quel génocide a fait environ 800 000 morts en une centaine de jours, en 1994 ?', 'Which genocide killed about 800,000 people in roughly 100 days, in 1994?', ['Le génocide des Tutsi au Rwanda', 'The genocide against the Tutsi in Rwanda'], [['Le génocide au Cambodge', 'The Cambodian genocide'], ['Le massacre de Srebrenica', 'The Srebrenica massacre'], ['La guerre de Corée', 'The Korean War']],
      'Un échec majeur de la communauté internationale.', 'A major failure of the international community.'),
    Q('Quel conflit a opposé le Nord et le Sud aux États-Unis, de 1861 à 1865 ?', 'Which conflict pitted North against South in the United States, from 1861 to 1865?', ['La guerre de Sécession', 'The American Civil War'], [['La guerre d’indépendance', 'The War of Independence'], ['La guerre hispano-américaine', 'The Spanish-American War'], ['La guerre du Vietnam', 'The Vietnam War']],
      'Elle a conduit à l’abolition de l’esclavage.', 'It led to the abolition of slavery.'),
    Q('Quelle crise de 1962 a failli déclencher une guerre nucléaire entre les États-Unis et l’URSS ?', 'Which 1962 crisis nearly set off a nuclear war between the United States and the USSR?', ['La crise des missiles de Cuba', 'The Cuban Missile Crisis'], [['Le blocus de Berlin', 'The Berlin Blockade'], ['La guerre de Corée', 'The Korean War'], ['La guerre du Golfe', 'The Gulf War']],
      'Kennedy et Khrouchtchev ont trouvé une issue diplomatique.', 'Kennedy and Khrushchev found a diplomatic way out.')
  ],
  chrono: [
    { t: ['Guerres médiques', 'Greco-Persian Wars'], y: -490, yl: ['490 av. J.-C.', '490 BC'] }, { t: ['Chute de l’Empire romain d’Occident', 'Fall of the Western Roman Empire'], y: 476 },
    { t: ['Début de la guerre de Cent Ans', 'Start of the Hundred Years’ War'], y: 1337 }, { t: ['Traités de Westphalie', 'Peace of Westphalia'], y: 1648 },
    { t: ['Bataille de Waterloo', 'Battle of Waterloo'], y: 1815 }, { t: ['Armistice de la Première Guerre mondiale', 'WWI armistice'], y: 1918 },
    { t: ['Crise des missiles de Cuba', 'Cuban Missile Crisis'], y: 1962 }, { t: ['Génocide des Tutsi au Rwanda', 'Genocide against the Tutsi'], y: 1994 }
  ] },

  /* ---------- 15 UNESCO ---------- */
  unesco: { items: [
    Q('Dans quel pays se trouve le Taj Mahal, inscrit en 1983 ?', 'In which country is the Taj Mahal, listed in 1983?', ['L’Inde', 'India'], [['Le Pakistan', 'Pakistan'], ['Le Bangladesh', 'Bangladesh'], ['L’Iran', 'Iran']],
      'Il se trouve à Agra.', 'It is in Agra.'),
    Q('Quels palais béninois sont inscrits au patrimoine mondial depuis 1985 ?', 'Which Beninese palaces have been World Heritage since 1985?', ['Les palais royaux d’Abomey', 'The Royal Palaces of Abomey'], [['Le palais de la Marina', 'The Marina Palace'], ['Le musée Honmè de Porto-Novo', 'The Honmè Museum in Porto-Novo'], ['Le fort de Ouidah', 'The Ouidah fort']],
      'Ils témoignent du royaume du Danhomè.', 'They bear witness to the Kingdom of Dahomey.'),
    Q('Quel parc naturel, partagé par le Bénin, le Burkina Faso et le Niger, est au patrimoine mondial ?', 'Which natural park, shared by Benin, Burkina Faso and Niger, is a World Heritage site?', ['Le complexe W-Arly-Pendjari', 'The W-Arly-Pendjari complex'], [['Le parc du Niokolo-Koba', 'Niokolo-Koba park'], ['Le parc de la Comoé', 'Comoé park'], ['La réserve de Kruger', 'Kruger reserve']],
      'Inscrit en 1996, étendu en 2017.', 'Listed in 1996, extended in 2017.'),
    Q('Dans quel pays se trouve l’île de Gorée, inscrite en 1978 ?', 'In which country is Gorée Island, listed in 1978?', ['Le Sénégal', 'Senegal'], [['Le Bénin', 'Benin'], ['Le Ghana', 'Ghana'], ['Le Cap-Vert', 'Cape Verde']],
      'Elle rappelle l’histoire de la traite des esclaves.', 'It recalls the history of the slave trade.'),
    Q('Dans quel pays se trouve Machu Picchu ?', 'In which country is Machu Picchu?', ['Le Pérou', 'Peru'], [['La Bolivie', 'Bolivia'], ['L’Équateur', 'Ecuador'], ['La Colombie', 'Colombia']],
      'C’est un site mixte, culturel et naturel, inscrit en 1983.', 'It is a mixed site, cultural and natural, listed in 1983.'),
    Q('Combien de biens compte la Liste du patrimoine mondial après la session de juillet 2026 ?', 'How many properties does the World Heritage List have after the July 2026 session?', '1 273', ['1 248', '1 199', '1 300'],
      '25 nouveaux biens à Busan, dans 173 pays. Le fichier s’arrêtait à 1 248 (session 2025).', '25 new properties in Busan, across 173 countries. The file stopped at 1,248 (2025 session).', 'maj'),
    Q('Quelle cité de Jordanie, la « cité rose », est inscrite depuis 1985 ?', 'Which Jordanian city, the "rose city", has been listed since 1985?', ['Pétra', 'Petra'], ['Wadi Rum', 'Jerash', 'Amman'],
      'Wadi Rum, site mixte, est inscrit en 2011.', 'Wadi Rum, a mixed site, was listed in 2011.'),
    Q('Quel monument du Cambodge, bâti au XIIe siècle, est inscrit depuis 1992 ?', 'Which Cambodian monument, built in the 12th century, has been listed since 1992?', 'Angkor', ['Borobudur', 'Bagan', 'Sukhothai'],
      'Angkor Wat est le plus grand monument religieux du monde.', 'Angkor Wat is the largest religious monument in the world.'),
    Q('Quel château bavarois est inscrit depuis juillet 2025 avec trois autres palais de Louis II ?', 'Which Bavarian castle was listed in July 2025 along with three other Ludwig II palaces?', 'Neuschwanstein', ['Versailles', 'Chambord', 'Schönbrunn'],
      'Le fichier le donnait encore « en cours de candidature ».', 'The file still listed it as "candidate".', 'maj')
  ],
  pairs: [
    { l: 'Taj Mahal', r: ['Inde', 'India'] }, { l: 'Machu Picchu', r: ['Pérou', 'Peru'] }, { l: ['Palais royaux d’Abomey', 'Royal Palaces of Abomey'], r: ['Bénin', 'Benin'] },
    { l: ['Île de Gorée', 'Gorée Island'], r: ['Sénégal', 'Senegal'] }, { l: ['Pétra', 'Petra'], r: ['Jordanie', 'Jordan'] }, { l: 'Angkor', r: ['Cambodge', 'Cambodia'] },
    { l: ['Galápagos', 'Galápagos'], r: ['Équateur', 'Ecuador'] }, { l: 'Serengeti', r: ['Tanzanie', 'Tanzania'] }
  ] }
};

/* Index : identifiants de questions, volume, compte des mises a jour */
(function () {
  DOS.forEach(function (d) {
    const b = BANK[d.id];
    b.items.forEach(function (it, i) { it.id = d.id + '.' + i; it.dos = d.id; });
    d.count = b.items.length;
    d.upd = b.items.filter(function (it) { return it.tag; }).length;
    d.acts = ['qcm', 'vf'];
    if (b.pairs && b.pairs.length >= 5) d.acts.push('assoc');
    if (b.chrono && b.chrono.length >= 5) d.acts.push('ordre');
    if (b.nums && b.nums.length) d.acts.push('pm');
    d.acts.push('fiches');
  });
})();

window.QG_DATA = { DOS: DOS, BANK: BANK, ROOMS: ROOMS, VERIFIED_ISO: '2026-12-21', VERIFIED_FR: VERIFIED_FR, VERIFIED_EN: VERIFIED_EN };
})();
