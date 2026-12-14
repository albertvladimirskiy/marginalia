import type { LessonContent } from '../data/types';

/** Foundations, continued: the craft lessons that follow the first fortnight. Original prose; demonstration passages are labelled. */
export const FOUNDATIONS_C: LessonContent[] = [
  {
    id: 'f-15',
    track: 'foundations',
    title: 'Paragraph architecture',
    masterLens: 'Orwell: the paragraph as a unit of thought',
    hook: 'A paragraph is a unit of thought, not a unit of length. It makes one move, and the reader should be able to say which.',
    body: `Ask a beginner where a paragraph ends and you will often hear "when it gets long." That is a typographic answer to a structural question. A paragraph is what a writer does with one thought: states it, develops it, and lets it land. When a paragraph does two jobs, the reader pays in attention. When it does none, they quietly stop reading.

Every good paragraph has an **opening move**, a **middle** and a **landing**.

- **The first sentence is a promise.** It tells the reader what this paragraph is for: a claim, a change of scene, a turn in the argument. *The shop closed in March, but the street had been losing it for years.* A reader who stops here should know the subject and the direction.
- **The middle keeps the promise.** Evidence, examples, steps, a scene. Everything here must serve the opening. If a sentence would fit equally well in the next paragraph, it probably belongs there. If it would fit in none, cut it.
- **The last sentence lands.** It can complete the thought, turn it, or hand it forward. It should not repeat the first sentence, and it should rarely be a summary. A summary announces that the paragraph failed to do its job on its own.

Two failures sit on either side:

- **The sprawl.** One paragraph, three ideas, no break. The test is to state the paragraph's single point in one sentence. If you need *and also*, split it.
- **The stack of crumbs.** A run of one- and two-sentence paragraphs, each making a claim and abandoning it. This is the bullet list in disguise. Merge the crumbs until each paragraph has earned its white space.

Fiction follows the same logic with different units: a beat of action, a shift of attention, a change of speaker, a move in time. Short paragraphs speed a scene up. A long one slows the world down around a thought or a place. Either choice should be deliberate.

One tool is worth keeping, a form of reverse outlining. After you have drafted, write beside each paragraph a label of its job in five words or fewer. If two neighbours get the same label, merge them. If one paragraph needs two labels, split it. If you cannot label one at all, you have found the problem.

The passage below is an original demonstration: one paragraph with a clear opening promise, a middle that keeps it, and a last sentence that turns toward whatever comes next. Label it, then do the same to your own.`,
    modelPassage: {
      text: 'The shop closed in March, but the street had been losing it for years. First the regulars moved: the plumber to the suburbs, the teacher to a flat nearer her school. Then the rents rose, and the tailor next door swapped his window of suits for a window of phone cases, which paid for the light and little else. By the winter before, the owner was opening at ten and shutting at four, and nobody could say when they had last seen him sell a thing. The sign came down on a Tuesday. Nobody on the street looked up, which was the real closing.',
      source: 'Original demonstration (technique after Orwell), written for this lesson',
    },
    questions: [
      'Label the passage’s job in five words or fewer. Which sentence is the promise, and which is the landing?',
      'The last sentence turns the paragraph rather than summarizing it. What would be lost if it read "In short, the shop had been dying for years"?',
    ],
    exercise: {
      prompt: 'Write five paragraphs about a place that changed, each with exactly one job. Begin each with a label in square brackets naming that job in five words or fewer.',
      constraints: [
        'Exactly five paragraphs, each with one clear job.',
        'Open each paragraph with a sentence that promises its subject.',
        'No paragraph longer than six sentences.',
        'Never end a paragraph by restating or summarizing its first sentence.',
        'Begin each paragraph with a bracketed label of its job.',
      ],
      minWords: 400,
      maxWords: 700,
    },
    rubric: ['One job per paragraph', 'Strength of the opening promise', 'Development in the middle', 'Landing sentences', 'Variation in paragraph length'],
    pitfalls: [
      'Two ideas in one paragraph, with no break between them.',
      'A run of one-sentence paragraphs that never develop anything.',
      'Ending a paragraph by summarizing its own first sentence.',
    ],
    microConstraint: null,
  },
  {
    id: 'f-16',
    track: 'foundations',
    title: 'Transitions and the logic of "and then"',
    masterLens: 'Montaigne: the digression that returns',
    hook: '"And then" is not a transition. It is a way of not saying how one thing leads to the next.',
    body: `Read a beginner's account of an afternoon and you will meet the same hinge over and over: *and then, next, after that, later*. Those words establish order, and nothing else. They are the grammar of a list. What a reader actually wants to know is *why* the second thing follows the first: because of it, in spite of it, as a result of it, in answer to it.

Screenwriters have a rule of thumb: between any two beats the hinge should be *but* or *therefore*, never *and then*. Beats joined by *and then* are a sequence. Beats joined by *but* and *therefore* are a story. The same holds for prose of every kind.

Four relations carry most of the logic of writing:

- **Cause** (*so, therefore, because, as a result*). The first thing produced the second.
- **Contrast** (*but, yet, still, however*). The second pushes against the first.
- **Elaboration** (*that is, in particular, for example*). The second narrows or illustrates the first.
- **Time that matters** (*until, once, by the time*). Sequence in which one event was waiting on another.

The strongest transitions use no connecting word at all. They are built into the sentences:

- **The echo.** The last words of one sentence return at the start of the next. *That was all he had left. All he had left was a ladder.*
- **The question and its answer.** *Why did the bank hold out? Because nobody else had read the contract.*
- **The pivot.** A lone *But*, placed exactly where the reader's expectation has just been built.

Montaigne, who wandered further from his subject than almost any essayist, never lets the wandering come loose. Each excursion ends with a gesture back to the question. A digression is a legitimate transition when its return is marked.

Be suspicious of decorative connectives: *moreover, furthermore, additionally*. They claim a relation the content has not earned. When you reach for one, ask what the relation actually is. Often the honest answer is "none," and the two sentences belong in different paragraphs. Sometimes the answer is *but*, and you have found a tension worth writing about.

In the passage below, an original demonstration, notice how many of the sentences are joined by cause, contrast or an echo, and how few by a bare connective. The scene is small, and it moves.`,
    modelPassage: {
      text: 'The alarm failed, so Daniel missed the 7:40 and took the 8:10, which put him on the platform beside the one person he had been avoiding since March. He pretended to read. She pretended not to see him pretending, and the pretending lasted until the doors opened, because neither could bear to be the first to look up. Once she had sat, he could not sit near her; once he stood, he was the only one standing. By the time they reached the river, the silence had stopped being something that happened to them and become something they were both maintaining.',
      source: 'Original demonstration (technique after Montaigne), written for this lesson',
    },
    questions: [
      'Find a transition in the passage that uses no connecting word at all. How does it still tell you how two things relate?',
      'Replace three of the connectives with "and then." What changes about the way the scene feels, and about who is responsible for the action?',
    ],
    exercise: {
      prompt: 'Write an account of a day in which every transition is causal or contrasting (but, so, therefore, because), never "and then".',
      constraints: [
        'Banned: and then, after that, afterwards, meanwhile, moreover, furthermore, additionally.',
        'Link each sentence to the one before it by cause, contrast or consequence.',
        'Use at least one echo transition, where a sentence opens with the words that closed the last.',
        'Include one marked digression that returns to the main line.',
        'No paragraph longer than five sentences.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Causal and contrasting logic', 'Variety of transitions', 'Echo and pivot', 'The digression and its return', 'Economy'],
    pitfalls: [
      'Replacing "and then" with "moreover," which is just as empty.',
      'Piling on connectives where a single pivot would do.',
      'A digression that never comes back to the main line.',
    ],
    microConstraint: null,
  },
  {
    id: 'f-17',
    track: 'foundations',
    title: 'Precision of diction',
    masterLens: 'Flaubert by way of Chekhov: le mot juste without preciousness',
    hook: 'The almost-right word is more dangerous than the wrong one, because nobody notices it is there.',
    body: `Flaubert was said to hunt for the one right word the way other men hunt for a lost key: a verb to give the sentence movement, a noun to name the thing, an adjective only if the noun could not do it alone. Chekhov carried the same exactness into a plainer style. Neither is asking for rare words. Exactness is not ornament. A precise word is often a short one, and the effort is spent on knowing what you mean.

A word can be wrong in three ways, and each needs its own check.

- **Meaning.** The near-synonym that is not quite the same thing. *Glance, glare, peer* and *gaze* are four different acts of looking. *Imply* and *infer* travel in opposite directions. A reader may not name the error, but they feel the fuzz.
- **Register.** The inflated word where the plain one is available: *utilize* for *use*, *commence* for *begin*, *a significant number of* for *many*. Inflation makes a writer sound as though they are being paid by the syllable.
- **Association.** Words carry weather. *Thrifty* and *stingy* describe the same man and take opposite sides. *Slim* and *gaunt* are a doctor's visit apart. Choose the one whose colour you intend.

Four habits tighten diction quickly:

1. **Go from the category to the member.** *Vehicle* becomes *van*, *flower* becomes *marigold*, *said something* becomes *muttered*. The specific word does the work of three modifiers.
2. **Audit your modifiers.** *Walked slowly* is usually *shuffled* or *strolled*. If the verb can carry the manner, release the adverb.
3. **Distrust the thesaurus.** If you would not say a word aloud to a friend, you probably do not own it. Take the replacement only if you could defend it in a sentence.
4. **Name the same thing the same way.** Calling a bank "the bank," then "the lender," then "the institution," then "the establishment" makes the reader wonder whether there are four parties. This elegant variation is a fault, not a style.

The passage below is a famous remark about this problem: Twain's description of the distance between the almost-right word and the right one. Notice that it makes its point with two ordinary nouns, which is also the point.

Your exercise has two halves. Describe a meal as exactly as you can, then defend twenty of your word choices in a list, each against the word you rejected. The defence is the real work: you cannot defend a word you chose by accident.`,
    modelPassage: {
      text: 'The difference between the almost right word and the right word is really a large matter—’tis the difference between the lightning bug and the lightning.',
      source: 'Mark Twain, letter to George Bainton (1888)',
    },
    questions: [
      'Twain compares two words using two things that sound similar but differ enormously in effect. What does the comparison do that an abstract statement of the same idea could not?',
      'Think of a near-synonym pair where the words differ in meaning, and another where they differ only in association. What is the difference in the kind of error each can cause?',
    ],
    exercise: {
      prompt: 'Describe a meal you remember in about 200 words. Then add a list of twenty word choices, each defended in one line against the nearest word you rejected.',
      constraints: [
        'Banned: very, really, thing, stuff, amazing.',
        'Describe the meal in 200 words or fewer before the list begins.',
        'Defend exactly twenty choices, each naming the word you rejected.',
        'Name the same thing the same way throughout the description.',
      ],
      minWords: 400,
      maxWords: 650,
    },
    rubric: ['Exactness of the words', 'Plainness over inflation', 'Quality of the defences', 'Consistency of naming', 'Economy'],
    pitfalls: [
      'Swapping plain words for fancy ones and calling it precision.',
      'Defences that restate the word instead of comparing it with the one rejected.',
      'Varying the name of the same thing to avoid repetition.',
    ],
    microConstraint: null,
  },
  {
    id: 'f-18',
    track: 'foundations',
    title: 'Tone control',
    masterLens: 'Didion: cool surface, pressure beneath',
    hook: 'The calmer the telling, the louder the thing it is not saying. Tone is the writer’s grip on the pressure.',
    body: `Tone is the writer's attitude toward the material, carried in diction, syntax and emphasis rather than announced. It is why two accounts of the same event feel opposite. A writer in control of tone knows which attitude they are taking, holds it steadily, and breaks it only when the break is the point.

Joan Didion's nonfiction is the standard example of a cool surface over a great deal of pressure: she reports times, names, objects and the exact words people said, and lets the emotion collect in what she chooses to report. In *The Year of Magical Thinking*, her account of her husband’s death, much of the grief is carried by procedure: what the hospital said, which forms were signed, what time it was. The restraint is not coldness. It is a kind of respect for the reader, who is trusted to supply the feeling.

Why the cool surface works on distressing material:

- **Flatness makes room.** A narrator who weeps asks the reader to weep. A narrator who notes the time on the stove clock lets the reader do it unprompted.
- **Exactness signals control.** Times, names and objects tell us someone is paying attention, and a person who is paying attention under strain is more alarming than one who is not.
- **Understatement raises the stakes.** The gap between how bad things are and how mildly they are described is the pressure.

To hold the tone:

1. **Choose the register and keep it.** Plain, exact, a little dry. No sudden adjectives of feeling (*devastating, terrible, heartbreaking*), which are the tone of someone who has stopped controlling it.
2. **Let the detail do the feeling.** A second cup taken from the cupboard says more than *she felt his absence*.
3. **Break it once.** The crack is the whole effect: one moment where the surface fails, a sentence that runs long, a sound, a gesture the narrator cannot manage. Make it brief and physical, and do not explain it.
4. **Then go back.** The return to calm after the crack is what makes the crack unbearable. If the tone stays broken, it was never held.

Cracking twice is the usual mistake. After the second, the reader decides this is simply an emotional piece and stops reading closely.

The passage below is an original demonstration. Find the last sentence before the break, then the break, then the return. Note how little the narrator says about how they feel.`,
    modelPassage: {
      text: 'The call came at 6:10, which I know because I looked at the stove clock, the one that runs four minutes fast. The doctor was courteous. She gave the time as 5:52, then the cause, then the name of the person who would help with the form. I wrote the name on the back of an envelope. I thanked her. I put the kettle on and took two cups from the cupboard, and then I was standing in the kitchen holding the second cup against my chest like a child, and a sound was coming out of me that I did not recognize. Then I put the cup back. The kettle boiled. I made the one tea.',
      source: 'Original demonstration (technique after Didion), written for this lesson',
    },
    questions: [
      'Locate the single break in the tone. Which words mark the moment the surface fails, and which mark the return?',
      'The narrator never says what they feel. What does the choice of a stove clock, an envelope and a second cup do instead?',
    ],
    exercise: {
      prompt: 'Narrate a distressing event in a calm, exact tone that cracks once. Hold the surface, break it, and return to it.',
      constraints: [
        'Banned: devastated, heartbroken, terrible, horrible, tragic, overwhelmed.',
        'At least three sentences under 8 words.',
        'Use exact facts (times, names, numbers, objects) at least four times.',
        'Break the tone once and only once, then return to the calm.',
        'Do not explain what the break means.',
      ],
      minWords: 300,
      maxWords: 500,
    },
    rubric: ['Consistency of tone', 'Exactness of detail', 'The single crack', 'The return', 'Restraint (no explaining)'],
    pitfalls: [
      'Naming the feeling instead of letting the detail carry it.',
      'Cracking more than once, so the piece reads as simply emotional.',
      'A flat tone with no crack, which reads as indifference.',
    ],
    microConstraint: null,
  },
  {
    id: 'f-19',
    track: 'foundations',
    title: 'Syntax as meaning: the periodic sentence',
    masterLens: 'Baldwin: the long sentence that earns its landing',
    hook: 'A long sentence that makes the reader wait for its meaning is a promise. The landing is how it is paid.',
    body: `Most English sentences give you their main clause first and let the rest trail behind: *She locked the door, tired, her hands cold, the till counted twice.* This is the **loose** sentence, and it is the natural one. Everything after the main clause is detail added to what you already know.

The **periodic** sentence reverses the order. It delays the main clause (the subject and its verb, the point) until the end, so that the reader holds a suspended structure in mind, waiting for it to close. *When the last customer had gone, when the lights were off and the till counted twice, when there was nothing left to do but face what the evening had shown, she locked the door.* Until the final four words nothing is resolved, and when they arrive, they land.

The classic example is the opening of Milton's *Paradise Lost*. The poem's whole subject (the first disobedience, the fruit, the death, the loss of Eden, the restoration) is set out before the main verb arrives in the sixth line: *Sing, Heavenly Muse*. By the time the verb comes, the reader is carrying the entire theme, and the invocation completes it. James Baldwin used the same architecture in prose: clause upon clause gathering pressure, then a short, plain phrase landing the point.

When the periodic sentence is worth building:

- **For a revelation.** The fact the whole sentence has been withholding is the last thing you read.
- **For a reversal.** Build an expectation across the suspended clauses, then overturn it in the main clause.
- **For weight.** A moment that matters deserves a sentence that takes time to get there.

Conditions for making it work:

1. **Hold the grammar together.** The reader must never lose the subject. Parallel structure (*when… when… when…*) works like a handrail through the suspension.
2. **Make the landing earn the wait.** The last clause must be the point: new, short, and plain. If it is only another detail, the structure has been spent for nothing.
3. **Do not stack parentheses.** Suspension is not interruption. Each held clause should push toward the main clause, not sidetrack from it.
4. **Use it sparingly, and set it among short sentences.** A paragraph of periodic sentences is a fog. One that lands, after three plain ones, is a blow.

The Milton below is a periodic sentence in verse. Read it aloud, and notice where your breath is held, and where it is finally released.`,
    modelPassage: {
      text: 'Of Man’s first disobedience, and the fruit\nOf that forbidden tree, whose mortal taste\nBrought death into the World, and all our woe,\nWith loss of Eden, till one greater Man\nRestore us, and regain the blissful seat,\nSing, Heavenly Muse,',
      source: 'John Milton, Paradise Lost (1667), Book I, lines 1–6',
    },
    questions: [
      'Where does the main verb arrive, and what has the reader been holding by the time it does?',
      'Rewrite Milton’s opening as a loose sentence, with the verb first. What is lost, and what, if anything, is gained?',
    ],
    exercise: {
      prompt: 'Write a paragraph built around three periodic sentences, each landing a revelation. Set them among shorter sentences so each can land.',
      constraints: [
        'At least three sentences over 30 words.',
        'At least three sentences under 6 words.',
        'In each long sentence, place the main clause in the last few words.',
        'End each long sentence on a revelation, not a repetition.',
      ],
      minWords: 150,
      maxWords: 400,
    },
    rubric: ['Suspension and landing', 'Grammatical clarity through the wait', 'Quality of the revelations', 'Contrast with short sentences', 'Economy'],
    pitfalls: [
      'Losing the subject somewhere in the suspension.',
      'A landing that is just another detail, so the wait is wasted.',
      'Every sentence periodic, so none of them lands.',
    ],
    microConstraint: null,
  },
  {
    id: 'f-20',
    track: 'foundations',
    title: 'Revising a page in five passes',
    masterLens: 'Tolstoy: revision as discipline',
    hook: 'Most revision fails because it tries to fix everything at once. Do one kind of fixing per pass, in order.',
    body: `Tolstoy revised obsessively. The story goes that his wife copied out *War and Peace* by hand more than once as he rewrote it. You do not need to match that to take the lesson: revision is not tidying but a set of different jobs, and doing them in the wrong order wastes the work. Polishing a sentence in a paragraph you are about to cut is the commonest waste.

The remedy is a protocol. Take a page through **five passes**, each with one kind of change, from largest to smallest:

1. **Purpose.** Write one sentence saying what the page is for: what the reader should know or feel by the end. Then mark anything that does not serve it. In this pass you may delete freely and add a missing point, but you change nothing else.
2. **Structure.** Order and proportion. Move the strongest material to where it will count, cut the warm-up at the opening, and check that the ending is an ending and not a place where you ran out of steam.
3. **Scene or argument.** Look at each unit (a scene, a paragraph, a step in the reasoning) and ask whether it works. Replace the vague with the specific; add the example the claim lacks; cut the second of two points that make the same point.
4. **Sentence.** Now, and only now, work line by line: strong verbs, filter words, hedges, padding, the three sentences in a row that begin the same way. This is the pass where the numbers from the app are most useful.
5. **Sound.** Read it aloud. Where you stumble, the reader will. Fix rhythm, a repeated sound, a sentence that trips on its own length. Last of all, commas and typos.

Rules that make it work:

- **One pass, one kind of change.** If you notice a typo in pass 1, leave it. It may be cut in pass 2.
- **Keep every version.** Seeing five versions side by side teaches you what each pass did, and lets you retreat if a change was wrong.
- **Time-box each pass.** Ten minutes each. A pass that runs forever turns into rewriting.

The passage below is a deliberately weak page, an original demonstration. It has flaws at every level: no clear purpose, a loose structure, abstract scenes, padded sentences and a sagging ending. Try it on the five passes in your head before you try your own page.

Pick a page from your archive that you have not touched in a while. Go in order.`,
    modelPassage: {
      text: 'So basically I think that the thing about Dad’s garage is that it was kind of a really important place for me growing up. It was full of tools and stuff and he was always out there working on things. I remember that it smelled like oil and sawdust and I felt very safe there. One time he let me hold the drill and I was really excited. He taught me a lot of things in that garage, like patience and how to measure twice. Anyway, he sold the house last spring, and it was sad. I think about the garage a lot and how much it meant to me.',
      source: 'Original demonstration of a rough page, written for this lesson',
    },
    questions: [
      'State in one sentence what this page is for. If you cannot, what does that tell you about its first pass?',
      'Pick one change that belongs in the structure pass and one that belongs in the sentence pass. Why would doing them in the other order waste effort?',
    ],
    exercise: {
      prompt: 'Take a page from your archive (150 to 200 words) through five named passes. Show every version, each followed by a one-line note on what that pass changed and why.',
      constraints: [
        'Begin with the original page, unchanged, under the heading "Original".',
        'Label five versions: Purpose, Structure, Scene, Sentence, Sound.',
        'After each version, add one line saying what the pass changed and why.',
        'Make only that pass’s kind of change in each version.',
        'End with two sentences: what was the page really about?',
      ],
      minWords: 700,
      maxWords: 1400,
    },
    rubric: ['Discipline of the passes', 'Quality of the purpose statement', 'Structural improvement', 'Sentence-level gains', 'Honesty of the notes'],
    pitfalls: [
      'Fixing sentences in pass 1, so later passes cannot see the structure.',
      'Five versions that are nearly identical, because each pass made only cosmetic changes.',
      'Notes that describe the change without saying why it was made.',
    ],
    microConstraint: null,
  },
];
