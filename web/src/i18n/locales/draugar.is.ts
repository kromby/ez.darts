// The ghost game's texts, kept apart from is.ts as there are so many.
// The narrator is quiet, speaks to the party as "þið" and to one hero as
// "þú", and never says "ég". Names are always in the nominative.
// Intro parts 1 and 2, the helpers' lines and the way "mori.first" are the
// owner's own words; the rest is a draft for the owner to read over.
const draugar = {
  title: 'Draugaleikurinn',
  status: 'Draugur {{number}} af {{total}}',
  crossroads: 'Vegamót',
  journey: 'Leiðin: {{number}} af {{total}}',
  calm: 'Róa',
  wrestle: 'Glíma',
  defend: 'Verja',
  look: 'Líta undan',
  courage: 'Kjarkur',
  courageLeft: 'Kjarkur: {{courage}} af {{max}}',
  courageLost: 'Hefur misst kjarkinn',
  unrest: 'Órói',
  strength: 'Þróttur',
  hero: 'Hetja',
  spell: 'Galdratala',
  hits: 'Hitt',
  hitsOf: '{{hits}} af {{needed}}',
  heroLine: '{{hero}} · {{darts}}',
  calmed: 'Róað',
  waysFound: 'Leiðir',
  next: 'Áfram',
  heroes: {
    scholar: 'Fræðaþulur',
    midwife: 'Ljósmóðir',
    birthfather: 'Ljósfaðir',
    sailor: 'Háseti',
    shepherd: 'Smali',
    poet: 'Skáld',
    outlaw: 'Útlagi',
    sorcerer: 'Kuklari',
    ringer: 'Hringjari',
  },
  // How a hero is introduced, then what became of them.
  crafts: {
    scholar: {
      strength: 'Þekkir sögu draugsins og hefur fleiri leiðir til að róa hann.',
      weakness: 'Á erfiðara með að verja sig.',
      question: 'Hvaða bók ertu með í farangrinum?',
      computer:
        '„Austan úr Fljótsdal. Ég á að vera í Skálholti í vetur.“ Enginn veit hvort þar verður skóli.',
      free: 'Skrifar allt niður um veturinn. Fáir trúa því, en margir lesa það.',
      cursed: 'Skrifar alla söguna nema síðustu síðuna. Hún er enn auð.',
    },
    midwife: {
      strength: 'Gefur hinum kjark aftur.',
      weakness: 'Er lengur að róa drauga.',
      question: 'Hverjum tókstu síðast á móti?',
      computer: '„Úr Flóanum. Bærinn féll í skjálftanum. Börnin fæðast samt.“',
      free: 'Tekur á móti barni í Forsæludal um jólin, því fyrsta í mörg ár.',
      cursed: 'Fer enn á milli bæja, en alltaf með tvö ljós.',
    },
    sailor: {
      strength: 'Ver sig vel og hlífir næstu hetju um leið.',
      weakness: 'Kann fáar leiðir til að róa drauga.',
      question: 'Hvers vegna fórstu ekki heim í vor?',
      computer: '„Að norðan. Ég ætlaði heim í vor. Hesturinn drapst.“',
      free: 'Fær hest að launum og ríður heim fyrir fyrsta snjó.',
      cursed: 'Rær á hverjum degi, en er alltaf í landi fyrir myrkur.',
    },
    shepherd: {
      strength: 'Lætur ekkert fara til spillis: slakt kast bætir það næsta.',
      weakness: 'Græðir minna á bestu köstunum.',
      question: 'Hvar er féð þitt?',
      computer: '„Af Síðu. Ég gætti fjár.“ Enginn spyr hvar féð er.',
      free: 'Fær þrjár kindur um haustið. Eftir fáein ár eru þær þrjátíu.',
      cursed: 'Á aftur fé, en telur það tvisvar á hverju kvöldi.',
    },
    poet: {
      strength:
        'Kveður drauga niður þegar tvær pílur ríma, það er lenda á sömu tölu.',
      weakness: 'Má sín lítils þegar ekkert rímar.',
      question: 'Hvar kvaðstu síðast fyrir mat?',
      computer: '„Að vestan, síðast. Ég kveð fyrir mat.“ Nú er lítið um mat.',
      free: 'Yrkir rímur um ferðina og fær að borða á hverjum bæ.',
      cursed: 'Yrkir rímur um ferðina, en kveður aldrei síðustu vísuna.',
    },
    outlaw: {
      strength: 'Harðnar við mótlæti: því minni kjarkur, því sterkari köst.',
      weakness: 'Þiggur litla hjálp frá hinum.',
      question: 'Hvað gerðirðu af þér?',
      computer: '„Ofan af fjöllum.“ Meira fæst ekki að vita.',
      free: 'Sest að í dalnum. Enginn spyr lengur hvað gerðist.',
      cursed: 'Fer aftur á fjöll, en lætur alltaf loga ljós í kofanum.',
    },
    sorcerer: {
      strength:
        'Galdurinn velur tölu, og hitti píla á hana tvöfaldast áhrifin.',
      weakness: 'Hitti engin píla á töluna bítur galdurinn til baka.',
      question: 'Hver kenndi þér að kukla?',
      computer: '„Af Ströndum.“ Einhver færir sig aðeins fjær.',
      free: 'Fer heim á Strandir. Nú færir fólk sig aðeins nær.',
      cursed: 'Fer heim á Strandir og ristir staf yfir hverjar dyr.',
    },
    ringer: {
      strength:
        'Hitti allar þrjár pílurnar hringir klukkan og hlífir öllum hópnum.',
      weakness: 'Geigi ein píla þegir klukkan.',
      question: 'Hvar er klukkan þín núna?',
      computer: '„Úr Ölfusi. Kirkjan féll. Klukkan er heil.“',
      free: 'Hengir klukkuna upp í nýrri kirkju í Ölfusi. Hún heyrist langt.',
      cursed: 'Hengir klukkuna upp í Ölfusi. Hún hringir stundum ein um nætur.',
    },
  },
  intro: {
    label: 'Kynning',
    skip: 'Sleppa kynningu',
    skipHeroes: 'Sleppa hetjunum',
    start: 'Af stað',
    introduce: '{{name}} ({{hero}}), kynntu þig.',
    strengthLabel: 'Styrkleiki',
    weaknessLabel: 'Veikleiki',
    land: {
      title: 'Ísland 1784',
      first:
        'Árið er 1784 og Ísland er í sárum. Í átta mánuði vall hraun úr Lakagígum og eitruð móða lagðist yfir landið. Grasið sviðnaði, búpeningur féll og fólk flosnaði upp frá bæjum sínum. Loks slokknaði eldurinn og menn vonuðu að það versta væri yfirstaðið. En um miðjan ágúst skalf jörðin. Bæir hrundu til grunna um allt Suðurland. Sumir segja að fleira hafi losnað úr jörðinni en grjót.',
      second:
        'Þið hafið staðið síðustu dagana við höfnina á Eyrarbakka og horft út á sjó, eins og öll hin, því von er á skipi með mat. Ekkert segl sést.',
    },
    strangers: {
      title: 'Ókunnugir',
      text: 'Í kvöld hvessti og þið leituðuð skjóls í sjóbúð skammt frá ásamt hópi fólks sem hefur komið víða að og þekkist lítið eða ekkert. Löng þögn. Svo brýtur einhver harðfisk í bita, réttir hann hringinn og spyr þreyttri, hrjúfri röddu: „Hvaðan ber ykkur að?“',
    },
    knock: {
      title: 'Eitt högg',
      first:
        'Um miðnætti er barið að dyrum. Eitt högg. Það þagnar í búðinni, því allir vita að lifandi fólk ber þrjú.',
      second:
        'Dyrnar opnast. Þar stendur sjómaður, rennandi blautur, og varpar engum skugga. Fólkið æpir og hleypur út í nóttina. Þið sitjið kyrr.',
    },
    message: {
      title: 'Skilaboðin',
      first: '„Skipið kemur ekki,“ segir hann. „Ég var á því.“',
      second:
        'Hann lítur á ykkur, eitt af öðru. „Þið hlupuð ekki. Þá kunnið þið kannski að hlusta.“',
      third:
        'Skjálftinn vakti drauga um allt land. Fæstir þeirra vilja illt. Þeir eru reiðir, hræddir eða einmana, og þá má róa. En í Forsæludal er einn sem enginn getur róað. Hann heitir Glámur og styrkist með hverri nótt sem lengist.',
      fourth: '„Finnið hann áður en veturinn kemur,“ segir sjómaðurinn.',
    },
    depart: {
      title: 'Af stað',
      text: 'Um morguninn er hann horfinn. Eftir er saltur pollur á gólfinu. Enginn trúir ykkur, en þið vitið hvað þið heyrðuð. Þið leggið af stað saman.',
    },
    short: {
      title: 'Ágúst 1784',
      text: 'Jörðin skalf og draugar landsins vöknuðu. Á Eyrarbakka flúðu allir nema þið. Glámur bíður í Forsæludal og næturnar lengjast.',
    },
  },
  fork: {
    start: 'Þið standið á Eyrarbakka.',
    onward: 'Leiðirnar skiljast.',
    throw: '{{name}} velur leið með pílu.',
    again: 'Pílan vísar enga leið. {{name}} kastar aftur.',
    zones: {
      left: 'Vinstri',
      right: 'Hægri',
      top: 'Efst',
      lowerRight: 'Hægra megin niðri',
      lowerLeft: 'Vinstra megin niðri',
    },
  },
  quarters: {
    top: 'Efst',
    right: 'Hægri',
    bottom: 'Neðst',
    left: 'Vinstri',
  },
  wayStates: {
    open: 'opin leið',
    used: 'búið í þessari umferð',
    unknown: 'þessi hetja þekkir hana ekki',
  },
  waiting: 'Bíða þess að hjálpa',
  nobodyWaits: 'Enginn draugur bíður lengur. Nú eruð það bara þið.',
  rage: 'Glámur er í ham og slær tvisvar.',
  // Short lines on the card in the middle of a turn, and what to do next.
  notices: {
    way: '{{way}}!',
    helper: '{{ghost}} kemur til hjálpar!',
    raged: 'Glámur færist í aukana!',
    rhyme: 'Það rímar!',
    calm: 'Miðaðu á leiðirnar',
    wrestle: 'Kallaðu á draugana sem bíða',
    defend: 'Há tala mildar höggið',
    bell: 'Hittu spjaldið og klukkan hringir',
    lost: 'Kjarkurinn er farinn, en þú heldur áfram',
    look: 'Hittu töluna {{target}} og líttu undan',
  },
  // The turn as a story, once it is over. No numbers.
  turn: {
    calm: {
      nothing: {
        a: 'Þú leitar að orðum, en þau koma ekki.',
        b: 'Þú kallar út í myrkrið. Vindurinn tekur orðin.',
        c: 'Þú stígur fram og gleymir hvað þú ætlaðir að segja.',
      },
      little: {
        a: 'Þú segir nokkur lágmælt orð. Það er hlustað, en bara með öðru eyranu.',
        b: 'Þú raular lítið lag. Það hjálpar svolítið.',
        c: 'Þú réttir fram höndina og bíður. Eitthvað mýkist.',
      },
      much: {
        a: 'Þú talar lengi og rólega. Það verður hljóðara í kringum ykkur.',
        b: 'Þú stendur kyrr og hlustar. Smám saman kyrrist allt.',
        c: 'Þú finnur réttu orðin og segir þau hægt.',
      },
    },
    wrestle: {
      nothing: {
        a: 'Þú grípur í tómt. Glámur er þar ekki lengur.',
        b: 'Þú hleypur á hann og það er eins og að hlaupa á vegg.',
        c: 'Þú rennur til á gólfinu og missir af honum.',
      },
      little: {
        a: 'Þú nærð taki, en hann hristir þig af sér.',
        b: 'Þú hangir í öðrum handleggnum. Hann tekur varla eftir því.',
        c: 'Þú spyrnir í gólfið. Glámur hikar.',
      },
      much: {
        a: 'Þú nærð góðu taki og Glámur hrökklast aftur.',
        b: 'Þú tekur undir hann af öllu afli. Það brakar í gólfinu.',
        c: 'Þú heldur. Í fyrsta sinn þarf Glámur að hafa fyrir þessu.',
      },
    },
    rhyme: 'Vísan rímar og það slær þögn á allt.',
    raged: 'Glámur færist í aukana. Stoðirnar svigna og mold hrynur úr þakinu.',
    rang: 'Klukkan hringir og hljómurinn leggst yfir ykkur öll.',
    backfired: 'Galdurinn bítur til baka og þig svíður í fingurna.',
    cover: 'Þú stendur svo fast fyrir að næsta hetja fær skjól.',
    comforted: 'Svo er kveikt á ljósi. {{name}} andar léttar.',
    fell: {
      a: 'Þá brestur kjarkurinn. Þú ferð hvergi, en hendurnar skjálfa.',
      b: 'Nú er kjarkurinn búinn. Hin færa sig nær þér.',
      c: 'Þú missir kjarkinn og sest niður. Röddin er samt enn þín.',
    },
    blow: {
      none: {
        a: 'Það er slegið til þín, en þú víkur þér undan.',
        b: 'Höggið kemur og þú stendur það af þér.',
        c: 'Þú býst til varnar og ekkert hittir þig.',
      },
      light: {
        a: 'Köld hönd strýkst við öxlina á þér. Þér bregður, en ekki meira.',
        b: 'Eitthvað ýtir við þér og þú hrökklast eitt skref aftur.',
        c: 'Eitthvað slæst í þig í myrkrinu. Þú sleppur með skrámu.',
      },
      softened: {
        a: 'Draugurinn greiðir þér þungt högg, en brynjan ver þig og þú sleppur með smá mar.',
        b: 'Höggið er þungt, en þú sást það koma og stendur það af þér.',
        c: 'Þungt högg kemur úr myrkrinu. Þú tekur það á þig og stendur enn.',
      },
      heavy: {
        a: 'Þungt högg hendir þér í vegginn. Það tekur tíma að standa upp.',
        b: 'Kuldinn fer í gegnum þig allt inn að beini.',
        c: 'Höggið kemur áður en þú sérð það. Allt hringsnýst.',
      },
    },
    escaped: {
      a: 'Þú lítur undan í tíma. Tunglið skín á gólfið, ekkert annað.',
      b: 'Þú lokar augunum og opnar þau ekki fyrr en allt er hljótt.',
      c: 'Þú horfir á skóna þína. Þeir hafa aldrei verið fallegri.',
    },
    cursed: 'Glámur horfir á þig.',
  },
  curses: {
    c0: '„Þú munt alltaf gá tvisvar til dyra.“',
    c1: '„Þér mun þykja langt á milli bæja í myrkri.“',
    c2: '„Þú munt heyra í mér þegar snjóar.“',
    c3: '„Þú munt alltaf sofna síðast allra.“',
    c4: '„Þér mun þykja hvert ljós of lítið.“',
    c5: '„Þú munt telja skrefin þín á kvöldin, og þau verða einu of mörg.“',
    c6: '„Þú munt sjá augun í mér þegar tunglið skín.“',
    c7: '„Þér mun alltaf finnast einhver ganga á eftir þér.“',
    c8: '„Þú munt snúa baki í vegginn hvar sem þú sest.“',
    c9: '„Þú munt vakna í hvert sinn sem brakar í þakinu.“',
  },
  glamur: {
    name: 'Glámur',
    appears:
      'Þið komið í Forsæludal og setjist að í eyðibæ innst í dalnum. Þið heyrið þungt fótatak á þekjunni. Það brakar í hverju tré. Svo verður allt hljótt, og það er verra.',
    falls:
      'Glámur fellur aftur á bak út um dyrnar og tunglið kemur undan skýi. Þið hafið unnið. En augun eru opin og hann byrjar að tala. Lítið undan!',
    eyes: 'Augu Gláms',
    eyesHint: 'Ein umferð enn á mann. Lítið undan!',
  },
  ghosts: {
    mori: {
      name: 'Skerflóðs-Móri',
      path: 'Að flóðinu við ströndina, þar sem drengur sást í þokunni',
      appears:
        'Barið er í þilið, lágt og aftur og aftur. Úti stendur drengur í mórauðri peysu og vatnið lekur af honum.',
      calmed:
        'Drengurinn sest við eldinn. Eftir smástund er sætið autt og gólfið þurrt.',
      gone: 'Drengurinn snýr sér við og gengur út í mýrina. Enginn kallaði á eftir honum.',
      helps: 'Opnar dyrnar upp á gátt. Nú er það Glámur sem á að fara út.',
      ways: {
        first: 'Hleypa honum inn',
        second: 'Gefa honum að borða',
        hidden: 'Segja nafnið hans',
      },
      hits: {
        first:
          'Þú opnar dyrnar upp á gátt. Drengurinn stendur kyrr á þröskuldinum og starir á eldinn.',
        second:
          'Þú réttir honum brauð. Hann borðar hratt, eins og einhver gæti tekið það af honum.',
        hidden:
          'Þú segir nafnið hans. Langt er síðan nokkur gerði það. Hann lítur upp.',
      },
    },
    gunnar: {
      name: 'Gunnar á Hlíðarenda',
      path: 'Upp í hlíðina fögru, þar sem einhver kveður á nóttunni',
      appears:
        'Haugurinn stendur opinn og ljós loga inni. Þar situr Gunnar, horfir á tunglið og kveður. Hann er glaður, en hann er einn.',
      calmed: 'Gunnar brosir og hallar sér aftur. Haugurinn lokast hljóðlega.',
      gone: 'Ský dregur fyrir tunglið. Haugurinn er lokaður og enginn kveður lengur.',
      helps: 'Kveður úti í myrkrinu. Glámur lítur við.',
      ways: {
        first: 'Hlusta á vísuna hans',
        second: 'Sitja hjá honum í tunglsljósinu',
        hidden: 'Segja honum að hans hafi verið hefnt',
      },
      hits: {
        first:
          'Þú hlustar á vísuna til enda. Gunnar kinkar kolli og kveður aðra.',
        second:
          'Þú sest við hliðina á honum. Tunglið er stórt og enginn þarf að segja neitt.',
        hidden:
          'Þú segir honum að hans hafi verið hefnt. Gunnar þegir um stund. Svo hlær hann lágt.',
      },
    },
    joka: {
      name: 'Höfðabrekku-Jóka',
      path: 'Undir brekkuna við sandinn, þar sem sungið er í myrkrinu',
      appears:
        'Kona syngur í myrkrinu, hátt og hreint. Svo þagnar hún. „Er Þorsteinn með ykkur?“ spyr hún.',
      calmed:
        'Jóka lýkur sálminum og röddin fjarar út. Nú sefur fólkið á bænum.',
      gone: 'Jóka strunsar burt. Söngurinn heyrist lengi, og hann er reiður.',
      helps: 'Syngur úr Grallaranum. Glámur hefur aldrei þolað söng.',
      ways: {
        first: 'Syngja með henni úr Grallaranum',
        second: 'Biðja Þorsteini griða',
        hidden: 'Fá henni gömlu bókina að lesa',
      },
      hits: {
        first:
          'Þú tekur undir sálminn. Jóka lækkar röddina svo þín heyrist líka.',
        second:
          '„Láttu Þorstein vera,“ segir þú. Jóka svarar ekki. Hún er að hugsa sig um.',
        hidden:
          'Þú réttir henni gömlu bókina. Hún flettir varlega og finnur síðuna sína.',
      },
    },
    gunna: {
      name: 'Gunna í Gunnuhver',
      path: 'Út á hraunið, þar sem gufan stígur upp úr jörðinni',
      appears:
        'Jörðin sýður. Upp úr gufunni rís kona og baðar út höndunum. „Hvar er potturinn minn?“ hrópar hún.',
      calmed:
        'Gunna sest við hverinn og strýkur sér um ennið. Gufan verður hvít og mjúk.',
      gone: 'Gunna hverfur ofan í gufuna. Það bullar lengi í hvernum á eftir.',
      helps: 'Vefur þræðinum af hnoðanu um fætur hans.',
      ways: {
        first: 'Skila henni pottinum',
        second: 'Rétta henni endann á hnoðanu',
        hidden: 'Fella niður skuldina',
      },
      hits: {
        first:
          'Þú réttir henni pottinn. Hún skoðar hann að innan og utan. Þetta er hann.',
        second:
          'Þú réttir henni endann á hnoðanu. Það rúllar af stað og hún eltir það með augunum.',
        hidden:
          '„Þú skuldar engum neitt,“ segir þú. Gunna lætur hendurnar síga.',
      },
    },
    appolonia: {
      name: 'Appolónía Schwartzkopf',
      path: 'Heim að stóra steinhúsinu, þar sem ljós gengur milli glugga',
      appears:
        'Kona í síðum kjól stendur við gluggann. Hún talar lágt á dönsku og bíður eftir svari.',
      calmed:
        'Appolónía leggur frá sér ljósið. Svo er herbergið autt og hlýtt.',
      gone: 'Ljósið slokknar. Einhvers staðar í húsinu lokast dyr.',
      helps: 'Stendur í vegi fyrir honum og víkur ekki.',
      ways: {
        first: 'Trúa henni',
        second: 'Tala við hana á dönsku',
        hidden: 'Lesa upp heitið sem var svikið',
      },
      hits: {
        first:
          'Þú segir henni að þú trúir henni. Hún horfir lengi á þig og axlirnar síga.',
        second:
          'Þú heilsar henni á dönsku. Hún svarar strax. Hún hefur beðið eftir þessu.',
        hidden:
          'Þú lest upphátt heitið sem henni var gefið. Nú hafa fleiri heyrt það en hún.',
      },
    },
    hvitarskotta: {
      name: 'Hvítárvalla-Skotta',
      path: 'Að ánni hvítu, þar sem hestarnir neita að halda áfram',
      appears:
        'Stúlka situr á hliðinu og dinglar fótunum. Hestarnir vilja ekki fram hjá henni.',
      calmed:
        'Skotta hoppar niður af hliðinu. „Þá má ég fara,“ segir hún, og fer.',
      gone: 'Skotta hlær og er horfin. Um morguninn vantar eina skeifu.',
      helps: 'Hangir í hendinni á honum. Enginn sendi hana í þetta sinn.',
      ways: {
        first: 'Spyrja hver sendi hana',
        second: 'Fylgja henni aftur að gröfinni',
        hidden: 'Segja henni að sendendurnir séu dánir',
      },
      hits: {
        first:
          'Þú spyrð hver sendi hana. Hún opnar munninn og lokar honum aftur. Enginn hefur spurt að því áður.',
        second:
          'Þú gengur með henni að gröfinni. Hún heldur í ermina á þér alla leiðina.',
        hidden:
          'Þú segir henni að þeir sem sendu hana séu dánir. Hún telur á fingrum sér og kinkar kolli.',
      },
    },
    hrappur: {
      name: 'Víga-Hrappur',
      path: 'Inn dalinn, heim að bæ þar sem einhver stendur í dyrunum',
      appears:
        'Maður stendur í dyrunum, hár og grafkyrr. Hann hefur staðið þar lengi og ætlar ekki að færa sig.',
      calmed:
        'Hrappur stígur til hliðar. Dyrnar standa opnar og enginn er í þeim lengur.',
      gone: 'Hurðin skellur. Þegar þið lítið við eru þar hvorki dyr né maður.',
      helps: 'Tekur sér stöðu í dyrunum með spjótið.',
      ways: {
        first: 'Biðja leyfis að ganga inn',
        second: 'Láta hann halda spjótinu',
        hidden: 'Bera öskuna hans út á sjó',
      },
      hits: {
        first:
          '„Megum við koma inn?“ spyrð þú. Hrappur þegir. Svo færir hann sig um eitt fet.',
        second: 'Þú lætur spjótið hans vera. Hann linar takið.',
        hidden:
          'Þú lofar að bera öskuna hans út á sjó. Í fyrsta sinn lítur hann af bænum.',
      },
    },
    thorolfur: {
      name: 'Þórólfur bægifótur',
      path: 'Upp í dalinn, þar sem kýrnar vilja ekki vera á beit',
      appears:
        'Haltur maður kemur niður brekkuna. Fuglarnir þagna við hvert skref.',
      calmed: 'Þórólfur leggst niður, þungur eins og bjarg. Hann liggur kyrr.',
      gone: 'Þórólfur haltrar burt. Fótatakið heyrist lengi: langt, stutt, langt, stutt.',
      helps: 'Haltrar inn og stígur á fótinn á honum.',
      ways: {
        first: 'Flytja hann út á höfðann',
        second: 'Loka augum hans',
        hidden: 'Halda kúnni frá öskunni',
      },
      hits: {
        first:
          'Þú vísar honum út á höfðann. Þar lá hann síðast kyrr og það man hann.',
        second: 'Þú gengur aftan að honum og lokar augum hans. Hann andvarpar.',
        hidden:
          'Þú rekur kúna frá öskunni. Þórólfur hnussar. Þetta átti enginn að vita.',
      },
    },
    thorgunna: {
      name: 'Þórgunna og Fróðárundrin',
      path: 'Að stórum bæ við sjóinn, þar sem of margir sitja við eldinn',
      appears:
        'Fólk situr við eldinn, rennblautt og þegjandi. Enginn bauð því inn. Þórgunna stendur hjá og hristir höfuðið.',
      calmed:
        'Þórgunna kinkar kolli. Fólkið stendur upp, eitt af öðru, og gengur út.',
      gone: 'Eldurinn deyr. Þegar hann er kveiktur aftur er skálinn tómur.',
      helps: 'Réttir ykkur mat í miðri glímunni.',
      ways: {
        first: 'Brenna rúmfötin hennar',
        second: 'Halda dóm við dyrnar',
        hidden: 'Þiggja matinn sem hún ber fram',
      },
      hits: {
        first:
          'Þú leggur rúmfötin á eldinn. Þórgunna horfir á þau brenna. Loksins gerði einhver þetta.',
        second:
          'Þú kveður upp dóm við dyrnar. Gestirnir líta hver á annan. Þetta skilja þeir.',
        hidden:
          'Hún ber fram mat. Þú sest, borðar og þakkar fyrir þig. Svipurinn mýkist.',
      },
    },
    selkolla: {
      name: 'Selkolla',
      path: 'Yfir hálsinn, fram hjá steini sem enginn vill snerta',
      appears:
        'Við steininn stendur eitthvað lítið. Eitt andartak er það barn. Svo er það með selshöfuð.',
      calmed:
        'Selkolla hallar sér að steininum og sofnar. Nú er hún bara barn.',
      gone: 'Eitthvað skýst á bak við steininn. Þar er ekkert nema mosi.',
      helps: 'Sest á bringuna á honum, þung sem steinn.',
      ways: {
        first: 'Skíra hana',
        second: 'Sitja hjá henni við steininn',
        hidden: 'Kveða burt óttann með orðum biskups',
      },
      hits: {
        first:
          'Þú eys hana vatni og gefur henni nafn. Hún endurtekur það í hljóði.',
        second: 'Þú sest við steininn. Smám saman færir hún sig nær.',
        hidden:
          'Þú ferð með orð biskupsins. Óttinn lyftist af staðnum eins og þoka.',
      },
    },
    solveig: {
      name: 'Miklabæjar-Solveig',
      path: 'Að prestssetrinu, þar sem einhver bíður við garðinn',
      appears:
        'Kona stendur utan við kirkjugarðinn og horfir inn. Henni var neitað um legstað þar.',
      calmed: 'Solveig gengur inn um hliðið og lokar því á eftir sér.',
      gone: 'Solveig snýr sér undan og hverfur með fram veggnum.',
      helps: 'Grípur í ykkur þegar þið eruð að falla.',
      ways: {
        first: 'Lofa henni legstað í kirkjugarði',
        second: 'Syngja yfir henni',
        hidden: 'Fá séra Odd til að tala við hana',
      },
      hits: {
        first:
          'Þú lofar henni stað í garðinum. Hún leggur höndina á vegginn og bíður.',
        second: 'Þú syngur yfir henni. Hún lygnir aftur augunum og raular með.',
        hidden:
          'Þú sækir séra Odd. Hann er fölur, en hann talar við hana. Þau hafa bæði beðið lengi.',
      },
    },
    abaejarskotta: {
      name: 'Ábæjar-Skotta',
      path: 'Fram í afdalinn, þar sem pottar detta af hillum',
      appears:
        'Allt dettur sem getur dottið. Svo stoppar Skotta á miðju gólfi og horfir á ykkur. „Hvað á ég að gera?“',
      calmed:
        'Skotta geispar og hniprar sig saman. Hún er orðin svo lítil að hún sést varla.',
      gone: 'Skotta yppir öxlum og þýtur út. Síðasti potturinn dettur.',
      helps: 'Þvælist fyrir fótum hans. Loksins hefur hún verk að vinna.',
      ways: {
        first: 'Fá henni verk að vinna',
        second: 'Bjóða henni sæti á bekknum',
        hidden: 'Lokka hana aftur í sauðarlegginn',
      },
      hits: {
        first:
          'Þú biður hana að sækja vatn. Hún er komin aftur áður en þú klárar setninguna.',
        second:
          'Þú færir þig á bekknum. Hún sest á blábrúnina, eins og hún megi það varla.',
        hidden:
          'Þú leggur sauðarlegg á gólfið. Skotta kíkir ofan í hann og þekkir sig.',
      },
    },
    boli: {
      name: 'Þorgeirsboli',
      path: 'Yfir heiðina, þar sem eitthvað þungt dregst eftir jörðinni',
      appears:
        'Boli kemur öskrandi út úr þokunni og dregur húðina á eftir sér. Hann hnýtur um hana í öðru hverju skrefi.',
      calmed: 'Boli leggst og dæsir. Húðin liggur yfir honum eins og teppi.',
      gone: 'Boli rymur og dregst aftur inn í þokuna.',
      helps: 'Dregur húðina inn á gólfið. Glámur hnýtur um hana.',
      ways: {
        first: 'Lyfta húðinni undan fótum hans',
        second: 'Reka Lalla og Skottu frá honum',
        hidden: 'Nefna Þorgeir, sem vakti hann upp',
      },
      hits: {
        first:
          'Þú lyftir húðinni upp á bakið á honum. Hann stígur eitt skref, svo annað, og hnýtur ekki.',
        second:
          'Þú rekur Lalla og Skottu burt. Boli hristir hausinn. Nú togar enginn í hann.',
        hidden:
          'Þú nefnir Þorgeir, sem vakti hann upp. Boli hættir að öskra og hlustar.',
      },
    },
    djakninn: {
      name: 'Djákninn á Myrká',
      path: 'Út með ánni, þar sem hófatak heyrist en enginn hestur sést',
      appears:
        'Riddari stöðvar hestinn við kirkjuna. Tunglið skín og hann heldur hattinum fyrir andlitinu. „Garún,“ segir hann.',
      calmed:
        'Djákninn fer af baki og leggst til hvíldar. Hesturinn bítur gras við garðinn.',
      gone: 'Riddarinn snýr hestinum. Hófatakið hverfur út með ánni.',
      helps: 'Klukka hringir, þótt engin klukka sé í dalnum.',
      ways: {
        first: 'Hringja kirkjuklukkunni',
        second: 'Sleppa hempunni',
        hidden: 'Velta steininum yfir hann',
      },
      hits: {
        first:
          'Þú togar í klukkustrenginn. Djákninn stirðnar við fyrsta hljóminn.',
        second:
          'Hann grípur í hempuna. Þú sleppir henni og hann situr eftir með tóma ermi.',
        hidden:
          'Þú veltir steininum á sinn stað. Hann er þungur, en nú er gröfin lokuð.',
      },
    },
    braedur: {
      name: 'Reynistaðarbræður',
      path: 'Upp á fjallveginn, þar sem vörðurnar hætta',
      appears:
        'Bræður standa við veginn og snúa baki í vindinn. Það er snjór á öxlunum á þeim, þótt enn sé sumar.',
      calmed:
        'Bræðurnir ganga af stað, hlið við hlið. Þeir vita nú hvert þeir eru að fara.',
      gone: 'Þokan leggst yfir. Þegar birtir aftur er vegurinn auður.',
      helps: 'Standa við dyrnar og vísa ykkur leiðina.',
      ways: {
        first: 'Vísa þeim veginn heim',
        second: 'Hlaða þeim vörðu',
        hidden: 'Ráða vísuna þeirra',
      },
      hits: {
        first:
          'Þú bendir norður, heim. Eldri bróðirinn tekur í höndina á þeim yngri.',
        second:
          'Þú leggur stein á stein þar til varðan stendur. Nú sést staðurinn af veginum.',
        hidden:
          'Þú ferð með vísuna þeirra og skilur hana. „Þá veit hún hvar við erum,“ segir sá yngri.',
      },
    },
    child: {
      name: 'Móðir mín í kví, kví',
      path: 'Að gömlum kvíum, þar sem lítil rödd syngur',
      appears:
        'Lítil rödd syngur vísu við kvíarnar. Þar er barn með dulu og það réttir hana fram.',
      calmed:
        'Vísan er búin. Barnið sefur í dulunni og það er hlýtt í kvíunum.',
      gone: 'Röddin þagnar í miðri vísu. Kvíarnar eru tómar.',
      helps: 'Barnið breiðir duluna yfir andlitið á honum.',
      ways: {
        first: 'Dansa við vísuna',
        second: 'Þiggja duluna',
        hidden: 'Vefja dulunni um barnið',
      },
      hits: {
        first: 'Þú dansar við vísuna. Barnið hlær og syngur hraðar.',
        second: 'Þú tekur við dulunni og þakkar fyrir. Barnið ljómar.',
        hidden: 'Þú vefur dulunni um barnið. Það hættir að skjálfa.',
      },
    },
  },
  ending: {
    won: 'Glámur er fallinn',
    wonStory:
      'Þið brennið Glám og grafið öskuna langt frá öllum vegum. Um haustið rýkur aftur úr strompum í Forsæludal.',
    lost: 'Þið leggið á flótta',
    lostStory:
      'Þið hlaupið út í nóttina og stansið ekki fyrr en birtir. Allir komust undan. Glámur ríður húsum áfram, en dalurinn fer hvergi og þið vitið nú meira en áður.',
  },
}

export default draugar
