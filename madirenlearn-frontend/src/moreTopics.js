// Extra "Generate Notes" topics. mergeTopics() adds these to the topics you already
// have (matching subjects by name, skipping duplicates), so nothing existing is lost.

const ADDED = {
  Mathematics: [
    ['Number and operations', 'Integers, fractions, decimals, percentages, ratio and proportion.'],
    ['Indices and standard form', 'Laws of indices, negative and fractional indices, standard form.'],
    ['Algebraic expressions and factorisation', 'Expanding, simplifying and factorising expressions.'],
    ['Linear equations and inequalities', 'Solving equations and inequalities, and showing solutions on a number line.'],
    ['Simultaneous equations', 'Elimination and substitution methods, and word problems.'],
    ['Quadratic equations', 'Factorising, completing the square and the quadratic formula.'],
    ['Sequences and patterns', 'Arithmetic and geometric sequences, nth term.'],
    ['Variation', 'Direct, inverse and joint variation.'],
    ['Graphs of functions', 'Straight lines, quadratics, gradient and interpreting graphs.'],
    ['Angles, polygons and circle theorems', 'Angle rules, interior and exterior angles, circle theorems.'],
    ['Mensuration', 'Perimeter, area, surface area and volume of common shapes.'],
    ['Pythagoras and trigonometry', 'Right-angled triangles, sine, cosine and tangent, bearings.'],
    ['Transformations and vectors', 'Reflection, rotation, translation, enlargement, and vector notation.'],
    ['Matrices', 'Matrix addition, multiplication, determinant and inverse.'],
    ['Statistics', 'Mean, median, mode, histograms, cumulative frequency.'],
    ['Probability', 'Simple and combined events, tree diagrams.'],
    ['Sets', 'Set notation, Venn diagrams and set problems.'],
    ['Commercial arithmetic', 'Profit and loss, simple and compound interest, taxes, exchange rates.'],
  ],
  English: [
    ['Parts of speech', 'Nouns, pronouns, verbs, adjectives, adverbs, prepositions and conjunctions.'],
    ['Tenses and verb forms', 'Simple, continuous and perfect tenses, and common errors.'],
    ['Sentence structure', 'Simple, compound and complex sentences, clauses and phrases.'],
    ['Punctuation and spelling', 'Commas, apostrophes, speech marks, and common spelling rules.'],
    ['Direct and indirect speech', 'Changing tense, pronouns and time words.'],
    ['Active and passive voice', 'Forming and using the passive correctly.'],
    ['Comprehension skills', 'Literal, inferential and vocabulary questions, answering in your own words.'],
    ['Summary writing', 'Selecting key points and rewriting concisely.'],
    ['Narrative and descriptive composition', 'Planning, structure, openings, endings and vivid language.'],
    ['Formal and informal letters', 'Layout, tone and content for letters and emails.'],
    ['Reports and speeches', 'Structure and language for reports and speeches.'],
    ['Figures of speech and idioms', 'Simile, metaphor, personification, proverbs and idioms.'],
    ['Literature: poetry and prose', 'Theme, character, setting, tone and writing literature essays.'],
  ],
  Shona: [
    ['Zvikamu zvehurukuro (parts of speech)', 'Mazita, zvivakwa, zviito, zvirevo nezvinongedzo.'],
    ['Mazita nemapoka awo (nouns and classes)', 'Noun classes, singular and plural forms.'],
    ['Zviito (verbs)', 'Verb forms, tenses and verb extensions.'],
    ['Kunyora kwemashoko (spelling and orthography)', 'Standard Shona spelling and common mistakes.'],
    ['Tsumo nezvirevo (proverbs and idioms)', 'Meaning and use of common proverbs and idioms.'],
    ['Nhetembo (poetry)', 'Analysing themes, imagery and structure in poems.'],
    ['Nyaya pfupi nengano (short stories and folktales)', 'Plot, characters, setting and lessons.'],
    ['Rondedzero (composition writing)', 'Planning and writing narrative and descriptive essays in Shona.'],
    ['Tsamba (letter writing)', 'Formal and informal letter layout and language.'],
    ['Kunzwisisa (comprehension)', 'Reading passages and answering questions.'],
    ['Tsika nemagariro (culture and customs)', 'Customs, totems, marriage and traditional values.'],
  ],
  'Combined Science': [
    ['Cells and organisation', 'Cell structure, tissues, organs and systems.'],
    ['Nutrition and digestion', 'Balanced diet, enzymes and the digestive system.'],
    ['Respiration and gas exchange', 'Aerobic and anaerobic respiration, breathing.'],
    ['Photosynthesis and plant nutrition', 'Requirements, products and limiting factors.'],
    ['Transport in humans and plants', 'Circulatory system, blood, xylem and phloem.'],
    ['Reproduction and growth', 'Human and plant reproduction, puberty, growth.'],
    ['Genetics and inheritance', 'Genes, chromosomes, dominant and recessive traits.'],
    ['Ecology and the environment', 'Food chains, nutrient cycles, pollution and conservation.'],
    ['Atomic structure and the periodic table', 'Protons, neutrons, electrons, groups and periods.'],
    ['Chemical bonding', 'Ionic, covalent and metallic bonding.'],
    ['Acids, bases and salts', 'pH, neutralisation and making salts.'],
    ['Metals and the reactivity series', 'Reactions of metals, extraction and rusting.'],
    ['Rates of reaction and energy changes', 'Factors affecting rates, exothermic and endothermic reactions.'],
    ['Forces and motion', 'Speed, acceleration, Newton\'s laws, moments.'],
    ['Work, energy and power', 'Energy transfers, efficiency and calculations.'],
    ['Heat, light and sound', 'Heat transfer, reflection, refraction and sound waves.'],
    ['Electricity and magnetism', 'Circuits, current, voltage, resistance and electromagnets.'],
  ],
  Accounts: [
    ['Double-entry bookkeeping', 'Debits and credits, and the accounting equation.'],
    ['Books of original entry', 'Journals, sales, purchases and returns books.'],
    ['Cash book and petty cash', 'Three-column cash book and the imprest system.'],
    ['Ledger accounts and the trial balance', 'Posting to ledgers and balancing off accounts.'],
    ['Final accounts of a sole trader', 'Trading, profit and loss account and balance sheet.'],
    ['Adjustments to final accounts', 'Accruals, prepayments, depreciation and bad debts.'],
    ['Bank reconciliation', 'Reconciling the cash book to the bank statement.'],
    ['Control accounts', 'Sales and purchases ledger control accounts.'],
    ['Correction of errors and suspense accounts', 'Types of errors and journal corrections.'],
    ['Partnership accounts', 'Appropriation account, capital and current accounts.'],
    ['Clubs and societies', 'Receipts and payments, income and expenditure accounts.'],
    ['Ratio analysis', 'Profitability, liquidity and efficiency ratios.'],
    ['Incomplete records', 'Preparing accounts from limited information.'],
  ],
  'Zimbabwean History': [
    ['Pre-colonial societies', 'Great Zimbabwe, Mutapa, Rozvi and Ndebele states.'],
    ['Early European contact and missionaries', 'Explorers, traders, missionaries and their impact.'],
    ['Colonisation of Zimbabwe', 'The BSAC, the Pioneer Column and the 1893 war.'],
    ['The First Chimurenga (1896-97)', 'Causes, leaders, course and results.'],
    ['Land alienation', 'Land Apportionment Act, Land Husbandry Act and their effects.'],
    ['Rise of nationalism', 'Early African organisations and nationalist parties.'],
    ['Federation and UDI', 'The Central African Federation and the 1965 UDI.'],
    ['The Second Chimurenga', 'Armed struggle, key battles and the role of the masses.'],
    ['Lancaster House and independence', 'Negotiations, the 1980 elections and independence.'],
    ['Post-independence developments', 'Education, health, land reform and economic changes.'],
    ['International organisations', 'League of Nations, UN, AU and SADC.'],
  ],
  Geography: [
    ['Weather and climate', 'Elements of weather, instruments, climate types.'],
    ['Rocks and weathering', 'Types of rock, weathering and erosion.'],
    ['Rivers and river landforms', 'River stages, erosion, transport and deposition.'],
    ['Settlement and urbanisation', 'Site, situation, urban growth and its problems.'],
    ['Population and migration', 'Distribution, growth, push and pull factors.'],
    ['Agriculture and land use', 'Farming systems, problems and conservation farming.'],
    ['Mining and industry', 'Mining in Zimbabwe, industrial location and impact.'],
    ['Energy and water resources', 'Renewable and non-renewable energy, dams and water supply.'],
    ['Map reading and interpretation', 'Scale, grid references, contours and cross-sections.'],
    ['Environmental management', 'Deforestation, soil erosion and sustainable use.'],
    ['Transport, trade and tourism', 'Transport networks, trade patterns and tourism.'],
    ['Natural hazards', 'Earthquakes, volcanoes, floods and droughts.'],
  ],
  Commerce: [
    ['Production and trade', 'Types of production, home and foreign trade, aids to trade.'],
    ['Retail and wholesale trade', 'Types of retailers and the role of wholesalers.'],
    ['Banking and financial services', 'Types of accounts, loans and other services.'],
    ['Insurance', 'Principles of insurance and types of cover.'],
    ['Transport and warehousing', 'Modes of transport and the functions of warehouses.'],
    ['Communication', 'Postal and telecommunication services and ICT in business.'],
    ['Advertising and marketing', 'Advertising media, branding and the marketing mix.'],
    ['Business documents', 'Enquiries, quotations, orders, invoices and receipts.'],
    ['Methods of payment', 'Cash, cheques, cards, mobile money and credit.'],
    ['Forms of business organisation', 'Sole trader, partnership, company and cooperative.'],
    ['Business finance', 'Sources of finance and their uses.'],
    ['Consumer protection', 'Consumer rights and protection bodies.'],
    ['International trade', 'Imports, exports and foreign exchange.'],
    ['Entrepreneurship', 'Starting and running a small business.'],
  ],
  FRS: [
    ['Meaning and nature of religion', 'What religion is, and its place in society.'],
    ['Traditional religion', 'Beliefs, ancestors, worship and practices.'],
    ['Christianity: life and teaching of Jesus', 'Birth, ministry, parables and teachings.'],
    ['Old Testament themes and prophets', 'Covenant, law, prophets and their messages.'],
    ['Islam: beliefs and pillars', 'The five pillars and core beliefs.'],
    ['Marriage and family life', 'Roles, responsibilities and challenges in the family.'],
    ['Moral issues', 'HIV and AIDS, drug abuse, corruption and honesty.'],
    ['Death and life after death', 'Beliefs and funeral practices.'],
    ['Religion and social justice', 'Human rights, peace and responsibility.'],
  ],
  'Heritage Studies': [
    ['Culture, identity and heritage', 'Meaning of culture and national identity.'],
    ['National symbols', 'Flag, coat of arms, anthem and their meanings.'],
    ['Traditional leadership and governance', 'Chiefs, headmen and traditional courts.'],
    ['Totems and clan systems', 'Totems, clans and their social role.'],
    ['Heroes and national shrines', 'National heroes, Heroes Acre and their significance.'],
    ['Constitution and citizenship', 'Rights, duties and the constitution.'],
    ['Indigenous knowledge systems', 'Traditional crafts, medicine and technology.'],
    ['Heritage sites', 'Great Zimbabwe, Khami, Matobo and their value.'],
    ['Unhu / Ubuntu values', 'Respect, honesty, cooperation and responsibility.'],
    ['Environment and sustainable development', 'Protecting natural heritage for the future.'],
  ],
  Agriculture: [
    ['Soil science', 'Soil types, formation, fertility and testing.'],
    ['Crop production', 'Land preparation, planting, weeding and harvesting.'],
    ['Livestock production', 'Cattle, goats, poultry and basic management.'],
    ['Farm tools and machinery', 'Common tools, safe use and maintenance.'],
    ['Pests and diseases', 'Common crop and livestock pests, control methods.'],
    ['Farm management and records', 'Planning, budgeting and record keeping.'],
    ['Agricultural marketing', 'Marketing channels, grading and storage.'],
    ['Water and irrigation', 'Water sources, irrigation methods and conservation.'],
    ['Conservation farming', 'Mulching, minimum tillage and crop rotation.'],
    ['Animal nutrition', 'Feeds, rations and feeding systems.'],
  ],
};

const GENERIC_COURSE_TOPICS = [
  ['Introduction and key terms', 'The main ideas, vocabulary and purpose of the course.'],
  ['Core skills and techniques', 'The essential skills you need to master.'],
  ['Practical applications', 'Using what you learn in real situations.'],
  ['Common mistakes and how to avoid them', 'Typical errors and how to correct them.'],
  ['Study tips and revision summary', 'How to revise effectively and a quick recap.'],
];

const norm = (value) => String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function findKey(keys, name) {
  const wanted = norm(name);
  const exact = keys.find((key) => norm(key) === wanted);
  if (exact) return exact;
  if (wanted.length < 5) return undefined;
  return keys.find((key) => {
    const k = norm(key);
    return k.length >= 5 && (k.includes(wanted) || wanted.includes(k));
  });
}

function addTopics(target, key, entries) {
  const existing = Array.isArray(target[key]) ? target[key] : [];
  const seen = new Set(existing.map((item) => norm(item.topic)));
  const additions = entries
    .filter(([topic]) => !seen.has(norm(topic)))
    .map(([topic, syllabus]) => ({ topic, syllabus }));
  target[key] = [...existing, ...additions];
}

export function mergeTopics(base = {}, extraCourses = []) {
  const merged = {};
  Object.keys(base).forEach((key) => {
    merged[key] = Array.isArray(base[key]) ? [...base[key]] : base[key];
  });

  Object.entries(ADDED).forEach(([subject, entries]) => {
    addTopics(merged, findKey(Object.keys(merged), subject) || subject, entries);
  });

  extraCourses.forEach((course) => {
    const title = course?.title;
    if (!title) return;
    const key = findKey(Object.keys(merged), title) || title;
    const entries = GENERIC_COURSE_TOPICS.map(([topic, syllabus]) => [
      topic,
      `${syllabus} (${title})`,
    ]);
    // Only pad courses that have little or no content already.
    if ((merged[key] || []).length < 5) addTopics(merged, key, entries);
  });

  return merged;
}

export default mergeTopics;