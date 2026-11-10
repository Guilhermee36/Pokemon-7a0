import fs from 'node:fs/promises'
import path from 'node:path'
import { SpreadsheetFile, Workbook } from 'file:///C:/Users/Guilherme/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs'

const projectRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(.:)/, '$1')), '..', '..')
const outputDir = path.join(projectRoot, 'artifacts', 'candidates')
const outputPath = path.join(outputDir, 'candidatos_treinadores_todas_midias.xlsx')
const previewPath = path.join(outputDir, 'candidatos_treinadores_preview.png')

const groups = []
const add = (familia, conteudo, momento, names) => {
  for (const nome of names.split('|').map(value => value.trim()).filter(Boolean)) {
    groups.push({ familia, conteudo, momento, nome })
  }
}

// Jogos principais e expansões, com momentos separados quando o elenco pode mudar.
add('Jogos principais', 'Red/Blue/Yellow e FireRed/LeafGreen', 'Kanto — jornada e Liga', 'Red|Leaf|Blue|Brock|Misty|Lt. Surge|Erika|Koga|Sabrina|Blaine|Giovanni|Lorelei|Bruno|Agatha|Lance|Professor Oak|Daisy Oak|Bill|Mr. Fuji|Celio|Jessie|James')
add('Jogos principais', "Let's Go, Pikachu!/Eevee!", 'Kanto — jornada e Liga', 'Chase|Elaine|Trace|Green|Blue|Brock|Misty|Lt. Surge|Erika|Koga|Sabrina|Blaine|Giovanni|Archer|Lorelei|Bruno|Agatha|Lance|Mina|Jessie|James')
add('Jogos principais', 'Gold/Silver/Crystal', 'Johto — jornada e Liga', 'Ethan|Kris|Silver|Falkner|Bugsy|Whitney|Morty|Chuck|Jasmine|Pryce|Clair|Will|Koga|Bruno|Karen|Lance|Janine|Blue|Red|Archer|Ariana|Proton|Petrel|Eusine|Cal|Joey|Kimono Girls')
add('Jogos principais', 'HeartGold/SoulSilver', 'Johto/Kanto — jornada, revanche e Mt. Silver', 'Ethan|Lyra|Silver|Falkner|Bugsy|Whitney|Morty|Chuck|Jasmine|Pryce|Clair|Will|Koga|Bruno|Karen|Lance|Janine|Blue|Red|Archer|Ariana|Proton|Petrel|Eusine|Kimono Girls')
add('Jogos principais', 'Ruby/Sapphire/Emerald', 'Hoenn — jornada e Liga', 'Brendan|May|Wally|Roxanne|Brawly|Wattson|Flannery|Norman|Winona|Tate|Liza|Wallace|Juan|Sidney|Phoebe|Glacia|Drake|Steven Stone|Maxie|Archie|Tabitha|Courtney|Matt|Shelly|Gabby|Ty')
add('Jogos principais', 'Emerald', 'Battle Frontier de Hoenn', 'Scott|Anabel|Noland|Greta|Tucker|Lucy|Spenser|Brandon')
add('Jogos principais', 'Omega Ruby/Alpha Sapphire', 'Hoenn — jornada, Liga e Delta Episode', 'Brendan|May|Wally|Roxanne|Brawly|Wattson|Flannery|Norman|Winona|Tate|Liza|Wallace|Sidney|Phoebe|Glacia|Drake|Steven Stone|Maxie|Archie|Tabitha|Courtney|Matt|Shelly|Zinnia|Lisia|Chaz|Aarune')
add('Jogos principais', 'Diamond/Pearl/Platinum', 'Sinnoh — jornada e Liga', 'Lucas|Dawn|Barry|Roark|Gardenia|Maylene|Crasher Wake|Fantina|Byron|Candice|Volkner|Aaron|Bertha|Flint|Lucian|Cynthia|Cyrus|Mars|Jupiter|Saturn|Charon|Looker|Cheryl|Mira|Riley|Marley|Buck')
add('Jogos principais', 'Platinum/HGSS', 'Battle Frontier de Sinnoh/Johto', 'Palmer|Dahlia|Thorton|Darach|Caitlin|Argenta')
add('Jogos principais', 'Black/White', 'Unova — jornada e Liga', 'Hilbert|Hilda|Cheren|Bianca|N|Cilan|Chili|Cress|Lenora|Burgh|Elesa|Clay|Skyla|Brycen|Iris|Drayden|Shauntal|Grimsley|Marshal|Caitlin|Alder|Ghetsis|Rood|Zinzolin|Gorm|Bronius|Giallo|Ryoku|Shadow Triad|Ingo|Emmet')
add('Jogos principais', 'Black 2/White 2', 'Unova — jornada, Liga e PWT', 'Nate|Rosa|Hugh|Cheren|Bianca|Roxie|Burgh|Elesa|Clay|Skyla|Drayden|Marlon|Shauntal|Grimsley|Marshal|Caitlin|Iris|Colress|Ghetsis|Zinzolin|Shadow Triad|N|Alder|Benga|Ingo|Emmet')
add('Jogos principais', 'X/Y', 'Kalos — jornada, Liga e pós-jogo', 'Calem|Serena|Shauna|Tierno|Trevor|Viola|Grant|Korrina|Ramos|Clemont|Valerie|Olympia|Wulfric|Malva|Siebold|Wikstrom|Drasna|Diantha|Lysandre|Aliana|Bryony|Celosia|Mable|Xerosic|AZ|Nita|Evelyn|Dana|Morgan|Emma|Gurkinn|Sina|Dexio')
add('Jogos principais', 'Sun/Moon', 'Alola — desafios das ilhas e Liga', 'Elio|Selene|Hau|Gladion|Lillie|Professor Kukui|Ilima|Lana|Kiawe|Mallow|Sophocles|Acerola|Mina|Hala|Olivia|Nanu|Hapu|Molayne|Kahili|Ryuki|Plumeria|Guzma|Lusamine|Faba|Wicke')
add('Jogos principais', 'Ultra Sun/Ultra Moon', 'Alola — Ultra Recon Squad e Rainbow Rocket', 'Elio|Selene|Hau|Gladion|Lillie|Professor Kukui|Ilima|Lana|Kiawe|Mallow|Sophocles|Acerola|Mina|Hala|Olivia|Nanu|Hapu|Molayne|Kahili|Ryuki|Plumeria|Guzma|Lusamine|Faba|Wicke|Dulse|Zossie|Phyco|Soliera|Giovanni|Maxie|Archie|Cyrus|Ghetsis|Lysandre')
add('Jogos principais', 'Sword/Shield', 'Galar — desafio dos ginásios e Liga', 'Victor|Gloria|Hop|Bede|Marnie|Milo|Nessa|Kabu|Bea|Allister|Opal|Gordie|Melony|Piers|Raihan|Leon|Rose|Oleana|Sordward|Shielbert')
add('Jogos principais', 'Sword/Shield Expansion Pass', 'Isle of Armor e Crown Tundra', 'Victor|Gloria|Klara|Avery|Mustard|Honey|Hyde|Peony|Peonia|Leon|Hop')
add('Jogos principais', 'Legends: Arceus', 'Hisui — expedição e pós-jogo', 'Rei|Akari|Kamado|Cyllene|Zisu|Beni|Adaman|Irida|Mai|Lian|Arezu|Iscan|Palina|Melli|Calaba|Sabi|Gaeric|Volo|Cogita|Charm|Clover|Coin')
add('Jogos principais', 'Scarlet/Violet', 'Paldea — três rotas e Area Zero', 'Florian|Juliana|Nemona|Arven|Penny|Katy|Brassius|Iono|Kofu|Larry|Ryme|Tulip|Grusha|Rika|Poppy|Hassel|Geeta|Giacomo|Mela|Atticus|Ortega|Eri|Carmen|Clavell|Jacq|Dendra|Miriam|Raifort|Saguaro|Salvatore|Tyme|Professor Sada|Professor Turo')
add('Jogos principais', 'The Hidden Treasure of Area Zero', 'Kitakami e Blueberry Academy', 'Florian|Juliana|Carmine|Kieran|Briar|Cyrano|Drayton|Lacey|Crispin|Amarys|Perrin|Geeta|Nemona|Arven|Penny')
add('Jogos principais', 'Legends: Z-A', 'Lumiose — campanha principal', 'Paxton|Harmony|Urbain|Taunie|Lida|Naveen|Jett|Vinnie|Canari|Tarragon|Ivor|Gwynn|Corbeau|Philippe|Jacinthe|Lebanne|Grisham|Griselle|Andi|Josée|Mani|Asami|Zach|Yvon|Xavi|Rintaro')

// Anime principal: elenco central, rivais, competidores, líderes e antagonistas recorrentes.
add('Anime', 'The Beginning', 'Kanto e Liga Índigo', 'Ash Ketchum|Misty|Brock|Gary Oak|Ritchie|Duplica|Casey|Todd Snap|A.J.|Samurai|Giselle|Joe|Otávio|Mandi|Jeanette Fisher|Pete Pebbleman|Professor Oak|Giovanni|Jessie|James|Butch|Cassidy|Lt. Surge|Erika|Koga|Sabrina|Blaine|Lorelei|Bruno|Agatha|Lance')
add('Anime', 'The Beginning', 'Ilhas Laranja', 'Ash Ketchum|Misty|Tracey Sketchit|Drake|Rudy|Danny|Cissy|Luana|Ritchie|Professor Ivy|Jessie|James')
add('Anime', 'Gold and Silver', 'Johto e Conferência Prata', 'Ash Ketchum|Misty|Brock|Gary Oak|Casey|Ritchie|Harrison|Macy|Vincent|Jackson|Falkner|Bugsy|Whitney|Morty|Chuck|Jasmine|Pryce|Clair|Lance|Eusine|Professor Elm|Jessie|James|Butch|Cassidy|Professor Sebastian|Attila|Hun')
add('Anime', 'Ruby and Sapphire', 'Hoenn e Grande Festival', 'Ash Ketchum|Brock|May|Max|Drew|Harley|Morrison|Tyson|Solidad|Robert|Savannah|Timmy Grimm|Roxanne|Brawly|Wattson|Flannery|Norman|Winona|Tate|Liza|Juan|Wallace|Drake|Professor Birch|Maxie|Archie|Tabitha|Shelly|Jessie|James')
add('Anime', 'Ruby and Sapphire', 'Battle Frontier de Kanto', 'Ash Ketchum|Brock|May|Max|Scott|Noland|Greta|Tucker|Lucy|Spenser|Brandon|Anabel|Drew|Harley|Solidad|Jessie|James')
add('Anime', 'Diamond and Pearl', 'Sinnoh, Grande Festival e Liga', 'Ash Ketchum|Brock|Dawn|Paul|Barry|Nando|Conway|Tobias|Zoey|Kenny|Ursula|Jessilina|Johanna|Reggie|Roark|Gardenia|Maylene|Crasher Wake|Fantina|Byron|Candice|Volkner|Aaron|Lucian|Cynthia|Palmer|Professor Rowan|Hunter J|Cyrus|Mars|Jupiter|Saturn|Charon|Jessie|James')
add('Anime', 'Black & White', 'Unova e Liga Vertress', 'Ash Ketchum|Iris|Cilan|Trip|Bianca|Stephan|Cameron|Virgil|Georgia|Burgundy|Montgomery|Luke|Chili|Cress|Lenora|Burgh|Elesa|Clay|Skyla|Brycen|Drayden|Roxie|Marlon|Alder|N|Ghetsis|Colress|Anthea|Concordia|Professor Juniper|Dr. Zager|Jessie|James')
add('Anime', 'XY', 'Kalos e Liga Lumiose', 'Ash Ketchum|Serena|Clemont|Bonnie|Alain|Sawyer|Shauna|Tierno|Trevor|Miette|Nini|Aria|Jessilee|Viola|Grant|Korrina|Ramos|Valerie|Olympia|Wulfric|Diantha|Malva|Siebold|Wikstrom|Drasna|Steven Stone|Lysandre|Aliana|Bryony|Celosia|Mable|Xerosic|Professor Sycamore|Jessie|James')
add('Anime', 'Sun & Moon', 'Escola Pokémon e desafios das ilhas', 'Ash Ketchum|Lana|Kiawe|Lillie|Sophocles|Mallow|Professor Kukui|Masked Royal|Professor Burnet|Gladion|Hau|Ilima|Acerola|Mina|Hala|Olivia|Nanu|Hapu|Molayne|Ryuki|Guzma|Plumeria|Tupp|Rapp|Zipp|Lusamine|Faba|Wicke|Mohn|Samson Oak|Kagetora|Pikala|Viren|Gozu|Jessie|James')
add('Anime', 'Sun & Moon', 'Liga Manalo', 'Ash Ketchum|Gladion|Guzma|Kiawe|Sophocles|Lana|Mallow|Lillie|Hau|Ilima|Mina|Acerola|Jessie|James|Professor Kukui')
add('Anime', 'Journeys', 'World Coronation Series', 'Ash Ketchum|Leon|Cynthia|Steven Stone|Lance|Diantha|Alain|Iris|Raihan|Volkner|Bea|Marnie|Hop|Visquez|Rinto|Opal|Piers|Paul')
add('Anime', 'Journeys', 'Project Mew e laboratório Cerise', 'Goh|Chloe Cerise|Gary Oak|Horace|Danika|Quillon|Professor Amaranth|Lyla|Sterling|Professor Cerise|Chrysa|Ren')
add('Anime', 'Journeys', 'Retornos e Aim to Be a Pokémon Master', 'Ash Ketchum|Misty|Brock|Dawn|Serena|Clemont|Bonnie|Lillie|Lana|Kiawe|Mallow|Sophocles|Gladion|Professor Kukui|Tracey Sketchit|Cilan|Iris|May|Max|Jessie|James|Giovanni')
add('Anime', 'Horizons', 'Rising Volt Tacklers', 'Liko|Roy|Dot|Friede|Mollie|Orla|Ludlow|Murdock|Ann|Niko|Rob|Dash|Cervantis|Ult')
add('Anime', 'Horizons', 'Explorers e Laqua', 'Amethio|Onia|Zirc|Hamber|Spinel|Coral|Sidian|Chalce|Gibeon|Lucius|Rystal|Diana|Alex|Lucca|Franka|Sault|Rubina|Yanga|Yuha|Indi|Karna|Layla|Maria|Master Mayonnaise|Navi|Wy-Yes')
add('Anime', 'Horizons', 'Paldea, Kitakami e Blueberry', 'Nemona|Iono|Brassius|Larry|Kabu|Clavell|Geeta|Rika|Poppy|Hassel|Dendra|Jacq|Penny|Carmine|Cyrano|Perrin|Briar|Raifort|Steven Stone')

// Filmes: nomes humanos com potencial de time, comando ou batalha.
add('Filmes', 'M01 — Mewtwo Strikes Back', 'New Island', 'Ash Ketchum|Misty|Brock|Corey|Neesha|Fergus|Giovanni|Dr. Fuji|Jessie|James')
add('Filmes', 'M02 — The Power of One', 'Ilhas Shamouti', 'Ash Ketchum|Misty|Tracey Sketchit|Lawrence III|Melody|Maren|Carol|Tobias|Jessie|James')
add('Filmes', 'M03 — Spell of the Unown', 'Greenfield', 'Ash Ketchum|Misty|Brock|Molly Hale|Spencer Hale|Lisa|Jessie|James')
add('Filmes', 'M04 — Celebi: The Voice of the Forest', 'Ilex Forest', 'Ash Ketchum|Misty|Brock|Sam|Iron-Masked Marauder|Towa|Diana|Jessie|James')
add('Filmes', 'M05 — Pokémon Heroes', 'Alto Mare', 'Ash Ketchum|Misty|Brock|Annie|Oakley|Bianca|Lorenzo|Ross|Jessie|James')
add('Filmes', 'M06 — Jirachi: Wish Maker', 'Forina', 'Ash Ketchum|Brock|May|Max|Butler|Diane|Brendan|Jessie|James')
add('Filmes', 'M07 — Destiny Deoxys', 'LaRousse City', 'Ash Ketchum|Brock|May|Max|Rafe|Sid|Audrey|Kathryn|Rebecca|Tory Lund|Professor Lund|Jessie|James')
add('Filmes', 'M08 — Lucario and the Mystery of Mew', 'Cameran Palace', 'Ash Ketchum|Brock|May|Max|Sir Aaron|Kidd Summers|Queen Ilene|Jenny|Jessie|James')
add('Filmes', 'M09 — Pokémon Ranger and the Temple of the Sea', 'Sea Temple', 'Ash Ketchum|Brock|May|Max|Jack Walker|Phantom|Lizabeth|Meredith|Kyle|Jessie|James')
add('Filmes', 'M10 — The Rise of Darkrai', 'Alamos Town', 'Ash Ketchum|Brock|Dawn|Alice|Tonio|Baron Alberto|Jessie|James')
add('Filmes', 'M11 — Giratina and the Sky Warrior', 'Reverse World', 'Ash Ketchum|Brock|Dawn|Zero|Newton Graceland|Layla|Jessie|James')
add('Filmes', 'M12 — Arceus and the Jewel of Life', 'Michina Town', 'Ash Ketchum|Brock|Dawn|Sheena|Kevin|Damos|Marcus|Palmer|Jessie|James')
add('Filmes', 'M13 — Zoroark: Master of Illusions', 'Crown City', 'Ash Ketchum|Brock|Dawn|Grings Kodai|Karl|Rowena|Ethan|Jessie|James')
add('Filmes', 'M14 — Victini and Reshiram/Zekrom', 'Eindoak Town', 'Ash Ketchum|Iris|Cilan|Damon|Carlita|Juanita|Mannes|Jessie|James')
add('Filmes', 'M15 — Kyurem vs. the Sword of Justice', 'Roshan City', 'Ash Ketchum|Iris|Cilan|Malin|Jessie|James')
add('Filmes', 'M16 — Genesect and the Legend Awakened', 'New Tork City', 'Ash Ketchum|Iris|Cilan|Eric|Jessie|James')
add('Filmes', 'M17 — Diancie and the Cocoon of Destruction', 'Diamond Domain', 'Ash Ketchum|Serena|Clemont|Bonnie|Millis Steel|Argus Steel|Marilyn Flame|Ninja Riot|Jessie|James')
add('Filmes', 'M18 — Hoopa and the Clash of Ages', 'Dahara City', 'Ash Ketchum|Serena|Clemont|Bonnie|Baraz|Meray|Ghris|Jessie|James')
add('Filmes', 'M19 — Volcanion and the Mechanical Marvel', 'Azoth Kingdom', 'Ash Ketchum|Serena|Clemont|Bonnie|Alva|Kimia|Raleigh|Levi|Nikola|Jessie|James')
add('Filmes', 'M20 — I Choose You!', 'Linha alternativa', 'Ash Ketchum|Sorrel|Verity|Cross|Bonji|Erika|Agatha|Corey|Neesha|Gary Oak|Marina|Tierno|Jessie|James')
add('Filmes', 'M21 — The Power of Us', 'Fula City', 'Ash Ketchum|Risa|Callahan|Toren|Harriet|Margo|Rick|Mayor Oliver|Mia|Kellie|Jason|Townes|Hoyt|Miles|Jessie|James')
add('Filmes', 'M22 — Mewtwo Strikes Back—Evolution', 'New Island', 'Ash Ketchum|Misty|Brock|Corey|Neesha|Fergus|Giovanni|Dr. Fuji|Jessie|James')
add('Filmes', 'M23 — Secrets of the Jungle', 'Okoya Forest', 'Ash Ketchum|Koko|Doctor Zed|Sharon|Chrom Molybdenum|Phossa Molybdenum|Phil|Rita|Jessie|James')

// Séries e animações especiais.
add('Especiais', 'Pokémon Origins', 'Kanto completo', 'Red|Blue|Brock|Misty|Lt. Surge|Erika|Koga|Sabrina|Blaine|Giovanni|Lorelei|Bruno|Agatha|Lance|Professor Oak|Koichi|Reina')
add('Especiais', 'Pokémon Generations', 'Episódios de Kanto a Kalos', 'Red|Blue|Giovanni|Looker|Lance|Silver|Eusine|Courtney|Maxie|Archie|Steven Stone|Cheryl|Buck|Cyrus|N|Ghetsis|Colress|Zinnia|AZ|Lysandre|Emma')
add('Especiais', 'Pokémon Evolutions', 'Episódios de Galar a Kanto', 'Victor|Gloria|Hop|Bede|Marnie|Leon|Lillie|Hau|Gladion|Lusamine|Guzma|Elio|Selene|Calem|Serena|Shauna|Diantha|Lysandre|Malva|Hilbert|Hilda|Cheren|Bianca|N|Ghetsis|Rood|Zinzolin|Cyrus|Mars|Jupiter|Lucas|Dawn|Barry|Ethan|Morty|Red|Blue|Green|Elaine|Trace|Professor Oak|Zinnia')
add('Especiais', 'Pokémon: Twilight Wings', 'Galar', 'John|Tommy|Leon|Hop|Milo|Nessa|Kabu|Bea|Allister|Opal|Gordie|Melony|Piers|Raihan|Bede|Marnie|Sonia|Oleana|Rose')
add('Especiais', 'Pokémon: Hisuian Snow', 'Hisui', 'Alec|Alec jovem|Alec\'s father|Zisu|Cyllene')
add('Especiais', 'Pokémon: Paldean Winds', 'Paldea', 'Ohara|Aliquis|Hohma|Nemona|Arven|Iono|Clavell|Ryme|Brassius|Grusha|Larry|Geeta')
add('Especiais', 'Pokémon: Path to the Peak', 'Liga de TCG', 'Ava|Celestine|Joshua')
add('Especiais', 'Pokémon Concierge', 'Resort Pokémon', 'Haru|Alisa|Tyler|Watanabe')
add('Especiais', 'The Legend of Thunder!', 'Johto', 'Jimmy|Marina|Vincent|Lance|Silver|Professor Sebastian|Attila|Hun')
add('Especiais', 'The Mastermind of Mirage Pokémon', 'Kanto', 'Ash Ketchum|Misty|Professor Oak|Dr. Yung')

// Spin-offs com personagens humanos e/ou treinadores nomeados.
add('Spin-offs', 'Pokémon Colosseum', 'Orre', 'Wes|Rui|Gonzap|Agrev|Biden|Wakin|Miror B.|Dakim|Venus|Ein|Folly|Trudly|Reath|Ferma|Skrub|Verde|Rosso|Bluno|Mirakle B.|Fein|Evice')
add('Spin-offs', 'Pokémon XD: Gale of Darkness', 'Orre', 'Michael|Professor Krane|Lily|Jovi|Dr. Kaminko|Chobin|Lovrina|Snattle|Gorigan|Ardos|Eldes|Mr. Verich|Zook|Naps|Exol|Adon|Aidan|Emili|Acri|Cameran|Kandee|Detro|Pofty|Trest|Hordel|Razell|Dazell|Greevil')
add('Spin-offs', 'Pokémon Ranger', 'Fiore', 'Lunick|Solana|Professor Hastings|Spenser|Joel|Cameron|Elita|Go-Rock Quads|Gordor|Aria|Keith|Lind|Murph|Percy|Leilani|Chris|Freddie|Larry|Teresa|Dino')
add('Spin-offs', 'Ranger: Shadows of Almia', 'Almia', 'Kellyn|Kate|Barlow|Crawford|Blake Hall|Wheeler|Kincaid|Ice|Lavana|Heath|Luana|Ollie|Elaine|Keith|Rhythmi|Isaac|Melody|Erma|Wendy|Sven|Linda|Pamur|Brook|Kyle|Henry')
add('Spin-offs', 'Ranger: Guardian Signs', 'Oblivia', 'Ben|Summer|Booker|Ralph|Nick|Arley|Edward|Ravio|Nixie|Nema|Rand|Leanne|Burkhart|Blue Eyes|Red Eyes|Tanvir|Kira|Hocus|Purple Eyes|Kasa|Supurna|Steelhead')
add('Spin-offs', 'Pokémon Battle Revolution', 'Pokétopia', 'Nate|Cyndy|Tommy|Daisy|Joel|Natalie|Joe|Taylor|Marina|Rosie|Voldon|Sashay|Terrell|Dusty|Kruger|Mysterial|Anna')
add('Spin-offs', 'Pokémon Conquest', 'Ransei', 'Hero|Heroine|Nobunaga|Oichi|Hideyoshi|Motochika|Ginchiyo|Motonari|Mitsuhide|Yoshihiro|Nene|Shingen|Masamune|Kenshin|Yoshimoto|Ujiyasu|Nō|Kotarō|Ieyasu|Hanbei|Kanbei|Muneshige|Gracia|Hanzō|Kunoichi|Yukimura|Magoichi|Kanetsugu|Aya|Kai|Okuni|Ranmaru|Tadakatsu|Ina|Keiji|Mitsunari|Kiyomasa|Masanori')
add('Spin-offs', 'Pokémon Masters EX', 'Pasio — personagens originais', 'Scottie|Bettie|Paulo|Tina|Lear|Rachel|Sawyer|Professor Bellis|Trista|Tricia|Trinnia|Parker|Naomi|Helena|Eve|Petey|Teddy')
add('Spin-offs', 'Pokémon GO', 'Equipes e Team GO Rocket', 'Professor Willow|Spark|Blanche|Candela|Sierra|Cliff|Arlo|Giovanni|Rhi|Mateo')
add('Spin-offs', 'Pokémon Snap/New Pokémon Snap', 'Pokémon Island e Lental', 'Todd Snap|Professor Oak|Jamie|River|Professor Mirror|Rita|Phil|Captain Vince')
add('Spin-offs', 'Pokkén Tournament', 'Ferrum League', 'Nia|Anne|Walter|Nora|Jake|Travis|Keith|Elinn|Glenn|Alyssa')
add('Spin-offs', 'Detective Pikachu', 'Ryme City', 'Tim Goodman|Harry Goodman|Mike Baker|Amanda Blackstone|Emilia Christie|Meiko Okamoto|Pablo Millan|Irene Goodman|Sophia Goodman|Rachel Myers|Howard Myers|Emma Myers|Will Butler|Jessica Miller|Sanjeev Denis|Claudia Denis|Brandon Barnes|Larry Turner|Charles Merloch|Chris Honor|Trevor Gordon')

groups.sort((a, b) => (
  a.familia.localeCompare(b.familia, 'pt-BR') ||
  a.conteudo.localeCompare(b.conteudo, 'pt-BR') ||
  a.momento.localeCompare(b.momento, 'pt-BR') ||
  a.nome.localeCompare(b.nome, 'pt-BR')
))

const exactKeys = groups.map((row) => `${row.familia}\u0000${row.conteudo}\u0000${row.momento}\u0000${row.nome}`)
const duplicateKeys = exactKeys.filter((key, index) => exactKeys.indexOf(key) !== index)
if (duplicateKeys.length) {
  throw new Error(`Duplicatas exatas encontradas: ${[...new Set(duplicateKeys)].join(', ')}`)
}

const workbook = Workbook.create()
const sheet = workbook.worksheets.add('Candidatos')
const sources = workbook.worksheets.add('Fontes e escopo')

sheet.showGridLines = false
sheet.tabColor = '#C53A2F'
sheet.getRange('A2:D2').merge()
sheet.getRange('A2').values = [['Candidatos de treinadores e momentos']]
sheet.getRange('A3:D3').merge()
sheet.getRange('A3').values = [[`${groups.length} linhas. O mesmo nome reaparece quando a obra ou o momento pode alterar o elenco.`]]
sheet.getRange('A5:D5').values = [['Mídia', 'Conteúdo', 'Momento', 'Nome']]
sheet.getRangeByIndexes(5, 0, groups.length, 4).values = groups.map(row => [row.familia, row.conteudo, row.momento, row.nome])
const table = sheet.tables.add(`A5:D${groups.length + 5}`, true, 'CandidatosTable')
table.style = 'TableStyleMedium2'
table.showBandedRows = true
table.showFilterButton = true
sheet.freezePanes.freezeRows(5)
sheet.freezePanes.freezeColumns(1)

sheet.getRange('A2:D2').format = {
  font: { name: 'Arial', size: 15, bold: true, color: '#1F1F1F' },
  verticalAlignment: 'center'
}
sheet.getRange('A3:D3').format = {
  font: { name: 'Arial', size: 10, italic: true, color: '#666666' },
  verticalAlignment: 'center'
}
sheet.getRange(`A5:D${groups.length + 5}`).format.font = { name: 'Arial', size: 10 }
sheet.getRange('A5:D5').format = {
  fill: '#8E2F27',
  font: { name: 'Arial', size: 10, bold: true, color: '#FFFFFF' },
  horizontalAlignment: 'center',
  verticalAlignment: 'center'
}
sheet.getRange(`A6:D${groups.length + 5}`).format.verticalAlignment = 'center'
sheet.getRange(`A6:C${groups.length + 5}`).format.wrapText = false
sheet.getRange(`D6:D${groups.length + 5}`).format.wrapText = false
sheet.getRange('A:A').format.columnWidth = 18
sheet.getRange('B:B').format.columnWidth = 37
sheet.getRange('C:C').format.columnWidth = 35
sheet.getRange('D:D').format.columnWidth = 27
sheet.getRange('2:2').format.rowHeight = 25
sheet.getRange('3:3').format.rowHeight = 20
sheet.getRange('5:5').format.rowHeight = 22

sources.showGridLines = false
sources.tabColor = '#8C8577'
sources.getRange('A2:C2').merge()
sources.getRange('A2').values = [['Fontes e critério de inclusão']]
sources.getRange('A4:C4').values = [['Fonte', 'Uso', 'URL']]
const sourceRows = [
  ['Bulbapedia — List of game characters', 'Personagens de jogos por lançamento', 'https://bulbapedia.bulbagarden.net/wiki/List_of_game_characters'],
  ['Bulbapedia — List of animated series characters', 'Personagens do anime e filmes por estreia', 'https://bulbapedia.bulbagarden.net/wiki/List_of_animated_series_characters'],
  ['Bulbapedia — Animecharacters', 'Heróis, rivais e elenco recorrente', 'https://bulbapedia.bulbagarden.net/wiki/Template:Animecharacters'],
  ['Bulbapedia — Pokémon Horizons characters', 'Rising Volt Tacklers, Explorers e coadjuvantes', 'https://bulbapedia.bulbagarden.net/wiki/Template:Pok%C3%A9mon_Horizons_characters'],
  ['Bulbapedia — Origins characters', 'Elenco de Pokémon Origins', 'https://bulbapedia.bulbagarden.net/wiki/Category:Pok%C3%A9mon_Origins_characters'],
  ['Bulbapedia — Evolutions characters', 'Elenco de Pokémon Evolutions', 'https://bulbapedia.bulbagarden.net/wiki/Category:Pok%C3%A9mon_Evolutions_characters'],
  ['Catálogo local Pokémon 7a0', 'Escopo e nomes já curados', '../../data/catalog/Catalogo_Completo_Todas_Midias.json']
]
sources.getRangeByIndexes(4, 0, sourceRows.length, 3).values = sourceRows
sources.getRange('A13:B17').values = [
  ['Critério', 'Valor'],
  ['Incluído', 'Humano nomeado que treina, batalha, comanda equipe ou tem momento plausível de elenco.'],
  ['Repetição', 'Mesmo personagem em obra/era diferente permanece como nova linha.'],
  ['Excluído', 'Pokémon sem treinador, NPC puramente civil e classe genérica sem nome.'],
  ['Limite', 'Lista de candidatos para curadoria; novas obras e personagens de episódio exigem revisão contínua.']
]
sources.getRange('A2:C2').format.font = { name: 'Arial', size: 15, bold: true, color: '#1F1F1F' }
sources.getRange('A4:C4').format = { fill: '#4D5B47', font: { name: 'Arial', size: 10, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center' }
sources.getRange('A13:B13').format = { fill: '#4D5B47', font: { name: 'Arial', size: 10, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center' }
sources.getRange('A5:C11').format.font = { name: 'Arial', size: 10 }
sources.getRange('A14:B17').format.font = { name: 'Arial', size: 10 }
sources.getRange('A:A').format.columnWidth = 38
sources.getRange('B:B').format.columnWidth = 58
sources.getRange('C:C').format.columnWidth = 80
sources.getRange('A4:C11').format.verticalAlignment = 'center'
sources.getRange('A13:B17').format.verticalAlignment = 'center'
sources.getRange('A14:B17').format.wrapText = true
sources.freezePanes.freezeRows(4)

workbook.recalculate()
await fs.mkdir(outputDir, { recursive: true })
const preview = await workbook.render({ sheetName: 'Candidatos', range: 'A1:D32', scale: 1.2, format: 'png' })
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()))
const exported = await SpreadsheetFile.exportXlsx(workbook)
await exported.save(outputPath)

const inspection = await workbook.inspect({
  kind: 'table',
  range: 'Candidatos!A1:D15',
  include: 'values,formulas',
  tableMaxRows: 15,
  tableMaxCols: 4,
  maxChars: 5000
})
const errors = await workbook.inspect({
  kind: 'match',
  searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',
  options: { useRegex: true, maxResults: 100 },
  summary: 'formula error scan'
})

console.log(JSON.stringify({ outputPath, previewPath, rows: groups.length }))
console.log(inspection.ndjson)
console.log(errors.ndjson)
