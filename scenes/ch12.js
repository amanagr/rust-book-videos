(()=>{
chapter({num:12,title:'A command line program'});
const S1='12.1  Reading arguments',S2='12.2  Reading a file',S3='12.3  Tidying up',S4='12.4  Tests first',S5='12.5  Environment variables',S6='12.6  Standard error';
scene('open',{set:'cobalt',tail:.4},`
Chapter twelve builds a whole program. It's a small version of grep. You give it a word and a file, and it prints every line that has the word in it.

There isn't much new Rust in here. What's worth watching is how the program grows. It starts with everything in main. Then it gets tidied up. And in the end, it's made of small parts that you can test.`,(X,at)=>{
  X.title('12','A command line program','The Rust Book, Brown University edition');
  [['12.1, 12.2','A first version','It starts with'],['12.3','Tidy it up','Then it gets'],['12.4 to 12.6','Test it, and finish','And in the end']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('args',{set:'cobalt',sec:S1,head:'What did the user type?'},`
The words after the name of a program are its arguments. {env::args|Env args} gives them to you one by one, and collect puts them into a vector.

Collect can build many kinds of collections. That's why you have to say which one you want.

And look at number zero. That's the program itself. So the word we're looking for is number one, and the file is number two.`,(X,at)=>{
  X.term(['$ cargo run -- nobody poem.txt'],{y:230,size:46,w:1030,step:0}).mark(0,'nobody poem.txt',at('The words after'),at('env::args'));
  const c=X.code(['let args: Vec<String> = env::args().collect();','','let query = &args[1];','let file_path = &args[2];'],{y:430,size:46,a:at('env::args')});c.mark(0,'env::args()',at('env::args'),at('and collect'));c.mark(0,'.collect()',at('and collect'),at('That\'s why you have'));c.mark(0,'Vec<String>',at('That\'s why you have'),at('And look at'));c.show([2,3],at('So the word'));c.hi(2,at('So the word'),at('and the file is'));c.hi(3,at('and the file is'),INF,'read');
  [['target/debug/minigrep',660,'sky','and collect puts',0],['nobody',330,'main','and collect puts',.2],['poem.txt',330,'read','and collect puts',.4]].forEach(([s,w,t,q,o],i)=>{const x=[110,800,1160][i];X.box(x,820,w,100,{a:at(q)+o,name:s,size:40,tone:t});X.text('args['+i+']',x+10,936,{a:at(q)+o,size:36,mono:true,bold:400,w})});X.text('the program itself',360,936,{a:at('That\'s the program'),size:38,w:420,tone:'sky'});
});
scene('file',{set:'cobalt',sec:S2,head:'Read the file in one call'},`
Reading the file is one call. {fs::read_to_string|Read to string} opens it, reads all of it, and gives you a Result with the text inside. For now, expect is good enough.

And that's already a program that runs. It prints the poem. It doesn't search yet, but we'll get there.`,(X,at)=>{
  const c=X.code(['let contents = fs::read_to_string(file_path)','    .expect("Should have been able to read the file");','','println!("With text:\\n{contents}");'],{y:230,size:46});c.mark(0,'fs::read_to_string(file_path)',at('fs::read_to_string'),at('For now, expect'));c.mark(1,'.expect(',at('For now, expect'),at('And that\'s already'));
  X.term(['$ cargo run -- nobody poem.txt','With text:','I\'m nobody! Who are you?','Are you nobody, too?','Then there\'s a pair of us - don\'t tell!','…'],{y:604,size:36,w:1240,a:at('And that\'s already'),step:.2});
});
scene('four',{set:'plum',sec:S3,head:'Four things that will hurt later'},`
Before we go on, the book stops and looks at what's wrong with this. There are four things.

Main does two jobs. It reads the arguments, and it reads the file. Query and file path belong together, but nothing says so. If the file can't be read, you get the same message every time, whatever the reason was. And if you forget an argument, you see: index out of bounds. That's a message for a programmer, not for a user.

In a program of twenty lines, all of that is quick to fix. In one with two thousand, it isn't.`,(X,at)=>{
  const c=X.code(['fn main() {','    let args: Vec<String> = …;','    let query = &args[1];','    let file_path = &args[2];','    let contents =','        fs::read_to_string(…);','    println!("{contents}");','}'],{x:1110,y:240,w:700,size:36});c.hi([1,2,3],at('It reads the arg'),at('and it reads the file'));c.hi([4,5],at('and it reads the file'),at('Query and file'));c.hi([2,3],at('Query and file'),at('If the file can'));c.hi([4,5],at('If the file can'),at('And if you forget'));c.hi(2,at('And if you forget'),at('In a program'),'accent');
  [['Main does two jobs','main does two jobs'],['Query and file','query and file_path are loose'],['If the file can','one message for every problem'],['And if you forget','a panic instead of an answer']].forEach(([w,s],i)=>{const y=240+i*122;X.box(110,y,100,96,{a:at(w),name:i+1+'',size:52,mono:false,tone:'main'});X.text(s,250,y+20,{a:at(w)+.1,size:48,w:900})});
  X.err(['thread \'main\' panicked at src/main.rs:7:22:','index out of bounds: the len is 1 but the index is 1'],{y:780,size:38,a:at('index out of')});
});
scene('config',{set:'plum',sec:S3,head:'One struct for what belongs together'},`
So the two values move into a struct, called Config. A function named build makes one from the arguments.

If there aren't enough arguments, it doesn't panic. It returns an error. That's also why it's called build, and not new. People expect that new can't fail.

And yes, there are two clones in here. The vector owns those strings, and Config wants its own. That costs a little time, once, and the code stays simple. Here, that's a good trade.`,(X,at)=>{
  const c=X.code(`
struct Config { query: String, file_path: String }

impl Config {
    fn build(args: &[String]) -> Result<Config, &'static str> {
        if args.len() < 3 {
            return Err("not enough arguments");
        }
        let query = args[1].clone();
        let file_path = args[2].clone();
        Ok(Config { query, file_path })
    }
}`,{y:230,size:36});c.hi(0,at('So the two values'),at('A function named'));c.hi(3,at('A function named'),at('If there aren\'t'));c.hi([4,5,6],at('If there aren\'t'),at('That\'s also why'),'accent');c.mark(3,'build',at('That\'s also why'),at('And yes'));c.mark(7,'.clone()',at('And yes'));c.mark(8,'.clone()',at('And yes')+.2);
  X.box(1545,415,265,110,{a:at('It returns an error'),name:'Err',sub:'no panic',size:44,ss:36,tone:'accent'});X.box(1545,640,265,110,{a:at('and the code stays'),name:'fine here',mono:false,size:42,tone:'read'});
});
scene('exit',{set:'plum',sec:S3,head:'Tell the user, then stop'},`
In main, we open that Result with unwrap or else. If there's a Config in it, we get the Config. If it's an error, Rust runs the little function that we pass along. The bars around {err|er} make it a closure. That's the subject of the next chapter.

It prints one clear sentence. Then the program stops with exit code one. Zero means that all went well. Anything else tells the shell that something went wrong.`,(X,at)=>{
  const c=X.code(['let config = Config::build(&args).unwrap_or_else(|err| {','    println!("Problem parsing arguments: {err}");','    process::exit(1);','});'],{y:230,size:46});c.mark(0,'.unwrap_or_else(',at('unwrap or else'),at('If it\'s an error'));c.hi([0,1,2,3],at('If it\'s an error'),at('The bars around'));c.mark(0,'|err|',at('The bars around'),at('It prints one'));c.hi(1,at('It prints one'),at('Then the program'),'read');c.hi(2,at('Then the program'),INF);
  X.term(['$ cargo run','Problem parsing arguments: not enough arguments','$ echo $?','1'],{y:640,size:40,a:at('It prints one'),step:.7}).show([2,3],at('Then the program')+.4);X.box(1340,700,470,100,{a:at('Zero means'),name:'0: all went well',mono:false,size:42,tone:'read'});X.box(1340,830,470,100,{a:at('Anything else'),name:'1: it went wrong',mono:false,size:42,tone:'accent'});
});
scene('run',{set:'plum',sec:S3,head:'The real work goes into run'},`
Everything else moves into a function called run.

It can fail, so it returns a Result. When it works, there's nothing to give back, so the first type is an empty pair of brackets. Box dyn Error means: any kind of error. With that, the question mark can pass the problem up, and we keep the real reason.

Back in main, there's no value to unwrap. We only want to know if it failed. So we write: if let Err.`,(X,at)=>{
  const c=X.code(['fn run(config: Config) -> Result<(), Box<dyn Error>> {','    let contents = fs::read_to_string(config.file_path)?;','    // … search, and print','    Ok(())','}'],{y:230,size:46});c.mark(0,'Result<()',at('it returns a Result'),at('Box dyn Error'));c.mark(3,'()',at('so the first type'),at('Box dyn Error'),'read');c.mark(0,'Box<dyn Error>',at('Box dyn Error'),at('With that'));c.mark(1,'?',at('With that'),at('Back in main'));
  const d=X.code(['if let Err(e) = run(config) {','    println!("Application error: {e}");','    process::exit(1);','}'],{y:656,size:46,file:'in main',a:at('Back in main')});d.mark(0,'if let Err(e)',at('So we write'));X.text('No such file\nor directory',1330,760,{a:at('and we keep the real'),b:at('Back in main')+2.6,size:44,w:480,tone:'accent'});
});
scene('lib',{set:'plum',sec:S3,head:'A small main, and a library'},`
Now we can split it into two files. {main.rs|Main dot R S} reads the arguments, calls run, and reports errors. The search itself goes into {lib.rs|lib dot R S}. There, a test can reach it, and so can any other program.

It's a good habit for every project. Keep main so small that you can see it's right, just by reading it.`,(X,at)=>{
  X.box(110,240,820,100,{a:at('main.rs'),name:'src/main.rs',size:50,tone:'main'});['read the arguments','call run','report errors, and exit'].forEach((s,i)=>X.text(s,140,376+i*76,{a:at(['reads the arg','calls run','and reports'][i]),size:46,bold:400,w:780}));
  X.box(990,240,820,100,{a:at('The search itself'),name:'src/lib.rs',size:50,tone:'read'});X.text('search',1020,376,{a:at('The search itself')+.2,size:46,bold:400,w:780});X.text('easy to test, easy to use elsewhere',1020,452,{a:at('There, a test'),size:46,bold:400,w:790});
  const c=X.code(['use minigrep::search;'],{y:700,size:50,file:'src/main.rs',a:at('and so can any')});c.mark(0,'minigrep',at('and so can any')+.4);
});
scene('red',{set:'clay',sec:S4,head:'First, a test that fails'},`
Now the search. The book writes the test first. We look for duct, in three lines of text. Only one of them has it, because of productive. So that line is what we expect.

Then comes a search that returns an empty list. That's only there so that it compiles. We run the test, and it fails. And that's what we wanted to see. A test that has never failed might not be checking anything.`,(X,at)=>{
  const c=X.code(`
#[test]
fn one_result() {
    let query = "duct";
    let contents = "\\
Rust:
safe, fast, productive.
Pick three.";

    assert_eq!(vec!["safe, fast, productive."], search(query, contents));
}`,{y:226,size:36});c.mark(2,'"duct"',at('We look for duct'),at('Then comes a'));c.hi([4,5,6],at('in three lines'),at('Only one of them'));c.mark(5,'duct',at('Only one of them'),at('Then comes a'),'read');c.hi(8,at('So that line is'),at('Then comes a'),'read');
  X.code(['pub fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str> {','    vec![]','}'],{y:848,size:32,a:at('Then comes a')}).hi(1,at('returns an empty'),INF,'accent');
  X.err(['test one_result ... FAILED','  left: ["safe, …"]',' right: []'],{x:1180,y:330,size:34,w:590,a:at('We run the test')});
});
scene('life',{set:'clay',sec:S4,head:'The result points into the text'},`
Look at the signature for a moment. Two references go in, and a list of references comes out. Where do they point?

Not into the query. They're lines of the text. So contents and the result share tick a, and the query stays out of it. That's chapter ten, at work.

It also tells you something nice. Not a single line gets copied. The list just points at the lines that match.`,(X,at)=>{
  const c=X.code(['pub fn search<\'a>(','    query: &str,','    contents: &\'a str,',') -> Vec<&\'a str>'],{y:230,size:46});c.hi([1,2],at('Two references go'),at('and a list of'));c.hi(3,at('and a list of'),at('Not into the query'));c.hi(1,at('Not into the query'),at('They\'re lines'),'accent');c.mark(2,'\'a',at('So contents'),INF,'read');c.mark(3,'\'a',at('So contents')+.3,INF,'read');
  const d=X.code(['Rust:','safe, fast, productive.','Pick three.'],{x:1020,y:560,size:46,w:790,file:'contents',a:at('They\'re lines')});d.hi(1,at('The list just'),INF,'read');X.zone(110,650,420,210,'the list',at('The list just')-.6);X.heap([' '],{x:260,y:740,cw:110,ch:84,a:at('The list just')-.4});X.arrow([315,782],[1010,d.ly(1)],{a:at('The list just'),tone:'read'});
});
scene('green',{set:'clay',sec:S4,head:'Then make it pass'},`
Now the body. We go through the text, line by line. If a line contains the query, we put it on the list. In the end, we return the list.

The test passes. And when we call it from run, we have a working program. In the next chapter, this function will get even shorter.`,(X,at)=>{
  const c=X.code(`
pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let mut results = Vec::new();
    for line in contents.lines() {
        if line.contains(query) {
            results.push(line);
        }
    }
    results
}`,{y:226,size:34});c.hi(2,at('We go through'),at('If a line'));c.hi(3,at('If a line'),at('we put it on'));c.hi(4,at('we put it on'),at('In the end'),'read');c.hi(7,at('In the end'),at('The test passes'),'read');
  X.verdict(true,'test one_result ... ok',110,780,{a:at('The test passes'),b:at('And when we call')});X.term(['$ cargo run -- body poem.txt','I\'m nobody! Who are you?','Are you nobody, too?','How dreary to be somebody!'],{y:756,size:32,w:900,a:at('And when we call')+.3,step:.25});
});
scene('env',{set:'pine',sec:S5,head:'An option from the environment'},`
One more feature: finding a word, whether it's in upper or lower case. For that, we turn both sides into lower case, and then compare.

To switch it on, the book uses an environment variable. You can set it for one run, like here, or once for everything you do in this terminal. {env::var|Env var} gives you a Result. It's Ok if the variable is set. And we don't even look at the value. We only ask: is it there?`,(X,at)=>{
  const c=X.code(['let query = query.to_lowercase();','// …','if line.to_lowercase().contains(&query) {'],{y:226,size:44});c.mark(0,'.to_lowercase()',at('we turn both'),at('To switch it on'));c.mark(2,'.to_lowercase()',at('we turn both')+.3,at('To switch it on'));
  const d=X.code(['let ignore_case = env::var("IGNORE_CASE").is_ok();'],{y:498,size:44,file:'in Config::build',a:at('To switch it on')});d.mark(0,'env::var("IGNORE_CASE")',at('env::var'),at('We only ask'));d.mark(0,'.is_ok()',at('We only ask'),INF,'read');
  X.term(['$ IGNORE_CASE=1 cargo run -- to poem.txt','Are you nobody, too?','How dreary to be somebody!','To tell your name the livelong day','To an admiring bog!'],{y:688,size:32,w:1000,a:at('You can set it for')-.3,step:.2});
});
scene('quiz',{set:'pine',sec:S5,head:'Is it on or off?'},`
Your turn. Somebody wants to switch this option off. So they write: {IGNORE_CASE=0|ignore case, equals zero}. Does the search now care about upper and lower case? [5]

No. The option is still on. The code only asks if the variable is set, and it is. Its value is zero, but nobody looks at that. To switch it off, you have to remove the variable. It's a small trap, and you'll meet it in a lot of real programs.`,(X,at)=>{
  const a=at('No.');X.term(['$ IGNORE_CASE=0 cargo run -- to poem.txt'],{y:240,size:46,step:0}).mark(0,'IGNORE_CASE=0',at('So they write'),a);X.think(at('Does the search'),a-.2,955);
  const c=X.code(['let ignore_case = env::var("IGNORE_CASE").is_ok();'],{y:450,size:46});c.mark(0,'.is_ok()',at('The code only asks'));X.box(110,650,560,150,{a:at('and it is'),name:'Ok("0")',sub:'it’s set, so: Ok',size:52,ss:42,tone:'read'});X.arrow([690,725],[830,725],{a:at('and it is')+.5,d:.3});X.box(850,650,560,150,{a:at('and it is')+.7,name:'true',sub:'the option is on',size:52,ss:42,tone:'accent'});X.term(['$ unset IGNORE_CASE'],{y:845,size:42,a:at('To switch it off'),step:0});
});
scene('err',{set:'pine',sec:S6,head:'Errors leave by another door'},`
A program has two ways to say something. Standard output is for results. Standard error is for telling you about problems.

On your screen, they look the same. You notice the difference when you send the result into a file. With println, the error message ends up in that file, and you see nothing. With {eprintln|E print line}, it shows up on the screen, and the file stays clean.`,(X,at)=>{
  X.box(110,250,360,150,{a:.5,name:'minigrep',size:48,tone:'main'});X.arrow([490,300],[760,275],{a:at('Standard output')});X.box(780,232,520,96,{a:at('Standard output')+.2,name:'standard output',mono:false,size:42,tone:'read'});X.text('println!',1340,250,{a:at('Standard output')+.4,size:44,mono:true,bold:500,w:460});X.arrow([490,350],[760,395],{a:at('Standard error')});X.box(780,350,520,96,{a:at('Standard error')+.2,name:'standard error',mono:false,size:42,tone:'accent'});X.text('eprintln!',1340,368,{a:at('Standard error')+.4,size:44,mono:true,bold:500,w:460});
  const p=at('With println'),e=at('With eprintln');X.term(['$ cargo run > output.txt',' '],{y:560,size:40,w:1230,a:at('You notice the'),step:0}).sub(1,e+.4,'Problem parsing arguments: not enough arguments');X.code([' '],{y:808,size:40,w:1230,file:'output.txt',a:at('You notice the')+.2}).sub(0,p+.4,'Problem parsing arguments: not enough arguments').sub(0,e+.4,' ');X.verdict(false,'hidden',1400,872,{a:p+.8,b:e});X.verdict(true,'you see it',1400,650,{a:e+.6});
});
scene('boq',{set:'pine',sec:'In Zulip’s boq',head:'The same shape in a real server'},`
The main of boq begins the same way. It reads the arguments. But it doesn't do that by hand. It uses a library called clap. You describe a struct, and clap fills it in.

It checks the types as well. This address has to be a network address. If somebody types nonsense, clap explains what's wrong, and exits. You even get a help page for free.

And notice what's passed in here. Not the secrets, but the name of the file that has them. That's a good idea, because other users of a machine can often see the arguments of a program.`,(X,at)=>{
  const c=X.code(`
#[derive(Parser)]
struct Cli {
    #[arg(long)]
    address: SocketAddr,
    #[arg(long)]
    secrets_file: String,
    // …
}

let args = Cli::parse();`,{y:230,size:40,file:'boq/src/main.rs (shortened)',w:850});c.hi(9,at('It reads the arg'),at('But it doesn\'t'));c.mark(0,'Parser',at('It uses a library'),at('You describe'));c.hi([1,2,3,4,5,6,7],at('You describe'),at('It checks the'));c.mark(3,'SocketAddr',at('It checks the'),at('And notice what'));c.hi(5,at('And notice what'),INF,'read');
  X.term(['$ boq --address nonsense …','error: invalid value \'nonsense\'','  for \'--address <ADDRESS>\':','  invalid socket address syntax'],{x:1010,y:230,w:800,size:36,a:at('If somebody types'),step:.2});X.box(1010,580,800,110,{a:at('You even get'),name:'boq --help',size:46,tone:'sky'});
});
scene('recap',{set:'pine',sec:'Chapter 12',head:'What to remember',tail:.8},`
That's chapter twelve. Keep main small. Put the work into a library, where tests can reach it.

Put values that belong together into a struct. And build it with a function that can say no.

Write the test first, and watch it fail.

Results go to standard output. Problems go to standard error, together with an exit code that isn't zero.`,(X,at)=>{
  X.recap(['Keep main small. The work goes into lib.rs, where tests can reach it.','Values that belong together go into a struct.','Write the test first, and watch it fail.','Results go to standard output, problems to standard error.'],[at('Keep main small'),at('Put values that'),at('Write the test'),at('Results go to')]);
});
})();
