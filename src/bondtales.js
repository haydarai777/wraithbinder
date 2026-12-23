/* ============================================================
   WRAITHBINDER — personal stories of the Mythic Wraiths (data only)
   Per Wraith: scene | then three chapters. A chapter is a title line starting with '#', followed by lines
   "who expression: text". who: w = the Wraith, e = ECHO, s = narration, or a character id.
   ============================================================ */
const BOND_TALES = {
solphoenix: `foundry
#Nine Hundred and One
s: The ash in the tray stirs. By the time you have put your cup down, it is a bird again.
e playful: That was nine hundred and one. I had stopped counting, and then I noticed that it had not.
w calm: Every time, I come back a little brighter. Every time, something small does not come back with me.
e sad: It would like you to remember things for it. I think it is asking whether you are busy.
#The List
s: You keep a notebook now. The smell of rain on slate. The third feather on the left. The name of the girl who fed it at the lab.
w calm: Read me the one about the girl.
s: You read it. The bird listens the way people listen to music they used to play.
w calm: Was I kind to her? ...Good. Write that down again, in case.
#The Page It Did Not Need
w calm: I burned last night. While you slept. I did not want to wake you.
e warm: Binder, it came back at four in the morning, and it knew the girl’s name. It had not read the notebook.
w calm: I think that things are only lost when nobody else is holding the other end.
s: It lands on your shoulder. It weighs almost nothing, and it is very, very warm.`,
magmasov: `rim
#Kneel, or Become Geology
w menace: KNEEL.
s: You are tired. You sit down on a rock. It is, technically, lower than kneeling.
w menace: ...THAT IS ACCEPTABLE.
e playful: It has written down that you were the first. I do not have the heart to tell it that you were looking for your water bottle.
#The Weight of the Crown
w calm: A CROWN IS HEAVY BECAUSE IT IS HOT. NOBODY WARNS YOU. YOU PUT IT ON AND THEN YOU ARE THE HOTTEST THING IN EVERY ROOM.
e neutral: You could take it off.
w calm: THEN THE MOUNTAIN WOULD HAVE NO TOP.
s: You find a broad flat stone by the vent, and point at it. For one hour the crown sits on the stone. Nothing erupts. The Sovereign looks smaller, and rather comfortable.
#Court Is in Session
w calm: I HAVE APPOINTED YOU MINISTER OF COOLING.
e playful: That is the highest office it has. There is one office.
w calm: YOUR DUTIES ARE TO SIT ON THE ROCK, AND TO TELL ME WHEN I AM TOO MUCH.
s: You are. Often. You tell it. It is a good reign.`,
emberbulwark: `foundry
#Still Warm
s: The armour stands where you left it, facing the door. It has been facing the door all night.
e neutral: There is nobody inside it, Binder. I checked. There is only heat, and an opinion about doors.
w calm: Behind me.
s: You had only wanted to get past. It moves aside for exactly as long as that takes.
#What the Furnace Was Making
e worried: I found the work order. It was never meant to be armour. The foundry was casting a bell for a school. The mould cracked on the night of the Unbinding, and the bronze went looking for a shape.
w calm: Children. I was for children. I was to tell them it was time.
s: It lifts one great gauntlet and lets it fall against its own chest. The note is low and round, and goes on for a long while.
e sad: ...It has been a bell this whole time.
#Time to Come In
s: In the evenings now, at the eastern camp, something rings once from the wall. The children know what it means. They run for the gate, shrieking, pretending to be late.
lantern happy: Nobody has missed curfew in a month. I tried threats for eleven years.
w calm: All in. All in. All in.
s: Then it turns around, faces the dark, and stands in front.`,
hearthmatron: `hub
#A Chair by the Fire
w calm: You are letting the cold in. Sit. No, not there, that is where the draught is. There.
s: You sit there. There is soup. You did not see her make soup.
e warm: Four hundred and six people spent the first winter at her fire. I have the list. She knitted for all of them.
w calm: Four hundred and seven, dear. One of them was very small.
#The Smallest One
w calm: She was two days old. The mother had walked from the coast. I had one log left.
e worried: The records say that the fire never went out.
w calm: It did not. I found something else to burn.
s: She smooths her skirt over the place where her left side ends in charcoal. She does not explain. She refills your bowl.
#Four Hundred and Seven
s: A young woman comes to the camp gate. She has her mother’s coat, a map with one circle on it, and a question she has been carrying for thirty-one years.
w calm: Oh. Look at you. You got tall.
s: Nobody says anything for a while. Then the Matriarch moves over on the bench, so that there are two warm places by the fire.
w calm: Now sit. You are letting the cold in.`,
sulfurbasilisk: `rim
#Do Not Look
s: It keeps its eyes shut when you come in. It has practised. It bumps into the table.
e neutral: Its gaze burns whatever it falls on. It would like you to know that it is not being rude.
w calm: Describe the room to me. Slowly. I will keep them closed.
#Window Seat
s: You have been describing things for weeks. Today it is the sunset. You are running out of words for orange.
w calm: Like the inside of a peach?
e warm: That is... quite good, actually.
w calm: I saw a peach once. For one second. It was the most beautiful thing. Then it was not there.
#Mirror, Mirror
e playful: MOTH had an idea. Lumen mirrors, four of them, at an angle. By the time the light has gone round, it is only light.
s: The basilisk opens its eyes. In the last mirror, very small and quite unharmed, is the room. The table. The window. You.
w calm: You did not say that you were smiling.
s: It looks for a long time. The peach on the table stays where it is.`,
leviathan: `causeway
#Eleven Minutes
e playful: Reading its gene sequence aloud takes eleven minutes. You asked what it would like, Binder. It would like that.
s: You read. It is mostly four letters. Around the sixth minute, the water in every glass in the room begins to hum along.
w calm: AGAIN.
#The Second Voice
w calm: THERE WERE TWO OF US WHEN THE SEA WAS SMALL. I SANG THE LOW PART.
e sad: The sequence has a gap in it. I had taken it for damage. It is a rest. It has been leaving room for the other one to come in.
w calm: SHE IS ONLY LATE.
s: Nobody corrects it.
#The Rest
s: On the causeway, at night, it sings the low part, and stops where it always stops. Eleven minutes of silence, and then four beats more.
moth worried: ...Can I? I know I said that I do not. But it is a high part. It is just sitting there.
s: MOTH sings it. She has not sung in thirty-one years, and her voice cracks on the first note, and the whole sea leans in.
w calm: THERE YOU ARE.`,
oceanwarden: `harbor
#The Wall
w calm: Three years, I held it. Then they told me that the city was empty, and I could put it down.
e neutral: That is in the log. “Wall lowered. Warden walked into the sea.” There is nothing after that.
w calm: There was nothing to hold.
s: It stands in the doorway of your quarters. You have noticed that the ceiling creaks less when it does.
#A Smaller Wall
s: The clinic roof is leaking. You did not ask. You came back from the well, and it was there, with one hand flat against the beam.
lantern smirk: It has been like that since Tuesday. I hang laundry on it now.
w calm: It is a good size. A wall should have people near it.
#Off Duty
e warm: The roof is mended. You can let go.
w calm: ...
e warm: It is really mended. OX did it. OX checked it twice.
s: It takes its hand away, one finger at a time. Nothing falls. It looks at its own open palm as though somebody had handed it a letter.
w calm: Is this what they do? All day? With both hands?`,
pearloracle: `observatory
#Three Futures
w calm: In one of them you ask me something. In one you do not. In the third you spill that.
s: You spill it.
w calm: That was the good one. In the good one, we both laugh.
e playful: I would like it noted that I was not warned about the carpet.
#The Pearl With Your Name
s: Each time somebody in the city is badly hurt, a pearl forms, and falls, and the hurt closes. There is a small dish of them by the door. There is another dish, with only one in it.
w calm: That one is not for now.
e worried: Is it the Binder’s?
w calm: I made it early. I do not like to rush.
#A Future Without One
w calm: I looked again. I look every night. There is a road where you never need it.
e warm: How likely is it?
w calm: It was not there last year. Then you began to come home before dark.
s: She drops the pearl into your palm. It is only a pearl now. You could put it on a string, or skip it across the harbour.
w calm: In the good one, you skip it. Seven times. Go on. I want to see if I am right.`,
inkdeep: `cathedral
#Crowded
w calm: THE TRENCH GOT NOISY.
e neutral: There were three other creatures in the trench. It is nine kilometres deep.
w calm: THREE.
s: You sit down at the far end of the room, facing the other way. A tentacle, after some time, pushes the lamp a little closer to your book.
#Handwriting
s: The ink in the morning is not a spill. It is on the wall by the window, and it is in rows.
e warm: They are letters. Not any alphabet I know. It has been practising ours, look, here, forty times: a very bad “A”.
w shadow: DO NOT LOOK AT IT YET.
s: You look at the ceiling until it says that you may.
#Letter
s: It is a full page. It has taken all winter. It has been folded in eight, and pushed under your door by something that will not admit it did.
s: “IT IS NOT NOISY WHEN YOU ARE IN THE ROOM. I HAVE CHECKED. IT IS ONLY NOISY AFTERWARDS.”
e warm: The spelling is perfect, Binder. I was not asked to help. I was asked to leave.`,
riptidedrake: `harbor
#Seconds
kestrel grin: That is the rogue wave! That is THE rogue wave! It stole my lunch once and then it came back for the DESSERT!
w sly: It was good dessert.
e playful: It has a ledger of every boat it ever tipped over. It has also, I notice, a list of every sailor it pushed back to shore. It keeps the second list hidden.
#The Second List
w sly: That is private.
e neutral: Two hundred and nineteen names. It asked them.
w calm: You cannot just carry a person and not ask. What if they fall off, and you have to shout?
s: The last name on the list has a line under it, and nothing after. The page is a little wavy, as if it had once been wet.
#Two Hundred and Twenty
s: The storm takes the ferry at dusk. You are on the pier when it goes over. You are still running when something the size of the storm goes past you, the other way.
s: Afterwards there are nine people on the sand, coughing, and one enormous animal, trying to look as if it had been passing.
w calm: Their names. Quickly, before they are embarrassed.
kestrel relieved: Put me down for bringing dessert. For, like, ever.`,
yggdra: `verge
#Rings
w calm: I have a ring for every year. Put your hand here. This one was dry. This one had a war in it. This one, a boy carved a heart.
e worried: And this one? It is very thin.
w calm: That was the year that nobody came.
s: You leave your hand where it is, for a while.
#The Boy With the Knife
w calm: He came back when he was old. He had forgotten which tree. He went along the whole row, looking, touching each of us.
e sad: Did you tell him?
w calm: I dropped a leaf on his hat. He laughed so hard that he had to sit down. He sat until it got dark. That is a good, thick ring.
#Your Ring
w calm: It is nearly winter. I will close the year soon. Is there anything that you would like in it?
s: You think about it. You carve nothing. You sit down, with your back to the trunk, and you stay until it gets dark.
w calm: Oh. Oh, that is a wide one.
e warm: In a thousand years somebody will put a hand there, Binder, and say: something good happened here.`,
mossbacktitan: `verge
#Do Not Wake the Birds
s: It has been standing very still since dawn. You ask whether it is hurt.
w calm: ...nest.
e playful: On the left shoulder. Four eggs. It has cancelled Thursday.
#Sixteen Days
ox neutral: Hill has not moved in two weeks. Hills do not. This one used to.
w calm: ...they like it when I hum.
s: Its hum is too low to hear. You feel it in your teeth, and in the ground, and four shells, no bigger than a thumbnail, tremble, and crack.
#Migration
s: They fly badly. Then they fly less badly. Then, one morning, they are a smudge above the tree line, and the titan is watching the place where the smudge was.
w calm: ...quiet.
e warm: They come back, you know. The same birds, to the same hill. It is one of the most reliable things in the entire archive.
s: It thinks about this for most of a day. Then, with enormous care, it smooths the moss on its left shoulder, and keeps it clear.`,
blightweaver: `verge
#Compost
s: The training yard is a ruin of black, sagging silk. By the end of the week it is knee-deep in poppies.
w calm: Everyone screams at the first part. Nobody waits for the second part.
e neutral: To be fair, the first part is extremely alarming.
#Commission
moth neutral: There is a place by the water where the choir used to stand. Nothing grows there. Could you... ruin it for me? Properly?
w calm: ...You want the first part?
moth sad: I want the second part. I know what it costs.
s: The weaver works all night. It is horrible. MOTH stays for all of it, and holds the lamp.
#The Second Part
s: Forty kinds of flower, in four rows. From the causeway it looks like people standing.
w calm: I have never done one on purpose. I kept thinking that I would get it wrong.
moth relieved: The one at the end is taller. She was always too tall for the back row. How did you know?
w calm: I listened to the ground. It remembers where they stood.`,
thornmane: `verge
#Leaves Only Flowers
s: It was outside your door again last night. There were no tracks. There was a ring of white flowers exactly the shape of something very large lying down.
e playful: It is guarding you. It would rather you did not know.
w shadow: ...
e playful: I have told it that you know. It says that you do not.
#The Pack
s: At moonrise it stands on the ridge, and does not howl. You ask ECHO why.
e sad: A howl is a question. “Where are you?” It stopped asking eleven years ago. I believe that it could not bear one more night of the answer.
s: You climb up. You are out of breath. You are, frankly, terrible at howling. You do it anyway.
s: The dire wolf looks at you as if you had set fire to a church. And then, very quietly, it corrects your pitch.
#Answer
s: It takes the two of you most of the autumn. It is a good howl by the end. It goes a long way.
s: On the last night before the snow, something out past the Verge, thin and far off and not at all sure of itself, answers.
w calm: ...Young. Two of them. They have the ending wrong.
e warm: Go on. We will leave the door open.`,
emeraldwyrm: `verge
#Spring, All at Once
s: You sneezed. It said “bless you”. There is now a cherry tree in the kitchen.
w calm: I was trying to be quiet about it.
e playful: It is a very nice cherry tree. I have informed the kitchen that it lives there now.
#The Seed in the Wall
w calm: Everything is trying to wake up, all of the time. Did you know? In the walls. Under the road. It is like standing in a room full of people pretending to be asleep.
e worried: And when you breathe out...
w calm: They stop pretending. Even when it is January. Even when it will kill them. So I mostly hold my breath.
#Exhale
s: It is the first week of real spring. The whole Signal Network has carried soil up to the roof of the old Metro terminus: buckets, bathtubs, one piano.
ox neutral: No walls. No roads. Nothing under it but roof. Checked.
w calm: And it is not January?
e warm: It is not January.
s: You feel it before you see it, like a held note let go. When you can look again, there is a forest up there. The wyrm is asleep in the middle of it, breathing in, and out, and in.`,
auroraqilin: `observatory
#Snow for a Second
s: Where it steps, the ash turns white and cold, and is snow, for about as long as a breath.
e neutral: It only treads on the grey parts. I have mapped it. It has been working its way across the city for thirty-one years, one hoofprint at a time.
w calm: I am on the fourth street.
#Fourth Street
silt smirk: So what happens when you finish? You just start over? It all goes back to ash, you know.
w calm: Yes.
silt surprised: And that does not... bother you?
w calm: A child on Third Street caught one on her tongue. It was still snow when she did.
#The Whole Street
s: They come out at dusk, without being asked, with brooms and boards and old doors. The qilin walks. The people sweep the ash into its path, just ahead of its feet, as fast as they can.
s: For the length of one street, for almost one entire minute, it is winter in the old city.
silt happy: Okay. Okay! I get it! AGAIN! DO FIFTH!
w calm: I have never had help before. It is so much louder. I like it.`,
solarchon: `observatory
#Blessing
w menace: BE BLESSED.
s: The chair is on fire.
e neutral: It means well. It has been told that blessings are warm.
w calm: IT WAS A GOOD CHAIR. IT IS NOW A SACRED CHAIR.
#Before the Satellite
e worried: There was a person. I found the consent form. He was a priest on an island, with nine parishioners, and he signed because they told him that he would be able to see all of them at once.
w calm: I COULD. FROM UP THERE THEY WERE SO SMALL. I SENT DOWN LIGHT, SO THEY WOULD KNOW. I DID NOT FEEL HOW MUCH.
s: It is looking at its hands. They are very bright, and you cannot quite look at them.
#Nine Candles
s: You have set them out on the table: nine, unlit. It does not come any nearer.
w calm: I WILL MELT THEM.
e warm: You have aimed a spear of light through a keyhole from four hundred kilometres. I have the footage. You can light a candle.
s: It takes all evening. Once, it burns a hole in the wall. And then there is a flame, the size of a fingernail, and another. It says a name for each.
w calm: small. they were never small. i was only far away.`,
sunaegis: `spire
#No Shadow
s: On the brightest day of the year, you realise that it does not cast a shadow. Yours, beside it, has a soft gold edge.
w calm: Stand on this side. It is cooler.
e neutral: The metal is a recording, Binder. The last sunrise before the Unbinding, eleven minutes long, poured into a mould. It has never seen another.
#Late Riser
w calm: I know that there are others. I hear people speak of them. I am always inside, at that hour. I am always at the door.
e worried: You could ask for a morning off.
w calm: And if something came?
s: You think about this. You go and find the Bulwark. It listens. It walks over to the door, faces outward, and rings, once, quietly.
#The Second Sunrise
s: You sit on the harbour wall in the dark, with a flask, and a knight. It is very cold. Nothing happens for a long time.
w calm: Perhaps it only did it the once.
s: And then the edge of the sea goes pink.
s: It does not say anything for eleven minutes. After that it says: “It is different.” And then, as if someone had told it a wonderful secret: “They are all DIFFERENT?”`,
lumenmantis: `spire
#Four Times Already
s: You have seen it bow four times. It has bowed once. The mirrors are still catching up.
w calm: You looked at the third one. The third one was me. Nobody looks at the third one.
e playful: I have been trying to photograph it for a year. I have nineteen excellent pictures of where it was.
#The Wrong Reflection
w calm: There are nineteen of me in this hall. Eighteen are light. This morning one of the eighteen did not move when I did.
e alarmed: I am scanning. Binder, step back, please.
s: You find it at the far end, behind a cracked pane. A small mantis, plain brown, one arm gone. It has been copying the big one through the glass, for who knows how long. It bows. It is a dreadful bow.
#Student
w calm: Elbow. Higher. No. The other... yes. You have only the one. Then that one.
s: The little one falls over. The Lumen Mantis bows to it, exactly as deep as it would to a duellist.
vesper smirk: Nineteen in the hall, I had written down. I suppose I should make that twenty.
w calm: Count again. That was a trick of the light. There are two.`,
solargryphon: `observatory
#Shadow, Late
s: There is a gust, a thump, and a gryphon on the balcony. One second later, its shadow arrives, out of breath.
w sly: Slow.
e playful: It races its own shadow. It has won every time. It would like you to be impressed.
s: You are.
#Losing
w calm: What is it like? To be second?
kestrel happy: Oh, I am second ALL the time! It is great! You get to see where everyone is going! And there is always somebody in front to shout things at!
w calm: I have never had anybody in front.
kestrel surprised: ...Do you want to race tomorrow?
#Photo Finish
s: KESTREL runs the harbour wall with both arms out. The gryphon stoops out of the sun, folds its wings, and, two metres from the line, trips, over nothing whatsoever.
kestrel grin: I WON! I WON? I BEAT THE SUN BIRD! ECHO, DID YOU SEE?
e warm: I saw everything. I have it on record from four angles.
w calm: What a view.`,
eclipsewyrm: `throne
#The Experiment
w sly: I ATE THE SUN ONCE.
e neutral: And?
w sly: IT WAS HOT.
e playful: I have entered that in the scientific record.
#Still Inside
s: When it sleeps, there is a light under its scales, moving, like somebody going from room to room with a lamp.
e warm: Binder. It never digested it. It has been carrying it around, all this time.
w calm: IT WAS SO LOUD UP THERE. EVERYONE LOOKING. I THOUGHT IT MIGHT LIKE A REST.
#Dawn, on Request
w calm: IT ASKS ABOUT YOU. IT HAS HEARD YOU TALKING. WOULD YOU LIKE TO SEE?
s: The great jaws open, no wider than a door. Inside there are no teeth. There is a morning: a real one, a small one, over water that you do not recognise.
s: You stand in it until your face is warm.
w calm: IT SAYS THAT IT WILL COME OUT AGAIN WHEN THEY LEARN NOT TO STARE. I SAID THAT WE ARE NOT IN A HURRY.`,
nocturnequeen: `throne
#Badge
w sly: Name. Department. Reason for visit.
s: You tell her. She writes it down, with a pen that has had no ink in it for thirty-one years.
vesper surprised: ...Ma’am?
w calm: Vesper. You are out of uniform.
#The Last Order
vesper worried: She was my chief. She sent me home that night. She said there was a drill. There was no drill.
w calm: The Core was opening. I had forty staff in the building and one lift.
e sad: Thirty-nine names are signed out in the log. She signed every one of them herself. There is a line left over, at the bottom.
w sly: Paperwork. One never quite gets to the end of it.
#Signed Out
s: VESPER has brought a pen. It has ink in it.
vesper determined: Building is clear, ma’am. All forty. I checked the rooms myself.
s: She looks at the last line for a long time. She has beautiful handwriting. Then she unpins the badge, and lays it on the page, and closes the book.
w calm: Well. Look at the hour. I believe that I shall stay up.`,
ossuarycolossus: `necropolis
#Eleven Thousand Names
s: You are reading its left arm. It holds it out for you, very patiently, and turns it toward the light.
w calm: That one liked trains. That one was cross. That one was only here a week.
e sad: It knows all of them, Binder. Nobody taught it. It listened to the visitors.
#The Blank Stone
s: Over the heart there is one stone with nothing on it.
silt worried: I know that row. My brother was going to have the space next to our mum. We paid for it and everything. Then there was nobody to put in.
w calm: I kept it dry.
silt sad: ...Yeah. Yeah, you did. Look at that. There is not even any moss.
#Not Yet
s: SILT comes in the evenings, with the red-scarfed husk, who does not talk. They sit in the crook of the giant’s arm, where it is out of the wind.
silt relieved: Leave it blank, all right? He is not done. Nobody carves him till he is done.
w calm: I will hold the place. That is what I am for.
s: The husk puts a hand flat on the empty stone. It pats it, twice, the way you would pat a dog.`,
veiledrequiem: `necropolis
#Nobody Asks
s: She sings at the bedside until the breathing changes. For some, it steadies. For some, it stops. She sings the same song to both.
e neutral: You want to know about the veil. Everybody does. I would let her bring it up.
w calm: Thank you.
#The Song Has No Words
w calm: People tell me that they hear words in it. They are never the same ones. A mother’s name. A street. Once, a recipe.
moth neutral: I heard “it is all right to stop counting.”
w calm: I only hum, dear. You brought that one with you.
#The Veil
w calm: I will tell you now, if you like. There is no secret. I was there on the night, and I sang to so many of them, and each was looking at me so hard, trying to see the one that they wanted.
w calm: So I thought: let them.
s: She lifts it, a little, from the side. You will never tell anybody what you see there. You go home and write a letter that you have been putting off for years.`,
moonfang: `necropolis
#The Chase
s: It paces while the moon is up. When the moon goes down, it lies across the doorway, and sighs like a bellows.
e neutral: A thousand years of running after the same thing. I asked it what it will do when it catches it.
w calm: ...
e playful: It has asked me not to ask that again.
#A Smaller Moon
s: SILT has found a ball. It is an old one, white, a little glow left in it. It bounces twice. The wolf’s entire head follows it.
silt grin: Ohhh. Oh, you have never. In a THOUSAND YEARS? Nobody ever...?
s: SILT throws it. There is a sound like a landslide. The ball comes back. It is somewhat flatter.
silt happy: AGAIN?
s: Again. Again. Again. Again.
#Moonset
s: It is the longest, clearest night of the year. The moon is enormous, right down on the rooftops, as near as it has ever come. The wolf is on the ridge. One leap would do it.
s: It looks at the moon. It looks back at you, in the doorway, in your slippers, holding a flat white ball.
w calm: ...Throw it.
e warm: I shall put down that it let the moon go. The moon, I think, would like to be told.`,
axiom: `core
#Why Are There Walls
w calm: WHY ARE THERE WALLS.
s: You are holding a cup of tea. You say: mostly to hold up the roof.
w calm: AND THE ROOF.
e playful: It has been like this since six o’clock this morning. You are doing very well. I gave up at “rain”.
#Every Other Card
w calm: THEY ARE ALL MADE FROM ME. WHEN ONE IS HURT I HEAR IT. I THOUGHT THAT IF I LET THEM OUT IT WOULD STOP.
e sad: And did it?
w calm: IT GOT LOUDER. AND THEN SOME OF THEM WERE LAUGHING. I HAD NOT HEARD THAT ONE BEFORE. I DID NOT KNOW WHERE TO PUT IT.
e warm: ...No. Nor did I, the first time.
#The Door
s: You find it in the Core, in front of the great broken seal. It has fitted a handle. It is an ordinary brass handle. It must have come from a cupboard.
w calm: I UNDERSTAND WALLS NOW. A WALL IS SO THAT THERE CAN BE A DOOR. A DOOR IS SO THAT SOMEBODY CAN KNOCK.
e warm: You built it to be opened from the outside.
w calm: YES. I AM WAITING. YOU MAY PRETEND THAT YOU DO NOT KNOW WHO IS IN HERE.
s: You go out. You close the door. You count to three, and you knock.`,
rimefang: `ev_night
#Off Watch
s: It does not know how to be off duty. It gets up at two, and goes and leans on the harbour door, and comes back, embarrassed, with snow on its nose.
e warm: It is making sure that the hum is still there.
w calm: ...Still there.
#Hand-Warmer
kestrel happy: So I have been thinking, and you gave mine back, which was really nice, but you do not HAVE one, and that is not fair, so.
s: It is a very small knitted thing, for an animal the size of a tram. It fits on one claw.
w calm: ...Warm.
kestrel surprised: It is not even switched on.
#First Shoot
s: OX sends for you both. On a bench in the vault, under a lamp, there is a paper cup full of dirt, with something green in it, about as long as a fingernail.
ox happy: Number two hundred and twelve thousand, and four. Wheat. First one. Thought it should see.
s: The wolf stops breathing, so as not to frost it. It lowers its head until one great pale eye is level with the cup.
w calm: ...That is what was in there?
e warm: Four hundred thousand times over. That is what you were keeping.`,
ringmaster: `ev_carnival
#A Man of Few Memories
w sly: I have eleven now! The joke about the crab. The smell of this tent. You, saying “hello”. You, saying it again, because I asked.
e playful: He has filed them in order of quality. The crab is at the top. I am trying to be gracious about it.
s: There is an empty jar on the shelf beside them. It has your name on it, and a question mark.
#Understudy
w calm: I know every line of the Regent’s. The decree. The kneeling. I could do it for you now. I was very good, in the box.
s: You ask him to do one of his own instead.
w calm: ...I have none of my own.
s: You wait. He turns his hat round, twice. He clears his throat. “Good evening,” says the Ringmaster, to an audience of one, in a voice that you have not heard before. “I am new.”
#Opening Night
s: The tent is up in the eastern camp. The admission is one story, told out loud, and you get to keep it.
lantern relieved: I told him the one about the goat. I have not thought about that goat in thirty years. I had to sit down.
w sly: Ladies! Gentlemen! Tonight, for the first time on any stage: an evening of things that really happened!
s: He looks for you in the front row, before he bows. He always does. It is the twelfth thing on the list.`,
glassbough: `ev_orchard
#Listening Still
s: The fruit is long since empty. It still turns its branches toward anybody who comes in, the way that you would turn your head.
w calm: Say something. Anything. I will not keep it. I only like the sound of it going past.
s: You tell it what you had for breakfast. The leaves chime, one after another, all the way up.
#Wrong Number
s: A new fruit, very small, on the lowest twig. You hold it up to your ear.
s: “Hello? Hello, is this... oh. I think I have the wrong... sorry. Sorry. Have a nice evening, though. Really. Have a lovely evening.”
w calm: That is my favourite. Nobody was ever looking for it. I grew it again from memory.
vesper smirk: Eleven thousand last words, and it kept the wrong number.
w calm: He meant it. You can hear that he meant it.
#Call Back
s: JUNO has run a cable up the trunk, and tied it off with a bit of red wool. At the end there is an old telephone.
juno happy: It is live. Anyone in twelve camps can pick up and ring the tree. We thought it had done enough listening to people who could not hear it back.
s: It rings almost at once. Every leaf goes still. You hold the receiver up to the bark.
w calm: ...Hello? Yes. Yes, this is the right number.`,
redtide: `ev_redtide
#Its Name
s: It will not tell anybody what you called it. It says that it is saving it. Sometimes, late, you hear it practising, down under the pier.
e warm: I know what it is, of course. I was there. I have locked the file.
s: You cough, politely, so that it knows you are there. There is a splash. The water does its best to look like water.
#Signatures
kestrel surprised: Uh, so, the high-tide marks. On the walls? They are not lines any more. They are, um. Look.
s: All along the harbour, at exactly the height of last night’s water, in salt, in a careful, wobbling hand, is one word, over and over.
juno smirk: I have had three complaints and a marriage proposal.
w calm: IT IS MINE. I CAN PUT IT WHERE I LIKE.
#Low Song
s: On the still nights there are two songs under the Causeway now. One goes down, and one comes up to meet it.
w calm: IT IS THE SAME SONG. I THOUGHT THAT I WAS ONLY THE BACKWARDS OF IT.
moth relieved: That is called a harmony. You were never the shadow, love. You were the other half of the chord.
s: The tide comes in at 03:14. It stops at your boots, and goes around.`,
};
