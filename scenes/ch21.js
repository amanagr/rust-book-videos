(()=>{
chapter({num:21,title:'A web server'});
const S1='21.1  One thing at a time',S2='21.2  A thread pool',S3='21.3  Stopping nicely',B='In Zulip’s boq';
const page=(X,x,y,w,big,small,a,b)=>{X.box(x,y,w,64,{a,b,name:'127.0.0.1:7878',size:32});X.box(x,y+58,w,190,{a,b,name:big,sub:small,mono:false,size:64,ss:38,tone:'second'})};
scene('open',{set:'pine',tail:.4},`
This is the last chapter. We'll build a web server, from the ground up, with nothing but the standard library.

For real work, you'd take a finished one. But this way, you get to see what's inside of it. And almost everything from the book comes back: closures, channels, {Arc|arc} and Mutex, and Drop.`,(X,at)=>{
  X.title('21','A web server','The Rust Book, Brown University edition');['closures','channels','Arc<Mutex<T>>','Drop'].forEach((n,i)=>X.box(110+i*432,800,404,120,{a:[at('closures, channels'),at('channels'),at('Arc and Mutex'),at('and Drop')][i],name:n,size:46}));
});
scene('listen',{set:'pine',sec:S1,head:'Waiting for a connection'},`
Let's start at the bottom. TCP brings bytes from one computer to another. We bind to an address and a port, and wait. Then incoming gives us one connection after another, so that's a normal for loop.

Each connection is a stream. We can read from it: that's the request. And we can write to it: that's the response.`,(X,at)=>{
  const c=X.code(['let listener = TcpListener::bind("127.0.0.1:7878").unwrap();','','for stream in listener.incoming() {','    let stream = stream.unwrap();','','    handle_connection(stream);','}'],{y:230,size:42});c.hi(0,at('We bind to'),at('Then incoming'));c.hi([2,3,4,5,6],at('Then incoming'),at('Each connection'));c.mark(5,'stream',at('Each connection'),INF,'read');
  X.box(110,790,460,170,{a:at('TCP brings bytes'),name:'browser',mono:false,size:56});X.box(1350,790,460,170,{a:at('TCP brings bytes')+.2,name:'our server',mono:false,size:56,tone:'main'});X.arrow([590,840],[1330,840],{a:at('that\'s the request')-.2,tone:'sky'});X.text('request',760,775,{a:at('that\'s the request'),size:42,w:400,align:'center',tone:'sky'});X.arrow([1330,910],[590,910],{a:at('that\'s the response')-.2,tone:'read'});X.text('response',760,928,{a:at('that\'s the response'),size:42,w:400,align:'center',tone:'read'});
});
scene('request',{set:'pine',sec:S1,head:'A request is only text'},`
And what does a browser send? Plain text. These lines come from a real run. The first one counts most: the method, the path, and the version. Then there are headers, with more details. And an empty line says: that's all.

So we read line after line, until there's an empty one. take while does just that. You know it from the iterators in chapter thirteen.`,(X,at)=>{
  const c=X.code(['let buf_reader = BufReader::new(&stream);','let http_request: Vec<_> = buf_reader','    .lines()','    .map(|result| result.unwrap())','    .take_while(|line| !line.is_empty())','    .collect();'],{y:230,size:36});c.hi(2,at('So we read'),at('until there\'s'));c.hi(4,at('until there\'s'),INF,'read');
  const t=X.term(['GET / HTTP/1.1','Host: 127.0.0.1:7878','User-Agent: curl/8.5.0','Accept: */*',' '],{y:624,size:36,w:960,a:at('Plain text'),step:.12});t.hi(0,at('The first one counts'),at('Then there are'));t.hi([1,2,3],at('Then there are'),at('And an empty line'),'main');t.hi(4,at('And an empty line'),INF,'read');[['GET','the method'],['/','the path'],['HTTP/1.1','the version']].forEach(([n,s],i)=>X.box(1100,[644,758,872][i],710,100,{a:[at('the method, the'),at('the path, and'),at('and the version')][i],name:n,sub:s,size:44,ss:34,tone:['main','sky','second'][i]}));
});
scene('respond',{set:'pine',sec:S1,head:'So is the answer'},`
The answer is text as well. A status line, headers, an empty line, and then the page.

If somebody asks for the start page, we say two hundred, OK, and send our file. For everything else, there's four oh four. Both sides give back a pair, and the let takes it apart. That's a pattern, from chapter nineteen.`,(X,at)=>{
  const k=at('If somebody asks');const c=X.code(['let (status_line, filename) = if request_line == "GET / HTTP/1.1" {','    ("HTTP/1.1 200 OK", "hello.html")','} else {','    ("HTTP/1.1 404 NOT FOUND", "404.html")','};'],{y:230,size:38,a:k-.5});c.hi(1,at('we say two hundred'),at('For everything else'),'read');c.hi(3,at('For everything else'),at('Both sides'),'accent');c.mark(0,'(status_line, filename)',at('and the let takes'),INF);
  const t=X.term(['HTTP/1.1 200 OK','Content-Length: 176','','<!DOCTYPE html>','<html lang="en">'],{y:616,size:38,w:760,a:.8,step:.1});t.hi(0,at('A status line'),at('headers, an'));t.hi(1,at('headers, an'),at('an empty line, and'));t.hi(2,at('an empty line, and'),at('and then the page'));t.hi([3,4],at('and then the page'),k,'read');
  page(X,900,640,440,'Hello!','Hi from Rust',at('and send our file'));page(X,1370,640,440,'Oops!','404 NOT FOUND',at('there\'s four oh four'));
});
scene('slow',{set:'pine',sec:S1,head:'Everybody has to wait'},`
That's a web server, in about forty lines. But it can only do one thing at a time.

To show that, the book adds a page that sleeps for five seconds. Somebody opens it. And right after that, you ask for the start page. Now you wait, until the other one is done. We've measured it: four point seven seconds, for a page that needs less than one thousandth of a second.`,(X,at)=>{
  const o=at('Somebody opens it'),m=at('And right after that'),d=at('until the other'),k=at('To show that');X.code(['for stream in listener.incoming() {','    let stream = stream.unwrap();','    handle_connection(stream);','}'],{y:230,size:48,a:.5,b:k-.1}).hi(2,at('But it can only'),k-.1,'accent');X.code(['"GET /sleep HTTP/1.1" => {','    thread::sleep(Duration::from_secs(5));','    ("HTTP/1.1 200 OK", "hello.html")','}'],{y:230,size:44,a:k});
  X.text('/sleep',110,630,{a:o,size:46,mono:true,w:220});X.bar(340,618,1200,84,'sleeps for 5 seconds',{a:o+.2,d:d-o,tone:'accent',size:42});X.text('/',110,760,{a:m,size:46,mono:true,w:220});X.bar(420,748,1120,84,'waits',{a:m+.2,d:d-m,tone:'sky',size:42});X.bar(1548,748,24,84,'',{a:d+.2,d:.2,tone:'read'});X.text('4.7 s',1590,762,{a:at('four point seven'),size:58,bold:600,w:220,tone:'read'});
});
scene('spawn',{set:'plum',sec:S2,head:'A thread for each one?'},`
The quick fix is a new thread for each connection. That works. But what if ten million requests come in? Then you get ten million threads, and the server goes down.

So the book does it like a kitchen in a restaurant. There are four cooks. An order comes in, and one of them takes it. When it's done, they wait for the next one. That's called a thread pool.`,(X,at)=>{
  const k=at('So the book does');X.code(['for stream in listener.incoming() {','    let stream = stream.unwrap();','','    thread::spawn(|| {','        handle_connection(stream);','    });','}'],{y:230,size:46,b:k-.1}).mark(3,'thread::spawn',at('a new thread for'),k-.1);X.box(110,810,900,130,{a:at('Then you get'),b:k-.1,name:'10,000,000 threads',size:60,tone:'accent'});
  X.box(110,470,400,170,{a:k+.6,name:'orders',mono:false,size:56,tone:'second'});for(let i=0;i<4;i++)X.box(1290,240+i*190,520,160,{a:at('There are four')+i*.15,name:`cook ${i}`,mono:false,size:52});
  const o=at('An order comes'),t=at('and one of them'),w=at('When it\'s done');X.cell('order',200,96,[[o,{x:560,y:507}],[t,{x:1080,y:462},.7],[w,{x:1080,y:462,o:0},.4]],{size:44,tone:'main'});X.box(1290,430,520,160,{a:t+.6,b:w,name:'cook 1',sub:'is busy',mono:false,size:52,ss:40,tone:'main'});X.cell('order',200,96,[[w+.5,{x:560,y:507}],[w+1.1,{x:1080,y:272},.7]],{size:44,tone:'main'});
});
scene('wish',{set:'plum',sec:S2,head:'Let the compiler tell you'},`
Before we build it, we write down how we'd like to use it. A pool with four threads, and a method named execute. That can't compile yet. And that's the trick: each error tells us what comes next.

There's no type ThreadPool. All right, here's one. There's no function new. Then there's no method execute. The book calls it compiler driven development. You can work like that, too.`,(X,at)=>{
  const c=X.code(['let pool = ThreadPool::new(4);','','for stream in listener.incoming() {','    let stream = stream.unwrap();','    pool.execute(|| {','        handle_connection(stream);','    });','}'],{y:230,size:36});c.mark(0,'ThreadPool::new(4)',at('A pool with four'),at('There\'s no type'));c.mark(4,'execute',at('and a method named'),at('There\'s no type'));c.mark(0,'ThreadPool',at('There\'s no type'),at('There\'s no function'),'accent');c.mark(0,'new',at('There\'s no function'),at('Then there\'s no'),'accent');c.mark(4,'execute',at('Then there\'s no'),INF,'accent');
  X.err(['error[E0433]: cannot find type `ThreadPool` in this scope'],{y:732,size:36,a:at('There\'s no type')});X.err(['error[E0599]: no associated function or constant named `new` found …'],{y:836,size:36,a:at('There\'s no function')});X.err(['error[E0599]: no method named `execute` found …'],{y:940,size:36,a:at('Then there\'s no')});X.code(['pub struct ThreadPool;'],{x:1130,y:230,size:42,a:at('All right, here')});
});
scene('execute',{set:'plum',sec:S2,head:'Now you can read this'},`
So what goes into execute? A closure. And look at what we ask of it. FnOnce: each job runs one time. Send: it goes to another thread. And static: nobody knows when it runs, so it can't borrow something that may be gone by then.

It's the same list as in thread spawn. And now, you can read every word of it.

Each closure has its own type, so it goes into a box. That's our job type.`.replace('FnOnce','{FnOnce|F N once}'),(X,at)=>{
  const c=X.code(['pub fn execute<F>(&self, f: F)','where','    F: FnOnce() + Send + \'static,','{','    let job = Box::new(f);','','    self.sender.send(job).unwrap();','}'],{y:230,size:42});[['FnOnce()','FnOnce: each'],['Send','Send: it goes'],['\'static','And static']].forEach(([n,t],i)=>c.mark(2,n,at(t),at('It\'s the same'),['main','sky','read'][i]));c.hi(2,at('It\'s the same'),at('Each closure'));c.hi(4,at('so it goes into'),INF);
  [['runs one time','FnOnce: each','main'],['goes to another thread','Send: it goes','sky'],['borrows nothing short-lived','And static','read']].forEach(([n,t,o],i)=>X.box(1140,240+i*140,670,120,{a:at(t),name:n,mono:false,size:46,tone:o}));
  X.code(['type Job = Box<dyn FnOnce() + Send + \'static>;'],{y:812,size:50,a:at('That\'s our job')-.3});
});
scene('channel',{set:'plum',sec:S2,head:'Four workers, one receiver'},`
How does a job get to a thread that's already running? Through a channel. The pool keeps the sender. The workers get the receiver. But there's only one receiver, and there are four workers.

So the first try fails. Use of moved value: receiver. The first worker has taken it.

You know the answer, from chapter sixteen. Several owners: that's {Arc|arc}. One at a time: that's Mutex. Each worker gets a clone of the {Arc|arc}, and they all share one receiver.`,(X,at)=>{
  const f=at('You know the answer'),e=at('So the first try');const c=X.code(['let (sender, receiver) = mpsc::channel();','','for id in 0..size {','    workers.push(Worker::new(id, receiver));','}'],{y:230,size:38,w:1360});c.hi(0,at('Through a channel'),at('The pool keeps'));c.mark(3,'receiver',e,f,'accent');c.sub(1,at('Several owners'),'let receiver = Arc::new(Mutex::new(receiver));');c.mark(1,'Arc::new',at('Several owners')+.4,INF,'read');c.mark(1,'Mutex::new',at('One at a time'),INF);c.sub(3,at('Each worker gets'),'    workers.push(Worker::new(id, Arc::clone(&receiver)));');c.mark(3,'Arc::clone(&receiver)',at('Each worker gets')+.4,INF,'read');
  X.err(['error[E0382]: use of moved value: `receiver`'],{y:590,size:42,a:at('Use of moved value'),b:f});
  const dy=X.up?150:0;X.box(110,800+dy,330,150,{a:at('The pool keeps')-.4,name:'pool',sub:'sender',mono:false,size:50,ss:40,tone:'main'});X.arrow([460,875+dy],[700,875+dy],{a:at('The pool keeps'),tone:'main'});X.zone(710,790+dy,330,170,'channel',at('Through a channel'));X.cell('job',120,76,[[at('The pool keeps')+.6,{x:470,y:838+dy}],[at('The pool keeps')+.9,{x:815,y:846+dy},.7]],{size:40,tone:'main'});
  for(let i=0;i<4;i++){X.box(1330,596+dy+i*108,480,94,{a:at('and there are four')+i*.1,name:`worker ${i}`,mono:false,size:44});X.arrow([1050,875+dy],[1320,643+dy+i*108],{a:at('and they all share')+i*.12,tone:'read'})}X.box(1330,596+dy,480,94,{a:at('The first worker has'),b:f,name:'worker 0: has it',mono:false,size:44,tone:'accent'});X.box(720,596,480,130,{a:at('and they all share'),name:'Arc<Mutex<…>>',size:48,tone:'read'});
});
scene('worker',{set:'plum',sec:S2,head:'What a worker does all day'},`
And this is what each worker does, all day long. Take the lock. Wait for a job. Run it. And again from the start.

Look at this one line. The lock is taken there, and at the semicolon, it's gone again. So while one worker is busy, another one can get the next job.

Now the slow page keeps one worker busy, and the other three go on. We've measured it again, and the start page comes back right away.`,(X,at)=>{
  const c=X.code(['let thread = thread::spawn(move || {','    loop {','        let job = receiver.lock().unwrap().recv().unwrap();','','        println!("Worker {id} got a job; executing.");','','        job();','    }','});'],{y:230,size:40});c.mark(2,'lock()',at('Take the lock'),at('Look at this one'));c.mark(2,'recv()',at('Wait for a job'),at('Look at this one'),'read');c.hi(6,at('Run it'),at('And again'));c.hi(2,at('Look at this one'),at('Now the slow'));
  X.text('/sleep',110,856,{a:at('Now the slow'),size:42,mono:true,w:200});X.bar(300,848,1200,70,'worker 0 sleeps for 5 seconds',{a:at('Now the slow')+.2,d:3,tone:'accent',size:38});X.text('/',110,944,{a:at('and the other three'),size:42,mono:true,w:200});X.bar(380,936,24,70,'',{a:at('and the start page'),d:.2,tone:'read'});X.text('worker 1: 0.6 ms',430,942,{a:at('and the start page')+.3,size:46,bold:600,w:700,tone:'read'});
});
scene('quiz',{set:'cobalt',sec:S2,head:'Why does everybody wait again?'},`
Your turn. This looks nicer, doesn't it? while let, Ok of job. It compiles, and it runs. But now, the slow page blocks everybody again. Why? [6]

It's the lock. In a while let, what you make in the first line lives until the end of the block. So this worker holds the lock, while it runs the job. And the others can't even ask for one.

With let, the lock was gone at the semicolon. The compiler gives no warning here. So when you see a lock in a while let, or in a match, look twice.`,(X,at)=>{
  const y=at('It\'s the lock'),k=at('With let, the lock');const c=X.code(['while let Ok(job) = receiver.lock().unwrap().recv() {','    println!("Worker {id} got a job; executing.");','','    job();','}'],{y:230,size:48});c.hi(0,at('while let, Ok'),at('It compiles, and'));X.think(at('Why?'),y-.2,955);c.mark(0,'receiver.lock()',y,INF,'accent');c.hi([0,1,2,3,4],at('lives until the end'),k,'accent');
  X.bar(110,650,1240,84,'holds the lock',{a:at('So this worker holds'),b:k-.1,d:1.4,tone:'accent',size:44});X.text('worker 0',1380,664,{a:at('So this worker holds'),b:k-.1,size:46,w:420});X.bar(110,760,1240,84,'wait',{a:at('And the others'),b:k-.1,d:1.2,tone:'sky',size:44});X.text('workers 1, 2, 3',1380,774,{a:at('And the others'),b:k-.1,size:46,w:420});
  const d=X.code(['let job = receiver.lock().unwrap().recv().unwrap();'],{y:660,size:48,a:k});d.mark(0,';',at('at the semicolon'),INF,'read');X.text('A lock in the first line of while let or match? Look twice.',110,850,{a:at('So when you see'),size:52,w:1700,bold:600,tone:'lamp'});
});
scene('stop',{set:'cobalt',sec:S3,head:'Finish first, then go'},`
One thing is left. When you press control C, the program is gone at once, even in the middle of an answer. We'd like to finish first.

The right place for that is Drop. When the pool goes away, it waits for each of its threads, with join. drain takes the workers out of the vector, because join wants to own them.

But this never ends. The workers sit in an endless loop, and wait for the next job. So join waits forever.`,(X,at)=>{
  const d=at('The right place');X.box(110,250,330,150,{a:.6,b:d-.1,name:'Ctrl C',size:58,tone:'main'});X.arrow([460,325],[590,325],{a:at('the program is gone')-.3,b:d-.1,d:.4,tone:'main'});X.box(610,250,900,150,{a:at('the program is gone'),b:d-.1,name:'HTTP/1.1 200 OK … Hel',size:56,tone:'accent'});const c=X.code(['impl Drop for ThreadPool {','    fn drop(&mut self) {','        for worker in self.workers.drain(..) {','            println!("Shutting down worker {}", worker.id);','','            worker.thread.join().unwrap();','        }','    }','}'],{y:230,size:38,a:d-.2});c.hi(5,at('it waits for each'),at('drain takes'));c.mark(2,'drain(..)',at('drain takes'),at('But this never'));c.hi(5,at('But this never'),INF,'accent');
  X.term(['Shutting down.','Shutting down worker 0'],{y:816,size:38,w:760,a:at('But this never'),step:.5});X.box(890,868,560,110,{a:at('So join waits'),name:'… and nothing more',mono:false,size:46,tone:'accent'});
});
scene('stop2',{set:'cobalt',sec:S3,head:'Close the channel, then wait'},`
So what could end the loop? The channel. When the last sender is gone, recv gives us an error. That's our signal.

So first, we drop the sender. It sits in an Option, and take gets it out. After that, we wait for the threads.

And the worker looks at what it gets. Ok: that's a job, so run it. An error: that's the end, so break.`.replace('recv','{recv|receive}'),(X,at)=>{
  const c=X.code(['fn drop(&mut self) {','    drop(self.sender.take());','','    for worker in self.workers.drain(..) {','        worker.thread.join().unwrap();','    }','}'],{y:230,size:34,w:930});c.hi(1,at('So first, we drop'),at('After that, we wait'));c.hi([3,4,5],at('After that, we wait'),at('And the worker looks'));
  const d=X.code(['loop {','    let message = receiver.lock()','        .unwrap().recv();','','    match message {','        Ok(job) => job(),','        Err(_) => break,','    }','}'],{x:1056,y:230,size:34,w:754,a:at('And the worker looks')-.3});d.hi(5,at('Ok: that\'s a job'),at('An error: that'),'read');d.hi(6,at('An error: that'),INF,'accent');
  X.box(110,790,400,150,{a:.6,name:'sender',size:50,tone:'main'});X.box(110,790,400,150,{a:at('So first, we drop')+.4,name:'dropped',mono:false,size:50,tone:'accent'});X.arrow([530,865],[770,865],{a:.8,b:at('So first, we drop')+.4,tone:'main'});X.zone(790,780,400,170,'channel',.6);X.arrow([1210,865],[1440,865],{a:at('When the last sender'),tone:'accent'});X.box(1450,790,360,150,{a:at('recv gives us'),name:'Err',sub:'the signal',size:54,ss:40,tone:'accent'});
});
scene('run',{set:'cobalt',sec:S3,head:'A real run'},`
Here's a real run. This server stops after two requests. The pool starts to shut down. And look: worker two gets its job after that. It still finishes it. Then everybody gets the signal, and one after the other, they go home.

That's what we call a graceful shutdown.`,(X,at)=>{
  const t=X.term(['Worker 1 got a job; executing.','Shutting down.','Shutting down worker 0','Worker 2 got a job; executing.','Worker 0 disconnected; shutting down.','Worker 1 disconnected; shutting down.','Worker 3 disconnected; shutting down.','Worker 2 disconnected; shutting down.','Shutting down worker 1','Shutting down worker 2','Shutting down worker 3'],{y:230,size:40,w:1080,a:.6,step:.12});t.hi([1,2],at('The pool starts'),at('And look'));t.hi(3,at('And look'),at('Then everybody'),'read');t.hi([4,5,6,7],at('Then everybody'),INF,'accent');
  X.box(1240,430,570,150,{a:at('worker two gets'),name:'worker 2',sub:'finishes its job first',mono:false,size:52,ss:40,tone:'read'});X.box(1240,610,570,150,{a:at('Then everybody'),name:'the signal',sub:'the sender is gone',mono:false,size:52,ss:40,tone:'accent'});
});
scene('boqloop',{set:'clay',sec:B,head:'boq has the same loop'},`
And now, look at boq. It has the same loop! Wait for a connection, and hand it on.

But there's no thread pool to write. tokio spawn starts a task, like in chapter seventeen, and tokio brings its own threads. The text of the request? A library named hyper takes care of that. And above it sits axum, with the routes. So everything that we've built here is still there. It just comes from someone else.`,(X,at)=>{
  const c=X.code(['loop {','    let (socket, _remote_addr) = tokio::select! {','         result = self.listener.accept() => result?,','         () = self.shutdown_rx.wait() => return Ok(()),','    };','    // …','    tokio::spawn(async move {','        // … hyper reads the request and calls the handler','    });','}'],{y:230,size:32,file:'boq/src/app_server.rs (shortened)'});c.hi(2,at('Wait for a connection'),at('But there\'s no'));c.hi([6,7,8],at('and hand it on'),at('The text of'));c.hi(7,at('The text of'),INF,'read');
  [['incoming()','accept().await','It has the same loop'],['pool.execute','tokio::spawn','tokio spawn starts'],['our lines()','hyper','A library named'],['if … == "GET /"','axum routes','And above it sits']].forEach(([l,r,t],i)=>{X.box(110+i*430,850,410,80,{a:at(t),name:l,size:36});X.box(110+i*430,940,410,80,{a:at(t)+.3,name:r,size:36,tone:'main'})});
});
scene('boqstop',{set:'clay',sec:B,head:'And it stops nicely, too'},`
And the end? In boq, control C flips a switch. It's a watch channel, with a single value in it: are we shutting down? At first, that's false.

So the loop waits for two things at once: the next connection, or the switch. And each open connection does the same. When the switch flips, the loop takes no new ones. And an open connection finishes its answer, and closes.

It's the same idea as in our pool: first you say that it's over, and then you let the work end.`,(X,at)=>{
  const c=X.code(['let (tx, rx) = watch::channel(false);'],{y:230,size:42,file:'boq/src/shutdown.rs',a:.6});c.mark(0,'false',at('At first, that'),at('So the loop waits'));
  const d=X.code(['() = self.shutdown_rx.wait() => return Ok(()),'],{y:430,size:42,file:'boq/src/app_server.rs, in the loop',a:at('So the loop waits')});d.hi(0,at('the loop takes no'),at('And an open'),'accent');const e=X.code(['() = shutdown_rx.wait() => {','    conn.as_mut().graceful_shutdown();','    conn.await','}'],{y:630,size:42,file:'boq/src/app_server.rs, in each connection',a:at('And each open')});e.hi([1,2],at('And an open'),INF,'read');
  X.box(1400,240,410,130,{a:at('are we shutting')-.2,name:'false',size:58,tone:'second'});X.box(1400,240,410,130,{a:at('When the switch flips'),name:'true',size:58,tone:'accent'});
});
scene('recap',{set:'pine',sec:'Chapter 21',head:'What to remember',tail:1.2},`
That's chapter twenty one. A request is only text, and so is the answer.

A thread pool is a few threads, a channel, and a Mutex around the receiver.

A lock lives as long as its guard. So look at where that ends.

To stop nicely, close the channel, and wait for the threads.

And that's the whole book! You've come from one string on the heap to a web server that cleans up after itself. The best next step is to read some real code. So go and open boq. You can read it now.`,(X,at)=>{
  X.recap(['A request is only text, and so is the answer.','A thread pool: a few threads, a channel, and a Mutex.','A lock lives as long as its guard. Look at where that ends.','To stop nicely, close the channel, and wait for the threads.'],[at('A request is only'),at('A thread pool is'),at('A lock lives as'),at('To stop nicely')]);X.box(110,900,1700,110,{a:at('And that\'s the whole'),name:'That’s the whole book. Now go and read some boq.',mono:false,size:54,tone:'read'});
});
})();
