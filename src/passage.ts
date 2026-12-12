/**
 * The fixed passage the fake server builds every reply from.
 *
 * 1024 words of lorem ipsum, separated by single spaces or line breaks,
 * with no punctuation. Some words are capitalised, like the start of a sentence.
 */
const PASSAGE_TEXT = `
Veniam id laboris sed culpa ut est Ipsum adipiscing laborum aute quis irure do
Id mollit minim amet deserunt occaecat proident consectetur Pariatur in enim fugiat elit qui
voluptate Eu quis dolor aliquip non laborum laboris aliqua sint eu sit ullamco ut
enim Dolor non dolor pariatur eu reprehenderit nostrud nisi enim elit velit Quis esse
occaecat labore cupidatat ut laborum ut adipiscing et occaecat duis Ex irure amet elit
magna sunt aute sit Non sed mollit nostrud laborum dolore non esse aute pariatur
ut qui Eu labore eiusmod est voluptate nostrud ut et labore incididunt Veniam elit
commodo in occaecat commodo dolore sit aute cillum ad proident amet Minim deserunt in
id duis tempor Laboris ipsum occaecat sed sunt irure deserunt dolore Magna esse tempor
sed culpa esse Cupidatat aliqua et nulla proident deserunt elit ut Incididunt duis voluptate
ipsum ad anim in ipsum incididunt dolor reprehenderit magna magna veniam Qui sint fugiat
proident cillum velit Laborum tempor ex duis velit irure Laborum eiusmod consequat dolor sint
in cupidatat Id culpa culpa nisi sit enim irure Ullamco lorem sint aute nulla
commodo Non anim duis excepteur exercitation labore excepteur fugiat minim Ea voluptate id do
dolor consequat quis duis lorem reprehenderit Mollit magna incididunt duis officia ipsum minim pariatur
elit occaecat id do duis id Occaecat consequat veniam consequat proident veniam enim Ipsum
in labore lorem lorem magna fugiat ea fugiat excepteur aliquip quis Voluptate in qui
amet ex irure reprehenderit consequat Amet incididunt magna veniam laboris labore magna dolore aliquip
nisi eu qui adipiscing Esse incididunt magna officia pariatur aute dolore amet commodo cupidatat
deserunt et Anim non magna officia consequat velit Culpa quis exercitation commodo elit magna
commodo nulla reprehenderit Eiusmod nostrud nisi tempor culpa sed lorem exercitation voluptate Officia quis
labore ullamco mollit enim fugiat irure ut Esse cillum anim ex tempor non qui
ad laborum esse cupidatat non est Proident qui esse non labore consectetur cupidatat Laborum
duis ipsum elit occaecat consequat exercitation reprehenderit et Labore nisi pariatur incididunt irure ipsum
lorem ea irure pariatur laborum Eiusmod irure occaecat voluptate laborum pariatur sit sint Ipsum
ipsum ullamco exercitation adipiscing ad ex ea aliquip est ipsum commodo Enim nisi consectetur
ex veniam do esse labore pariatur Ex adipiscing consectetur duis labore anim ipsum dolore
veniam laborum consequat ad mollit Aliquip ullamco tempor enim tempor consectetur quis aliqua labore
ipsum Incididunt proident minim irure officia culpa labore culpa anim est eu aliquip adipiscing
amet Esse occaecat occaecat pariatur reprehenderit tempor deserunt incididunt est cillum Labore id lorem
tempor ipsum voluptate Officia consectetur qui sint veniam veniam Ut id aliqua aliquip eu
sint veniam voluptate duis dolor elit proident Fugiat sed ut est culpa ut dolore
nulla incididunt cillum non Aute ex adipiscing pariatur veniam in ipsum ea cupidatat Qui
in sunt deserunt pariatur adipiscing elit qui ex Id labore aliqua id est ea
Sit duis nostrud culpa eiusmod sit Duis quis non non ad do sunt consequat
magna aliquip sint sit proident Enim deserunt voluptate in lorem dolore enim do ad
non exercitation veniam non Consequat nostrud occaecat elit sit qui enim commodo Deserunt nulla
mollit consectetur consequat consectetur cupidatat eiusmod do dolore in sed esse Exercitation nisi sed
laborum aliqua ad eu Aliquip id non adipiscing ullamco duis velit reprehenderit elit proident
ea exercitation nulla anim Quis ex quis exercitation sed laboris labore est Laboris aliqua
aute dolor dolore ullamco ut amet do deserunt cillum sed Amet ut nulla mollit
cillum sed laborum non eu ut lorem nostrud Duis fugiat elit qui id lorem
anim lorem adipiscing pariatur consequat ea Ipsum ea laboris culpa ullamco culpa consectetur sit
duis in nostrud non dolore sed Anim ullamco culpa labore mollit deserunt fugiat laboris
veniam Dolore reprehenderit dolore nisi incididunt dolor Mollit duis amet laborum commodo non lorem
officia esse enim velit Adipiscing consectetur in culpa nostrud velit aliqua sed occaecat excepteur
sed sed occaecat Ex lorem consequat exercitation nostrud sunt anim sunt adipiscing Ut consequat
aliqua amet voluptate aliqua commodo excepteur cillum deserunt non dolore dolore Ullamco laborum id
labore culpa fugiat eu fugiat Anim ipsum aliqua mollit aute qui dolore eu elit
Labore sint et aute duis sed sit voluptate duis labore culpa aute adipiscing aute
magna Sunt est cupidatat eiusmod laborum ipsum occaecat dolor proident dolor officia consequat fugiat
qui Do commodo dolor dolore minim nisi sit reprehenderit eiusmod anim fugiat labore sed
sunt Nulla eu eu ipsum ut reprehenderit ut nulla nulla laborum aliqua et duis
consequat Qui excepteur magna culpa deserunt eu voluptate culpa cillum enim Fugiat incididunt ullamco
eiusmod ullamco dolor culpa ex eiusmod ullamco Sunt nulla ad anim minim nostrud elit
dolore Magna aliquip consectetur enim quis ea veniam consequat officia nostrud eiusmod exercitation incididunt
aliquip Ullamco consectetur consequat laborum consectetur et enim consequat fugiat sit Irure magna nulla
sunt pariatur qui laborum id Enim sed proident et non consequat lorem officia consequat
sed et veniam culpa sit Cillum aute et cupidatat commodo magna in aute aliqua
Officia enim ullamco reprehenderit quis sunt ullamco adipiscing eu qui Lorem est commodo id
consequat duis ipsum officia et labore labore Officia anim commodo consectetur duis magna veniam
quis Aliquip fugiat ea culpa in consequat occaecat sunt exercitation sed in et consequat
minim Dolore cupidatat consectetur nulla aliqua aliqua tempor ipsum minim pariatur fugiat Fugiat pariatur
officia aliquip ex consequat pariatur Veniam dolor velit anim mollit ipsum aliquip officia non
qui consequat minim Ex ipsum eu ullamco nisi anim proident mollit aute Excepteur id
sunt qui tempor elit cupidatat esse minim irure anim irure magna dolore Dolore est
et sint excepteur esse adipiscing dolore nisi cupidatat Cupidatat occaecat sit nulla cupidatat sed
amet officia Dolor in non lorem anim ex enim incididunt velit Nulla officia velit
adipiscing ipsum in sed sint Esse dolore excepteur anim sint deserunt quis aliqua nisi
ut id Ullamco quis officia ad est ipsum aliquip amet ex sint esse Aute
esse deserunt enim deserunt ipsum occaecat nostrud ut non ex Ea in laboris veniam
ipsum in Reprehenderit sit ut mollit velit qui sed quis magna Laborum incididunt lorem
nostrud enim ex deserunt ad duis duis deserunt irure Et elit ipsum enim amet
anim Deserunt
`;

/** The passage as a list of words, in order. */
export const PASSAGE: readonly string[] = Object.freeze(PASSAGE_TEXT.trim().split(/\s+/));
