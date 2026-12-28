import type is from './draugar.is'

const draugar: typeof is = {
  title: 'Ghost game',
  status: 'Ghost {{number}} of {{total}}',
  crossroads: 'Crossroads',
  journey: 'The journey: {{number}} of {{total}}',
  calm: 'Calm',
  wrestle: 'Wrestle',
  defend: 'Defend',
  look: 'Look away',
  courage: 'Courage',
  courageLeft: 'Courage: {{courage}} of {{max}}',
  courageLost: 'Has lost courage',
  unrest: 'Unrest',
  strength: 'Strength',
  hero: 'Hero',
  spell: 'Magic number',
  hits: 'Hits',
  hitsOf: '{{hits}} of {{needed}}',
  heroLine: '{{hero}} · {{darts}}',
  calmed: 'Calmed',
  waysFound: 'Ways',
  next: 'Go on',
  heroes: {
    scholar: 'Scholar',
    midwife: 'Midwife (she)',
    birthfather: 'Midwife (he)',
    sailor: 'Sailor',
    shepherd: 'Shepherd',
    poet: 'Poet',
    outlaw: 'Outlaw',
    sorcerer: 'Sorcerer',
    ringer: 'Bell-ringer',
  },
  crafts: {
    scholar: {
      strength: 'Knows the ghost’s story and has more ways to calm it.',
      weakness: 'Finds it harder to defend.',
      question: 'Which book do you have in your bags?',
      computer:
        '“From Fljótsdalur, out east. I am to be at Skálholt this winter.” Nobody knows if there will be a school.',
      free: 'Writes it all down that winter. Few believe it, but many read it.',
      cursed: 'Writes the whole story but the last page. It is still blank.',
    },
    midwife: {
      strength: 'Gives the others their courage back.',
      weakness: 'Takes longer to calm ghosts.',
      question: 'Whom did you last help into the world?',
      computer:
        '“From Flói. The farm fell in the earthquake. Children are born all the same.”',
      free: 'Delivers a child in Forsæludalur at Christmas, the first in many years.',
      cursed: 'Still goes from farm to farm, but always with two lights.',
    },
    sailor: {
      strength: 'Defends well and covers the next hero too.',
      weakness: 'Knows few ways to calm ghosts.',
      question: 'Why did you not go home this spring?',
      computer:
        '“From the north. I meant to go home in spring. The horse died.”',
      free: 'Is given a horse in thanks and rides home before the first snow.',
      cursed: 'Rows out every day, but is always ashore before dark.',
    },
    shepherd: {
      strength: 'Wastes nothing: a poor dart makes the next one better.',
      weakness: 'Gains less from the best darts.',
      question: 'Where is your flock?',
      computer: '“From Síða. I kept sheep.” Nobody asks where the sheep are.',
      free: 'Is given three sheep in autumn. In a few years there are thirty.',
      cursed: 'Has a flock again, but counts it twice every night.',
    },
    poet: {
      strength:
        'Lays ghosts to rest when two darts rhyme, that is, land on the same number.',
      weakness: 'Is worth little when nothing rhymes.',
      question: 'Where did you last sing for your supper?',
      computer:
        '“Out west, last. I sing for my supper.” There is little supper now.',
      free: 'Makes a ballad of the journey and is fed at every farm.',
      cursed: 'Makes a ballad of the journey, but never sings the last verse.',
    },
    outlaw: {
      strength:
        'Hardens in adversity: the less courage, the stronger the darts.',
      weakness: 'Accepts little help from the others.',
      question: 'What did you do?',
      computer: '“Down from the mountains.” That is all you will hear.',
      free: 'Settles in the valley. Nobody asks what happened any more.',
      cursed: 'Goes back to the mountains, but always leaves a light burning.',
    },
    sorcerer: {
      strength: 'The magic picks a number, and a dart there counts double.',
      weakness: 'If no dart hits the number, the magic bites back.',
      question: 'Who taught you magic?',
      computer: '“From Strandir.” Somebody moves a little further away.',
      free: 'Goes home to Strandir. Now people move a little closer.',
      cursed: 'Goes home to Strandir and carves a stave over every door.',
    },
    ringer: {
      strength:
        'If all three darts hit the board, the bell rings and shields the whole party.',
      weakness: 'If one dart misses, the bell is silent.',
      question: 'Where is your bell now?',
      computer: '“From Ölfus. The church fell. The bell is whole.”',
      free: 'Hangs the bell in a new church in Ölfus. It is heard far away.',
      cursed: 'Hangs the bell in Ölfus. Some nights it rings by itself.',
    },
  },
  intro: {
    label: 'Introduction',
    skip: 'Skip the introduction',
    skipHeroes: 'Skip the heroes',
    start: 'Set out',
    introduce: '{{name}} ({{hero}}), introduce yourself.',
    strengthLabel: 'Strength',
    weaknessLabel: 'Weakness',
    land: {
      title: 'Iceland 1784',
      first:
        'The year is 1784 and Iceland is wounded. For eight months lava ran from the Laki craters and a poison haze lay over the land. The grass withered, the livestock died and people left their farms. At last the fire went out, and they hoped the worst was over. But in the middle of August the earth shook. Farms fell to the ground all over the south. Some say that more than rock came loose from the earth.',
      second:
        'You have spent the last few days by the harbour at Eyrarbakki, looking out to sea like everyone else, for a ship with food is expected. There is no sail in sight.',
    },
    strangers: {
      title: 'Strangers',
      text: 'Tonight the wind rose, and you took shelter in a fisherman’s hut nearby with a group of people who have come from all over and hardly know each other. A long silence. Then someone breaks a dried fish into pieces, passes it round and asks in a tired, rough voice: “Where have you all come from?”',
    },
    knock: {
      title: 'One knock',
      first:
        'At midnight there is a knock at the door. One knock. The hut falls silent, for everyone knows that the living knock three times.',
      second:
        'The door opens. There stands a sailor, dripping wet, and he casts no shadow. People scream and run out into the night. You stay where you are.',
    },
    message: {
      title: 'The message',
      first: '“The ship is not coming,” he says. “I was on it.”',
      second:
        'He looks at you, one after another. “You did not run. Then perhaps you know how to listen.”',
      third:
        'The earthquake woke ghosts all over the country. Few of them mean any harm. They are angry, scared or lonely, and those can be calmed. But in Forsæludalur there is one whom nobody can calm. His name is Glámur, and he grows stronger as the nights grow longer.',
      fourth: '“Find him before winter comes,” says the sailor.',
    },
    depart: {
      title: 'Setting out',
      text: 'In the morning he is gone. There is a salty puddle on the floor. Nobody believes you, but you know what you heard. You set out together.',
    },
    short: {
      title: 'August 1784',
      text: 'The earth shook and the ghosts of the land awoke. At Eyrarbakki everyone fled but you. Glámur is waiting in Forsæludalur, and the nights are growing longer.',
    },
  },
  fork: {
    start: 'You are at Eyrarbakki.',
    onward: 'The paths part.',
    throw: '{{name}} chooses the path with a dart.',
    again: 'The dart points nowhere. {{name}} throws again.',
    zones: {
      left: 'Left',
      right: 'Right',
      top: 'Top',
      lowerRight: 'Lower right',
      lowerLeft: 'Lower left',
    },
  },
  quarters: {
    top: 'Top',
    right: 'Right',
    bottom: 'Bottom',
    left: 'Left',
  },
  wayStates: {
    open: 'open',
    used: 'used this turn',
    unknown: 'this hero does not know it',
  },
  waiting: 'Waiting to help',
  nobodyWaits: 'No more ghosts are waiting. Now it is just you.',
  rage: 'Glámur is raging and strikes twice.',
  notices: {
    way: '{{way}}!',
    helper: '{{ghost}} comes to help!',
    raged: 'Glámur flies into a rage!',
    rhyme: 'It rhymes!',
    calm: 'Aim for the ways',
    wrestle: 'Call the ghosts who are waiting',
    defend: 'A high number softens the blow',
    bell: 'Hit the board and the bell rings',
    lost: 'Your courage is gone, but you carry on',
    look: 'Hit {{target}} and look away',
  },
  turn: {
    calm: {
      nothing: {
        a: 'You search for words, but they do not come.',
        b: 'You call into the dark. The wind takes the words.',
        c: 'You step forward and forget what you were going to say.',
      },
      little: {
        a: 'You say a few quiet words. Someone listens, but only with one ear.',
        b: 'You hum a small tune. It helps a little.',
        c: 'You hold out your hand and wait. Something softens.',
      },
      much: {
        a: 'You talk for a long time, calmly. It grows quieter around you.',
        b: 'You stand still and listen. Little by little everything settles.',
        c: 'You find the right words and say them slowly.',
      },
    },
    wrestle: {
      nothing: {
        a: 'You grab at nothing. Glámur is no longer there.',
        b: 'You run at him, and it is like running into a wall.',
        c: 'You slip on the floor and lose him.',
      },
      little: {
        a: 'You get a hold, but he shakes you off.',
        b: 'You hang from one of his arms. He hardly notices.',
        c: 'You brace against the floor. Glámur hesitates.',
      },
      much: {
        a: 'You get a good hold and Glámur staggers back.',
        b: 'You lift him with all your strength. The floor creaks.',
        c: 'You hold on. For the first time Glámur has to make an effort.',
      },
    },
    rhyme: 'The verse rhymes, and everything falls silent.',
    raged:
      'Glámur flies into a rage. The posts bend and earth falls from the roof.',
    rang: 'The bell rings, and its sound settles over you all.',
    backfired: 'The magic bites back and your fingers sting.',
    cover: 'You stand so firm that the next hero has shelter.',
    comforted: 'Then a light is lit. {{name}} breathes easier.',
    fell: {
      a: 'Then your courage breaks. You are not leaving, but your hands shake.',
      b: 'Now your courage is spent. The others move closer to you.',
      c: 'You lose your courage and sit down. Your voice is still your own.',
    },
    blow: {
      none: {
        a: 'Something strikes at you, but you step aside.',
        b: 'The blow comes and you stand it.',
        c: 'You brace yourself and nothing hits you.',
      },
      light: {
        a: 'A cold hand brushes your shoulder. You start, but no more than that.',
        b: 'Something pushes you and you stumble one step back.',
        c: 'Something hits you in the dark. You get away with a scratch.',
      },
      softened: {
        a: 'The ghost deals you a heavy blow, but your armour protects you and you get away with a small bruise.',
        b: 'The blow is heavy, but you saw it coming and stay on your feet.',
        c: 'A heavy blow comes out of the dark. You take it and are still standing.',
      },
      heavy: {
        a: 'A heavy blow throws you against the wall. It takes time to get up.',
        b: 'The cold goes right through you, all the way to the bone.',
        c: 'The blow comes before you see it. Everything spins.',
      },
    },
    escaped: {
      a: 'You look away in time. The moon shines on the floor, nothing else.',
      b: 'You close your eyes and do not open them until all is quiet.',
      c: 'You look at your shoes. They have never been more beautiful.',
    },
    cursed: 'Glámur looks at you.',
  },
  curses: {
    c0: '“You will always check the door twice.”',
    c1: '“You will find it a long way between farms in the dark.”',
    c2: '“You will hear me when it snows.”',
    c3: '“You will always be the last to fall asleep.”',
    c4: '“You will find every light too small.”',
    c5: '“You will count your steps at night, and there will be one too many.”',
    c6: '“You will see my eyes when the moon shines.”',
    c7: '“You will always feel that someone is walking behind you.”',
    c8: '“You will put your back to the wall wherever you sit.”',
    c9: '“You will wake every time the roof creaks.”',
  },
  glamur: {
    name: 'Glámur',
    appears:
      'You come to Forsæludalur and settle in a deserted farm at the far end of the valley. You hear heavy footsteps on the roof. Every beam creaks. Then all is quiet, and that is worse.',
    falls:
      'Glámur falls backwards out of the door and the moon comes out from behind a cloud. You have won. But his eyes are open and he begins to speak. Look away!',
    eyes: 'Glámur’s eyes',
    eyesHint: 'One last turn each. Look away!',
  },
  ghosts: {
    mori: {
      name: 'Skerflóðs-Móri',
      path: 'To the flats by the shore, where a boy was seen in the fog',
      appears:
        'There is a knocking on the wall, low, again and again. Outside stands a boy in a brown jersey, dripping with water.',
      calmed:
        'The boy sits down by the fire. After a while the seat is empty and the floor is dry.',
      gone: 'The boy turns and walks out into the marsh. Nobody called after him.',
      helps: 'Throws the door wide open. Now it is Glámur who must go out.',
      ways: {
        first: 'Let him in',
        second: 'Give him food',
        hidden: 'Say his name',
      },
      hits: {
        first:
          'You open the door wide. The boy stands still on the threshold and stares at the fire.',
        second:
          'You hand him some bread. He eats fast, as if someone might take it from him.',
        hidden: 'You say his name. It is long since anyone did. He looks up.',
      },
    },
    gunnar: {
      name: 'Gunnar of Hlíðarendi',
      path: 'Up the fair hillside, where someone chants at night',
      appears:
        'The mound stands open and lights burn inside. There sits Gunnar, watching the moon and chanting. He is happy, but he is alone.',
      calmed: 'Gunnar smiles and leans back. The mound closes quietly.',
      gone: 'A cloud covers the moon. The mound is closed and nobody chants any more.',
      helps: 'Chants out in the dark. Glámur turns to look.',
      ways: {
        first: 'Listen to his verse',
        second: 'Sit with him in the moonlight',
        hidden: 'Tell him he was avenged',
      },
      hits: {
        first:
          'You listen to the end of the verse. Gunnar nods and starts another.',
        second:
          'You sit down beside him. The moon is big and nobody needs to say anything.',
        hidden:
          'You tell him he was avenged. Gunnar is silent for a while. Then he laughs softly.',
      },
    },
    joka: {
      name: 'Höfðabrekku-Jóka',
      path: 'Below the slope by the sands, where there is singing in the dark',
      appears:
        'A woman is singing in the dark, high and clear. Then she stops. “Is Þorsteinn with you?” she asks.',
      calmed:
        'Jóka finishes the hymn and her voice fades. Now the farm can sleep.',
      gone: 'Jóka storms off. The singing is heard for a long time, and it is angry.',
      helps: 'Sings from the hymn book. Glámur never could stand singing.',
      ways: {
        first: 'Sing hymns with her',
        second: 'Ask mercy for Þorsteinn',
        hidden: 'Give her the old book to read',
      },
      hits: {
        first:
          'You join in the hymn. Jóka lowers her voice so yours is heard too.',
        second:
          '“Leave Þorsteinn be,” you say. Jóka does not answer. She is thinking.',
        hidden:
          'You hand her the old book. She turns the pages with care and finds her own.',
      },
    },
    gunna: {
      name: 'Gunna of Gunnuhver',
      path: 'Out on the lava, where steam rises from the ground',
      appears:
        'The ground is boiling. Out of the steam rises a woman, waving her arms. “Where is my pot?” she cries.',
      calmed:
        'Gunna sits down by the hot spring and wipes her brow. The steam turns white and soft.',
      gone: 'Gunna sinks into the steam. The spring goes on bubbling for a long time.',
      helps: 'Winds the thread from the ball of yarn round his feet.',
      ways: {
        first: 'Give back her pot',
        second: 'Hand her the end of the yarn',
        hidden: 'Forgive the debt',
      },
      hits: {
        first:
          'You hand her the pot. She looks at it inside and out. This is the one.',
        second:
          'You hand her the end of the yarn. The ball rolls away and her eyes follow it.',
        hidden: '“You owe nobody anything,” you say. Gunna lowers her hands.',
      },
    },
    appolonia: {
      name: 'Appolónía Schwartzkopf',
      path: 'To the big stone house, where a light moves between the windows',
      appears:
        'A woman in a long dress stands by the window. She speaks softly in Danish and waits for an answer.',
      calmed: 'Appolónía puts down the light. Then the room is empty and warm.',
      gone: 'The light goes out. Somewhere in the house a door closes.',
      helps: 'Stands in his way and does not move.',
      ways: {
        first: 'Believe her',
        second: 'Speak Danish with her',
        hidden: 'Read out the broken promise',
      },
      hits: {
        first:
          'You tell her that you believe her. She looks at you for a long time and her shoulders drop.',
        second:
          'You greet her in Danish. She answers at once. She has been waiting for this.',
        hidden:
          'You read aloud the promise she was given. Now others have heard it too.',
      },
    },
    hvitarskotta: {
      name: 'Hvítárvalla-Skotta',
      path: 'To the white river, where the horses refuse to go on',
      appears:
        'A girl sits on the gate, swinging her legs. The horses will not go past her.',
      calmed: 'Skotta hops off the gate. “Then I can go,” she says, and goes.',
      gone: 'Skotta laughs and is gone. In the morning one horseshoe is missing.',
      helps: 'Hangs on to his hand. This time nobody sent her.',
      ways: {
        first: 'Ask who sent her',
        second: 'Walk her back to her grave',
        hidden: 'Tell her the senders are dead',
      },
      hits: {
        first:
          'You ask who sent her. She opens her mouth and closes it again. Nobody has asked before.',
        second:
          'You walk with her to the grave. She holds on to your sleeve all the way.',
        hidden:
          'You tell her that those who sent her are dead. She counts on her fingers and nods.',
      },
    },
    hrappur: {
      name: 'Víga-Hrappur',
      path: 'Up the valley, to a farm where someone stands in the doorway',
      appears:
        'A man stands in the doorway, tall and quite still. He has stood there long and does not mean to move.',
      calmed:
        'Hrappur steps aside. The door is open and nobody is in it any more.',
      gone: 'The door slams. When you look back there is neither door nor man.',
      helps: 'Takes his place in the doorway with the spear.',
      ways: {
        first: 'Ask leave to come in',
        second: 'Let him keep the spear',
        hidden: 'Carry his ashes out to sea',
      },
      hits: {
        first:
          '“May we come in?” you ask. Hrappur says nothing. Then he moves one foot.',
        second: 'You leave his spear alone. He loosens his grip.',
        hidden:
          'You promise to carry his ashes out to sea. For the first time he looks away from the farm.',
      },
    },
    thorolfur: {
      name: 'Þórólfur Lamefoot',
      path: 'Up the valley, where the cows will not graze',
      appears:
        'A lame man comes down the slope. The birds fall silent at every step.',
      calmed: 'Þórólfur lies down, heavy as a boulder. He lies still.',
      gone: 'Þórólfur limps away. His steps are heard for long: long, short, long, short.',
      helps: 'Limps in and steps on his foot.',
      ways: {
        first: 'Move him out to the headland',
        second: 'Close his eyes',
        hidden: 'Keep the cow from the ashes',
      },
      hits: {
        first:
          'You show him the way to the headland. That is where he last lay still, and he remembers.',
        second: 'You walk up behind him and close his eyes. He sighs.',
        hidden:
          'You drive the cow away from the ashes. Þórólfur snorts. Nobody was meant to know.',
      },
    },
    thorgunna: {
      name: 'Þórgunna and the wonders of Fróðá',
      path: 'To a big farm by the sea, where too many sit by the fire',
      appears:
        'People sit by the fire, soaking wet and silent. Nobody asked them in. Þórgunna stands by and shakes her head.',
      calmed:
        'Þórgunna nods. The people get up, one after another, and walk out.',
      gone: 'The fire dies. When it is lit again the hall is empty.',
      helps: 'Hands you food in the middle of the fight.',
      ways: {
        first: 'Burn her bedclothes',
        second: 'Hold court at the door',
        hidden: 'Accept the food she serves',
      },
      hits: {
        first:
          'You put the bedclothes on the fire. Þórgunna watches them burn. At last someone did it.',
        second:
          'You give judgement at the door. The guests look at each other. This they understand.',
        hidden:
          'She serves food. You sit down, eat and thank her. Her face softens.',
      },
    },
    selkolla: {
      name: 'Selkolla',
      path: 'Over the ridge, past a stone that nobody will touch',
      appears:
        'Something small stands by the stone. For a moment it is a child. Then it has the head of a seal.',
      calmed:
        'Selkolla leans on the stone and falls asleep. Now she is just a child.',
      gone: 'Something darts behind the stone. There is nothing there but moss.',
      helps: 'Sits down on his chest, heavy as a stone.',
      ways: {
        first: 'Baptise her',
        second: 'Sit with her by the stone',
        hidden: 'Sing away the fear with the bishop’s words',
      },
      hits: {
        first:
          'You sprinkle her with water and give her a name. She repeats it silently.',
        second: 'You sit down by the stone. Little by little she moves closer.',
        hidden:
          'You speak the bishop’s words. The fear lifts from the place like fog.',
      },
    },
    solveig: {
      name: 'Miklabæjar-Solveig',
      path: 'To the parsonage, where someone waits by the churchyard',
      appears:
        'A woman stands outside the churchyard, looking in. She was refused a grave there.',
      calmed: 'Solveig walks in through the gate and closes it behind her.',
      gone: 'Solveig turns away and disappears along the wall.',
      helps: 'Catches you when you are about to fall.',
      ways: {
        first: 'Promise her a grave in the churchyard',
        second: 'Sing over her',
        hidden: 'Bring séra Oddur to talk to her',
      },
      hits: {
        first:
          'You promise her a place in the churchyard. She lays her hand on the wall and waits.',
        second: 'You sing over her. She closes her eyes and hums along.',
        hidden:
          'You fetch séra Oddur, the priest. He is pale, but he talks to her. They have both waited long.',
      },
    },
    abaejarskotta: {
      name: 'Ábæjar-Skotta',
      path: 'Up the far valley, where pots fall off the shelves',
      appears:
        'Everything that can fall does. Then Skotta stops in the middle of the floor and looks at you. “What shall I do?”',
      calmed:
        'Skotta yawns and curls up. She is so small now that she can hardly be seen.',
      gone: 'Skotta shrugs and rushes out. The last pot falls.',
      helps: 'Gets under his feet. At last she has work to do.',
      ways: {
        first: 'Give her work to do',
        second: 'Offer her a seat on the bench',
        hidden: 'Lure her back into the sheep’s bone',
      },
      hits: {
        first:
          'You ask her to fetch water. She is back before you finish the sentence.',
        second:
          'You move over on the bench. She sits on the very edge, as if she were hardly allowed.',
        hidden:
          'You put a sheep’s leg bone on the floor. Skotta peers into it and knows it well.',
      },
    },
    boli: {
      name: 'Þorgeirsboli',
      path: 'Over the heath, where something heavy drags along the ground',
      appears:
        'The bull comes bellowing out of the fog, dragging his hide behind him. He trips over it at every other step.',
      calmed:
        'The bull lies down and sighs. The hide covers him like a blanket.',
      gone: 'The bull groans and drags himself back into the fog.',
      helps: 'Drags his hide in across the floor. Glámur trips over it.',
      ways: {
        first: 'Lift the hide from under his feet',
        second: 'Chase Lalli and Skotta away from him',
        hidden: 'Name Þorgeir, who raised him',
      },
      hits: {
        first:
          'You lift the hide on to his back. He takes one step, then another, and does not trip.',
        second:
          'You chase Lalli and Skotta away. The bull shakes his head. Now nobody is pulling at him.',
        hidden:
          'You name Þorgeir, who raised him. The bull stops bellowing and listens.',
      },
    },
    djakninn: {
      name: 'The deacon of Myrká',
      path: 'Along the river, where hooves are heard but no horse is seen',
      appears:
        'A rider stops his horse by the church. The moon is out, and he holds his hat before his face. “Garún,” he says.',
      calmed:
        'The deacon dismounts and lies down to rest. The horse grazes by the wall.',
      gone: 'The rider turns his horse. The hoofbeats fade along the river.',
      helps: 'A bell rings, though there is no bell in the valley.',
      ways: {
        first: 'Ring the church bell',
        second: 'Let go of the cloak',
        hidden: 'Roll the stone over him',
      },
      hits: {
        first:
          'You pull the bell rope. The deacon stiffens at the first stroke.',
        second:
          'He grabs the cloak. You let go, and he is left with an empty sleeve.',
        hidden:
          'You roll the stone into place. It is heavy, but now the grave is closed.',
      },
    },
    braedur: {
      name: 'The Reynistaður brothers',
      path: 'Up the mountain road, where the cairns end',
      appears:
        'Brothers stand by the road with their backs to the wind. There is snow on their shoulders, though it is still summer.',
      calmed:
        'The brothers set off, side by side. Now they know where they are going.',
      gone: 'The fog comes down. When it lifts the road is empty.',
      helps: 'Stand by the door and show you the way.',
      ways: {
        first: 'Show them the way home',
        second: 'Build them a cairn',
        hidden: 'Solve their verse',
      },
      hits: {
        first:
          'You point north, towards home. The elder brother takes the younger’s hand.',
        second:
          'You lay stone on stone until the cairn stands. Now the place can be seen from the road.',
        hidden:
          'You say their verse and understand it. “Then she knows where we are,” says the younger one.',
      },
    },
    child: {
      name: 'Mother mine in the fold',
      path: 'To an old sheepfold, where a small voice is singing',
      appears:
        'A small voice sings a verse by the sheepfold. There is a child with a shawl, and it holds the shawl out to you.',
      calmed:
        'The verse is over. The child sleeps in the shawl and it is warm in the fold.',
      gone: 'The voice stops in the middle of the verse. The fold is empty.',
      helps: 'The child spreads the shawl over his face.',
      ways: {
        first: 'Dance to the verse',
        second: 'Accept the shawl',
        hidden: 'Wrap the shawl round the child',
      },
      hits: {
        first: 'You dance to the verse. The child laughs and sings faster.',
        second: 'You take the shawl and say thank you. The child beams.',
        hidden: 'You wrap the shawl round the child. It stops shivering.',
      },
    },
  },
  ending: {
    won: 'Glámur has fallen',
    wonStory:
      'You burn Glámur and bury the ashes far from every road. In autumn, smoke rises again from the chimneys of Forsæludalur.',
    lost: 'You take flight',
    lostStory:
      'You run out into the night and do not stop until dawn. Everyone got away. Glámur still rides the roofs, but the valley is not going anywhere, and you know more now than you did.',
  },
}

export default draugar
