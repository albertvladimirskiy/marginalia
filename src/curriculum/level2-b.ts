import type { LessonContent } from '../data/types';

/** Level-2 lessons, second batch. Original prose; demonstration passages are labelled. */
export const LEVEL2_B: LessonContent[] = [
  {
    id: 'e-07',
    track: 'essay',
    title: 'Memoir: the double perspective',
    masterLens: 'Baldwin: the child seen by the man',
    hook: 'A memoir has two people in it: the one who lived the moment and the one who is telling it. The writing happens in the gap between them.',
    body: `Memoir fails in one of two ways. Either the grown writer lends the child an adult's vocabulary and insight, so that a seven-year-old reflects on class and shame in perfect sentences. Or the adult sentimentalizes, wrapping the memory in a warm haze of *how simple life was*. In both, the two selves have collapsed into one, and the essay loses its tension.

The remedy is to keep them apart. The **experiencing self** is the person who was there: limited, concrete, often wrong. The **remembering self** is the person who writes: older, informed, with the meaning of the thing in hand. Memoir's energy lives in what the second knows and the first did not.

James Baldwin is the model. In essays like "Notes of a Native Son" he writes about his father and himself as a young man, with the full knowledge of someone who has since understood both. The younger Baldwin is allowed his rage and his blindness; the older one sees what produced them. The essay never lets the man's wisdom flatten the boy's experience, and never lets the boy's anger pass unexamined.

How to hold both:

- **Render the then-self faithfully.** Only what the child could see, hear and understand. Use their misreadings: the man who waits politely and is taken for contempt. A child's wrong interpretation is better material than a correct one.
- **Let the now-self enter in short, marked intrusions.** *I know now. I did not understand then.* Use them sparingly, and make each one add a fact the child could not have known. If it merely repeats the scene, cut it.
- **Make the gap the meaning.** The distance between what happened and what it was is the essay's subject. Do not close it for the reader.
- **Do not be wiser in every sentence.** The remembering self may still not understand. *I have never been able to say why I did that* is stronger than a tidy explanation.
- **Do not forgive or condemn on the last page.** Absolution and accusation are both ways of ending the conversation. Leave the people as they were, seen at the angle you can honestly manage.

Tense helps. Tell the scene in the past tense, and give the remembering self the present: *I know now.* The shift marks whose voice you are hearing.

The passage below is an original demonstration, a boy in a hardware store watching his father count coins. Mark every sentence that belongs to the child and every one that belongs to the man.`,
    modelPassage: {
      text: 'My father stood at the counter of the hardware store counting out coins for a hinge, and I, who was seven, was ashamed of the coins. They were small and many. The man behind the counter waited with his hands flat on the glass, politely, which I took for contempt. I looked at the floor, at the paint cans, at nothing. I know now that the man was only waiting, and that my father’s slow counting was a kind of dignity, each coin put down like a sentence he had decided to finish. I did not know it then. I knew only that I wanted to be somewhere else.',
      source: 'Original demonstration (technique after Baldwin), written for this lesson',
    },
    questions: [
      'Mark each sentence as belonging to the child or the adult. Where exactly does the voice change, and what signals it?',
      'The child misreads the clerk’s politeness as contempt. Why is that misreading more useful to the essay than an accurate reading would have been?',
    ],
    exercise: {
      prompt: 'Write a childhood moment, told with both what you knew then and what you know now. The adult may tell us something the child could not have understood, but should not tidy it away.',
      constraints: [
        'Render the moment as a scene, with at least one line of dialogue and one sensory detail.',
        'Include at least two marked intrusions of the remembering self.',
        'The remembering self must tell us something the child could not have known.',
        'Banned: little did I know, I learned that, to this day.',
        'In the last paragraph, neither forgive nor condemn anyone.',
      ],
      minWords: 400,
      maxWords: 650,
    },
    rubric: ['Faithful child’s-eye scene', 'Value of the adult’s intrusions', 'The gap as meaning', 'Honesty (no tidy absolution)', 'Concrete detail'],
    pitfalls: [
      'A child who reflects in adult sentences.',
      'An adult who explains the whole scene and leaves nothing to find.',
      'A last paragraph that forgives or condemns, ending the conversation.',
    ],
    microConstraint: null,
  },
  {
    id: 'fi-07',
    track: 'fiction',
    title: 'Time: scene versus summary',
    masterLens: 'Tolstoy: years in a paragraph, an hour in ten pages',
    hook: 'Fiction is a machine for controlling time. The writer chooses what to slow down, and that choice tells the reader what matters.',
    body: `A story is not a record of what happened. It is a decision, sentence by sentence, about how much time to spend. A careful writer has three speeds to choose from.

- **Scene.** Time at the speed of life. The reader gets the moment as it happens: dialogue, gesture, the room. Every line is a minute or less. Scene is expensive; it is used for what matters.
- **Summary.** Time compressed. *For the first years they worked in shifts.* Months and years go by in a sentence or a paragraph. Summary is cheap and fast, and it gives pattern, habit and the sense of a life.
- **Ellipsis.** Time skipped. A white-space break, *Three winters later*. What is left out is left out, and the reader is trusted to fill it.

Tolstoy is the master of the shift among them. In *The Death of Ivan Ilyich* a whole career and marriage pass in a few pages of summary; then, when the illness begins, time slows until single afternoons take whole chapters. The proportions say more than any statement could: the career was a few pages, and the last weeks were everything.

The rules of thumb:

1. **Scene for the turning points.** If a moment changes something, slow down for it. If it only confirms something, summarize it.
2. **Summary for pattern.** What happened a hundred times can be told once. Habitual verbs do the work: *would, used to, every Friday, by spring*. A summary full of specifics (the van, the second freezer) is vivid. One full of abstractions (*they grew closer over the years*) is a plot synopsis.
3. **Zoom from summary into scene.** The cleanest move in fiction: years in a paragraph, then a single morning. The shift from habitual to particular — *On the morning of the signing* — tells the reader to lean in.
4. **Ellipsis for the unimportant.** Do not narrate the journey if nothing in it matters. Do not narrate the argument if the aftermath is the point.

The passage below is an original demonstration: ten years of two brothers and a shop, then a single morning. Count the years the summary covers and the seconds the scene covers, and ask what the ratio is saying.

Your exercise follows the same shape with a friendship. The challenge is the last move: the scene should change something between the two people, and the narration should not announce what.`,
    modelPassage: {
      text: 'The Okafor brothers opened the shop in 2003 with one freezer and a debt. For the first years they worked in shifts so that the lights were never off, Chidi days and Emeka nights, passing the till between them like a baton, and by 2008 they had two freezers, a van, and a way of not talking about money. They married; the wives came into the shop and left it again. They quarrelled over the lease, the van, a cousin. In 2013 they bought out the landlord. On the morning of the signing Emeka arrived first and stood in the doorway with the keys in his hand. When Chidi came in behind him, he said, “It’s smaller than I remember.” “It was always this size,” Chidi said.',
      source: 'Original demonstration (technique after Tolstoy), written for this lesson',
    },
    questions: [
      'How many years does the summary cover, and how much time does the scene cover? What does that ratio say about what matters to the story?',
      'Find a habitual or specific detail in the summary that does the work of a scene. What would be lost if it were replaced with "they grew closer over the years"?',
    ],
    exercise: {
      prompt: 'Tell ten years of a friendship in summary, then end in one scene in real time. The scene must change something between the two people without saying so.',
      constraints: [
        'Summarize at least ten years in the opening, in no more than 150 words.',
        'Use habitual verbs (would, used to, every) at least twice in the summary.',
        'End with one scene in real time, with dialogue.',
        'At least 15% dialogue.',
        'The scene must change something between the friends, but the narration must not say what.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Control of tempo', 'Specificity in the summary', 'The zoom into scene', 'What the scene changes', 'Restraint (no announcing)'],
    pitfalls: [
      'A summary of abstractions ("they grew closer") rather than specifics.',
      'Narrating every year in scene, so nothing is emphasized.',
      'A final scene that confirms what the summary already said.',
    ],
    microConstraint: null,
  },
  {
    id: 'p-07',
    track: 'philosophy',
    title: 'Objection and reply',
    masterLens: 'Aquinas by way of Pascal: the disputed question',
    hook: 'The medieval masters did not defend a view and hope. They wrote the best arguments against it first, in their own voice, and then answered them one by one.',
    body: `The scholastic philosophers of the Middle Ages built a form of argument that is still the cleanest way to think through a hard claim. Its best-known user was Thomas Aquinas, and the form is the **disputed question**. It runs like this:

1. **The question**, posed as *Whether…*. *Whether a promise should be kept when the promiser no longer believes in it.* It is a yes-or-no question about which reasonable people differ.
2. **The objections**, usually three. Each begins *It seems that not…* and gives the best argument for the answer you will end up rejecting. These are not straw men: the form requires the objector to be as good as you can make him.
3. **On the contrary**, a short counterweight: an authority, a fact, a consideration pointing the other way.
4. **I answer that**, the body. Here the author gives the position and the reasoning, usually through a distinction that dissolves the apparent contradiction.
5. **Replies to the objections**, one for each. Each objection is answered in turn, and the answers differ: one is conceded in part, one is turned by a distinction, one shown to rest on a false premise.

The genius of the structure is that it cannot cheat. A writer who must state the objections before replying cannot ignore them; a reader can see at once whether each reply meets its objection or dodges it. Pascal turned the method into literature centuries later in his *Provincial Letters*, where an inquirer lets his opponents speak at length and exposes them by their own words. The attention to the other side is the point.

How to use it today:

- **Choose a question that really divides people.** *Whether ambition is a virtue* works. *Whether murder is wrong* does not.
- **Write the objections at full strength.** Ask: who believes this, and what is the best thing they would say? If your opponent would not recognize the objection, rewrite it.
- **Let the "I answer that" do real work.** The body should make a distinction or state a principle. If it merely repeats your opinion, the replies will be empty.
- **Vary the replies.** Concede what is true. Where the objection is a good argument for a different conclusion, say so. Denying everything is a sign you did not understand the objection.

The passage below is an original demonstration in the form, on a small question. Notice how short each part is and how little room there is for evasion.`,
    modelPassage: {
      text: 'Whether a promise should be kept when its maker no longer believes in it. Objection 1. It seems not, for a promise binds only through the will, and the will has changed. Objection 2. To keep a promise one disbelieves is hypocrisy. On the contrary, a person who keeps only the promises he still believes in is making none. I answer that a promise is a gift of the future to another, and what is given is no longer ours to withdraw because our feelings have shifted. Reply to Objection 1. The will that binds is the will that promised, and that will does not expire with the mood. Reply to Objection 2. It is hypocrisy to pretend belief; it is fidelity to keep faith without it.',
      source: 'Original demonstration (the disputed-question form), written for this lesson',
    },
    questions: [
      'The "On the contrary" is a single sentence. What work does it do before the main answer begins?',
      'Compare the two replies. In what way does each meet its objection rather than merely deny it?',
    ],
    exercise: {
      prompt: 'Defend a claim about free will against three objections, using the form of the disputed question.',
      constraints: [
        'State the question in the form "Whether …".',
        'Give three objections, each at full strength.',
        'Include an "On the contrary" and an "I answer that" before the replies.',
        'Answer each objection differently: concede one in part, and meet another by a distinction.',
        'Banned: obviously, clearly, of course.',
      ],
      minWords: 450,
      maxWords: 750,
    },
    rubric: ['Strength of the objections', 'Clarity of the answer and its distinction', 'Fit between replies and objections', 'Variety of the replies', 'Economy'],
    pitfalls: [
      'Objections an opponent would not recognize.',
      'An "I answer that" that only repeats the position without reasoning for it.',
      'Three replies that are all flat denials.',
    ],
    microConstraint: null,
  },
  {
    id: 'st-06',
    track: 'style',
    title: 'Departure: from Dostoevsky',
    masterLens: 'Dostoevsky, then away',
    hook: 'Imitation is a ladder. The point is to climb it, then leave it behind and use what you learned in a voice nobody else could have written.',
    body: `You have copied a voice and then borrowed its moves. A third step is the hardest, and the only one that makes you a writer rather than a good imitator: **departure**. You keep what the master taught you and discard everything that is merely him.

What do you keep? The engine. Dostoevsky's underground voice works because of a few structural things: it argues with itself, it retracts in flight, it anticipates its reader, and it wants to be thought well of while confessing it is not. Those are not features of nineteenth-century Russian prose. They are features of a certain kind of human mind, and every century has them.

What do you drop? The costume and the rhetoric: the address to "gentlemen," the grand abstractions, the Victorian thunder, the long ornamental periods. These belong to his time, his translator and his temperament. When you carry them forward, you are doing impersonation, not writing.

A practical method:

- **Translate into your own speech.** How do you actually correct yourself? *I mean. No, wait. Okay, that isn't fair.* Those are your retractions. Use them in place of *Or no, not courage.* The function is identical; the sound is yours.
- **Use your own nouns.** The stakes should come from your world: a group chat, a spreadsheet, a parking space. Specific, current objects will do more than any amount of period flavour.
- **Shorten the sentences, then find your length.** The long Dostoevskian sentence is one possible rhythm, not the only one. Find the length at which *you* think when you are embarrassed.
- **Keep the honesty problem.** The deepest thing in the voice is that its candour is also a performance. That survives translation. It is the thing worth stealing.

Test the result. Read it to someone who has read the original and ask whether it sounds like Dostoevsky. If yes, you have not departed yet. Then read it to a friend and ask whether it sounds like you. If it does, you have.

The passage below is an original demonstration of departure. It keeps the retraction and the self-interrupting honesty, and has none of the rhetoric. The toast is the same one from the pastiche lesson, told by someone else, in another idiom.`,
    modelPassage: {
      text: 'I wrote the toast on Tuesday and rewrote it on Wednesday. By Thursday it was all jokes, and by Friday none of the jokes were mine. It’s fine. I’m not saying it wasn’t fine. I read it out loud in the car — no, I read it at the car, standing, with the engine off, like a person rehearsing a confession. Anyone who has done that knows. The thing I keep coming back to is the pause I put after the second joke, which I timed.',
      source: 'Original demonstration (departure from Dostoevsky), written for this lesson',
    },
    questions: [
      'Find the retraction in flight in this passage. How does it do the same job as Dostoevsky’s "Or no", without any of his language?',
      'Which details in the passage could belong only to this speaker, and what would be lost if they were replaced with general ones?',
    ],
    exercise: {
      prompt: 'Rewrite your Dostoevsky pastiche (or write a fresh confession) in your own idiom. Keep the self-interruption and the retraction; drop everything that sounds like Dostoevsky.',
      constraints: [
        'Banned: gentlemen, spiteful, underground, you will say.',
        'No sentence longer than 30 words.',
        'At least three sentences under 6 words.',
        'Include at least two retractions in flight, in your own phrasing.',
        'Use at least three specific nouns from your own world.',
      ],
      minWords: 300,
      maxWords: 500,
    },
    rubric: ['Retention of the engine', 'Absence of the costume', 'Sound of your own idiom', 'Specificity of the material', 'Honesty that is also a performance'],
    pitfalls: [
      'Keeping the vocabulary and changing the subject, which is pastiche rather than departure.',
      'Dropping the self-interruption and ending up with a plain monologue.',
      'Replacing the rhetoric with generic informality, rather than your own voice.',
    ],
    microConstraint: null,
  },
  {
    id: 'e-08',
    track: 'essay',
    title: 'The essay’s turn',
    masterLens: 'Didion: the late revelation',
    hook: 'The best essays contain a moment when the reader’s understanding tilts. Everything before it is built to make the tilt possible.',
    body: `Many essays move in a straight line: here is my subject, here is what I think, here is why. A better essay, often, bends. Somewhere past the middle, the writer says or shows something that makes everything before it look different. This is the **turn**, and the reader remembers it long after they have forgotten the rest.

A turn is not a twist. A twist is a trick that hides information and then reveals it. A turn is an insight that changes the *meaning* of information the reader already has. After it, nothing earlier has to be unsaid; it simply means more, or something else.

Joan Didion's essays are often built this way. She will spend pages setting out an array of exact details (a place, a season, a series of events) with a calm, level surface, and then the angle shifts, and what looked like description turns out to have been argument. The revelation is late and unforced, and it relies on the reader having been given everything they need.

Kinds of turn:

- **Reversal.** *What I called laziness was fear.* The first interpretation was reasonable and wrong.
- **Widening.** The essay is not about you, or not only; the personal detail opens onto a general fact.
- **Revelation.** A fact held back (and honestly, not by trickery) arrives and recolours the rest.
- **Concession.** The writer turns on their own position and finds it incomplete.

How to build one:

1. **Plant before you turn.** Two or three early details must be capable of meaning something else after the turn. They should be present for their own sake first.
2. **Keep the surface honest.** Do not slip the reader false information. The first half is true as far as it goes.
3. **Place it late, but not last.** Somewhere in the final third. After it, give the new meaning room: a paragraph that follows the consequences.
4. **Land on the new meaning.** The ending should carry the turn forward. A summary of the first half is exactly what to avoid.
5. **Do not announce it.** *Suddenly I realized*, *little did I know*. These flags tell the reader how to feel instead of giving them the change.

The passage below is an original demonstration in the manner, a small essay about keeping receipts. Find the sentence where the habit changes its meaning, and decide which earlier details were planted for it.`,
    modelPassage: {
      text: 'I keep receipts. Not for taxes, which I file in March with a shrug, but in a shoebox, in order, going back to 2009. I have told people it is thrift, and when pressed, anxiety, and once, memorably, a charming eccentricity. Last week I found the receipt for the dinner at which my sister told me she was leaving the country: two entrées, a shared dessert neither of us finished. It was folded in four. I had kept it, I saw, the way one keeps a ticket stub, not as proof of a purchase but as proof of a place I had stood. The shoebox is not an account book. It is the only record I trust that I was there.',
      source: 'Original demonstration (technique after Didion), written for this lesson',
    },
    questions: [
      'Which sentence is the turn? What had the habit meant before it, and what does it mean after?',
      'Identify two details planted early that gain a second meaning after the turn.',
    ],
    exercise: {
      prompt: 'Write an essay about a habit that turns to reveal what the habit protects. Describe it plainly first, plant your details, and place the turn late.',
      constraints: [
        'Open by describing the habit plainly, with exact detail.',
        'Plant at least two details early that mean something different after the turn.',
        'Place the turn in the final third of the essay.',
        'Banned: suddenly, little did I know, it dawned on me, in conclusion.',
        'End on the new meaning, not a summary of the first half.',
      ],
      minWords: 450,
      maxWords: 750,
    },
    rubric: ['Quality of the turn', 'Planted details', 'Honesty of the first half', 'Placement and proportion', 'The ending'],
    pitfalls: [
      'A twist that hides information instead of changing its meaning.',
      'Announcing the turn ("suddenly I realized") instead of enacting it.',
      'Ending on a summary of the opening half.',
    ],
    microConstraint: null,
  },
  {
    id: 'fi-08',
    track: 'fiction',
    title: 'Flashback without stalling',
    masterLens: 'Woolf: memory as present tense',
    hook: 'A flashback should not pause the story to explain the past. It should be a moment when the past breaks into the present and changes what the present means.',
    body: `Flashbacks have a bad reputation, and mostly for good reason. They stop the story to give information. The present scene freezes, the narrator clears their throat, and the reader is taken out for a paragraph or three of backstory in the past perfect tense (*he had been, she had said, they had gone*), at the end of which the original scene must be restarted like a stalled engine.

Virginia Woolf shows a better way. In *Mrs Dalloway*, Clarissa walks through London on a June morning and the past comes up out of the present: a smell, a sound, a gesture, and she is back in a country house thirty years earlier. The memory does not interrupt the story; it is part of it. The past arrives in her mind as vividly as the street, and then the street returns. Memory, in Woolf, is present tense: it happens to someone now.

How to write a flashback that moves:

- **Enter on a trigger.** A specific sensory cue in the present scene: a word, an object, a smell, a voice. The reader should feel the door open, so the memory never begins from nowhere.
- **Use one "had", then drop into the simple past.** *He had been eleven, in the passenger seat of the Buick; the engine ticked.* After the first marker the reader knows where they are, and every further *had* is a drag.
- **Keep the present alive underneath.** A clerk waiting, a coin on the counter, a cough behind. The flashback should feel like it takes place in a held breath, not in a different book.
- **Stay short and sharp.** Usually a paragraph, sometimes a page. Leave at the most vivid image, not after exhausting it.
- **Return on an action.** Come back to the scene with a physical beat (*Behind him someone coughed*), not a statement that we are now back.
- **Make the memory change the meaning.** This is the test. If the flashback only supplies information, it can be told in a sentence. If it makes the present moment mean something it did not mean before, it has earned its place.

The passage below is an original demonstration. A clerk says one word, a man is eleven again, and he returns to the counter understanding something about his father. Notice the single *had*, the held breath of the present scene, and the way the last sentence uses the memory.`,
    modelPassage: {
      text: 'Dennis was counting out the fee when the clerk, without looking up, said “Next,” in exactly his father’s voice, and for a moment he was eleven, in the passenger seat of the Buick, the engine ticking, his father saying “Next” to the empty road each time a light went green, as though the road were a queue. He had loved that. He had thought it was a joke they shared. Behind him someone coughed. Dennis put the money on the counter, forty-five dollars in tens and a five, and the clerk stamped the receipt and slid it across, and only on the steps, in the cold, did he understand that his father had been saying it to himself.',
      source: 'Original demonstration (technique after Woolf), written for this lesson',
    },
    questions: [
      'What is the trigger, and how does the passage signal the move into the memory and back out?',
      'The final clause changes what the memory meant. What did Dennis believe about it before, and what does he understand now?',
    ],
    exercise: {
      prompt: 'Write a present scene interrupted by one memory that changes its meaning. Enter by a specific trigger, stay briefly in the past, and come back on an action.',
      constraints: [
        'Enter the memory through a specific sensory trigger in the present scene.',
        'At most three uses of had in the memory.',
        'Keep the memory under 40% of the total length.',
        'Return to the present scene on a physical action.',
        'The memory must change what the present moment means, without explaining it.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['The trigger', 'Control of tense', 'Momentum of the present scene', 'The return', 'Change of meaning'],
    pitfalls: [
      'A flashback that is a block of past-perfect backstory.',
      'A memory that explains instead of changing the present moment.',
      'A present scene that disappears for so long that the reader forgets it.',
    ],
    microConstraint: null,
  },
  {
    id: 'p-08',
    track: 'philosophy',
    title: 'Defining a term',
    masterLens: 'Murdoch: attention as moral vision',
    hook: 'Most arguments about contested words are really arguments about where the word’s edges are. Finding them is the work.',
    body: `Ask people whether a certain life was wasted and you will get a quick answer and a quarrel. The quarrel is rarely about the facts. It is about what *wasted* means: whether it describes a loss, a failure, an unused gift, a life that did nothing for others. The writer who wants to say something worth saying about waste must first decide what the word covers.

A dictionary will not do this for you. Dictionaries record usage; they settle nothing about a concept that people dispute. The philosopher's method is different. You do not look a term up; you **test** it.

A working procedure:

1. **Propose a definition.** One sentence, provisional. *To waste a life is to leave one's capacities unused.*
2. **Try clear positive cases.** What would everyone agree is an instance? *A gifted pianist who never touches the piano.* Does your definition cover it?
3. **Try clear negative cases.** What is plainly not an instance? *A farmer who tends one field for forty years.* Does your definition exclude it? If it does not, it is too wide.
4. **Hunt the boundary.** The interesting cases are the ones where intuitions split: the contented man who chooses to do little; the genius who burns out. These force you to decide what the word really tracks.
5. **Revise.** The definition will break somewhere. Mend it, and say what you changed and why. A definition that survives every test unchanged was probably too vague to be tested.

Two cautions. First, beware the **persuasive definition**, one that smuggles in a conclusion: *"Real freedom is obedience to the good."* If the definition does your arguing for you, you have not argued. Second, separate the term from its neighbours. *Waste* is not *failure*, *rest* or *regret*, and the distinction between them is where the sharpest thinking happens.

Iris Murdoch, in *The Sovereignty of Good*, gives a small case. A woman dislikes her daughter-in-law, finds her pert and tiresome, and, without any outward change, looks again, more fairly. Murdoch's point is that much of moral life happens in how we see, before anything is done. Her argument defines what attention is by following one such case, and then testing it. That is the method here.

The passage below is an original demonstration, a definition of *favor*, built the same way: a proposal, positive and negative cases, a hard one, and a quiet adjustment.`,
    modelPassage: {
      text: 'A favor is not merely something kind. A neighbor who waters your plants while you are away, expecting nothing, does you a favor; the same neighbor, watering them to be asked to dinner, is making an investment. A bank that waives a fee is not doing a favor, because the waiver is policy. Yet the clerk who bends the policy for you, at some risk to himself, is. The hard case is the favor that costs the giver nothing. If I hold a door, that is courtesy. If I hold a seat on a full train, it begins to be a favor, and the only difference is that someone else wanted the seat.',
      source: 'Original demonstration of a definition by cases, written for this lesson',
    },
    questions: [
      'The passage never gives a one-line definition of "favor." What does it do instead, and does the reader come away with a working definition anyway?',
      'Which case in the passage is the boundary case? What does it force the writer to decide?',
    ],
    exercise: {
      prompt: 'What is "wasting" a life? Define it with cases: propose a definition, test it against examples, counterexamples and a boundary case, and revise it.',
      constraints: [
        'State a provisional definition in one sentence, early.',
        'Give at least two clear examples, one counterexample and one boundary case.',
        'Revise the definition at least once, saying what the test showed.',
        'Distinguish the term from at least one near neighbour (failure, rest or regret).',
        'Banned: obviously, clearly, everyone knows, by definition.',
      ],
      minWords: 450,
      maxWords: 750,
    },
    rubric: ['Clarity of the definition', 'Quality of the cases', 'The boundary case', 'Honest revision', 'Distinction from neighbours'],
    pitfalls: [
      'A definition by synonym ("wasting means squandering").',
      'A persuasive definition that quietly assumes the conclusion.',
      'A definition that is never tested against a hard case.',
    ],
    microConstraint: null,
  },
  {
    id: 'st-07',
    track: 'style',
    title: 'Imitation: Woolf',
    masterLens: 'Woolf: the sentence that follows the mind',
    hook: 'Woolf’s sentences do not describe a mind from outside. They move the way a mind moves, one thing catching the attention and drawing it on to the next.',
    body: `Virginia Woolf wrote some of the most mobile prose in English. In *Mrs Dalloway* and *To the Lighthouse*, she lets the sentence travel with a character's attention. It starts on an errand, snags on something seen, drifts into memory, comes back by way of a sound, and finishes somewhere the opening gave no hint of. The effect is that you are not told about a consciousness; you are inside it.

Five habits make the style:

- **Free indirect style.** The narration slides into the character's own phrasing without a *she thought*. *What a morning—fresh as if issued to children on a beach* is Clarissa's judgment, in her voice, in the narrator's sentence. You hear the mind, not a report of it.
- **The long, associative sentence.** Subordinate clauses and dashes pile up, each one provoked by the one before. The sentence is long because the thought is going somewhere, not because the writer wants length.
- **The trigger.** The mind is moved by perception: a tree, a face, a sound. A change of direction in the sentence usually follows a thing seen or heard, so the mind and the world stay in contact.
- **The cutting short.** A long sentence followed by a short one, a blunt fact. The rhythm is the rhythm of attention: the drift and the return.
- **The intrusion of the world.** Clocks, bells, a car backfiring. They keep the present moment alive as the mind wanders, and they supply the beat the sentence resolves on.

What to avoid: the vague gesture at *stream of consciousness* in which anything goes. Woolf's apparent looseness is tightly engineered. Every drift is motivated, the grammar holds, and the sentence always returns to a point.

How to practise:

1. **Pick an errand.** Something ordinary, with a destination: posting a letter, buying bread.
2. **Choose a mind.** Someone with preoccupations: a worry, an anniversary, a grievance.
3. **Let perception pull the sentence.** At each fork, ask what the character would notice, and what it would remind them of.
4. **Find a way back.** The errand is the string on the kite. The mind can go anywhere as long as it returns.

The passage below is an original demonstration, one long sentence about a woman deciding which way to walk. Follow the sentence from its first clause to its last, and mark each place where the mind turned.`,
    modelPassage: {
      text: 'Clara Weston decided, standing at the kerb with the string bag cutting into her fingers, that she would go by the park after all, though the park meant the long way and the long way meant passing Harold’s office, where, if he happened to be at the window — but he never was, he was not a man who looked out of windows, which was one of the things — and the plane trees, anyway, were out, those great mottled trees that every spring made her feel that something had been promised, and she had never found out what.',
      source: 'Original demonstration (technique after Woolf), written for this lesson',
    },
    questions: [
      'Mark every point where the sentence changes direction. In each case, what triggers the change?',
      'The sentence stays grammatical even as it wanders. Which words bring it back to the main clause, and what does the return feel like?',
    ],
    exercise: {
      prompt: 'Render an ordinary errand through a mind, in the manner of Mrs Dalloway. Let attention pull the sentences, and bring each one home.',
      constraints: [
        'At least three sentences over 40 words.',
        'At least two sentences under 6 words.',
        'No filter verbs: thought, wondered, felt, knew, remembered.',
        'At least two changes of direction, each triggered by something perceived.',
        'Write entirely in close third person.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Free indirect style', 'Motivated drifting', 'Grammatical control in long sentences', 'Rhythm of long and short', 'The errand as spine'],
    pitfalls: [
      'Rambling with no trigger for the changes of direction.',
      'Labelling the thoughts ("she thought") instead of letting the narration take her voice.',
      'Long sentences that lose their grammar, so the reader cannot follow them.',
    ],
    microConstraint: null,
  },
];
