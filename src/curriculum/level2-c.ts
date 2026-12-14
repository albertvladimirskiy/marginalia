import type { LessonContent } from '../data/types';

/** Lessons beyond level 1, third batch. Original prose; demonstration passages are labelled. */
export const LEVEL2_C: LessonContent[] = [
  {
    id: 'fi-09',
    track: 'fiction',
    title: 'The unreliable narrator',
    masterLens: 'Dostoevsky: the narrator who protests too much',
    hook: 'An unreliable narrator is not a liar. It is a voice whose account the reader can check against what the story shows, and finds wanting.',
    body: `A reliable narrator tells you what happened and what it means, and the story takes their word. An unreliable narrator tells you what happened and what it means, and the reader slowly realizes that one or both are wrong. The pleasure is detective work. The reader keeps two stories in mind: the one the narrator tells, and the one the evidence suggests.

Narrators can be unreliable for different reasons, and the reason shapes the book:

- **Misperception.** A child, a drunk, someone ill or grieving sees truly but understands wrongly.
- **Self-deception.** The narrator needs a version of events in which they are right, and the version bends around the need. This is Dostoevsky's territory: the voice that argues too long and too hard.
- **Deliberate distortion.** The narrator lies to the reader, for gain or out of shame.
- **Limited knowledge.** The narrator simply does not know what the reader will come to learn.

The craft problem is the same in each: the reader must be able to catch the narrator out, and the narrator must never catch themselves out. A few techniques do most of the work:

- **Let the narrator report what they misread.** Another character's tears, a pause, a returned phone call. The narrator records the fact accurately and draws the wrong conclusion, which is how the reader gets the truth.
- **Protest too much.** *I was always fair.* Anyone who must say so is worried about it. Fairness that has to be announced is rarely the narrator's habit.
- **Give other voices room.** A line of dialogue from someone else, reported without comment, can contradict the whole account.
- **Keep the voice consistent and convincing.** The narrator must be believable as someone who believes themselves. If the voice winks, the effect dies.
- **Make the true story findable.** Plant enough evidence that a careful reader can reconstruct what actually happened. A narrator whose unreliability cannot be resolved is just confusing.

What not to do is explain it. The moment the author steps in to say *of course, he was lying to himself*, the reader loses the reward.

The passage below is an original demonstration: a narrator explains why ending a friendship was fair. Note the three or four details she records faithfully and misreads, and ask what actually happened to Elena.`,
    modelPassage: {
      text: 'I want to be fair to Elena. I was always fair to Elena, which is more than she ever managed with me. When she said I had “stopped asking questions,” I told her I had simply stopped needing to, which I thought was generous. She cried (I’ll say that, since I want this to be accurate) and for a long time I couldn’t understand why, as I had said nothing unkind. I had even held the door. Her mother, who has never liked me, rang twice afterwards and I let it ring, out of respect for Elena’s privacy, which is the kind of thing nobody notices I do.',
      source: 'Original demonstration (technique after Dostoevsky), written for this lesson',
    },
    questions: [
      'List three details the narrator reports accurately but misreads. What does each one tell you about what actually happened?',
      'Which sentences protest too much? What does the narrator seem afraid of?',
    ],
    exercise: {
      prompt: 'A narrator explains why they were right to end a friendship. Write it so the reader sees something the narrator does not.',
      constraints: [
        'First person throughout.',
        'The narrator never admits being wrong.',
        'Plant at least three details the narrator reports but misreads.',
        'At least 15% dialogue, so that other voices can contradict the narrator.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Gap between account and evidence', 'Convincing self-belief', 'Planted, findable details', 'Use of other voices', 'Authorial restraint'],
    pitfalls: [
      'A narrator who winks at the reader, so the irony collapses.',
      'Unreliability that cannot be resolved, so the reader just feels lost.',
      'Stepping in to explain that the narrator is deceiving themselves.',
    ],
    microConstraint: null,
  },
  {
    id: 'e-09',
    track: 'essay',
    title: 'Finance memo: bottom line up front',
    masterLens: 'Orwell: clarity as an ethic',
    hook: 'A decision memo is read by someone with ten other things to do. If the answer is not in the first two sentences, it is not an answer; it is a mystery.',
    body: `Most people write memos in the order they thought them: background, then analysis, then, near the end, the recommendation. It is the natural order for the writer and the worst order for the reader. The reader wants to know what you want them to decide, and whether to keep reading. So the military and business convention is **bottom line up front**: the recommendation comes first, then the support.

The structure of a one-page decision memo:

1. **The recommendation, in one or two sentences.** What should be done, by whom, by when. *Move $6,000 of the club's $9,000 reserve into a 12-month Treasury bill by January 31.* A reader who stops here knows what you want.
2. **The reasons, in order of strength.** Two or three, each a short paragraph with a number. Not a tour of everything you looked at.
3. **The risks, stated plainly.** What could go wrong, how likely, how bad. A memo that hides its risks is advocacy, and a careful reader knows it.
4. **What would change your mind.** A threshold or an event that would reverse the recommendation. It shows you have thought about being wrong.
5. **The next step.** Who does what next. If a decision is needed, say when.

Three habits make a memo trustworthy:

- **Quantify every claim, and give it a base.** "Returns have been strong" says nothing. "The fund returned 7% last year, against 5% for the index" can be checked. A number without a comparison is noise.
- **Use plain words.** *Use* beats *leverage*; *decide* beats *make a determination*; *we recommend* beats *it is suggested that*. Orwell's case for plain English was moral as much as stylistic: vague writing makes it easy to avoid saying who is responsible for what.
- **Put the actor in the sentence.** *The treasurer will move the funds*, not *the funds will be moved*.

One more discipline: **cut for the reader's time.** A single page, with a short paragraph per point. If a table says it faster, use a table. If a section does not change the decision, move it to an appendix or delete it.

The passage below is an original memo opening, with illustrative figures. Notice how much you know after two sentences, and how each later paragraph is there to be checked, not to be read for pleasure.`,
    modelPassage: {
      text: 'Recommendation: move $6,000 of the club’s $9,000 reserve into a 12-month Treasury bill by January 31, and keep $3,000 in checking. The reserve now earns nothing; at roughly 4 percent, the bill would add about $240 a year, enough to cover our printing costs. Risk: the money is locked for a year, so we could not use it for an emergency without a small penalty. The $3,000 in checking covers two months of our normal spending, which is longer than any past shortfall. If we expect a large unplanned cost before next January, we should not do this.',
      source: 'Original demonstration (illustrative figures), written for this lesson',
    },
    questions: [
      'What do you know after the first two sentences? What would the reader still need to know before deciding?',
      'Find the sentence that says what would change the recommendation. Why does including it make the memo more persuasive?',
    ],
    exercise: {
      prompt: 'Write a one-page memo recommending whether a student club should invest its reserve. State the recommendation first, then support it.',
      constraints: [
        'State your recommendation in the first two sentences.',
        'Banned: leverage, synergy, utilize, going forward, circle back, robust.',
        'Include at least three quantified claims, each with a base or a comparison.',
        'State what would change your recommendation.',
        'No paragraph longer than four sentences.',
      ],
      minWords: 300,
      maxWords: 500,
    },
    rubric: ['Bottom line up front', 'Quantified claims with bases', 'Risks stated plainly', 'Plain language and named actors', 'Economy'],
    pitfalls: [
      'Burying the recommendation after the background.',
      'Numbers with no comparison, so they cannot be judged.',
      'Passive sentences that hide who has to do what.',
    ],
    microConstraint: null,
  },
  {
    id: 'fi-10',
    track: 'fiction',
    title: 'Short-story structure',
    masterLens: 'Chekhov: the story that ends in change, not answers',
    hook: 'A short story is not a long story made small. It is one situation under pressure, ending at the moment something has changed.',
    body: `A novel can sprawl. A short story cannot afford to. In two or three thousand words there is room for one central situation, a handful of characters and one change. Most beginner stories fail on structure before they fail on sentences: they begin too early, they contain two stories, or they end by explaining.

A workable shape has five beats:

1. **The situation.** A person in a particular place and moment, with something already slightly wrong. Not a backstory tour. Start as late as you can: in the middle of an action, or at the edge of a decision.
2. **The complication.** Something disturbs the balance: a letter, an arrival, a request, a discovery. The person wants something now that they did not want a page ago.
3. **The escalation.** Their first attempts fail or make things worse. The cost of the want rises. Two or three steps, each sharper than the last.
4. **The crisis.** The moment they must choose, and each choice costs them something they care about. This is the heart of the story, and it should be a specific action in a specific place, not a reflection.
5. **The resolution.** The consequence of the choice. Not a summary, not an answer: a change, shown. The person is different, or the situation is, and the reader feels the difference without being told.

Chekhov's practice shows the principle. His stories rarely solve the problem they pose. He believed the writer's job was to state the question correctly, not to answer it, and the best of them end at a threshold: a decision has been made, a life has shifted, and what happens next is left open. The ending is a change, not a verdict.

Useful disciplines:

- **One central question.** State it in a sentence: *Will she sell the car?* If you cannot, the story is not yet one story.
- **Start late, end early.** Cut the first paragraph and see whether the story improves. It often does.
- **Every scene must turn something.** A scene that ends where it began is not a scene.
- **Let the crisis cost.** If the choice is easy, there is no story.

The passage below is an original demonstration: a story reduced to its five beats. Read it, then test whether each beat is a consequence of the one before it, not merely a successor.`,
    modelPassage: {
      text: '1. Situation: Rafi has until Friday to sell his late father’s car, and a buyer is coming at noon. 2. Complication: the glove box holds a notebook of his father’s handwritten mileage, years of it, ending a week before he died. 3. Escalation: the buyer arrives early, loves the car and offers more than it is worth, and Rafi finds he cannot hand over the keys. 4. Crisis: the buyer asks about the notebook, and Rafi must say whether it goes with the car. 5. Resolution: he keeps the notebook, takes the money, and drives the car one last time to the buyer’s house, writing down the mileage.',
      source: 'Original demonstration of a story in five beats, written for this lesson',
    },
    questions: [
      'What is the story’s central question, in one sentence? Which beat first raises it?',
      'The ending is a change rather than an answer. What exactly has changed for Rafi, and how does the last action show it?',
    ],
    exercise: {
      prompt: 'Plan a story of about 2,500 words in five beats, state its central question, and draft the opening scene.',
      constraints: [
        'Name the five beats, each in one or two sentences.',
        'State the story’s central question in one sentence.',
        'Open the scene mid-action, not with weather or waking up.',
        'No paragraph longer than five sentences.',
        'Banned: suddenly, little did she know, little did he know.',
      ],
      minWords: 450,
      maxWords: 800,
    },
    rubric: ['Clarity of the central question', 'Cause between the beats', 'A crisis that costs', 'An ending that is a change', 'The opening scene'],
    pitfalls: [
      'Beats that are merely sequential, one thing and then another.',
      'A crisis with an easy choice and no cost.',
      'Starting too early, with a long run-up before anything is at stake.',
    ],
    microConstraint: null,
  },
  {
    id: 'p-09',
    track: 'philosophy',
    title: 'The philosophical essay: a problem, not a position',
    masterLens: 'Sartre: philosophy from situations',
    hook: 'A weak philosophical essay begins with a conclusion and defends it. A strong one begins with a problem that its writer cannot yet solve.',
    body: `Students are taught to open an essay with a thesis. In philosophy that habit can mislead. An essay that starts from its conclusion has already decided that the difficulty is gone, and what is left is advocacy. Many of the best philosophical essays start from a different place: a **problem**, meaning a tension between claims that each seem true and cannot all be true together.

Sartre's lecture *Existentialism Is a Humanism* is built on situations rather than abstractions. He describes a young man who must choose between staying to look after his mother and leaving to join the Free French forces, and shows that no principle settles the choice for him. The philosophy comes out of the situation. That is a useful habit: before you argue anything, find the case that makes the problem hurt.

The shape of a problem-led essay:

1. **A situation.** A concrete case, in a paragraph. A person, a choice, something at stake.
2. **The problem.** State it as two or three claims that each seem compelling and cannot all hold. *We are what we value. We can change what we value.* If the first, revision looks impossible. If the second, what does the revising?
3. **Each side gets its due.** A paragraph for each claim, in its strongest form, with the best reasons for it. Do not rush to the side you prefer.
4. **Testing.** A case that stresses each claim. Where does it break? What does it cost to give it up?
5. **A position, scaled to the argument.** Say which claim you would give up, or how you would reconcile them. A position that follows from the testing, not one you brought in with you.
6. **What remains unsolved.** Honest philosophy ends by saying what the argument has not shown. It is a strength, not an admission of defeat.

Three things to watch:

- **Do not define your way out.** If you resolve the problem by redefining a key word, the problem was verbal and you should say so.
- **Keep the abstractions tied to cases.** Whenever a claim floats free for more than a paragraph, bring it back to a person doing something.
- **Say *I*.** Philosophy is not impersonal. *I find I cannot accept this* is an honest move.

The passage below is an original demonstration of the opening: a situation, then the problem stated as a pair of claims.`,
    modelPassage: {
      text: 'A woman is offered a job she would do well, and finds she does not want it. She wants to want it; everyone she respects would take it. Can she make herself want it? Here is the problem. If what she values is simply what she cares about, then she cannot choose to care, any more than she can choose to be hungry. But if she cannot change what she values, then her wish to want it is empty, and the people who urge her to grow up are asking for something impossible. Yet we do praise and blame people for what they value. Both claims seem true, and they do not fit together.',
      source: 'Original demonstration (technique after Sartre), written for this lesson',
    },
    questions: [
      'State the problem in the passage as two claims. Why does each seem true, and why can they not both be?',
      'The passage begins with a woman and a job rather than a definition of "value." What does starting with the case do that a definition would not?',
    ],
    exercise: {
      prompt: 'Write an essay on whether we can choose what we value. Begin with a situation, state the problem, give each side its due, and take a position only after testing both.',
      constraints: [
        'Open with a concrete situation, not a definition.',
        'State the problem as two claims that each seem true but cannot both be.',
        'Give each claim a full paragraph in its strongest form.',
        'End by saying what remains unresolved.',
        'Banned: obviously, clearly, of course, it is well known.',
      ],
      minWords: 500,
      maxWords: 800,
    },
    rubric: ['A genuine problem', 'Fairness to each side', 'Testing against cases', 'A position that follows', 'Honesty about what remains open'],
    pitfalls: [
      'Opening with a definition and using it to dissolve the problem.',
      'A problem so mild that no one would disagree.',
      'A position the testing did not earn, brought in from outside.',
    ],
    microConstraint: null,
  },
  {
    id: 'st-08',
    track: 'style',
    title: 'Imitation: Didion (technique only)',
    masterLens: 'Didion: the controlled cool',
    hook: 'The cool surface is not an absence of feeling. It is a decision to let exact facts, set side by side, do the feeling for the reader.',
    body: `Joan Didion is among the most imitable and most easily ruined of modern stylists, because her manner can be mimicked from the outside while the discipline is missed. This lesson is about technique only. It uses no phrases of hers, and the passage below is original. The aim is to see how a register is built, not to copy a voice.

What her prose does, in plain description:

- **A cool, level tone.** The narrator reports and does not exclaim. Even when the material is frightening or painful, the sentences keep an even temperature. The restraint is an act of control, and the reader feels what it holds back.
- **Repetition with small changes.** A phrase returns, sometimes four or five times, shifting a little each time, like a refrain. It works the way a drumbeat does: the repetition builds pressure, and the slight changes mark what is being learned or avoided.
- **The exact personal detail.** A date, a temperature, a street, a brand, a quantity. These facts anchor the narrator as someone who was there, and make the reader trust the account.
- **The flat statement beside the alarming one.** *The thermostat read fifty-one.* Two plain facts placed together, with no comment on how they should feel.
- **The first person as witness.** The *I* does not confess in the usual way. It notes, remembers, checks the record. The self is another thing to be reported accurately.

The risks of imitation are the usual ones: a thin imitation keeps the repetition and loses the exactness, so the result sounds mannered but says nothing. Another is the ironic detachment that has no stakes behind it. Cool works only when something hot is underneath.

How to practise:

1. **Start from a real event** in your own past, small enough to be exact about.
2. **Collect the facts.** Dates, numbers, objects. Aim for at least five.
3. **Choose one phrase to repeat**, and decide how it will shift. *I remember… I remember… I remember that I did not…*
4. **Keep the sentences short and plain.** Save the longer sentence for one moment.
5. **End on a fact, not a conclusion.** Let the reader reach the meaning.

The passage below is an original demonstration of the technique. Count the exact details, find the repeated phrase and notice what changes each time it returns.`,
    modelPassage: {
      text: 'I was thirty-one the winter the pipes froze in the house on Alder Street. I remember the date, because it was the sixteenth, and I remember the thermostat, which read fifty-one. I remember that I called the landlord twice, and that the second time he said he would come on Thursday. I remember that I did not mention that my mother was visiting. I remember the sound the pipes made, which was not a sound so much as an absence of one, a quiet where the water had been. I remember thinking that it was a good house. I have thought so since.',
      source: 'Original demonstration (technique after Didion), written for this lesson',
    },
    questions: [
      'List the exact details in the passage. What would be lost if each were replaced by a general word?',
      'The refrain "I remember" changes over the passage. What shifts between its first appearance and its last, and what does the final sentence do?',
    ],
    exercise: {
      prompt: 'Write the opening of a personal essay in a cool, repetitive, exact register. Choose a small real event and let the facts carry the feeling.',
      constraints: [
        'Repeat one phrase at least four times, changing it slightly each time.',
        'Use at least five exact details: dates, numbers, names or objects.',
        'At least three sentences under 8 words.',
        'Banned: very, really, felt, amazing, terrible.',
        'End on a plain fact, not a conclusion.',
      ],
      minWords: 250,
      maxWords: 450,
    },
    rubric: ['Control of tone', 'Exactness of detail', 'Use of repetition', 'Restraint', 'The ending'],
    pitfalls: [
      'Repetition with no exact details behind it, so the style is empty.',
      'Naming the emotion instead of placing facts beside each other.',
      'A cool surface with nothing at stake underneath.',
    ],
    microConstraint: null,
  },
  {
    id: 'e-10',
    track: 'essay',
    title: 'Investment thesis: variant perception',
    masterLens: 'Seneca on fortune: knowing what you cannot control',
    hook: 'A thesis that the market already agrees with is not a thesis. It is a description. The work is in saying how you differ, and how you could be wrong.',
    body: `An investment thesis is an argument with a price attached. Done well it is one of the clearest forms of writing, because it must say, in a few paragraphs, what you believe, why, and what would show you wrong. This lesson is about the writing, not about whether any stock is a good buy. Treat anything you write here as practice, not advice.

Investors use the term **variant perception** for the gap between what the market believes and what you believe. If your view matches the consensus, there is nothing to add, since the price already reflects it. A thesis earns its place only when it differs from the common view, and it must say precisely how.

The parts of a good thesis:

1. **The consensus.** What the market believes, and how you know. Point to something observable: the price, the multiple, the analysts' forecasts. *The stock trades at 12 times earnings, which implies growth below 3 percent.* Without this, you cannot show a gap.
2. **The variant view.** What you believe instead, in one sentence. *Growth will be closer to 7 percent, because the new product line is already half of orders.*
3. **The mechanism and evidence.** Why you believe it. Two or three specific, checkable facts, not a list of reasons to like the company.
4. **The bear case, at full strength.** The best argument against you, in terms its holder would accept. A thesis that cannot state its opposite fairly is salesmanship. The same discipline applies as in any steelmanned argument.
5. **What would prove you wrong.** Specific signals, with thresholds or dates. *If orders fall below 40 percent of revenue by the second quarter, the thesis is broken.* A thesis that cannot lose is a belief.

Seneca is a useful companion for the last point. His advice, repeated through the *Letters*, is to separate what is up to you from what is not. In investing the quality of your reasoning is up to you; the outcome is not. Writing down your thesis and its failure conditions in advance is how you judge your process rather than your luck, and how you keep from rewriting the story after the result.

The passage below is an original demonstration about a fictional company, with invented figures. Notice how little of it is about the company's virtues, and how much is about the gap between belief and price.`,
    modelPassage: {
      text: 'Harlan Tool trades at 11 times earnings, a price that assumes sales will shrink as its old hand-tool line fades. We think it will grow about 6 percent a year, because the new battery line already makes up half of orders and is growing at 20 percent. The bear case is fair: battery tools are a crowded market, margins there are thinner, and one large customer is a third of sales. We would be wrong if battery orders fall below 40 percent of the total by the second quarter, or if that customer cuts its orders by more than a fifth.',
      source: 'Original demonstration (fictional company, invented figures), written for this lesson',
    },
    questions: [
      'Where does the passage show what the market believes? What observable fact supports it?',
      'Which sentence would let a reader decide the thesis has failed, and why does a thesis need one?',
    ],
    exercise: {
      prompt: 'Write a thesis on a public company you follow, with the bear case at full strength. This is writing practice, not investment advice.',
      constraints: [
        'State the consensus view in the first paragraph, with one number that shows it.',
        'State your variant view in one sentence.',
        'Give the bear case at least one full paragraph, in terms its holder would accept.',
        'List at least two specific signals that would prove you wrong, with thresholds or dates.',
        'Banned: obviously, clearly, undervalued, compelling, robust.',
      ],
      minWords: 450,
      maxWords: 750,
    },
    rubric: ['Clarity of the variant view', 'Evidence for the consensus and the gap', 'Fairness of the bear case', 'Falsifiability', 'Plain language'],
    pitfalls: [
      'A thesis that agrees with the consensus and calls it a view.',
      'A bear case written so it can be easily dismissed.',
      'Failure conditions vague enough that nothing could trigger them.',
    ],
    microConstraint: null,
  },
  {
    id: 'e-11',
    track: 'essay',
    title: 'Clear business prose: cutting the jargon',
    masterLens: 'Orwell: politics and plain English',
    hook: 'Jargon is not just ugly. It is a way of saying something without saying who did it, or what, or when.',
    body: `Read the average corporate or university announcement and look for the person. Who is doing what? Often you cannot tell. *Resources will be reallocated in order to optimize outcomes.* By whom? From where? Optimized for what? The sentence is grammatical and says almost nothing, and the vagueness is useful to its author: no one can be held to it.

Orwell's essay on politics and the English language made this argument in 1946, and it still holds. His claim, put briefly, was that vague and padded writing is not only a style problem but a moral one. Ready-made phrases save a writer the work of thinking, and they let a writer avoid committing to what is meant. His remedy was a few plain questions: what am I trying to say, what words express it, and could I put it more simply?

A practical method for clearing a jargon-laden passage:

1. **Find the actor.** Look for who does something. If the sentence has no one, give it someone. *The dean will cut two sections of the course* is a statement; *two sections will be rationalized* is a fog.
2. **Replace the abstraction with the act.** Nouns made from verbs (*implementation, determination, utilization*) usually hide the action. *We will make a determination* becomes *we will decide*.
3. **Prefer the concrete number or date.** *In due course* becomes *by March 1*. *Significant savings* becomes *$40,000 a year*.
4. **Cut the throat-clearing.** *It is important to note that, going forward, in order to* can almost always be deleted whole.
5. **Check you have not changed the meaning.** Plain English is not a license to make claims the original did not. If the translation reveals that the original said nothing, say so and say what you assumed.

The most useful test is the question of who does what by when. If a sentence cannot answer it, either the sentence is empty or the author is avoiding the answer. Both are worth knowing.

The passage below is an original demonstration of jargon, written for this lesson to be translated. Read it and decide what, if anything, it actually commits anyone to. Then draft the version that says so in two sentences.

Your exercise uses a real piece of corporate or university communication. A real example makes the exercise honest: you will find out what the writer meant, or discover that they did not know either.`,
    modelPassage: {
      text: 'Going forward, stakeholders will be leveraged to operationalize a robust framework for the optimization of cross-functional deliverables, with a view to driving synergies and ensuring alignment on key priorities. It is anticipated that a determination will be made regarding the allocation of resources in due course.',
      source: 'Original demonstration of jargon, written for this lesson',
    },
    questions: [
      'Who does what in this passage? List every action and who, if anyone, is responsible for it.',
      'Rewrite the second sentence in twelve words or fewer, naming an actor and a date. What did you have to invent to do so?',
    ],
    exercise: {
      prompt: 'Take a real piece of corporate or university communication, rewrite it in plain English, then defend the changes. Keep the original open in another window; write only your version and your defence here.',
      constraints: [
        'No sentence longer than 25 words.',
        'No paragraph longer than four sentences.',
        'In every sentence of your rewrite, say who does what.',
        'Replace each vague phrase with a number, a date or a named act, or say that the original gave none.',
        'After the rewrite, defend at least five changes, each in one line.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Plainness', 'Accountability (who does what)', 'Concreteness', 'Accuracy to the original', 'Quality of the defence'],
    pitfalls: [
      'Inventing details the original did not give.',
      'Swapping jargon for different jargon.',
      'Defences that restate the change without saying why it is better.',
    ],
    microConstraint: null,
  },
  {
    id: 'fi-11',
    track: 'fiction',
    title: 'Endings',
    masterLens: 'Joyce by way of Chekhov: the open ending',
    hook: 'An ending should feel inevitable and unexplained: a change shown, a door left open, nothing summed up.',
    body: `Writers spend most of their effort on beginnings, and most stories are lost at the end. The commonest failure is explaining. The story has done its work, and then a final paragraph arrives to tell the reader what it meant. That paragraph is the writer's anxiety, not the story's need. A good ending trusts the reader.

A useful way to think about endings is that the climax resolves the plot, and the ending resolves the *feeling*. After the crisis, the story's last move is to leave the reader in the right place: not satisfied exactly, but settled in what has changed. There are several reliable ways to do it:

- **The closing image.** A single concrete picture that carries the story's meaning without stating it: a light going out, a hand on a table.
- **The echo.** Return to an image or phrase from the opening, now changed by what has happened. The reader feels the distance travelled.
- **The widening.** The story's lens pulls back and the particular becomes universal. Joyce's "The Dead" ends this way: after a night of private disappointments in a Dublin hotel room, the last paragraph moves out over the snow, across Ireland and then the whole universe, and one man’s small grief joins something larger.
- **The cut.** End a beat before the explanation. The reader supplies the rest.
- **The act.** A character does something small and decisive that shows the change. The act carries the meaning.

What to avoid:

- **The moral.** *And she learned that...* Delete it.
- **The summary.** Repeating what the reader already knows.
- **The twist.** An ending that depends on withheld information rarely survives rereading.
- **The trail-off.** Not leaving things open, but fading out because the writer did not know how to land.

Chekhov's practice is the guide: end on a change, not an answer. The open ending is not a refusal to conclude. It concludes the *change* and leaves the future to the reader.

A simple test: delete the last paragraph and reread. If the story still lands, the paragraph was commentary. If it does not, the paragraph was doing real work.

The passage below is the final sentence of Joyce's story. Notice how it moves from the particular (one man’s soul) to the universe, and how nothing is explained.`,
    modelPassage: {
      text: 'His soul swooned slowly as he heard the snow falling faintly through the universe and faintly falling, like the descent of their last end, upon all the living and the dead.',
      source: 'James Joyce, "The Dead" (1914), final sentence',
    },
    questions: [
      'The sentence moves from one man’s soul to the whole universe. What does the widening do that a statement of the story’s theme could not?',
      'Nothing in the sentence says what Gabriel has learned. What does the reader know anyway, and how?',
    ],
    exercise: {
      prompt: 'Write three alternative endings for a story from your archive, each different in kind, and say which you would choose.',
      constraints: [
        'Write three endings of 80 to 150 words each, labelled 1, 2 and 3.',
        'End each on an image or an action, not a statement of meaning.',
        'Make the three differ in kind (for example echo, widening, cut).',
        'No sentence longer than 35 words.',
        'After the endings, say in one sentence which you would choose and why.',
      ],
      minWords: 300,
      maxWords: 550,
    },
    rubric: ['Resonance of the final image or act', 'Difference in kind between the endings', 'Restraint (no explaining)', 'Fit with the story', 'Judgment in the choice'],
    pitfalls: [
      'A final paragraph that explains what the story meant.',
      'Three endings that are variations on one idea.',
      'Ending on a twist that depends on withheld information.',
    ],
    microConstraint: null,
  },
];
