export type Pos = 'v' | 'adj' | 'n' | 'adv';
export interface Word {
  id: string;
  pos: Pos;
  ru: string;
  def: string;
  /** Пример: само слово между звёздочками. */
  ex: string;
  /** Близкие по смыслу слова: в варианты друг другу не попадают. */
  near?: string;
}

/* слово | часть речи | перевод | значение | пример | группа близких слов.
   Слова того уровня, который встречается в текстах SAT; значения и примеры написаны для Vorkurs. */
const RAW = `
abate|v|ослабевать|become less strong or intense|By noon the wind had *abated*, and the boats could leave.|less
abolish|v|отменять|officially put an end to a law or practice|The new council voted to *abolish* the bridge toll.|stop
abstain|v|воздерживаться|choose not to do or take something|Two judges *abstained* from the vote.|avoid
accelerate|v|ускорять|make something happen faster|Warm soil *accelerates* the growth of the seedlings.|fast
accommodate|v|вмещать, учитывать|have room for, or adjust to, someone's needs|The hall was rebuilt to *accommodate* larger orchestras.|
acknowledge|v|признавать|accept that something is true or exists|The author *acknowledges* that her sample was small.|admit
adhere|v|придерживаться|stick to a surface, a rule, or a plan|Bakers who *adhere* to the old recipe use no yeast.|rule
adjacent|adj|соседний|next to something|The library is *adjacent* to the town hall.|
advocate|v|выступать за|publicly support an idea or policy|She *advocated* free music lessons for every child.|support
aesthetic|adj|эстетический|concerned with beauty or appearance|The arches serve an *aesthetic* purpose; they carry no weight.|
affirm|v|подтверждать|state firmly that something is true|The second trial *affirmed* the earlier result.|claim
aggregate|v|собирать вместе|bring separate items together into a whole|The site *aggregates* weather reports from 300 stations.|join
alleviate|v|облегчать|make pain or a problem less severe|An extra train *alleviated* the crowding.|less
allocate|v|распределять|set aside for a particular purpose|The city *allocated* two million dollars for parks.|
allude|v|намекать|refer to something indirectly|The title *alludes* to an old sailors' song.|suggest
ambiguous|adj|неоднозначный|open to more than one meaning|The last line is *ambiguous*, and critics still argue about it.|unclear
ambivalent|adj|испытывающий смешанные чувства|having mixed feelings about something|He was *ambivalent* about fame: he enjoyed it and feared it.|
ample|adj|более чем достаточный|more than enough|There was *ample* time to repeat the experiment.|many
analogous|adj|аналогичный|similar in a way that allows comparison|A cell wall is *analogous* to the frame of a house.|
anomaly|n|аномалия|something that differs from what is normal or expected|One warm reading in January was dismissed as an *anomaly*.|
anticipate|v|предвидеть|expect something and prepare for it|Engineers *anticipated* the flood and raised the road.|predict
apathetic|adj|равнодушный|showing no interest or concern|Voters were not *apathetic*; they simply had not been told.|care
arbitrary|adj|произвольный|based on chance or whim rather than reason|The limit of twelve pages seems *arbitrary*.|
arduous|adj|трудный, изнурительный|needing a great deal of effort|The *arduous* climb took nine days.|hard
articulate|v|ясно выражать|express an idea clearly in words|Few writers have *articulated* the problem so simply.|show
ascertain|v|выяснять|find out for certain|Divers tried to *ascertain* the age of the wreck.|
assert|v|утверждать|state something confidently|The guide *asserts* that the tower was built first.|claim
assess|v|оценивать|judge the quality, size, or value of something|A team was sent to *assess* the damage.|judge
assimilate|v|усваивать, вливаться|absorb something or become part of a larger group|New arrivals *assimilated* quickly but kept their language.|
attribute|v|приписывать|say that something is caused or created by|Historians *attribute* the poem to a local monk.|
augment|v|увеличивать, дополнять|make something larger by adding to it|He *augmented* his income by tuning pianos.|more
austere|adj|строгий, аскетичный|plain and without decoration or comfort|The *austere* room held a bed, a chair, and a lamp.|
autonomy|n|самостоятельность|the freedom to govern or direct oneself|Each branch has the *autonomy* to choose its own books.|
benevolent|adj|доброжелательный|kind and wishing to help|A *benevolent* stranger paid for the repairs.|
bolster|v|укреплять|support or strengthen|The new fossils *bolster* the theory.|support
buttress|v|подкреплять|give support to a wall or an argument|She *buttresses* her case with figures from six cities.|support
candid|adj|откровенный|honest and direct|In a *candid* interview, the coach admitted her mistake.|
capricious|adj|непостоянный, капризный|changing suddenly without a clear reason|The island's *capricious* weather ruins many picnics.|change
catalyst|n|катализатор, толчок|something that causes a change to begin|The strike became a *catalyst* for new safety laws.|
cease|v|прекращать|stop happening or doing something|The factory *ceased* production in 1987.|stop
characterize|v|характеризовать|describe the typical qualities of something|Critics *characterize* her style as playful.|show
circumvent|v|обходить|find a way around a rule or obstacle|Traders used back roads to *circumvent* the tax.|avoid
coalesce|v|сливаться|come together to form one whole|Small drops *coalesce* into larger ones.|join
coherent|adj|связный|logical and easy to follow|The notes were rearranged into a *coherent* story.|clear
collaborate|v|сотрудничать|work together with others|A poet and a chemist *collaborated* on the exhibit.|
compel|v|вынуждать|force someone to do something|Drought *compelled* the herders to move north.|cause
compelling|adj|убедительный|convincing or holding one's attention|The article offers *compelling* evidence for the date.|belief
complacent|adj|самоуспокоенный|too satisfied to see possible dangers|After ten calm years, the port had grown *complacent*.|
complement|v|дополнять|go well with something and make it complete|The maps *complement* the text.|
comply|v|соблюдать|act according to a rule or request|All new buildings must *comply* with the code.|rule
comprehensive|adj|всеобъемлющий|including everything or nearly everything|It is the most *comprehensive* dictionary of the dialect.|whole
comprise|v|состоять из|be made up of|The archive *comprises* letters, maps, and photographs.|include
concede|v|уступать, признавать|admit unwillingly that something is true|The builder *conceded* that the roof had been a mistake.|admit
conceive|v|придумывать|form an idea or a plan|The clock was *conceived* as a gift for the town.|invent
concise|adj|краткий|giving information in few words|Her instructions were *concise* and clear.|brief
concur|v|соглашаться|agree with someone or something|Both laboratories *concur* on the age of the bone.|
condone|v|мириться с, оправдывать|accept behavior that is considered wrong|The school does not *condone* copying.|support
confer|v|наделять; совещаться|give a right or an advantage to someone|Thick fur *confers* an advantage in the cold.|
confine|v|ограничивать|keep within certain limits|The disease was *confined* to one valley.|limit
conform|v|соответствовать|follow accepted rules or customs|The new wing does not *conform* to the old style.|rule
conjecture|n|догадка|an opinion formed without enough evidence|Until the letters were found, this was only *conjecture*.|guess
consensus|n|общее согласие|general agreement within a group|There is no *consensus* about the cause of the fire.|
consolidate|v|объединять, укреплять|combine several things into one stronger unit|The two clinics were *consolidated* into one.|join
conspicuous|adj|заметный|easy to see or notice|The bird's red crest makes it *conspicuous* in winter.|clear
constitute|v|составлять|form or make up a part of something|Women *constitute* half of the orchestra.|
constrain|v|сдерживать|limit what someone can do|Small budgets *constrained* the early filmmakers.|limit
contemplate|v|размышлять|think about something carefully|He *contemplated* the offer for a week.|think
contend|v|утверждать; бороться|argue that something is true|Some scholars *contend* that the map is a copy.|claim
contentious|adj|спорный|causing disagreement|The dam remains a *contentious* subject in the village.|
contradict|v|противоречить|say or show the opposite of something|The diary *contradicts* the official report.|against
conventional|adj|общепринятый|following what is usual or traditional|The engine is quieter than a *conventional* one.|usual
convey|v|передавать|communicate an idea or a feeling|The slow music *conveys* the loneliness of the hero.|show
corroborate|v|подтверждать|support a claim with additional evidence|Tree rings *corroborate* the written record of the drought.|prove
counteract|v|противодействовать|reduce the effect of something by working against it|Lime was added to *counteract* the acid in the soil.|less
credible|adj|заслуживающий доверия|able to be believed|The witness gave a *credible* account of the night.|belief
crucial|adj|решающий|extremely important|Salt was *crucial* to the town's trade.|key
culminate|v|завершаться|reach a final or highest point|Years of work *culminated* in a single concert.|
curtail|v|урезать|cut short or reduce|Rain *curtailed* the parade.|limit
debunk|v|развенчивать|show that a belief is false|The film *debunks* the legend of the ghost ship.|against
decipher|v|расшифровывать|succeed in reading something unclear|It took years to *decipher* the captain's handwriting.|
deem|v|считать|consider or judge in a particular way|The bridge was *deemed* unsafe.|judge
deficient|adj|недостаточный|lacking something necessary|Plants in the shade were *deficient* in iron.|few
deliberate|adj|намеренный|done on purpose|The empty page is a *deliberate* choice.|
delineate|v|очерчивать|describe or mark out exactly|The treaty *delineates* the border along the river.|show
depict|v|изображать|show in a picture or in words|The mural *depicts* the harvest of 1910.|show
deplete|v|истощать|use up most of a supply|Overfishing *depleted* the lake.|less
derive|v|происходить, получать|obtain something from a source|The dye is *derived* from a beetle.|
detrimental|adj|вредный|causing harm|Too much water is *detrimental* to the roots.|
deviate|v|отклоняться|move away from a plan or from what is usual|The second edition *deviates* from the manuscript.|
devise|v|изобретать|plan or invent something by careful thought|She *devised* a code based on bird names.|invent
diligent|adj|усердный|working carefully and steadily|A *diligent* clerk had copied every letter.|exact
diminish|v|уменьшаться|become or make smaller|The town's importance *diminished* after the railway closed.|less
discern|v|различать|notice something that is not obvious|From the hill one can *discern* the outline of the old walls.|
discrepancy|n|расхождение|a difference between things that should match|The auditor found a *discrepancy* between the two lists.|
disparate|adj|несопоставимо разные|very different from one another|The book joins *disparate* subjects: whales, clocks, and tea.|mixed
dispel|v|рассеивать|make a doubt or a false idea disappear|The tour is meant to *dispel* myths about the prison.|against
disperse|v|рассеивать(ся)|spread over a wide area|Birds *disperse* the seeds of the tree.|spread
disseminate|v|распространять|spread information widely|Pamphlets *disseminated* the news across the colony.|spread
distinct|adj|отчётливый, отдельный|clearly different or separate|The two species have *distinct* songs.|
diverge|v|расходиться|separate and go in different directions|After the tenth chapter, the two versions *diverge*.|
divulge|v|разглашать|make secret information known|The chef refused to *divulge* the recipe.|
dormant|adj|спящий, бездействующий|not active now but able to become active|The volcano has been *dormant* for 600 years.|still
dubious|adj|сомнительный|probably not true or not honest|The seller made a *dubious* claim about the painting's age.|doubt
durable|adj|прочный|able to last a long time|The boots were cheap but surprisingly *durable*.|
eclectic|adj|разнородный|taking ideas or styles from many sources|Her *eclectic* collection mixes toys with tools.|mixed
elaborate|adj|сложный, детальный|having many carefully arranged parts|The king's *elaborate* clock had forty moving figures.|complex
elicit|v|вызывать|draw out a reaction or an answer|The question *elicited* a long silence.|cause
elusive|adj|неуловимый|hard to find, catch, or define|The *elusive* cat was photographed only twice.|hidden
embody|v|воплощать|be a perfect example of an idea|The hero *embodies* the values of the frontier.|example
emerge|v|появляться|come out or become known|A new pattern *emerged* from the data.|
empirical|adj|опытный, эмпирический|based on observation or experiment|The claim is appealing but lacks *empirical* support.|
emulate|v|подражать|try to equal by copying|Young painters *emulated* her bold colors.|
encompass|v|охватывать|include a wide range of things|The course *encompasses* four centuries of music.|include
endorse|v|одобрять|publicly approve or support|Three mayors *endorsed* the plan.|support
engender|v|порождать|cause a feeling or a situation to exist|The rumor *engendered* mistrust among neighbors.|cause
enhance|v|улучшать|improve the quality or value of something|A pinch of salt *enhances* the flavor.|
enigmatic|adj|загадочный|mysterious and difficult to understand|Her *enigmatic* note contained one word.|unclear
ephemeral|adj|мимолётный|lasting for a very short time|Sand drawings are *ephemeral*; the tide removes them.|short
equivocal|adj|двусмысленный|unclear, often in order to avoid a direct answer|The minister's *equivocal* reply satisfied no one.|unclear
eradicate|v|искоренять|destroy or get rid of completely|The campaign *eradicated* the disease on the island.|stop
erroneous|adj|ошибочный|incorrect|The label carried an *erroneous* date.|
esoteric|adj|понятный немногим|understood by only a few people with special knowledge|The journal prints *esoteric* articles on old knots.|unclear
evoke|v|вызывать (чувство)|bring a feeling or memory to mind|The smell of tar *evoked* his childhood by the harbor.|cause
exacerbate|v|усугублять|make a bad situation worse|Heavy trucks *exacerbated* the damage to the road.|
exemplify|v|служить примером|be a typical example of something|The house *exemplifies* the style of the 1920s.|example
exhaustive|adj|исчерпывающий|including every possible detail|An *exhaustive* search of the attic found nothing.|whole
expedite|v|ускорять (процесс)|make a process go more quickly|A second clerk was hired to *expedite* the permits.|fast
explicit|adj|явный, прямой|stated clearly and openly|The will was *explicit*: the garden must stay open.|clear
exploit|v|использовать|make full use of something for benefit|The plant *exploits* gaps in the pavement.|
extravagant|adj|расточительный|spending or costing much more than is reasonable|Guests remembered the *extravagant* dinner for years.|
facilitate|v|облегчать, способствовать|make an action or process easier|Wide doors *facilitate* the movement of equipment.|fast
feasible|adj|осуществимый|possible to do|A tunnel was *feasible* but far too expensive.|possible
fluctuate|v|колебаться|change often from one level to another|The price of copper *fluctuated* all year.|change
foster|v|поощрять, развивать|encourage the development of something|Shared meals *foster* trust within the crew.|grow
frugal|adj|бережливый|careful not to waste money|The *frugal* editor reused every envelope.|
futile|adj|бесполезный|having no chance of success|Attempts to stop the leak were *futile*.|
hamper|v|мешать|make progress difficult|Fog *hampered* the rescue.|block
heterogeneous|adj|неоднородный|made up of parts of different kinds|The class was *heterogeneous*: farmers, nurses, and sailors.|mixed
hinder|v|препятствовать|slow down or get in the way of|A stiff collar *hindered* his movements.|block
hypothesize|v|предполагать|suggest an explanation that can be tested|Researchers *hypothesized* that light sets the birds' clock.|guess
imminent|adj|неизбежно близкий|about to happen very soon|Dark clouds warned that a storm was *imminent*.|
impartial|adj|беспристрастный|not favoring one side|An *impartial* judge was brought from another town.|
impede|v|тормозить|delay or block progress|Fallen trees *impeded* the search.|block
imperative|adj|крайне необходимый|extremely important and urgent|It is *imperative* that the samples stay cold.|key
implausible|adj|неправдоподобный|difficult to believe|The plot is *implausible* but charming.|doubt
implement|v|внедрять|put a plan into action|The school *implemented* the new schedule in May.|
implicit|adj|подразумеваемый|suggested but not directly stated|There is an *implicit* criticism in her praise.|
incentive|n|стимул|something that encourages a person to act|Free parking was an *incentive* to shop downtown.|
incongruous|adj|неуместный|not fitting with its surroundings|A palm tree looked *incongruous* in the snow.|
incorporate|v|включать в состав|include something as part of a whole|The design *incorporates* bricks from the old mill.|include
indifferent|adj|безразличный|having no interest or preference|The cat was *indifferent* to the new sofa.|care
indigenous|adj|коренной, местный|originally living or growing in a place|The garden contains only *indigenous* plants.|
indispensable|adj|незаменимый|absolutely necessary|A good knife is *indispensable* to a cook.|key
induce|v|вызывать, побуждать|cause something to happen|Cold nights *induce* the trees to flower.|cause
inevitable|adj|неизбежный|certain to happen|With so few pilots, delays were *inevitable*.|
infer|v|делать вывод|reach a conclusion from evidence|From the worn steps we can *infer* heavy use.|
ingenious|adj|изобретательный|clever and original|An *ingenious* lock opened only in daylight.|new
inherent|adj|присущий|existing as a natural part of something|There are risks *inherent* in deep diving.|inner
inhibit|v|подавлять|prevent or slow a process|Salt *inhibits* the growth of bacteria.|block
innate|adj|врождённый|present from birth|Is the fear of heights *innate* or learned?|inner
innocuous|adj|безобидный|not harmful|The powder looked alarming but proved *innocuous*.|
innovative|adj|новаторский|introducing new ideas or methods|The *innovative* kitchen folds into a wall.|new
insatiable|adj|ненасытный|impossible to satisfy|She had an *insatiable* appetite for detective novels.|
integral|adj|неотъемлемый|necessary to make something complete|Dance is *integral* to the ceremony.|key
intricate|adj|замысловатый|having many small, complicated parts|The *intricate* lace took a year to make.|complex
intrinsic|adj|внутренне присущий|belonging to a thing by its nature|The coin has little *intrinsic* value.|inner
intuitive|adj|интуитивный|understood without careful reasoning|The controls are *intuitive*; no manual is needed.|
invoke|v|ссылаться на|call on a law, idea, or name for support|The speaker *invoked* the memory of the founders.|
irrefutable|adj|неопровержимый|impossible to prove wrong|The photographs were *irrefutable* proof.|
juxtapose|v|сопоставлять|place side by side to show contrast|The show *juxtaposes* old maps with satellite images.|
lament|v|сожалеть|express sadness or regret about something|Older residents *lament* the loss of the market.|
laud|v|восхвалять|praise highly|Reviewers *lauded* the clear translation.|praise
legitimate|adj|законный, обоснованный|reasonable or allowed by law|The neighbors raised a *legitimate* concern about noise.|belief
lucid|adj|ясный|expressed clearly and easy to understand|He gave a *lucid* explanation of tides.|clear
lucrative|adj|прибыльный|producing a lot of money|Trade in spices was risky but *lucrative*.|
meticulous|adj|скрупулёзный|very careful about small details|Her *meticulous* notes record every shell.|exact
mitigate|v|смягчать|make something less harmful|Trees along the street *mitigate* the summer heat.|less
mundane|adj|обыденный|ordinary and not interesting|The poet finds beauty in *mundane* objects such as spoons.|usual
negligible|adj|ничтожный|so small that it can be ignored|The difference in weight was *negligible*.|few
nostalgic|adj|ностальгический|longing for a happier time in the past|The song made the sailors *nostalgic*.|
notion|n|представление, понятие|an idea or a belief|He rejected the *notion* that talent is inherited.|guess
novel|adj|новый, необычный|new and different|The team tried a *novel* way of cooling the lens.|new
nuance|n|оттенок, нюанс|a very small difference in meaning or feeling|The translation loses some of the *nuance* of the joke.|
nurture|v|взращивать|care for and help to grow|The club *nurtured* two generations of chess players.|grow
obscure|v|заслонять, скрывать|make something hard to see or understand|Technical words *obscure* a simple idea.|
obsolete|adj|устаревший|no longer used because something newer exists|Cheap phones made the pager *obsolete*.|
obstinate|adj|упрямый|refusing to change one's mind|The *obstinate* mayor ignored every petition.|
omit|v|пропускать|leave out|The second printing *omits* the preface.|
opaque|adj|непрозрачный|not letting light through, or hard to understand|The contract was written in *opaque* language.|unclear
optimal|adj|оптимальный|the best possible for a purpose|The *optimal* depth for planting is two inches.|
ostensible|adj|мнимый, показной|seeming to be true but perhaps not|The *ostensible* reason for the trip was business.|
paradox|n|парадокс|something that seems to contradict itself but may be true|It is a *paradox* that resting can be tiring.|
partisan|adj|предвзятый, партийный|strongly supporting one side|The paper was openly *partisan* during the election.|
pervasive|adj|повсеместный|spreading through every part of something|The smell of paint was *pervasive*.|usual
phenomenon|n|явление|a fact or event that can be observed|Double rainbows are a well-known *phenomenon* here.|
pinnacle|n|вершина|the highest point of success|The symphony marks the *pinnacle* of his career.|
plausible|adj|правдоподобный|seeming reasonable or likely|A dry summer is a *plausible* cause of the famine.|belief
posit|v|выдвигать предположение|put forward as a basis for argument|The author *posits* a lost first edition.|claim
pragmatic|adj|практичный|dealing with problems in a practical way|The *pragmatic* answer was to rent, not to buy.|
precarious|adj|шаткий|not safe or not certain|The hut stood in a *precarious* spot above the river.|
precede|v|предшествовать|come before something in time or order|A short film *preceded* the lecture.|
precipitate|v|вызывать, ускорять|cause something to happen suddenly|One careless remark *precipitated* the quarrel.|cause
preclude|v|исключать, не допускать|make something impossible|Thick ice *precluded* a landing.|block
predominant|adj|преобладающий|most common or strongest|Blue is the *predominant* color in his late work.|usual
prevalent|adj|распространённый|common at a particular time or place|The custom is *prevalent* in mountain villages.|usual
profound|adj|глубокий|very great or showing deep understanding|The journey had a *profound* effect on her painting.|
proliferate|v|быстро множиться|increase quickly in number|Coffee houses *proliferated* in the port.|more
prolific|adj|плодовитый|producing a great deal of work|A *prolific* writer, he published sixty novels.|
prominent|adj|видный, известный|important or easily noticed|A *prominent* physician funded the school.|clear
propagate|v|распространять, размножать|spread or cause to reproduce|Gardeners *propagate* the vine from cuttings.|spread
prudent|adj|благоразумный|showing care and good judgment|It would be *prudent* to carry extra water.|
refute|v|опровергать|prove that a claim is wrong|The later study *refuted* the original finding.|against
reiterate|v|повторять|say something again for emphasis|The guide *reiterated* the warning about the cliff.|
relinquish|v|отказываться от|give up a right or a possession|The family *relinquished* its claim to the land.|
reluctant|adj|неохотный|unwilling and hesitant|The owner was *reluctant* to sell.|unwilling
repudiate|v|отвергать|refuse to accept or be connected with|Late in life he *repudiated* his early essays.|against
resilient|adj|стойкий|able to recover quickly from difficulty|The *resilient* grass returned a week after the fire.|
reticent|adj|сдержанный|not willing to speak freely|She was *reticent* about her years abroad.|unwilling
revere|v|почитать|feel deep respect for|Students *revered* the old violin maker.|praise
rigorous|adj|строгий, тщательный|extremely thorough and exact|The parts pass *rigorous* tests before use.|exact
sanction|v|разрешать официально|give official permission for|The committee *sanctioned* the new route.|support
scrutinize|v|тщательно изучать|examine very carefully|Editors *scrutinized* every footnote.|think
skeptical|adj|скептический|having doubts that something is true|Farmers were *skeptical* of the new seeds.|
sparse|adj|редкий, скудный|thinly spread or small in amount|Trees are *sparse* above the second lake.|few
speculate|v|строить догадки|form a guess without firm evidence|Sailors *speculated* about the light on the shore.|guess
spontaneous|adj|спонтанный|happening without planning|The audience broke into *spontaneous* singing.|
stagnant|adj|застойный|not moving, growing, or changing|Wages stayed *stagnant* while rents rose.|still
substantiate|v|обосновывать|provide evidence that proves something|No document *substantiates* the family legend.|prove
subtle|adj|едва уловимый|not obvious and therefore hard to notice|There is a *subtle* change of tone in the last verse.|hidden
succinct|adj|сжатый|expressed clearly in few words|The *succinct* summary fits on a postcard.|brief
superficial|adj|поверхностный|concerning only the surface, not deep|The likeness between the two plays is *superficial*.|
superfluous|adj|излишний|more than is needed|Remove any *superfluous* words.|many
supplant|v|вытеснять|take the place of something|Steel *supplanted* iron in shipbuilding.|
suppress|v|подавлять|stop something by force or keep it hidden|The report was *suppressed* for thirty years.|block
susceptible|adj|восприимчивый|likely to be affected or harmed|Young leaves are *susceptible* to frost.|
tangible|adj|осязаемый|real and able to be touched or measured|The program brought *tangible* benefits: two new wells.|
tenacious|adj|упорный|not giving up easily|A *tenacious* reporter traced the letter to its author.|
tentative|adj|предварительный|not certain or final|The museum set a *tentative* date in June.|
transient|adj|временный, преходящий|staying or lasting only a short time|The town serves a *transient* population of seasonal workers.|short
trivial|adj|незначительный|having little importance|They argued over a *trivial* detail.|few
ubiquitous|adj|вездесущий|seeming to be everywhere|Bicycles are *ubiquitous* in the old town.|usual
undermine|v|подрывать|make weaker, often gradually|Constant delays *undermined* confidence in the project.|less
underscore|v|подчёркивать|emphasize the importance of something|The accident *underscores* the need for lights.|
unprecedented|adj|беспрецедентный|never having happened before|The river rose to an *unprecedented* level.|new
vacillate|v|колебаться (в решении)|be unable to decide between choices|He *vacillated* between law and music.|change
validate|v|подтверждать правильность|show that something is correct or acceptable|A second method *validated* the measurement.|prove
versatile|adj|универсальный|having many uses or skills|Bamboo is a *versatile* material.|
viable|adj|жизнеспособный|able to work or survive|Tourism became the only *viable* business.|possible
vindicate|v|оправдывать|show that someone was right after all|Later finds *vindicated* the amateur's theory.|prove
volatile|adj|изменчивый, неустойчивый|likely to change suddenly|The market for tulips was *volatile*.|change
warrant|v|заслуживать, требовать|be a good enough reason for|The results *warrant* a larger trial.|
wane|v|убывать|gradually become weaker or smaller|Interest in the show *waned* by spring.|less
`;

export const WORDS: Word[] = RAW.trim().split('\n').map((l) => {
  const [id, pos, ru, def, ex, near] = l.split('|') as [string, Pos, string, string, string, string];
  return { id, pos, ru, def, ex, ...(near && { near }) };
});
export const wordById = new Map(WORDS.map((w) => [w.id, w]));
