(()=>{
chapter({num:7,title:'Packages, crates, and modules'});
const S71='7.1  Packages and crates',S72='7.2  Modules',S73='7.3  Paths and privacy',S74='7.4  The use keyword',S75='7.5  Modules in files';
// a chip that says private, then pub
const chip=(X,x,y,a,pub,b)=>{X.box(x,y,170,62,{a,b:pub??b,name:'private',size:34,mono:false,tone:'accent'});if(pub!=null)X.box(x,y,170,62,{a:pub,b,name:'pub',size:36,tone:'read'})};
const room=(X,x,y,w,hh,name,a,b)=>{const e=h('div','',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:30px;background:rgba(18,19,58,.42);border:5px solid rgba(255,255,255,.42)`);e.append(h('div','mono','position:absolute;left:28px;top:16px;font-size:38px;color:#fff',name));X.add(e);return X.fade(e,a,b)};
const line=(X,p,q,a,b)=>X.arrow(p,q,{a,b,vert:true,head:false,wd:6,d:.4});
scene('open',{set:'cobalt',tail:.4},`
Chapter seven is about keeping a growing project tidy.

There are four things to learn: packages, crates, modules, and paths. And two keywords you'll meet in every file: pub, and use.`,(X,at)=>{
  X.title('7','Packages, crates, and modules','The Rust Book, Brown University edition');
  [['package','packages'],['crate','crates'],['module','modules'],['path','and paths'],['pub','pub, and'],['use','and use']].forEach(([n,w],i)=>X.box(110+i*287,820,265,110,{a:at(w),name:n,size:46,tone:i>3?'main':null}));
});
scene('pkg',{set:'cobalt',sec:S71,head:'A package holds crates'},`
A crate is what the compiler builds in one go. There are two kinds. A binary crate is a program you can run, so it has a main function. A library crate has no main. It's code for other projects to use.

A package is a folder with a {Cargo.toml|cargo dot toml} file, and at least one crate. Cargo finds the crates by file name. {main.rs|Main dot R S} is where a program starts. {lib.rs|Lib dot R S} is where a library starts. Those two are called crate roots. More programs can go in the bin folder, but a package has at most one library.`,(X,at)=>{
  X.box(1150,250,660,220,{a:at('There are two kinds'),name:'binary crate',sub:['a program you can run','has a main function'],size:52,ss:42,mono:false,tone:'main'});X.box(1150,560,660,220,{a:at('There are two kinds')+.4,name:'library crate',sub:['code for others to use','has no main'],size:52,ss:42,mono:false,tone:'read'});
  X.zone(110,240,680,620,'restaurant, a package',at('A package is a folder'));
  const f=(n,y,a,t)=>X.box(150,y,600,100,{a,name:n,size:44,tone:t});f('Cargo.toml',320,at('Cargo.toml'));f('src/main.rs',450,at('main.rs'));f('src/lib.rs',580,at('lib.rs'));f('src/bin/report.rs',710,at('More programs'));
  X.arrow([775,500],[1130,360],{a:at('is where a program')});X.arrow([775,630],[1130,670],{a:at('is where a library')});X.arrow([775,760],[1130,420],{a:at('in the bin folder')});
  X.text('as many as you like',1150,480,{a:at('More programs'),size:40,bold:400,w:660,align:'center'});X.text('at most one',1150,790,{a:at('at most one'),size:40,bold:400,w:660,align:'center'});
});
const treeAt=(X,a,b)=>{ // a: times for crate, front, hosting, serving, fns
  X.box(1335,240,200,82,{a:a[0],b,name:'crate',size:42,tone:'main'});X.box(1235,392,400,82,{a:a[1],b,name:'front_of_house',size:42});X.box(1050,544,300,82,{a:a[2],b,name:'hosting',size:42});X.box(1510,544,300,82,{a:a[3],b,name:'serving',size:42});
  line(X,[1435,335],[1435,386],a[1],b);line(X,[1380,486],[1210,538],a[2],b);line(X,[1490,486],[1660,538],a[3],b);
  [['add_to_waitlist',1050,a[4]],['seat_at_table',1050,a[4]+.2]].forEach(([n,x,t],i)=>X.box(x-20,680+i*96,370,76,{a:t,b,name:n,size:36,tone:'read'}));[['take_order',a[4]+.4],['serve_order',a[4]+.6],['take_payment',a[4]+.8]].forEach(([n,t],i)=>X.box(1500,680+i*96,320,76,{a:t,b,name:n,size:36,tone:'read'}));line(X,[1200,638],[1200,676],a[4],b);line(X,[1660,638],[1660,676],a[4]+.4,b)};
scene('tree',{set:'plum',sec:S72,head:'Modules group code into a tree'},`
Inside a crate, you group code with modules. The book uses a restaurant as its example. Front of house is a module. Inside it are two more, hosting and serving. And those hold the functions.

So modules form a tree. The very top of that tree is always called crate. If that makes you think of folders and files on a disk, you've got the right idea.`,(X,at)=>{
  const c=X.code(`
mod front_of_house {
    mod hosting {
        fn add_to_waitlist() {}
        fn seat_at_table() {}
    }

    mod serving {
        fn take_order() {}
        fn serve_order() {}
        fn take_payment() {}
    }
}`,{y:228,size:37,file:'src/lib.rs',b:X.up?at('So modules')-.2:undefined});c.hi(0,at('Front of house'),at('Inside it'));c.hi([1,6],at('Inside it'),at('And those hold'));c.hi([2,3,7,8,9],at('And those hold'),at('So modules'),'read');
  const s=at('So modules');treeAt(X,[at('The very top'),s,s+.35,s+.55,s+.9]);
});
scene('paths',{set:'pine',sec:S73,head:'A path says where something is'},`
To use something in the tree, you write its path. The names are joined with double colons. An absolute path starts at the top, with crate. A relative path starts from the module you're in.

It's just like paths in a terminal. Crate is the leading slash. A plain name is a folder right here. And super is dot dot, one level up. The book prefers absolute paths. They keep working when you move the calling code somewhere else.`,(X,at)=>{
  const c=X.code(`
pub fn eat_at_restaurant() {
    // absolute
    crate::front_of_house::hosting::add_to_waitlist();

    // relative
    front_of_house::hosting::add_to_waitlist();
}`,{y:225,size:40});c.mark(2,'::hosting::',at('double colons'),at('An absolute'));c.hi([1,2],at('An absolute path'),at('A relative path'));c.mark(2,'crate',at('with crate'),at('A relative path'));c.hi([4,5],at('A relative path'),at('It\'s just like'),'read');c.hi([1,2],at('prefers absolute'));
  const r=(i,a,p,q,s)=>{const y=738+i*92;X.box(110,y,400,80,{a,name:p,size:42,tone:'main'});X.arrow([530,y+40],[640,y+40],{a:a+.15,d:.3});X.box(660,y,400,80,{a:a+.2,name:q,size:42});X.text(s,1100,y+12,{a:a+.3,size:42,bold:400,w:720})};
  r(0,at('Crate is the'),'crate::','/','from the top');r(1,at('A plain name'),'hosting::','hosting/','from right here');r(2,at('And super is'),'super::','../','from one level up');
});
scene('priv',{set:'pine',sec:S73,head:'Everything starts out private'},`
Will that call compile? Not yet. The module hosting is private. In Rust, whatever sits inside a module is hidden from the code outside it, unless you say otherwise.

So we write pub in front of hosting. And we get a new error. Now the function is private. Pub on a module only opens the door to the room. Every thing in the room needs its own pub.

Add the second one, and it compiles.`,(X,at)=>{
  const p1=at('So we write pub'),p2=at('Add the second');
  const c=X.code(`
mod front_of_house {
    mod hosting {
        fn add_to_waitlist() {}
    }
}

pub fn eat_at_restaurant() {
    crate::front_of_house::hosting::add_to_waitlist();
}`,{y:230,size:34});c.hi(1,at('The module hosting'),p1,'accent');c.sub(1,p1+.2,'    pub mod hosting {');c.hi(1,p1+.2,at('Now the function'),'read');c.hi(2,at('Now the function'),p2,'accent');c.sub(2,p2+.2,'        pub fn add_to_waitlist() {}');c.hi(2,p2+.2,INF,'read');
  room(X,1312,240,498,400,'hosting',.5);X.box(1350,400,420,110,{a:.7,name:'add_to_waitlist',size:40,tone:'second'});chip(X,1610,262,at('The module hosting'),p1+.2);chip(X,1475,540,at('Now the function'),p2+.2);
  X.err(['error[E0603]: module `hosting` is private'],{y:800,a:at('Not yet.'),b:p1});X.err(['error[E0603]: function `add_to_waitlist` is private'],{y:800,a:at('And we get a new'),b:p2});X.verdict(true,'Compiles. Two doors, two pubs.',110,810,{a:at('and it compiles')});
});
scene('up',{set:'pine',sec:S73,head:'Children can see out, parents can’t see in'},`
Privacy only works in one direction. A child module can use everything in the modules around it, private or not. The book compares it to a back office. The customers can't see what goes on in there. But the manager in the office can see the whole restaurant.

Here's an example. The kitchen fixes a wrong order, and then calls deliver order, one level up, with super. Deliver order isn't public. And it doesn't have to be.`,(X,at)=>{
  const c=X.code(`
fn deliver_order() {}

mod back_of_house {
    fn fix_incorrect_order() {
        cook_order();
        super::deliver_order();
    }

    fn cook_order() {}
}`,{y:230,size:44});c.hi(3,at('The kitchen fixes'),at('and then calls'));c.hi(5,at('and then calls'),INF,'read');c.mark(5,'super::',at('with super'));c.hi(0,at('one level up'),INF,'read');
  room(X,1030,240,780,560,'crate',.5);X.box(1070,330,430,90,{a:.6,name:'deliver_order',size:42,tone:'second'});room(X,1070,490,700,270,'back_of_house',.7);X.box(1110,600,500,90,{a:.9,name:'fix_incorrect_order',size:40,tone:'second'});
  X.arrow([1445,592],[1445,436],{a:at('can use everything'),vert:true,tone:'read',wd:12});X.text('allowed',1200,432,{a:at('can use everything')+.3,size:40,tone:'read',w:215,align:'right'});X.arrow([1565,380],[1565,584],{a:at('The customers can\'t'),vert:true,tone:'accent',wd:12,dead:0});X.text('not allowed',1592,434,{a:at('The customers can\'t')+.2,size:36,tone:'accent',w:215});
});
scene('fields',{set:'pine',sec:S73,head:'A public struct keeps its fields private'},`
Structs have one more layer. This struct is public, but each field is private until you mark it. The guest may choose the toast. The fruit is up to the chef.

So we can change the toast, but not the fruit. And because one field is hidden, code outside can't build a Breakfast by hand either. It has to call a function like summer.

Enums are simpler. One pub on the enum makes all of its variants public.`,(X,at)=>{
  const z=at('Enums are simpler')-.2;
  const c=X.code(`
mod back_of_house {
    pub struct Breakfast {
        pub toast: String,
        seasonal_fruit: String,
    }

    impl Breakfast {
        pub fn summer(toast: &str) -> Breakfast { … }
    }
}`,{y:228,size:32,b:z});c.hi(1,at('This struct is public'),at('but each field'));c.hi([2,3],at('but each field'),at('The guest may'));c.hi(2,at('The guest may'),at('The fruit is up'),'read');c.hi(3,at('The fruit is up'),at('So we can'),'accent');c.hi(7,at('like summer'),INF,'read');
  const d=X.code(['let mut meal = back_of_house::Breakfast::summer("Rye");','meal.toast = String::from("Wheat");','meal.seasonal_fruit = String::from("plums");'],{y:785,size:34,a:at('So we can')-.2,b:z});d.hi(1,at('change the toast'),at('but not the fruit'),'read');d.hi(2,at('but not the fruit'),at('And because one'),'accent');d.hi(0,at('It has to call'),INF,'read');
  X.err(['error[E0616]: field','`seasonal_fruit` of struct','`Breakfast` is private'],{x:1236,y:330,a:at('but not the fruit')+.3,b:z,size:32});
  const e=X.code(`
pub enum Appetizer {
    Soup,
    Salad,
}`,{y:300,size:56,a:z+.3});e.mark(0,'pub',at('One pub'));e.hi([1,2],at('makes all of its'),INF,'read');X.verdict(true,'Soup and Salad are public too',110,760,{a:at('makes all of its')+.3});
});
scene('quiz',{set:'pine',sec:S73,head:'Which line fails?'},`
Your turn. One of these two lines in main doesn't compile. Which one? [4]

It's the second. Main is outside of shop, so it can't call the private function restock. The first line is fine, even though it ends up calling the very same function. Close shop lives inside of shop, so it may use everything in there.`,(X,at)=>{
  const c=X.code(`
mod shop {
    fn restock() {}
    pub mod evening {
        pub fn close_shop() {
            super::restock();
        }
    }
}

fn main() {
    shop::evening::close_shop();
    shop::restock();
}`,{y:228,size:34});c.hi([10,11],at('One of these'),at('It\'s the second'));X.think(at('Which one?'),at('It\'s the second')-.2,962);
  c.hi(11,at('It\'s the second'),INF,'accent');c.hi(1,at('the private function'),INF,'accent');c.hi(10,at('The first line'),INF,'read');c.hi(4,at('Close shop lives'),INF,'read');
  X.err(['error[E0603]: function','`restock` is private'],{x:1010,y:640,a:at('It\'s the second')+.3});X.verdict(true,'evening is inside shop',1010,330,{a:at('Close shop lives')});
});
scene('use',{set:'clay',sec:S74,head:'use makes a shortcut'},`
Long paths get tiring. Use makes a shortcut. After this line, you can just say hosting.

A shortcut only counts in the module where you wrote it. Move the function into a module of its own, and the shortcut doesn't reach it. So the use line has to move along with it.`,(X,at)=>{
  const m=at('Move the function'),f=at('So the use line');
  const c=X.code(['use crate::front_of_house::hosting;','','','pub fn eat_at_restaurant() {','    hosting::add_to_waitlist();','}','',''],{y:230,size:46,w:1180});c.hi(0,at('Use makes a shortcut'),at('After this line'));c.mark(0,'hosting',at('After this line'),m);c.mark(4,'hosting',at('you can just'),m);c.hi(0,at('A shortcut only'),m);
  c.sub(2,m+.1,'mod customer {');c.sub(3,m+.1,'    pub fn eat_at_restaurant() {');c.sub(4,m+.1,'        hosting::add_to_waitlist();');c.sub(5,m+.1,'    }');c.sub(6,m+.1,'}');c.hi(4,at('and the shortcut'),f,'accent');
  c.sub(0,f+.2,' ');c.sub(3,f+.2,'    use crate::front_of_house::hosting;');c.sub(4,f+.2,'    pub fn eat_at_restaurant() {');c.sub(5,f+.2,'        hosting::add_to_waitlist();');c.sub(6,f+.2,'    }');c.sub(7,f+.2,'}');c.hi(3,f+.2,INF,'read');
  X.err(['error[E0433]: cannot find module or crate `hosting` in this scope'],{y:870,a:at('and the shortcut'),b:f});X.verdict(true,'Compiles again',110,880,{a:at('has to move along')});
});
scene('habit',{set:'clay',sec:S74,head:'How people usually write use'},`
There are some habits you'll see in most Rust code. For a function, bring in the module it lives in. Then the call shows that the function comes from somewhere else. For a type, like HashMap, bring in the type itself.

If two names clash, give one of them another name, with as. Braces put several names on one line. A star brings in everything that's public. Use it sparingly, because then it's hard to tell where a name came from.`,(X,at)=>{
  const L=[['use crate::front_of_house::hosting;','a function: bring in its module','For a function'],['use std::collections::HashMap;','a type: bring in the type itself','For a type'],['use std::io::Result as IoResult;','two names clash: rename one','If two names'],['use std::{cmp::Ordering, io};','several names on one line','Braces put'],['use std::collections::*;','everything public: use sparingly','A star brings']];
  L.forEach(([s,n,w],i)=>{const y=232+i*152,a=at(w);const c=X.code([s],{y,size:42,a});c.hi(0,a,i<4?at(L[i+1][2]):INF);X.text(n,1100,y+32,{a:a+.2,size:42,w:730,tone:'lamp'})});
});
scene('reexport',{set:'clay',sec:S74,head:'pub use, and code from other people'},`
A name you bring in with use stays private to your module. Write pub use, and others can reach it through your module too. So the inside of your library can be arranged one way, while the outside sees a shorter path.

Code from other people uses the same paths. You list the package in {Cargo.toml|cargo dot toml}. After that, its name is the start of the path. The standard library is an outside crate as well. It's called {std|S T D}, and you don't have to list it.`,(X,at)=>{
  const z=at('Code from other')-.2;
  const c=X.code(['use crate::front_of_house::hosting;'],{y:240,size:48,b:z});c.sub(0,at('Write pub use'),'pub use crate::front_of_house::hosting;');c.hi(0,at('Write pub use'),INF,'read');c.box.style.width='1240px';
  X.text('Inside your library',110,440,{a:at('So the inside'),b:z,size:42,tone:'lamp'});X.code(['restaurant::front_of_house::hosting::add_to_waitlist()'],{y:500,size:42,a:at('So the inside'),b:z});X.text('What others write',110,680,{a:at('while the outside'),b:z,size:42,tone:'lamp'});X.code(['restaurant::hosting::add_to_waitlist()'],{y:740,size:42,a:at('while the outside'),b:z}).hi(0,at('a shorter path'),INF,'read');
  const d=X.code(['[dependencies]','rand = "0.8.5"'],{y:240,size:48,file:'Cargo.toml',a:z+.3});d.hi(1,at('You list'),at('After that'));const e=X.code(['use rand::Rng;','use std::collections::HashMap;'],{y:560,size:48,file:'src/main.rs',a:at('After that')-.2});e.mark(0,'rand',at('its name is'),at('The standard'));e.mark(1,'std',at('The standard'));X.text('ships with Rust, so it isn’t in Cargo.toml',1160,735,{a:at('and you don\'t have'),size:42,w:640,tone:'read'});
});
scene('files',{set:'cobalt',sec:S75,head:'A module can have its own file'},`
When a module gets long, move it into a file of its own. In the crate root, keep the line, mod front of house, but end it with a semicolon. Now Rust looks for a file with that name. A module inside of that one goes in a folder named after its parent.

There's a trap here. Mod is not an import. You write it once, to say: this file belongs to the project. Without that line, Rust never even reads the file. Everywhere else, you just use paths.`,(X,at)=>{
  const F=(y,file,s,a)=>X.code([s],{y,size:44,file,a});const A=F(232,'src/lib.rs','mod front_of_house;',at('In the crate root')),B=F(478,'src/front_of_house.rs','pub mod hosting;',at('Now Rust looks')),C=F(724,'src/front_of_house/hosting.rs','pub fn add_to_waitlist() {}',at('A module inside of'));
  A.mark(0,';',at('with a semicolon'),at('Now Rust'));A.mark(0,'front_of_house',at('Now Rust looks'),at('A module inside of'));B.mark(0,'hosting',at('A module inside of'),at('There\'s a trap'));
  X.arrow([420,A.b+8],[420,B.y-10],{a:at('Now Rust looks'),vert:true,tone:'main'});X.arrow([420,B.b+8],[420,C.y-10],{a:at('A module inside of'),vert:true,tone:'main'});
  X.box(1090,270,720,150,{a:at('Mod is not'),name:'mod',sub:'once: this file is part of the project',size:52,ss:40,tone:'main'});X.box(1090,480,720,150,{a:at('Everywhere else'),name:'use',sub:'anywhere: a short name for a path',size:52,ss:40,tone:'read'});
  X.text('Without a mod line,\nthe file is never compiled.',1090,690,{a:at('Without that line'),size:44,w:720,tone:'accent'});
});
scene('boq',{set:'cobalt',sec:'In Zulip’s boq',head:'Finding your way around a Rust project'},`
This tells you how to read a project you've never seen. Take boq, Zulip's new Rust server. Its {main.rs|main dot R S} opens with a list of mod lines, one for each file. That's the table of contents.

Then pick a file, and look for pub. The file {notice.rs|notice dot R S} has fourteen functions, and only one of them is public: process notice. So that's the way in. The other files can call only that one. Start reading there, and the other thirteen will make sense.

And in the use lines, a path that starts with crate is boq's own code. Any other name comes from outside.`,(X,at)=>{
  const c=X.code(['mod app_error;','mod app_server;','mod app_state;','mod auth;','…','mod notice;','mod queues;','…'],{y:230,size:40,file:'boq/src/main.rs',a:at('Take boq')});c.hi([0,1,2,3,5,6],at('one for each file'),at('Then pick'));c.hi(5,at('The file notice'),at('And in the use'));
  const g=at('has fourteen'),z=at('And in the use')-.2;X.text('notice.rs',760,236,{a:at('The file notice'),b:z,size:46,mono:true});for(let i=0;i<14;i++){const pub=i===13;X.box(760+(i%5)*212,320+Math.floor(i/5)*130,190,100,{a:g+i*.05,b:z,name:pub?'pub fn':'fn',size:37,tone:pub?'read':null})}
  X.code(['pub fn process_notice(state, notice)'],{x:760,y:760,size:44,a:at('process notice'),b:z}).hi(0,at('So that\'s the way in'),INF,'read');
  const u=X.code(['use anyhow::Result;','use std::collections::{HashMap, HashSet};','','use crate::app_state::AppState;','use crate::queues::{Client, QueueId, Queues, …};'],{x:680,y:230,size:36,file:'boq/src/notice.rs (some of its use lines)',a:z+.3});u.hi([3,4],at('a path that starts'),at('Any other name'),'read');u.hi([0,1],at('Any other name'),INF,'main');X.text('from outside',680,650,{a:at('Any other name'),size:46,tone:'main'});X.text('boq’s own code',1100,650,{a:at('a path that starts'),size:46,tone:'read'});
});
scene('recap',{set:'cobalt',sec:'Chapter 7',head:'What to remember',tail:.8},`
That's chapter seven. A package holds crates, and each crate is a tree of modules.

Everything is private until you write pub, on the module, and on the thing inside it.

Use makes a shortcut, only for the module it's written in.

And mod says that a file is part of the project. It isn't an import.`,(X,at)=>{
  X.recap(['A package holds crates. Each crate is a tree of modules.','Everything is private until you write pub, on every level.','use makes a shortcut, only for the module it’s written in.','mod says a file is part of the project. It isn’t an import.'],[at('A package holds'),at('Everything is private'),at('Use makes'),at('And mod says')]);
});
})();
