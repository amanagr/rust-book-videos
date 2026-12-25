(()=>{
chapter({num:19,title:'Patterns'});
const S1='19.1  Where patterns are',S2='19.2  Does it always fit?',S3='19.3  What you can write';
scene('open',{set:'plum',tail:.4},`
Chapter nineteen is about patterns. You know them from match, and from if let. But they're in more places than you think. And they can do more.

This chapter is more of a tour than a story. You don't have to remember all of it. It's enough if you know these things when you see them.`,(X,at)=>{
  X.title('19','Patterns','The Rust Book, Brown University edition');
  ['Some(x)','(first, .., last)','1..=5','id @ 3..=7'].forEach((n,i)=>X.box(110+i*432,800,404,120,{a:at('And they can do')+i*.4,name:n,size:i===1?34:44}));
});
scene('where',{set:'plum',sec:S1,head:'They’re everywhere'},`
Where are patterns? In every match, sure. But this is one, too: let x equals five. The x is a pattern. It's the simplest one there is. It takes everything.

And that's why you can take a tuple apart in a let. Or in a for loop, where enumerate gives you an index and a value. A while let has one, too. It runs for as long as its pattern fits. And the parameters of a function are patterns. This one takes a reference to a point, and hands you x and y.

So wherever you give something a name, you can also take it apart.`,(X,at)=>{
  const w=[at('But this is one'),at('And that\'s why you'),at('Or in a for loop'),at('A while let'),at('And the parameters')],e=at('So wherever');const c=X.code(['let x = 5;','let (x, y, z) = (1, 2, 3);','for (index, value) in v.iter().enumerate() { … }','while let Ok(value) = rx.recv() { … }','fn print_coordinates(&(x, y): &(i32, i32)) { … }'],{y:230,size:50});c.show(0,w[0]);c.show(1,w[1]);c.show(2,w[2]);c.show(3,w[3]);c.show(4,w[4]);
  ['x','(x, y, z)','(index, value)','Ok(value)','&(x, y)'].forEach((p,i)=>c.mark(i,p,w[i]+.4,INF,['main','main','main','main','read'][i]));
  [[['x','5']],[['x','1'],['y','2'],['z','3']],[['index','0'],['value','\'a\'']],[['value','1']],[['x','3'],['y','5']]].forEach((L,i)=>L.forEach(([n,v],j)=>{const a=w[i]+.8+j*.2,b=(w[i+1]??e)-.05,x=110+j*430;X.text(n,x,762,{a,b,size:48,mono:true,bold:500,w:170});X.heap([v],{x:x+190,y:740,cw:170,ch:104,size:50,a,b,tone:'main'})}));
  X.box(110,750,1700,150,{a:e,name:'Wherever you give a name, you can take things apart.',mono:false,size:56,tone:'read'});
});
scene('refut',{set:'plum',sec:S2,head:'let needs a pattern that always fits'},`
Some patterns always fit. x does. The book calls them irrefutable. Others can fail. Some of x doesn't fit, if the value is None. That's a refutable pattern.

A let needs one that always fits. What else should it do? So this doesn't compile. Refutable pattern in local binding. None is not covered.

The help below the error tells you what to do: add an else. If the pattern doesn't fit, this part runs, and it has to leave. For example, with return. So after it, you can be sure that x is there.`,(X,at)=>{
  const l=at('A let needs'),k=at('add an else');X.box(110,240,835,200,{a:.6,b:l-.1,name:'x',sub:'always fits: irrefutable',size:70,ss:46,tone:'read'});X.box(975,240,835,200,{a:at('Others can fail'),b:l-.1,name:'Some(x)',sub:'can fail: refutable',size:70,ss:46,tone:'accent'});X.text('what if it’s None?',975,480,{a:at('doesn\'t fit, if'),b:l-.1,size:50,w:835,align:'center',tone:'lamp'});
  const c=X.code(['let Some(x) = some_option_value;',' ',' ','println!("{x}");'],{y:230,size:52,a:l,w:1230});c.mark(0,'Some(x)',at('So this doesn'),k,'accent');c.sub(0,k,'let Some(x) = some_option_value else {');c.sub(1,k,'    return;');c.sub(2,k,'};');c.hi([1,2],at('If the pattern doesn'),at('So after it'));c.hi(3,at('So after it'),INF,'read');X.err(['error[E0005]: refutable pattern in local binding','pattern `None` not covered'],{y:640,size:48,a:at('Refutable pattern in'),b:k+.6});X.box(110,650,1230,140,{a:at('and it has to leave'),name:'return, break, continue, or a panic',mono:false,size:50,tone:'main'});
});
scene('shadow',{set:'plum',sec:S3,head:'What does it print?'},`
Your turn. x is Some of five, and y is ten. What does this print? [6]

Matched, y equals five. The y in the pattern isn't the y from above. It's a new one, and it takes whatever is inside of the Some.

That's a classic trap. A variable name in a pattern never means: compare it with this. It means: put it in here.`,(X,at)=>{
  const y=at('Matched, y equals');const c=X.code(['let x = Some(5);','let y = 10;','','match x {','    Some(50) => println!("Got 50"),','    Some(y) => println!("Matched, y = {y}"),','    _ => println!("Default case, x = {x:?}"),','}'],{y:230,size:42});c.hi(0,at('x is Some of'),at('and y is ten'));c.hi(1,at('and y is ten'),at('What does this'));X.think(at('What does this'),y-.2,955);c.hi(5,y,INF,'read');c.mark(1,'y',at('The y in the pattern'),INF);c.mark(5,'y',at('It\'s a new one'),INF,'read');
  X.term(['Matched, y = 5'],{x:1370,y:230,w:440,size:42,a:y});X.verdict(false,'compare it',1370,470,{a:at('compare it with'),size:50});X.verdict(true,'put it in here',1370,560,{a:at('put it in here'),size:50});
});
scene('guard',{set:'cobalt',sec:S3,head:'To compare, add an if'},`
So how do you compare? With a guard. That's an if, right behind the pattern. Here, n takes the value, and then we compare it with the y from outside. Five isn't ten, so we don't take this arm.

If there are several patterns in front of the if, it counts for all of them. This one reads: four, five or six, and only if y is true.

But there's a price. Rust doesn't look inside of a guard. So it can't tell if your arms cover everything. That's why you need a last arm without one.`,(X,at)=>{
  const s=at('If there are several');const c=X.code(['match x {','    Some(50) => println!("Got 50"),','    Some(n) if n == y => println!("Matched, n = {n}"),','    _ => println!("Default case, x = {x:?}"),','}'],{y:230,size:46});c.mark(2,'if n == y',at('That\'s an if'),at('Here, n takes'));c.mark(2,'n',at('Here, n takes'),at('and then we compare'),'read');c.mark(2,'n == y',at('and then we compare'),at('Five isn'));c.hi(2,at('Five isn'),s,'accent');c.hi(3,at('Five isn')+.8,s,'read');c.hi(3,at('That\'s why you need'),INF,'read');
  const d=X.code(['match x {','    4 | 5 | 6 if y => println!("yes"),','    _ => println!("no"),','}'],{y:670,size:46,a:s});d.mark(1,'4 | 5 | 6',at('four, five or six'),at('But there\'s a price'));d.mark(1,'if y',at('and only if y'),at('But there\'s a price'),'read');d.hi(2,at('That\'s why you need'),INF,'read');X.box(1250,720,560,170,{a:at('Rust doesn\'t look'),name:'not checked',sub:'Rust skips what’s in a guard',mono:false,size:52,ss:37,tone:'accent'});
});
scene('lits',{set:'cobalt',sec:S3,head:'Values, choices, ranges'},`
Let's go through what you can write in a pattern. A value, like fifty. Or several, with a line between them: one or two. Or a range: three to nine, and the nine is part of it. That works for letters, too. And an underscore takes all the rest.`,(X,at)=>{
  const c=X.code(['match n {','    50 => println!("fifty"),','    1 | 2 => println!("one or two"),','    3..=9 => println!("three to nine"),','    _ => println!("anything else"),','}'],{y:230,size:50});c.hi(1,at('A value, like'),at('Or several'));c.hi(2,at('Or several'),at('Or a range'));c.hi(3,at('Or a range'),at('That works for'),'main');c.hi(4,at('And an underscore'),INF,'read');X.code(['\'a\'..=\'j\' => println!("early ASCII letter"),','\'k\'..=\'z\' => println!("late ASCII letter"),'],{y:780,size:46,a:at('That works for')});
  const t=at('and the nine is');X.text('3 4 5 6 7 8',1385,480,{a:at('three to nine'),size:50,mono:true,bold:500,w:340});X.text('9',1745,480,{a:t,size:50,mono:true,bold:500,w:60,tone:'main'});
});
scene('apart',{set:'cobalt',sec:S3,head:'Taking structs and enums apart'},`
You can take structs apart. And you can mix names with values. This one fits every point where y is zero, and it gives you the x. This one fits when x is zero. The last one takes all the others.

And you can go deeper. Here's an enum inside of an enum. It looks wild, but there's a simple way to read it. A pattern looks just like the code that makes the value. Only that where you'd put a number, there's a name now.`,(X,at)=>{
  const c=X.code(['match p {','    Point { x, y: 0 } => println!("On the x axis at {x}"),','    Point { x: 0, y } => println!("On the y axis at {y}"),','    Point { x, y } => println!("On neither axis: ({x}, {y})"),','}'],{y:226,size:42});c.hi(1,at('This one fits every'),at('This one fits when'));c.hi(2,at('This one fits when'),at('The last one'));c.hi(3,at('The last one'),at('And you can go'),'read');
  const e=at('Here\'s an enum');const d=X.code(['match msg {','    Message::ChangeColor(Color::Hsv(h, s, v)) => { … }','    _ => (),','}'],{y:610,size:42,a:e});d.mark(1,'Message::ChangeColor(Color::Hsv(h, s, v))',at('It looks wild'),at('A pattern looks'));const m=X.code(['let msg = Message::ChangeColor(Color::Hsv(0, 160, 255));'],{y:930,size:42,a:at('A pattern looks')});m.mark(0,'0, 160, 255',at('Only that where'),INF);d.mark(1,'h, s, v',at('there\'s a name now')-.6,INF,'read');
});
scene('under',{set:'cobalt',sec:S3,head:'What you don’t need'},`
Sometimes you don't need everything. Two dots mean: there's more, but I don't care. And an underscore is one thing that I don't care about.

Now, careful. Is underscore s the same as a plain underscore? There's a string in this Some, and we only want to know if it's there. With underscore s, this doesn't compile. It's still a name, so the string moves into it. And then s is gone. With the plain underscore, nothing moves, and everything is fine.`,(X,at)=>{
  const k=at('Now, careful'),p=at('With the plain');const a=X.code(['let (first, .., last) = (2, 4, 8, 16, 32);','let (_, second) = (1, 2);'],{y:230,size:50,b:k-.1});a.mark(0,'..',at('Two dots mean'),at('And an underscore'));a.mark(1,'_',at('And an underscore'),k);
  const c=X.code(['let s = Some(String::from("Hello!"));','','if let Some(_s) = s {','    println!("found a string");','}','','println!("{s:?}");'],{y:230,size:46,a:k});c.mark(2,'_s',at('Is underscore s'),p,'accent');c.hi(6,at('And then s is gone'),p,'accent');c.sub(2,p,'if let Some(_) = s {');c.mark(2,'Some(_)',p+.4,INF,'read');X.err(['error[E0382]: borrow of partially moved value: `s`'],{y:830,size:48,a:at('this doesn\'t compile'),b:p-.1});X.verdict(true,'compiles',110,840,{a:p+.8,size:54});
  X.zone(1230,260,580,190,'s',k+.6);X.zone(1230,500,580,190,'_s',at('It\'s still a name'),p-.1);X.cell('"Hello!"',260,100,[[k+.9,{x:1390,y:326}],[at('so the string moves'),{y:566},.8],[p,{y:326},.7]],{size:44,tone:'main'});
});
scene('atsign',{set:'pine',sec:S3,head:'Test it, and keep it'},`
And sometimes you want to test a value, and keep it as well. That's what the at sign is for. Here, the id has to be between three and seven. And you get it, under the name id. In the second arm, there's only a range. So you know that it fits, but you don't have the number.`,(X,at)=>{
  const c=X.code(['match msg {','    Message::Hello { id: id @ 3..=7 } => println!("Found an id in range: {id}"),','    Message::Hello { id: 10..=12 } => println!("Found an id in another range"),','    Message::Hello { id } => println!("Found some other id: {id}"),','}'],{y:230,size:33});c.mark(1,'@',at('That\'s what the at'),at('Here, the id'));c.mark(1,'3..=7',at('Here, the id'),at('In the second'));c.mark(1,'id @',at('And you get it'),at('In the second'),'read');c.hi(2,at('In the second'),INF,'main');
  X.box(110,600,1700,170,{a:at('Here, the id'),name:'id @ 3..=7',size:80,tone:'main'});X.text('the name',638,800,{a:at('And you get it'),size:48,w:260,align:'center',tone:'lamp'});X.text('the test',950,800,{a:at('has to be between'),size:48,w:260,align:'center',tone:'lamp'});
});
scene('quiz2',{set:'pine',sec:S3,head:'Which letter?'},`
Your turn. x is a pair, zero and one. Which letter do you get? [6]

B. The first arm fits every pair. But then its guard wants y to be zero, and it's one. So Rust goes on. The second arm wants a zero in the first place, and there it is. Rust takes the first arm that fits, and never looks at C.`,(X,at)=>{
  const y=at('B. The first');const c=X.code(['let x = (0, 1);','match x {','    (_, y) if y == 0 => println!("A"),','    (0, _) => println!("B"),','    _ => println!("C"),','}'],{y:230,size:52});c.mark(0,'(0, 1)',at('x is a pair'),at('Which letter'));X.think(at('Which letter'),y-.2,955);c.mark(2,'if y == 0',at('But then its guard'),at('So Rust goes on'),'accent');c.hi(3,at('The second arm'),INF,'read');X.cell('B',240,240,[[y,{x:1400,y:300}]],{size:140,tone:'read'});c.only([0,1,2,3,5],at('and never looks'));
});
scene('boq',{set:'clay',sec:'In Zulip’s boq',head:'Reading a real match'},`
Now let's read some boq. This decides if a message fits the filters of a client. The closure takes each filter apart, right in its parameters: an operator, and an operand. Then there's a match on the operator. And for a stream, there's another match inside, on the recipient. Two dots: there are more fields, but we only want the name.

Further down, we compare words. DM or private: that's two words for the same thing. And at the end, an underscore. A word that boq doesn't know counts as a fit.`,(X,at)=>{
  const c=X.code(['narrow.iter().all(|(operator, operand)| match operator {','    Operator::Stream => match &message.recipient {','        MessageRecipient::Stream { display_recipient, .. } => { … }','        MessageRecipient::Private { .. } => false,','    },','    // …','    Operator::Is => match operand.as_str() {','        "dm" | "private" => matches!(message.recipient, MessageRecipient::Private { .. }),','        "starred" => flags.contains("starred"),','        // …','        _ => true,','    },','})'],{y:226,size:30,file:'boq/src/narrow.rs (shortened)'});c.mark(0,'(operator, operand)',at('The closure takes'),at('Then there\'s a match'));c.mark(0,'match operator',at('Then there\'s a match'),at('And for a stream'));c.hi([1,2,3,4],at('And for a stream'),at('Two dots: there'),'read');c.mark(2,'display_recipient, ..',at('Two dots: there'),at('Further down'));c.mark(7,'"dm" | "private"',at('DM or private'),at('And at the end'));c.hi(10,at('And at the end'),INF,'read');
});
scene('boq2',{set:'clay',sec:'In Zulip’s boq',head:'Two that you’ll see all the time'},`
And here are two that you'll see all the time. Let Some, else. If there's no cookie, make a note, and leave. From there on, there is a session id, and the rest of the function doesn't have to think about it.

And this small and sign. iter gives you references. With the and sign in the pattern, you take the reference off, and get the key itself. That's fine here, because a key can be copied.`,(X,at)=>{
  const c=X.code(['let Some(session_id) = cookie.get("sessionid") else {','    tracing::debug!("No session cookie");','    return Ok(None);','};'],{y:230,size:40,file:'boq/src/auth.rs'});c.mark(0,'Some(session_id)',at('Let Some, else'),at('If there\'s no'));c.hi([1,2],at('If there\'s no'),at('From there on'));c.mark(0,'session_id',at('From there on'),at('And this small'),'read');
  const d=X.code(['client_keys','    .iter()','    .any(|&client_key| queues.get(client_key).accepts_messages())'],{y:620,size:42,file:'boq/src/notice.rs',a:at('And this small')});d.mark(2,'&',at('And this small')+.6,at('iter gives you'));d.hi(1,at('iter gives you'),at('With the and sign'));d.mark(2,'&client_key',at('With the and sign'),INF,'read');X.box(1472,316,338,150,{a:at('From there on'),name:'session_id',sub:'always there now',size:44,ss:34,tone:'read'});
});
scene('recap',{set:'plum',sec:'Chapter 19',head:'What to remember',tail:.8},`
That's chapter nineteen. Wherever you give something a name, you can take it apart.

let needs a pattern that always fits. If yours can fail, add an else.

A variable name in a pattern is always a new one. If you want to compare, add a guard.

And if a pattern looks wild, read it like the code that makes the value.`,(X,at)=>{
  X.recap(['Wherever you give something a name, you can take it apart.','let needs a pattern that always fits. If yours can fail, add else.','A variable name in a pattern is new. To compare, add a guard.','Read a pattern like the code that makes the value.'],[at('Wherever you give'),at('let needs a'),at('A variable name in'),at('And if a pattern')]);
});
})();
