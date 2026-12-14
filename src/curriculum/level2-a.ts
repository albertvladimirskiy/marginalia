import type { LessonContent } from '../data/types';

/** Level-2 lessons, first batch: the ones the scheduler reaches earliest. Original prose; demonstration passages are labelled. */
export const LEVEL2_A: LessonContent[] = [
  {
    id: 'e-05',
    track: 'essay',
    title: 'Argumentative essay: thesis and counter-thesis',
    masterLens: 'Mill: steelmanning the opponent',
    hook: 'The strongest argument is the one that has already heard the best objection and found it worth answering.',
    body: `Most student arguments fail in the same place: the opposing view. Either it is ignored, or it appears as a straw figure — *some people say ambition is bad* — easy to knock over because nobody holds it in that form. The reader notices. A writer who will not state the other side fairly looks like a writer who is afraid of it.

John Stuart Mill built a whole philosophy of free thought on this point. In *On Liberty* he argues that a person who knows only their own side of a case knows little even of that. You do not understand your own position until you have met the best case against it, because only then do you see what is actually holding yours up. His practice matched his principle: his arguments are full of opponents he lets speak, in their strongest voice, before he answers.

Call this **steelmanning**: stating the opposing case so well that its holder would say *yes, that is what I mean, and you put it better than I did*. It is the opposite of the straw man, and it is the most persuasive thing an essayist can do, because it shows the reader you have nothing to hide. In your own world the same rule holds: an investment memo that omits the bear case is a sales pitch, and the reader who matters reads for exactly that omission.

The shape of a thesis-and-counter-thesis essay:

- **A thesis, early and plain.** One sentence a reader could disagree with. "Ambition is a virtue" can be argued. "Ambition is complicated" is not a thesis; it is a shrug.
- **The reasons for it.** Two or three, in order of strength, each with an example. Not a list of five.
- **The counter-thesis, at full strength.** A whole section, not a sentence. Find the version held by a smart person with something to lose, the objection you most wish did not exist, and give its best evidence. Do not hedge it with "supposedly" or "so-called."
- **The turn.** Say what the counter-thesis gets right, and concede it honestly. A good concession is specific: it names what you give up. Then show where the counter-thesis stops being enough.
- **The refined claim.** You usually end with a thesis slightly different from the one you began with: narrower, truer, with its conditions stated. That change is the evidence you actually argued.

Watch the words that smuggle in dismissal: *obviously, clearly, of course, some people say*. They announce that the writer is not going to do the work. Say who holds the view, and why.

One last test. When the counter-thesis section is drafted, imagine handing it to the person who believes it. Would they wince, or nod? If they would wince, rewrite until they nod.`,
    modelPassage: {
      text: 'He who knows only his own side of the case, knows little of that. His reasons may be good, and no one may have been able to refute them. But if he is equally unable to refute the reasons on the opposite side; if he does not so much as know what they are, he has no ground for preferring either opinion.',
      source: 'John Stuart Mill, On Liberty (1859), chapter 2',
    },
    questions: [
      'Mill says someone who knows only their own side "knows little of that." What can a writer learn about their own position only by stating the opposing one?',
      'Mill grants that "his reasons may be good." Why does that concession make his point stronger rather than weaker?',
    ],
    exercise: {
      prompt: 'Argue a position on whether ambition is a virtue. Give the strongest opposing case a full section, then say precisely what it gets right and where it fails.',
      constraints: [
        'State your thesis in the first paragraph, in one sentence someone could disagree with.',
        'Give the opposing case at least one full paragraph, in terms its holder would accept.',
        'Banned: obviously, clearly, of course, some people say, many people believe.',
        'No paragraph longer than six sentences.',
        'End with a refined claim that is narrower or more conditional than your opening thesis.',
      ],
      minWords: 500,
      maxWords: 800,
    },
    rubric: ['Clarity of thesis', 'Strength of the opposing case', 'Quality of the concession', 'Evidence and examples', 'Refinement of the claim'],
    pitfalls: [
      'A straw man: an opponent nobody actually is.',
      'A thesis too safe to be disagreed with.',
      'Conceding vaguely ("there are good points on both sides") instead of naming what you give up.',
    ],
    microConstraint: null,
  },
  {
    id: 'fi-05',
    track: 'fiction',
    title: 'Interiority under pressure',
    masterLens: 'Dostoevsky: the feverish mind',
    hook: 'The mind does not wait politely while the body acts. In a tense scene thought and speech run together, and the gap between them is where the drama lives.',
    body: `You have already learned interiority at rest: how a close point of view lets us into a character's head. Now raise the pressure. A character must speak, or act, or hide something while their mind races, and you must render both tracks without stopping the scene to explain the thinking.

Beginners fall into two traps. The first is the **stall**: the scene freezes for a paragraph of reflection while the other character presumably stands waiting with a raised eyebrow. The second is the **labelled thought**: *she thought, he wondered, he realized*. Each label is a small sign hung on an idea that says *this is interior*, and it keeps the reader one step outside the mind instead of in it.

Dostoevsky's narrators show another way. Their thoughts arrive mid-sentence, interrupt themselves, retreat, accuse. The speed is part of the meaning: a mind caught in a moment of exposure does not think in tidy paragraphs. It lunges and corrects.

Techniques for the scene under pressure:

- **Interleave, don't alternate.** Let a spoken line, a thought and a small action share a paragraph, even a sentence. The thought is the traffic *under* the line.
- **Drop the labels.** Use free indirect style: *He was lying. Of course he was lying; he had been lying since the stairs.* No "he thought." The thought is simply in the prose.
- **Match syntax to pressure.** Fragments when panic is fast. One long, breathless sentence when the mind is spinning an excuse. Use both in the same scene; the contrast is the pulse.
- **Let the thought contradict the speech.** What the character says should be smooth; what the mind is doing should be anything but.
- **Anchor in the body.** A dry mouth, a collar, a teaspoon that will not stop rattling. These give thought somewhere to sit.
- **Keep the other person alive.** Their face, their silence, a question left waiting. The pressure comes from them, so show it arriving.

The passage below is an original demonstration. A woman tells her landlord the rent is in the post. Search it for "she thought" and you will find nothing; the inner voice enters through sentence shape alone. Count how many short sentences sit beside the long ones, and what each does to the sense of time.

Your exercise uses the same engine: a lie, a listener, and a mind that cannot hold still.`,
    modelPassage: {
      text: '“It went in the post on Friday,” she said. “It should be with you Monday.” Mr. Haldane’s pen stopped. Friday. Far enough back to be believed, near enough that a cheque might still be crawling through some sorting office. Now she had to keep it Friday in her face, in her hands, in the way she held the door. He was looking at the door. No, at her hand on the door. She moved it. Too fast. “Would you like to come in?” she said, and heard it, the sentence of a woman with nothing to hide, and he smiled and said no, thank you, Monday would be fine.',
      source: 'Original demonstration (technique after Dostoevsky), written for this lesson',
    },
    questions: [
      'Find the place where the passage slips from speech into thought without a label. What tells you the shift has happened?',
      'Pick the shortest and the longest sentences in the passage. What does each do to the sense of time in the scene?',
    ],
    exercise: {
      prompt: 'A character tells a lie in conversation. Render the lie, the other person’s reaction and the inner traffic at the same time, in one continuous scene.',
      constraints: [
        'No filter verbs: thought, wondered, realized, knew, felt.',
        'At least three sentences under 5 words.',
        'At least one sentence over 30 words.',
        'At least 20% dialogue.',
        'Anchor the pressure in the body at least twice.',
      ],
      minWords: 300,
      maxWords: 500,
    },
    rubric: ['Speech and thought at once', 'Rhythm matched to pressure', 'Physical anchoring', 'Restraint (no labels)', 'The other person’s presence'],
    pitfalls: [
      'Stopping the scene to explain the thinking.',
      'Labelling every thought ("she thought", "he wondered").',
      'An inner voice so tidy it could not belong to someone under strain.',
    ],
    microConstraint: null,
  },
  {
    id: 'st-04',
    track: 'style',
    title: 'Copywork: Dostoevsky',
    masterLens: 'Dostoevsky: self-interruption and the imagined reader',
    hook: 'To learn a voice, first become it for a page. Copying slowly makes you meet every choice the writer made, and every one you would not have made yourself.',
    body: `Copywork is the oldest exercise in the craft and the least glamorous. You take a page by a writer you want to learn from, and you copy it out, slowly, word for word, without improving it. Benjamin Franklin describes teaching himself prose this way with essays from *The Spectator*: he took notes on them, set them aside, rewrote them in his own words, and compared. Copying is the blunter version. It works because your eye reads a sentence at the speed of meaning, but your hand writes it at the speed of choice. At that speed you feel the commas.

Dostoevsky is a rewarding writer to copy because his first-person voices are built from visible moves. In the opening of *Notes from Underground*, the narrator is a man who talks to the reader as if he were already being argued with. Read the passage below slowly and watch the machinery:

- **Flat self-accusation.** *I am a sick man. I am a spiteful man.* The short declaratives sound like a confession, and the repetition of *I am* turns them into a drumbeat.
- **The sudden clinical register.** *I believe my liver is diseased.* After the emotional claims, a medical one, delivered with absurd precision.
- **The retreat.** *However, I know nothing at all about my disease.* The voice undercuts its own authority one sentence after claiming it.
- **Vanity inside humility.** He abases himself, and the abasement is a performance. You can hear him checking whether you are impressed.
- **The imagined listener.** In the lines that follow the opening he addresses "gentlemen," anticipates their objections and answers them before they speak.

How to do the exercise well:

1. **Type it, don't paste it.** A pasted page teaches nothing. Go slowly enough that you can say each sentence under your breath.
2. **Do not correct.** If a comma looks odd, copy the odd comma. The oddities are the data.
3. **Copy about a page** from the opening of Part I, Chapter 1, in Constance Garnett's translation, which is free on Project Gutenberg. If you do not have the book to hand, copy the passage below three times, slower each time.
4. **Then annotate.** Below a line of three dashes, name the moves you found and quote the exact words that show each. A move you cannot point to is a feeling, not an observation.

Finally, choose one decision in the text that you would never have made, and say what it gains. That question is what turns copying into learning: it makes the writer's choice stand out against the choice you would have made.`,
    modelPassage: {
      text: 'I am a sick man.... I am a spiteful man. I am an unattractive man. I believe my liver is diseased. However, I know nothing at all about my disease, and do not know for certain what ails me.',
      source: 'Fyodor Dostoevsky, Notes from Underground (1864), trans. Constance Garnett',
    },
    questions: [
      'The passage moves from "I am a sick man" to "I know nothing at all about my disease." What is the effect of making a claim and then undercutting it so quickly?',
      'Why might the narrator choose a medical detail ("my liver") rather than another way of saying he is unwell?',
    ],
    exercise: {
      prompt: 'Copy about a page from the opening of Notes from Underground (Part I, Chapter 1, Garnett translation) by typing it. Then, below a line of three dashes, name four rhetorical moves with the exact words that show each.',
      constraints: [
        'Copy exactly, including punctuation, even where you would choose differently.',
        'Separate the copy from your notes with a line of three dashes.',
        'Name at least four distinct moves, each with a quotation from the text.',
        'Mark one choice you would never have made, and say what it gains.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Accuracy of the copy', 'Precision of the moves named', 'Evidence quoted', 'Insight into the writer’s choices', 'Economy of the notes'],
    pitfalls: [
      'Fixing or modernizing the text as you copy.',
      'Naming moves in general terms ("it is emotional") without pointing to the words.',
      'Copying quickly, so that nothing registers.',
    ],
    microConstraint: null,
  },
  {
    id: 'e-06',
    track: 'essay',
    title: 'Exploratory essay (Montaigne): thinking on the page',
    masterLens: 'Montaigne: the essay as an attempt',
    hook: 'Montaigne called his pieces essais: attempts, trials, weighings. An essay of this kind is not a report on what you think. It is how you find out.',
    body: `Michel de Montaigne wrote in the late sixteenth century, in a tower of his château, and invented the form we still call the essay. His word, *essai*, meant an attempt, a trial, the testing of a metal or a weight. His motto, *Que sais-je?*, means *What do I know?* He did not begin with a position and defend it. He began with a puzzle (idleness, cannibals, thumbs, the fear of death) and followed his thinking where it went, quoting the ancients, telling anecdotes, contradicting himself, and often ending somewhere he could not have predicted.

The argumentative essay is a case already made. The exploratory essay is a case being made as you watch, and its pleasure is the pleasure of following a mind at work. You will not see the thesis in the first paragraph, because the writer does not have one yet.

This is not licence to wander. A good exploratory essay has a discipline of its own:

- **Begin with a real puzzle.** Not "Since the dawn of time" and not a position you secretly hold. Something that actually bothers you: why do I put off the things I most want to do?
- **Let each turn be motivated.** The thought moves because the last thing you said was unsatisfying. *But that is too easy.* *And yet.* *That is not quite it.* These small phrases are the essay's hinges; the reader should be able to see them.
- **Mix your material.** Montaigne moves between his own experience, a story about someone else, and a line from a book. Do likewise: one example from your life, one from reading or history. Each lights the question from a different side.
- **Correct yourself in the open.** Retract a claim, state the better one. It is the opposite of weakness: the reader trusts a writer who catches their own mistakes.
- **Stop where the thinking stops.** The ending may be a sharper question, or a position more honest than the one you expected. It should not be a moral you could have written first.

The danger is **fake exploration**: deciding the conclusion in advance and then performing a stroll toward it. Readers can tell. If your last paragraph was written before your first, you have written an argument in a costume.

The passage below is an original demonstration in Montaigne's manner, on the subject of waiting. Mark the points where it turns, and note that the final turn is a confession, not a conclusion.`,
    modelPassage: {
      text: 'I have been told I waste time waiting. The accusation is fair, and I am not sure it is an accusation. Yesterday I waited forty minutes for a man who did not come, and what I remember is not the lost forty minutes but the cat in the doorway opposite, which watched the street with a patience I could not manage. Perhaps waiting is only time not yet assigned to a purpose, and I resent it as a clerk resents an empty ledger. But that is too kind to me. The truth is that I was afraid the man would not come, and filled the forty minutes with the cat so as not to look at the fear.',
      source: 'Original demonstration (technique after Montaigne), written for this lesson',
    },
    questions: [
      'List each point where the passage changes direction. What small word or phrase signals each turn?',
      'The passage ends on a fear rather than a general lesson about waiting. What does that ending do that a moral could not?',
    ],
    exercise: {
      prompt: '"Of Procrastination": write an essay that finds out what you think. Begin with a real puzzle, not a position, and let the essay change its mind at least twice.',
      constraints: [
        'Open with a question or puzzle, not a thesis.',
        'Mark at least two turns where the thinking changes direction.',
        'Include one example from your own life and one from reading or history.',
        'Banned: in conclusion, to sum up, in summary, this essay.',
        'End somewhere you did not expect when you began.',
      ],
      minWords: 450,
      maxWords: 750,
    },
    rubric: ['Genuine inquiry', 'Visible, motivated turns', 'Variety of material', 'Honesty of voice', 'Earned ending'],
    pitfalls: [
      'Faking the wandering after deciding the conclusion.',
      'Digressions that never come back to the question.',
      'Ending on a tidy moral.',
    ],
    microConstraint: null,
  },
  {
    id: 'fi-06',
    track: 'fiction',
    title: 'Setting as pressure',
    masterLens: 'Chekhov: weather and provincial air',
    hook: 'A setting is not where the story happens. At its best, it is something that happens to the people in it.',
    body: `Beginners treat setting as a backdrop: a paragraph of description at the opening, then the characters walk on in front of it. Experienced writers treat it as a character that wants something. A place can trap, expose, delay, tempt or wear down the people inside it, and when it does, the story gets pressure it did not have to be given.

Chekhov is the master of this quiet pressure. His provincial towns, with their dust, fog, heat, rain and long grey fences, never merely decorate. In "The Lady with the Dog," Gurov travels to the lady's home town and finds the house guarded by a long grey fence. Chekhov does not say the place is a prison. He puts the fence in Gurov's eyeline and lets us conclude it.

How to make a place act:

- **Choose the one feature that does something.** Rain that closes the road. Heat that shortens tempers. A building with one door. A tide. A small town in which everyone knows your business. Not everything in the room, only the thing that works on the people.
- **Give it verbs.** *The rain took the culvert. The heat leaned on the windows.* Be careful with "was": a place that merely *is* cannot press on anyone.
- **Filter it through the want.** The same station is a different place to someone who needs to leave and someone who is happy to stay. Let your character notice what stands in their way, and let the rest go dim.
- **Change it during the scene.** Water rising, light going, a crowd thickening. A setting that moves works like a clock: it takes the character's options away while they argue.
- **Make each detail do two jobs.** A detail that only describes is ornament. The one that also reveals the character, or tightens the plot, is doing real work.
- **Let people respond like people.** The kindness of strangers, a shrug, a bureaucrat's regret. The social setting presses as hard as the weather.

The passage below is an original demonstration. A flood takes a station. Notice how little of it is "description" in the old sense: nearly every sentence is the water, the clock or the town acting on Anna. Notice, too, that the last sentence moves the pressure from the weather to the people. That is often where the real trap lies.

Your exercise reverses the usual order. Start with the want to leave, and make the place the thing that says no.`,
    modelPassage: {
      text: 'The rain had taken the road at noon. By four it had taken the culvert, and the stationmaster stood at the window with his hands behind him, saying that the evening train was a matter of faith. Anna looked at her suitcase, which she had packed in March in a different frame of mind, and at the clock, which coughed before each ten minutes. Brown water came onto the platform politely, one board at a time. In the waiting room somebody laughed. She understood that she would not go tonight, and that the town, having decided this, would be kind to her about it, and that the kindness would be worse than the rain.',
      source: 'Original demonstration (technique after Chekhov), written for this lesson',
    },
    questions: [
      'Which verbs in the passage give the water, the clock or the town an intention? What would be lost if they were replaced with forms of "to be"?',
      'The last sentence shifts the pressure from the weather to the people. Why might that be where the real danger lies?',
    ],
    exercise: {
      prompt: 'Write a scene in which the place itself prevents someone from leaving. The character must want to go, and the place must act, not merely exist.',
      constraints: [
        'No filter verbs: saw, heard, felt, noticed, watched.',
        'At most six uses of “to be” in the scene.',
        'Show the character’s want to leave within the first third.',
        'Change the setting at least once during the scene.',
      ],
      minWords: 300,
      maxWords: 500,
    },
    rubric: ['The place as an active force', 'Selection of detail through the want', 'Strength of verbs', 'Change over the course of the scene', 'Restraint (no stated moral)'],
    pitfalls: [
      'Opening with a paragraph of description before anyone wants anything.',
      'Weather as mood only: gloom that never blocks a single action.',
      'A setting that stays the same from the first line to the last.',
    ],
    microConstraint: null,
  },
  {
    id: 'p-05',
    track: 'philosophy',
    title: 'The confessional monologue',
    masterLens: 'Dostoevsky: the underground confession',
    hook: 'A confession is an argument the speaker thinks he is winning. Your job is to let the reader see what he does not.',
    body: `The confessional monologue is a form in which one voice addresses an audience and tries to explain itself. It looks like pure self-revelation, and the best examples are really the opposite: a defence. The speaker is a lawyer for the case of himself, and the reader is the jury. What makes the form literature, rather than a diary, is the space between what the speaker intends to show and what he actually shows.

Dostoevsky's *Notes from Underground* is the modern model. In its second half the narrator is cruel to a young woman who has shown him kindness, and the book is his attempt to explain why it was inevitable. We do not need him to agree that it was wrong. His explanations do the confessing for him: the more elaborate the justification, the plainer the motive.

How to build one:

- **Choose a small cruelty, not a crime.** A cutting remark, a report filed, a kindness withheld. Small acts leave room for plausible defences, and plausible defences are where the character shows.
- **Give the speaker a reason to speak now.** Someone has accused him, or he cannot sleep, or he has been asked. The monologue should feel pressed out of him.
- **Be reasonable at the level of the sentence.** Each step of the argument should sound sensible. It is the total that becomes monstrous, not any one move.
- **Address a listener.** *You will say.* *Consider the position.* An imagined or actual audience gives the voice its defensiveness: it can pre-empt objections, minimize, and turn attention to the other person's faults.
- **Let the self-serving detail slip.** The thing the speaker emphasizes to help himself should be the thing that damns him: the justification he is proudest of, or the fact he cannot stop returning to.
- **Keep the author out.** The writer never winks or condemns. The reader should reach the verdict alone, which is the whole pleasure of the form.

A fair test: could a sympathetic reader take the speaker's side for a moment? If the answer is no, he is a cartoon, and the confession has nothing to teach. If a careful reader can see through him while still feeling the pull of his logic, you have made something truer.

The passage below is an original demonstration. A man explains why he told a committee about a colleague's mistake. Notice that he never says sorry. Notice also the last two sentences, where the small, telling detail comes out on its own.`,
    modelPassage: {
      text: 'You will say I should have called her back. I considered it, I assure you; I stood at the window for the better part of a minute. But consider the position. She said what she said in front of Marguerite, in front of the waiter, in the voice people use when they want to be overheard. What was I to do, thank her? And I did not report her mistake from malice. I reported it because it was true, and a true thing, once seen, belongs to everyone. If it cost her the post, that is the cost of the truth. I slept well, if you must know. I mention it only because you will not believe it.',
      source: 'Original demonstration (technique after Dostoevsky), written for this lesson',
    },
    questions: [
      'Which phrase in the passage is meant to help the speaker, and what does it actually reveal about him?',
      'Why does the confession end on how well he slept? What would be lost if he ended on a regret?',
    ],
    exercise: {
      prompt: 'Write a confession by someone justifying a small cruelty. The speaker believes he is making a defence; the reader should see something else.',
      constraints: [
        'Banned: sorry, apologize, regret.',
        'Address a listener directly at least twice.',
        'At least two sentences over 30 words.',
        'Include one detail the speaker offers to help himself that in fact damns him.',
      ],
      minWords: 300,
      maxWords: 500,
    },
    rubric: ['Gap between intention and revelation', 'Plausible reasoning', 'Voice and defensiveness', 'The telling detail', 'Authorial restraint'],
    pitfalls: [
      'A villain who knows he is a villain.',
      'The author stepping in to condemn him.',
      'A cruelty so large that no defence could be plausible.',
    ],
    microConstraint: null,
  },
  {
    id: 'st-05',
    track: 'style',
    title: 'Pastiche: Dostoevsky',
    masterLens: 'Dostoevsky: the voice that argues with itself',
    hook: 'Pastiche borrows a writer’s moves and spends them on new material. It is not costume, and it is not mockery. It is the proof that you saw how the voice works.',
    body: `Last time you copied a page and named what you found. Now you use it. A pastiche is an imitation of a writer's manner applied to material that writer never touched. Done well it shows that you understand how the voice is built, not just how it looks. It is not parody, which exaggerates to mock, and it is not plagiarism, which borrows the words. You borrow the *moves* and leave the language behind.

The underground voice has a small set of moves, and each is portable:

- **Self-accusation as boast.** The speaker condemns himself in a way that quietly claims distinction. *I am a spiteful man* is also *I am honest where you are not*.
- **The anticipated reader.** The voice speaks to someone it expects to object, and answers the objection before it is spoken. *You will say. Do not smile.*
- **The retraction in flight.** A claim is made and withdrawn in the same sentence: *Or no. Not courage. Vanity.* The correction is the performance.
- **Register shifts.** Clinical, then rhetorical, then bare. The voice changes gears faster than a calm mind would.
- **The hammer word.** A single word repeated until it hurts. *Counted. Yes. Counted.*
- **Rhythm of argument and blow.** Long sentences that build a case, followed by a short one that undoes it.

How to write a pastiche that works:

1. **Pick material with real stakes for the voice.** The underground man is tormented by being seen. Any modern machine for being seen (a feed, a rating, a group chat, a performance review) offers the same torment in new clothes.
2. **Swap the vocabulary, keep the moves.** Replace clerks and stairways with phones and notifications. Do not carry over period costume. If you write "gentlemen" because Dostoevsky did, you are dressing up, not borrowing a technique. Find the modern address that does the same job.
3. **Let the voice contradict itself honestly.** The reader should feel the argument curdle, not be told that it has.
4. **Keep the author hidden.** No winking. The voice believes itself.

The passage below is an original demonstration about a man who rehearsed a toast for nine days and then did not give it. Look for each move in the list. Notice that none of the nouns come from Dostoevsky, and that the voice would still be recognizable to anyone who has read him.`,
    modelPassage: {
      text: 'I am a man who rehearsed a toast for nine days and then did not give it. Do not smile, gentlemen. You, who rise at weddings and say what comes, who sit down to applause and forget it by the soup, will not understand that I consider this a kind of courage. Or no — not courage. Vanity. I will say vanity, and you will think better of me for saying it, and that is the whole difficulty: each honesty I offer you is a coin I have already counted. Yes. Counted. Nine days, and I could recite you the pauses.',
      source: 'Original demonstration (technique after Dostoevsky), written for this lesson',
    },
    questions: [
      'Find the retraction in flight. What does the correction reveal that the original claim did not?',
      '"Each honesty I offer you is a coin I have already counted." What does this image say about the speaker’s relation to his audience?',
    ],
    exercise: {
      prompt: 'Write a confession by someone obsessed with their online reputation. Use at least four of the moves above, on modern material, in a voice that argues with itself.',
      constraints: [
        'At least three sentences under 6 words.',
        'At least two sentences over 35 words.',
        'Banned: gentlemen, underground.',
        'Address an imagined reader at least three times.',
        'Include one retraction, a claim withdrawn and replaced in flight.',
      ],
      minWords: 350,
      maxWords: 600,
    },
    rubric: ['Faithfulness to the moves', 'Freshness of the material', 'Self-contradiction that feels earned', 'Rhythm', 'Absence of costume'],
    pitfalls: [
      'Period costume: addressing "gentlemen" because Dostoevsky did.',
      'Copying phrases instead of moves.',
      'A voice that explains its own contradictions rather than living inside them.',
    ],
    microConstraint: null,
  },
  {
    id: 'p-06',
    track: 'philosophy',
    title: 'Parables',
    masterLens: 'Kafka: the parable without a key',
    hook: 'A parable is an idea you cannot state plainly, so you build a small world in which it happens. The best ones refuse to say what the world means.',
    body: `A parable is a short narrative that points beyond itself. Aesop's fables end with a moral stitched on like a tag: *slow and steady wins the race*. The parables told in the Gospels are subtler; they aim at one point but often unsettle those who hear them. Kafka went further and took away the tag altogether. His parables behave like riddles with no answer sheet.

Consider two of his, in outline. In "An Imperial Message," a dying emperor sends you, personally, a message; the messenger pushes through the chambers of the palace, then the courtyards, then the city, and never arrives. And you sit at your window and dream it when evening comes. In "Before the Law," a man waits his whole life at a door that is open for him alone, and is told at the end that it was always meant for him. Neither story explains itself. Both stay with you because the reader can't put the idea down: it is held in an image.

How to build a parable:

- **One situation, one image.** A door, a ferry, a gardener, a message. No subplot, no second location. The world should be simple enough to hold in your head.
- **A plain, flat style.** No ornament, no clever metaphor. The calm of the telling is what makes the strangeness feel like fact.
- **Stay literal.** A door is a door. Do not name the abstraction (*Fate*, *Authority*, *Hope*). The moment you name it, you have turned the parable into a lesson.
- **Set one rule and obey it exactly.** The world may be arbitrary, but it must be consistent. The reader will grant you an impossible premise if you honour it without exception.
- **Withhold the moral.** End on an action or an image, not a statement. A sound test: could two intelligent readers give different, defensible accounts of what it means? If everyone says "it means X," you have an allegory with a key, which is a cipher, not a parable.
- **Keep it short.** The form has little room for explanation; a few hundred words is generous.

The passage below is an original parable, written for this lesson. It sets one rule, obeys it, and ends on an exchange nobody explains. Try reading it three ways. Then notice that none of them is comfortable.

Your exercise gives you a seed that is easy to moralize, a man who waits for permission. The trap is to say what he should have done. Do not.`,
    modelPassage: {
      text: 'A village stood on one side of a river and its market on the other. The ferryman had a rule, that no one crossed who could not name what they would carry back. Farmers named their grain, their salt, their debts. One spring a girl came who could name nothing. The ferryman looked at her for some time and rowed her over anyway, empty, and she walked into the market and stood among the stalls. At dusk she came back to the landing. “What did you bring?” he said. She showed him her hands, and he took up the oars.',
      source: 'Original demonstration of a parable, written for this lesson',
    },
    questions: [
      'The ferryman breaks his own rule and then follows it. What does each choice do to the story, and which one is harder to explain?',
      'Give two different readings of what the girl’s hands hold. What in the passage allows both?',
    ],
    exercise: {
      prompt: 'Write a parable about a man who waits for permission. No names, no dates, no explanations.',
      constraints: [
        'No sentence longer than 25 words.',
        'Banned: moral, lesson, learned, symbol, represents.',
        'Set one impossible or arbitrary rule for the world and obey it exactly.',
        'Name no character; use roles such as "the man" or "the clerk".',
        'End on an image or an action, not a statement of meaning.',
      ],
      minWords: 200,
      maxWords: 400,
    },
    rubric: ['One clear situation and image', 'Consistency of the rule', 'Plainness of style', 'Resistance to a single moral', 'The ending'],
    pitfalls: [
      'Explaining the meaning at the end.',
      'Naming the abstraction ("Authority", "Fate") so the story becomes a lesson.',
      'A world with no consistent rule, so that nothing matters.',
    ],
    microConstraint: null,
  },
];
