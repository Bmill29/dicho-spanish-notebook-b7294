const grammarTopics = {
  verbs: "Verb forms",
  conjunctions: "Conjunctions",
  prepositions: "Prepositions",
  order: "Word order",
  words: "Vocabulary",
};

const grammarRules = {
  verbs: [
    ["me gusta", "Gusta is a present-tense form of gustar. With an activity, use me gusta followed by the basic form of a verb, as in me gusta escuchar."],
    ["me gustan", "Gustan is plural because the things you like are plural. Me tells you who likes them."],
    ["quiero", "Quiero means “I want.” It is the yo form of querer. If another verb follows, keep it in its basic form, as in quiero ir."],
    ["vivimos", "Vivimos goes with nosotros, or “we.” In a sentence about where we live, -imos is the present-tense ending."],
    ["tengo que", "Tengo is the yo form of tener. Tengo que plus a basic verb means “I have to” do something."],
    ["voy a", "Voy is the yo form of ir. Before a place, voy a means “I’m going to.” Before a basic verb, it can introduce a plan, as in voy a estudiar."],
    ["estoy", "Estoy is the yo form of estar. Use it for where you are or how you feel right now, as in estoy en casa."],
    ["está|están", "These forms come from estar. Está goes with one person or thing, and están goes with more than one. They can tell you where someone or something is."],
    ["soy|somos", "These forms come from ser. Soy means “I am,” and somos means “we are.” They can identify or describe someone."],
    ["puedo|puedes|podemos", "These forms come from poder, meaning “can.” Puedo goes with yo, puedes with tú, and podemos with nosotros. Keep the next verb in its basic form."],
    ["hay", "Hay means “there is” or “there are.” The same form works with one thing or several things."],
    ["hablo|bebo|necesito|yo (?:como|estudio|trabajo)", "This is a present-tense yo form. For these verbs, the -o ending tells you the speaker is doing the action."],
  ],
  conjunctions: [
    ["y", "Y means “and.” It joins words, phrases, or ideas, as in mi hermana y yo."],
    ["o", "O means “or.” It connects alternatives, as in hoy o mañana."],
    ["pero", "Pero means “but.” It joins two ideas and shows how they differ."],
    ["porque", "Porque means “because.” What follows gives the reason for the first idea."],
    ["aunque", "Aunque can mean “although” or “even though.” It introduces a detail that might make the main idea surprising."],
    ["si", "Si without an accent can mean “if.” It introduces a condition. Sí with an accent means “yes.”"],
  ],
  prepositions: [
    ["con", "Con usually means “with.” It can introduce who is with you or what you use."],
    ["a la|al|a las", "A can point to a destination or a time. Before el, a and el combine to make al. With la or las, the words stay separate."],
    ["en", "En often means “in,” “on,” or “at.” In a phrase like en una casa, it tells you where something happens."],
    ["de", "De can show what something contains, where it comes from, or who it belongs to. Un vaso de agua is “a glass of water.”"],
    ["para", "Para can show a purpose or a recipient, as in para estudiar (“to study”) or para mi amigo (“for my friend”)."],
    ["sin", "Sin means “without.” Sin azúcar, for example, means “without sugar.”"],
  ],
  order: [
    ["dónde está|dónde están", "Start the question with dónde (“where”), then use estar. The thing you are asking about can follow, as in ¿Dónde está el baño?"],
    ["casa pequeña|casa grande|perro negro|vestido rojo|agua fría", "Describing words often come after the noun. English says “small house,” while Spanish says casa pequeña."],
    ["me gusta|me gustan", "Spanish puts me before gustar. The activity or thing you like is the subject, so it comes after gusta or gustan in this pattern."],
    ["no (?:quiero|tengo|puedo|voy|sé|es|está|me gusta)", "Put no before the verb or verb phrase to make it negative, as in no quiero (“I don’t want”)."],
    ["quiero|tengo|estoy|puedo|voy", "Spanish often leaves out yo when the verb ending already shows who is speaking. Both yo quiero and quiero can mean “I want.”"],
  ],
  words: [
    ["mis", "Mis means “my” when it comes before more than one thing. Use mi before a singular noun and mis before a plural noun."],
    ["por favor", "Por favor means “please.” You can add it to a short question or request to make it polite."],
    ["escuchar música", "Escuchar means “to listen to.” Spanish connects it directly to música, without a separate word for “to.”"],
    ["mañana", "Mañana by itself can mean “tomorrow.” La mañana means “the morning.”"],
    ["el baño", "El goes with the masculine noun baño. Together, they mean “the bathroom.”"],
    ["una casa pequeña", "Casa is feminine, so use una and pequeña. In this sentence they describe one small house."],
    ["un vaso de agua", "Un vaso de agua means “a glass of water.” Vaso is the glass you drink from."],
    ["la playa", "Playa means “beach.” It is feminine, so the singular definite article is la."],
    ["me llamo", "Me llamo is the usual way to introduce your name, like “My name is…” in English."],
  ],
};

function findGrammarNotes(spanish) {
  return Object.entries(grammarRules).flatMap(([topic, rules]) =>
    rules.flatMap(([pattern, explanation]) => {
      const match = spanish.match(new RegExp(`(?:^|[^\\p{L}])(${pattern})(?=$|[^\\p{L}])`, "iu"));
      return match ? [{ topic, phrase: match[1], explanation }] : [];
    })
  );
}
