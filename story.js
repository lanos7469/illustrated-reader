/* Alice, classroom edition. All intervals are 1-based *source lines*.
   A short run of adjacent sentences shares a stage. The selected passage,
   dialogue attribution and state changes decide the subjects and framing. */
'use strict';
window.BookArt=(()=>{
const {units,chapters}=window.STORY;
const ranges=[
[1,'bank','一本没有图画也没有对话的书'],
[7,'daisy','要不要编个雏菊花环呢？'],
[10,'rush','一只粉眼睛的白兔跑了过去'],
[14,'late','“哎呀，我要迟到了！”'],
[17,'watch','从背心口袋里取出的怀表'],
[21,'chase','爱丽丝追着白兔跑过田野'],
[22,'hole','树篱下的大兔子洞'],
[25,'follow','一刻也没有犹豫'],
[28,'tunnel','通向地下的小路'],
[31,'fall','往下，往下，再往下'],
[39,'jar','橘子酱罐子竟然是空的'],
[45,'fall','怎么还没有落到底呢'],
[68,'fall','爱丽丝在半空中行了个屈膝礼'],
[70,'fall','也许有地方写着地名呢'],
[73,'sleepy','坠落时想起了小猫黛娜'],
[80,'sleepy','爱丽丝迷迷糊糊地念叨着'],
[85,'leaves','扑通一声落在枯叶堆上'],
[89,'passage','白兔又出现在暗道里'],
[95,'hall','长厅里的门都锁着'],
[104,'key','玻璃桌上的小金钥匙'],
[108,'lock','帘子后面藏着一扇小门'],
[113,'door','透过小门望见了花园'],
[125,'key','回到桌边寻找钥匙'],
[127,'bottle','小瓶上挂着“喝我”的标签'],
[157,'shrink','像望远镜一样缩小了'],
[170,'small','再也够不到金钥匙了'],
[176,'cry','坐在桌边哭了起来'],
[190,'cake','用葡萄干写的“吃我”'],
[213,'tall','“真是越来越奇怪了！”'],
[238,'giant','花园变得更加遥远了'],
[240,'tears','眼泪在地板上积成了水洼'],
[249,'gloves','带着白手套和扇子的兔子'],
[259,'fan','越扇越小的爱丽丝'],
[316,'small','钥匙还在桌上'],
[324,'splash','掉进自己的眼泪里'],
[340,'mouse','泪水潭里的小伙伴'],
[348,'mouse','“小老鼠，你知道怎么出去吗？”'],
[353,'mouse','小老鼠似乎眨了眨眼'],
[360,'mouse','爱丽丝用法语问起了猫'],
[361,'mouse','小老鼠吓得跳出了水面'],
[363,'mouse','对不起，我忘了你不喜欢猫'],
[367,'mouse','“换成你，你会喜欢猫吗？”'],
[371,'mouse','爱丽丝又说起了黛娜'],
[381,'mouse','小老鼠气得连尾巴尖都在发抖'],
[386,'mouse','这回爱丽丝说起了狗'],
[395,'mouse','小老鼠拼命游开了'],
[399,'mouse','“小老鼠，回来吧！”'],
[400,'mouse','小老鼠转身慢慢游了回来'],
[406,'flock','一起游向岸边'],
[411,'party','浑身湿透的伙伴们商量着对策'],
[470,'dodo','渡渡鸟提议赛跑'],
[484,'race','一场没有固定起点的赛跑'],
[497,'dodo','渡渡鸟的颁奖典礼'],
[538,'tail','老鼠又长又悲伤的故事'],
[578,'party','一提起黛娜'],
[603,'alone','独自留在河边'],
[614,'lost','白兔在找丢失的东西'],
[632,'house','跑到白兔家去取东西'],
[649,'drink','在窗边又发现一个小瓶'],
[660,'room','长得快要撑破房间了'],
[754,'bill','从烟囱下来的小比尔'],
[793,'stones','小石子变成小蛋糕'],
[805,'escape','从屋里逃了出来'],
[811,'trees','在林中寻找合适的身高'],
[820,'puppy','怎么会有这么大的小狗'],
[847,'trees','在草叶之间'],
[860,'cap','和自己一样高的蘑菇'],
[865,'cater','蘑菇上抽水烟的毛毛虫'],
[871,'cater','“你是谁？”毛毛虫问道'],
[886,'cater','和毛毛虫交谈'],
[1027,'cap','一边让你长高，另一边让你变矮'],
[1061,'trees','从树叶间探出头来'],
[1079,'pigeon','鸽子把爱丽丝当成了蛇'],
[1143,'trees','慢慢变回原来的身高'],
[1157,'house','林间空地上的小房子'],
[1163,'letter','公爵夫人的请柬'],
[1237,'kitchen','满是胡椒和烟雾的厨房'],
[1334,'nurse','爱丽丝接过了婴儿'],
[1371,'baby','怀里的婴儿竟然是小猪'],
[1376,'pig','小猪跑进了树林'],
[1381,'cat','柴郡猫在树枝上咧嘴笑'],
[1414,'cat','“我们这儿全都疯了。”'],
[1416,'cat','柴郡猫眼中的奇境'],
[1440,'gone','猫刚才还在这里'],
[1443,'cat','猫忽然又出现了'],
[1452,'gone','树枝上又空了'],
[1459,'cat','“你说的是猪，还是无花果？”'],
[1464,'cat','“请别再这么突然地消失了。”'],
[1467,'fade','从尾巴尖开始慢慢消失'],
[1468,'grin','猫消失了，只剩下笑容'],
[1474,'house','像兔子耳朵一样的烟囱'],
[1483,'tea','树下摆着一张长茶桌'],
[1495,'tea','说是请喝葡萄酒，桌上却只有茶'],
[1502,'tea','帽匠和三月兔的茶会'],
[1548,'time','一只只报日期的怪表'],
[1583,'tea','没有尽头的茶会'],
[1686,'story','睡鼠讲起井里的故事'],
[1750,'change','大家都换了一个座位'],
[1784,'leave','熟睡的睡鼠和茶壶'],
[1803,'trees','离开茶会'],
[1812,'key','又回到玻璃桌旁'],
[1815,'door','这一次她穿过了小门'],
[1817,'garden','终于走进了花园'],
[1821,'roses','把白玫瑰涂红的园丁们'],
[1861,'queen','红心王后的仪仗队'],
[1947,'rabbitgame','球场上遇见了白兔'],
[1975,'game','用火烈鸟和刺猬打槌球'],
[2008,'skycat','半空中浮现的笑容'],
[2020,'skycat','半空中的猫头'],
[2069,'game','乱成一团的槌球赛'],
[2089,'skycat','围绕猫头的争论'],
[2117,'garden','天空又恢复了平静'],
[2122,'duchess','和公爵夫人在花园中散步'],
[2233,'queen','王后回来了'],
[2249,'game','球赛又开始了'],
[2262,'queen','去见假海龟'],
[2278,'gryphon','狮鹫来带路'],
[2299,'turtle','假海龟讲起海底的故事'],
[2437,'turtle','假海龟和狮鹫讲起了舞蹈'],
[2444,'dance','想象龙虾的四对舞'],
[2530,'turtle','海边的奇妙一课'],
[2620,'dance','龙虾的声音'],
[2646,'turtle','假海龟的汤之歌'],
[2721,'trialrun','审判开始了！'],
[2731,'trial','失踪的馅饼和红心杰克'],
[2805,'witness','帽匠出庭作证'],
[2948,'cook','带着胡椒的第二位证人'],
[2975,'court','下一位证人是爱丽丝'],
[2986,'court','爱丽丝出庭作证'],
[3070,'lettercourt','白兔读起一封神秘的信'],
[3150,'court','爱丽丝质疑判决'],
[3205,'pack','“你们不过是一副纸牌！”'],
[3207,'pack','所有纸牌都飞了起来'],
[3209,'wake','爱丽丝在姐姐膝上醒来'],
[3216,'retell','“姐姐，我做了一个奇怪的梦！”'],
[3221,'home','跑去喝下午茶'],
[3225,'dream','留在河岸上的姐姐的梦']
];
// Source lines increase monotonically across the book.
let rangeIndex=0;
const index=units.map(u=>{
 while(rangeIndex+1<ranges.length&&ranges[rangeIndex+1][0]<=u.l)rangeIndex++;
 return ranges[rangeIndex];
});
const locate=(n)=>units.findIndex(u=>u.l>=n);
const moments=[1,10,17,21,28,39,50,63,68,75,78,80,82,104,114,127,160,190,213,222,249,274,277,284,289,
 340,361,372,389,395,399,400,418,448,488,507,521,549,614,667,750,771,820,871,947,949,959,964,969,974,979,1044,1082,1099,
 1163,1210,1272,1371,1381,1408,1414,1468,1495,1548,1563,1636,1646,1696,1703,1743,1763,1799,1807,1821,1862,1902,1932,1982,1985,
 1989,2079,2278,2299,2329,2331,2395,2407,2462,2497,2502,2504,2511,2517,2547,2628,2666,2696,2731,2752,2805,2845,2948,2989,3106,3205,3207,3209,3252];

const names={
curtsy:'在空中行屈膝礼的爱丽丝',doze:'睡着的爱丽丝',
call:'呼唤小老鼠的爱丽丝',paddle:'游泳的小老鼠',leap:'跃出水面的小老鼠',
hatwatch:'听表的帽匠',hatpoint:'指着前方的帽匠',drinktea:'喝茶的三月兔',sitcross:'抱着双臂的爱丽丝',sittalk:'伸手提问的爱丽丝',tell:'讲故事的睡鼠',
duchesswalk:'散步的公爵夫人',five:'提油漆桶的园丁',seven:'蹲着的园丁',judge:'当法官的国王',throne:'坐在宝座上的王后',kitty:'厨房里的猫',
bank:'河岸',field:'田野与兔子洞',well:'深井',open:'通往花园的小门',
garden:'王后的花园',grove:'蘑菇林',oak:'橡树林',cottage:'树荫与小屋',
shore:'水边',room:'白兔的房间',beach:'海边',trial:'法庭',
tunnel:'落叶通道',hall:'上锁的长厅',pool:'泪水潭',kitchen:'厨房',
bored:'托腮的爱丽丝',start:'吃惊的爱丽丝',run:'奔跑的爱丽丝',fall:'坠落的爱丽丝',peek:'探身的爱丽丝',ask:'仰望的爱丽丝',
rabbit:'奔跑的白兔',watch:'看表的白兔',sister:'姐姐和书',cat:'树枝上的柴郡猫',cater:'毛毛虫与蘑菇',keytable:'玻璃桌与钥匙',
bottle:'看瓶子的爱丽丝',cry:'哭泣的爱丽丝',baby:'爱丽丝和小猪',sit:'喝茶的爱丽丝',croquet:'爱丽丝与火烈鸟',swim:'游泳的爱丽丝',
mouse:'老鼠',dodo:'渡渡鸟',puppy:'小狗',gryphon:'狮鹫',turtle:'假海龟',lobster:'龙虾',
hare:'三月兔',hatter:'帽匠',sleep:'睡着的睡鼠',teapot:'茶壶',tarts:'馅饼',clock:'怀表',
jar:'橘子酱罐',cake:'蛋糕',cap:'蘑菇',pig:'小猪',pigeon:'鸽子',roses:'玫瑰树',
queen:'红心王后',king:'红心国王',frog:'青蛙仆人',duchess:'公爵夫人与婴儿',gardener:'纸牌园丁',herald:'传令官白兔',
cloth:'茶桌',wildwoods:'野花',ferns:'蕨叶',walk:'行走的爱丽丝',speak:'说话的爱丽丝',defy:'抱臂的爱丽丝',nap:'熟睡的爱丽丝',fan:'扇扇子的爱丽丝',defend:'遮脸的爱丽丝',
head:'柴郡猫的脸',grin:'留下的笑容',branch:'树枝',card:'红心牌',key:'金钥匙',hedgehog:'刺猬',
gloves:'拿扇子的白兔',search:'寻找东西的白兔',cook:'厨娘',bill:'蜥蜴比尔',awake:'醒来的睡鼠',knave:'红心杰克',
infant:'抱婴儿的爱丽丝',eat:'吃蛋糕的爱丽丝',sip:'喝饮料的爱丽丝',reach:'伸手的爱丽丝',think:'思索的爱丽丝',neck:'长脖子的爱丽丝'};
// Unit indices distinguish different sentences on one source line.
// Each insert shows the world described, not another person in the current room.
const inserts=[
 [33,34,'inverse','想象中头朝下走路的人'],
 [42,45,'milk','爱丽丝想象黛娜在喝牛奶'],
 [47,48,'bats','爱丽丝想象黛娜追着蝙蝠跑'],
 [51,51,'dreamwalk','梦中与黛娜手牵手散步'],
 [100,104,'boots','想象中的礼物 · 寄给双脚的新靴子'],
 [133,133,'capitals','记混的地理课 · 伦敦、巴黎和罗马'],
 [136,136,'nile','诗中的鳄鱼用尼罗河水冲洗金鳞'],
 [137,137,'teeth','诗中的鳄鱼笑着迎接小鱼'],
 [178,180,'fireside','爱丽丝回忆炉边洗脸的黛娜'],
 [188,190,'terrier','爱丽丝回忆会叼回东西的小狗'],
 [255,257,'fury','老鼠的诗 · 自封法官的狗'],
 [456,457,'headstand','诗中的威廉老爹倒立着'],
 [458,458,'somersault','诗中的老爹在门口翻了个跟头'],
 [459,459,'ointment','诗中的老爹推销药膏'],
 [460,460,'goose','诗中的老爹吃光了烤鹅'],
 [461,461,'debate','诗中回忆年轻时和妻子辩论法律'],
 [462,462,'eel','诗中的老爹用鼻尖顶住鳗鱼'],
 [756,757,'twinkle','帽匠的歌 · 一闪一闪小蝙蝠'],
 [761,762,'tray','歌里的蝙蝠像茶盘一样飞过天空'],
 [788,788,'sisters','睡鼠的故事 · 井底的三姐妹'],
 [790,790,'treacle','睡鼠的故事 · 靠糖浆生活的三姐妹'],
 [809,809,'drawing','睡鼠的故事 · 三姐妹学画画'],
 [811,811,'drawing','睡鼠的故事 · 画糖浆'],
 [816,819,'bucket','睡鼠的故事 · 从井里打糖浆'],
 [821,821,'drawing','睡鼠的故事 · 画出以 M 开头的东西'],
 [1055,1055,'undersea','假海龟回忆海底学校'],
 [1056,1056,'master','假海龟回忆老海龟老师'],
 [1080,1080,'undersea','假海龟回忆海底的课程'],
 [1090,1090,'artclass','假海龟回忆海鳗老师的美术课'],
 [1095,1096,'crab','狮鹫回忆教古典文学的老螃蟹'],
 [1139,1140,'invite','歌里的鳕鱼邀请蜗牛跳舞'],
 [1141,1144,'partners','歌里龙虾和海龟一起跳舞'],
 [1146,1148,'refusal','歌里的蜗牛不愿意跳舞'],
 [1149,1153,'channel','歌里海的另一边还有一片海岸'],
 [1165,1166,'whiting','狮鹫的故事 · 咬住自己尾巴的鱼'],
 [1208,1209,'dandy','爱丽丝的诗 · 爱打扮的龙虾'],
 [1223,1225,'pie','爱丽丝的诗 · 猫头鹰和黑豹分馅饼'],
 [1235,1238,'soup','假海龟的歌 · 热气腾腾的绿汤'],
 [1242,1245,'soup','假海龟的歌 · 晚餐的汤'],
 [1470,1471,'sheep','姐姐的梦 · 茶杯声变成羊铃声']
];
const plates=new Map();
for(const [a,b,k,zh] of inserts){
 names[k]=zh;
 for(let j=a;j<=b;j++)plates.set(j,{id:k,bg:k,zh,line:units[a].l,insert:true});
}
Object.assign(names,{
 kneel:'顶住天花板的爱丽丝',nibble:'咬蘑菇的爱丽丝',lookback:'与火烈鸟对视的爱丽丝',point:'伸手指向前方的爱丽丝',
 witness:'拿着茶和面包的帽匠',reader:'戴眼镜读信的白兔',order:'发号施令的国王',jury:'陪审席',
 birds:'鹦鹉和小鹰',duck:'鸭子',treedoor:'带门的树',comfits:'一包糖果',
 count:'扳着手指数数的爱丽丝',recite:'双手交握的爱丽丝',laugh:'笑着的爱丽丝',listen:'侧耳倾听的爱丽丝',
 direction:'指路的猫',flyingbill:'飞上天的比尔',potmouse:'茶壶里的睡鼠',plate:'飞来的盘子',
 soldier:'梅花士兵',specs:'戴眼镜的王后',hidden:'躲在花盆里的园丁',freebird:'飞走的火烈鸟',
 sob:'擦眼泪的假海龟',singer:'唱歌的假海龟',resting:'睡着的狮鹫',dance:'跳舞的狮鹫',
 dip:'把表浸入茶杯的三月兔',conduct:'唱歌的帽匠',attentive:'专心听讲的爱丽丝',surprised:'惊讶的爱丽丝',
 fish:'拿着请柬的鱼仆人',nest:'守着蛋的鸽子',angry:'抱着胳膊的毛毛虫',prize:'拿着顶针的渡渡鸟',
 window:'白兔屋外',teafield:'树荫下的茶会',lawn:'槌球场',coast:'阳光下的海滩'
});

const actors=/^(?:kneel|nibble|lookback|point|count|recite|laugh|listen|attentive|surprised|bored|start|run|fall|doze|curtsy|call|peek|ask|bottle|cry|baby|sit|croquet|swim|walk|speak|defy|nap|fan|defend|infant|eat|sip|reach|think|neck|sittalk|sitcross)$/;
function plan(i,choice=0){
 const u=units[i],{l,t}=u;
 let [line,id,zh]=index[i];
 function title(t){zh=t;line=l}
 const speaker=u.q?.[0]?.[0]||'', alice=/\balice\b/i.test(speaker)||u.q?.[0]?.[1]===39;
 const plate=plates.get(i);
 if(plate)return {...plate,i,speaker,choice,frames:[],zoom:[1.025,1.22,1][choice],fx:.5,fy:.5};
 const says=/said Alice|asked Alice|Alice (?:said|replied|asked|answered)|cried Alice/i.test(t)||alice;
 const pondering=/thought|wonder|think|puzzled|fancy|consider|herself/i.test(t);
 const upset=/angr|indignan|sharply|nonsense|impatient|won’t|stupid|don’t want/i.test(t);
 const attitude=upset?'defy':pondering?'think':says?(t.includes('?')?'ask':'speak'):/surpris|alarm|sudden|cried/.test(t)?'start':t.includes('?')?'think':'ask';
 const frames=[], A=(n,x,y,h,other={})=>frames.push({n,x,y,h,...other});
 const still={air:true},flip={flip:true},floating={air:true,flip:true};
 let bg='bank',focus=null,z=0,edge='',angle=0;
 const scene=(ground,fg='')=>{bg=ground;edge=fg};
 const pair=(mate,pose=attitude,size=.63,other={})=>{A(pose,.305,.89,.67); A(mate,.72,.86,size,other)};
 switch(id){
 case 'bank':
 case 'daisy':
   scene('bank','wildwoods');A('sister',.67,.805,.57);A(i===1?'peek':i===2?'think':'bored',i===1?.325:.30,.886,i===1?.33:i===2?.65:.434);focus=i===1?.65:.32;break;
 case 'rush':case 'late':case 'watch':
   scene(i<7?'bank':'field','wildwoods');
   A(i===4?'bored':i===5?'think':i===6?'start':i===7?'think':i===8?'start':'ask',.284,.9,i===4?.443:.735);
   if(id==='watch') A('watch',.665,.854,.53,flip);
   else if(i===6) A('search',.703,.866,.495);
   else A('rabbit',i===4?.686:i===5?.74:.646,.794,.317,still);
   focus=i===8||i===6?.68:.46;break;
 case 'chase':case 'hole':case 'follow':
   scene('field','wildwoods');
   A(id==='follow'?'peek':'run',id==='follow'?.625:id==='hole'?.446:.325,id==='follow'?.799:.863,id==='follow'?.357:id==='hole'?.533:.636);
   if(id!=='follow')A('rabbit',id==='hole'?.806:.724,id==='hole'?.621:.71,id==='hole'?.155:.272,{air:true,r:id==='hole'?21:-9});
   focus=id==='hole'?.765:id==='follow'?.72:.5;break;
 case 'tunnel':case 'jar':case 'fall':case 'sleepy':{
   if(i===13){scene('tunnel');A('walk',.455,.868,.655);break}
   scene('well');
   // The same source line contains a question and the beginning of the dream.
   const asleep=l>=80||(l===78&&t.includes('rather sleepy'));
   const bow=l>=68&&l<=69;
   const pose=asleep?'doze':bow?'curtsy':'fall';
   const phase=(i-14)*.28;
   A(pose,id==='jar'?.392:.49+.033*Math.sin(phase),.49+.026*Math.cos(phase),bow?.712:asleep?.646:.607,{air:true,mid:true,r:bow?0:asleep?-8:id==='jar'?-9:13*Math.sin(phase)});
   if(id==='jar')A('jar',.676,i===18?.516:.67,.21,{r:i===18?-14:18,air:true});
   z=.055;break}
 case 'mouse':{
   scene('pool');
   const calling=(l>=348&&l<=349)||l===360||l===363||l===378||l===387&&t.startsWith('“Are')||l===399;
   const fleeing=l>=395&&l<400;
   A(calling?'call':'swim',.306,.819,calling?.364:.37,still);
   if(l===361)A('leap',.704,.561,.327,still);
   else A('paddle',fleeing?.813:l===400?.692:.729,fleeing?.635:.672,fleeing?.146:.181,{air:true,flip:fleeing});
   focus=.5;break}
 case 'leaves':case 'passage':
   scene('tunnel');A(i===52?'bored':i===53?'ask':'run',i===52?.51:.357,.91,i===52?.46:.603);
   if(i>=54)A('rabbit',.687,.637,.203,still);break;
 case 'hall':scene('hall'); A(i===57?'start':'walk',i===57?.31:.53,.904,.691);break;
 case 'key':case 'lock':case 'door':case 'bottle':case 'shrink':case 'small':case 'cry':case 'cake':{
   scene(id==='door'||id==='bottle'||id==='shrink'?'open':'hall');
   if(id==='door'){A('peek',.538,.796,l>=1815?.198:.376);focus=.78;z=.16;break}
   if(id==='lock'){A('peek',.526,.798,.357);A('key',.893,.521,.09,still);focus=.8;break}
   const tiny=['shrink','small','cry','cake'].includes(id);
   A('keytable',tiny?.63:.65,.861,tiny?.647:.425);
   if(id==='bottle')A(l>=145?'sip':'bottle',.316,.907,.72);
   else if(id==='cake'){A(l>=197?'eat':'peek',.392,.936,l>=197?.331:.214);if(l<197)A('cake',.56,.94,.096)}
   else if(tiny)A(id==='cry'?'cry':id==='small'?'reach':'ask',.388,.891,id==='cry'?.246:l===157?.448:.31);
   else A(i===60?'start':i===59?'walk':'think',.31,.89,.684);
   focus=i===60?.665:.505;break}
 case 'tall':case 'giant':case 'tears':case 'gloves':case 'fan':
   scene('hall');
   if(id==='tall'){A('keytable',.702,.777,.204);A(i===94?'start':attitude,.4,.963,.903)}
   if(id==='giant')A('peek',.489,.9,.513);
   if(id==='tears'||id==='gloves'){A(id==='gloves'?'start':'cry',id==='gloves'?.354:.461,.936,id==='gloves'?.866:.735);if(id==='gloves')A('gloves',.741,.833,.323)}
   if(id==='fan'){
     A('keytable',.713,.809,.343);
     const pose=l>=274&&l<=276?'count':l===279?'recite':l===295?'cry':l>=298&&l<=304?'think':l===310?'reach':'fan';
     if(pose==='count')title('怎么也算不对的乘法表');
     if(pose==='recite')title('双手交握，开始背诗');
     if(l===295)title('背错了诗，眼里又泛起泪水');
     A(pose,.378,.93,l>=307?.381:pose==='cry'?.55:.815)
   }break;
 case 'splash':case 'flock':
   scene(id==='flock'?'shore':'pool');
   A('swim',id==='splash'?.47:says?.367:.326,says?.86:.804,id==='splash'?.461:says?.412:.339,still);
   if(id==='flock')A('paddle',.782,.68,.157,still);
   if(id==='flock')A('dodo',.548,.534,.316,{air:true,clip:.696});break;
 case 'party':case 'tail':case 'dodo':case 'race':case 'alone':case 'lost':
   scene('bank','wildwoods');
   if(id==='alone'){A('cry',.461,.903,.507);break}
   if(id==='lost'){pair('search','think',.512);break}
   if(id==='race'){A('run',.236,.88,.485);A('duck',.452,.818,.26);A('dodo',.64,.844,.468,flip);A('mouse',.827,.888,.2,flip);break}
   if(id==='tail'){
     A(l>=568?'listen':'peek',.298,.882,l>=568?.535:.384);
     A('mouse',l>=568?.789:.674,.876,.313,l>=568?flip:{});break
   }
   const award=l>=517&&l<=526, candy=l===507||l===509||l===531;
   if(award)title(l<521?'爱丽丝把顶针交给渡渡鸟':'渡渡鸟把顶针当作奖品还给爱丽丝');
   if(candy)title('每人分到一颗糖');
   if(id==='party'&&l<470){
     const duck=l>=448&&l<=459;
     A(duck?'birds':'duck',.48,.688,.225,duck?{}:flip);
     A(duck?'duck':'birds',.769,.858,duck?.38:.334,flip);
     if(duck)title('鸭子打断了老鼠的话');
   }else if(l<590)A(award?'prize':'dodo',.701,.842,.535);
   else A('birds',.768,.803,.283);
   A(award?'recite':candy?'peek':says?'speak':'bored',.243,.899,award?.603:candy?.348:says?.605:.412);
   A('mouse',.483,.92,.185);
   if(candy)A('comfits',.354,.929,.105);break;
 case 'house':scene('cottage','wildwoods');A(l===1159?'nibble':pondering?'think':'walk',.566,.912,l<1100?.604:.464,flip);break;
 case 'drink':case 'room':case 'bill':case 'stones':
   if((l>=702&&l<710)||(l>=720&&l<738)){
     scene('window');
     A('search',l<710?.48:.32,.897,.405,flip);
     title(l<710?'白兔在门口催要手套':l<727?'白兔在外面呼唤帕特':'他们指着窗口议论那条胳膊');
     break
   }
   if(l>=747&&l<768||l>=771&&l<789){
     scene('window');
     A('search',.326,.891,.389,flip);
     if(l>=771&&l<=774){A('flyingbill',.682,.424,.403,{air:true,r:16});title('比尔从烟囱里飞了出来')}
     else {A('bill',.685,.854,.284);title(l<768?'派比尔下烟囱':'比尔缓过神来')}
     break
   }
   scene('room');
   if(id==='drink')A(l<654?'bottle':'sip',.478,.936,.568);
   else if(l>=798){
     title('小石子变成了小蛋糕');
     A(l>=804?'eat':'peek',.399,.946,l>=804?.367:.604);
     if(l<804)A('cake',.712,.921,.105)
   }else {
     A(l>=768?'defend':l>=667?'kneel':'start',.493,.964,l>=667?.926:.821);
     if(l>=768)title('爱丽丝用力踢了一脚');
   }break;
 case 'escape':scene('cottage','wildwoods');A('bill',.258,.819,.344,flip);A('run',.61,.894,.581);break;
 case 'trees':
   scene('grove','ferns');
   if(l>=1807){pair('treedoor','ask',.78);title('树上竟然有一扇门');break}
   A(l===1144?'nibble':l>=1061&&l<=1078?'neck':pondering?'think':'walk',.468,.847,.64);break;
 case 'puppy':
   scene('grove','ferns');A('puppy',.695,.855,.62);
   A(l>=845?'run':l>=834?'defend':l===831?'reach':'ask',.26,.868,.327,l>=845?flip:{});break;
 case 'cap':case 'cater':{
   scene('grove','ferns');
   const annoyed=id==='cater'&&(l===882||l>=924&&l<=945||l>=988&&l<1000);
   A(annoyed?'angry':id,.671,.861,id==='cater'?.753:.577,annoyed?flip:{});
   if(l===947)title('双手交握，开始背诗');
   if(l>=1044)title('一口一口试吃蘑菇');
   const pose=id==='cap'?(l>=1044?'nibble':l===1040?'reach':'peek'):l===947?'recite':says?attitude:upset?'defy':'ask';
   A(pose,.295,.891,l>=1048?.22:pose==='peek'?.356:.48);break}
 case 'pigeon':
   scene('grove','ferns');A('neck',.304,.927,.833);
   if(l>=1099&&l<=1106||l===1141){
     A('branch',.827,.727,.337,still);A('nest',.715,.567,.319,still);title('鸽子守着窝里的蛋');
   }else A('pigeon',.675,.54,.383,{r:-8,air:true});break;
 case 'letter':
   scene('cottage','wildwoods');
   if(l<=1180){
     A('fish',.285,.878,.632,{r:l===1180?12:0});A('frog',.708,.879,.628,{r:l===1180?-12:0});
   }else{
     pair('frog',l===1182?'laugh':l===1210?'start':attitude,.621);
     if(l===1210){A('plate',.54,.31,.156,{air:true,r:18});title('盘子擦着仆人的头飞过')}
   }break;
 case 'kitchen':
   scene('kitchen');A('cook',.47,.745,.485);A('duchess',.731,.896,.615);
   A(l>=1272&&l<1283?'defend':attitude,.217,.917,.591);A('kitty',.424,.937,.23);
   if(l>=1272&&l<1283){A('plate',.598,.233,.138,{air:true,r:32});title('厨娘扔出了盘子')}
   break;
 case 'nurse':case 'baby':case 'pig':
   scene(l<1346?'kitchen':'oak',l<1346?'':'ferns');
   if(l<1339)pair('duchess','start');
   else if(id==='pig'){A('start',.331,.906,.659);A('pig',.689,.84,.292)}
   else A(id==='baby'?'baby':'infant',.46,.928,.802);break;
 case 'cat':case 'gone':case 'fade':case 'grin':
   scene('oak','ferns');
   A(says?attitude:id==='gone'?'start':'ask',.299,.877,.568);
   if(id==='gone'||id==='grin'||id==='fade')A('branch',.797,.556,.335,still);
   if(id==='cat'){
     if(l===1408||l===1410){A('direction',.72,.706,.626,still);title('猫指向帽匠和三月兔的住处')}
     else A('cat',.72,.744,.615,still)
   }
   if(id==='grin')A('grin',.661,.357,.13,still);
   if(id==='fade')A('head',.682,.405,.271,{air:true,o:.72});
   focus=says?.24:.73;break;

 case 'tea':case 'time':case 'story':case 'change':case 'leave':{
   scene('teafield');
   const switchSeat=['change','leave'].includes(id)&&l>=1753;
   const leaving=l>=1796;
   const ax=switchSeat?.782:.194,hx=switchSeat?.214:.795,mx=.498;
   const watchInHand=id==='time'&&l<1563;
   const dipping=l>=1563&&l<=1568, singing=l>=1631&&l<=1650;
   if(dipping)title('三月兔把怀表浸进茶杯');
   if(singing)title('帽匠唱起了歌');
   const hatPose=singing?'conduct':watchInHand?'hatwatch':/Hatter/i.test(speaker)||/said the Hatter/i.test(t)?'hatpoint':'hatter';
   const rabbitPose=dipping?'dip':/Hare/i.test(speaker)||l===1495||l===1500||l<1490?'hare':'drinktea';
   const guest=l===1659||dipping?'surprised':id==='story'&&!says?'attentive':upset||/angrily|civil|rudely/i.test(t)?'sitcross':says||/Alice looked|turned to the Dormouse/.test(t)?'sittalk':'sit';
   A(hatPose,mx,.838,.653);
   A(rabbitPose,hx,.837,.587,switchSeat?flip:{});
   if(l>=1490&&!leaving)A(i>=689?guest:'start',ax,.855,.608,switchSeat?flip:{});
   A('cloth',.502,1.013,0,{w:1.495,air:true});
   const pet=id==='story'||id==='change'?(/Dormouse/i.test(speaker)||l===1731?'tell':'awake'):'sleep';
   if(l<1799)A(pet,switchSeat?.361:.637,.602,pet==='sleep'?.129:.181,still);
   if(id==='time'&&!watchInHand&&!dipping)A('clock',.447,.606,.143,{air:true,r:25});
   if(l===1799){A('potmouse',.447,.676,.296,still);title('他们把睡鼠塞进了茶壶')}
   else if(id==='leave')A('teapot',.506,.648,.212,still);
   if(leaving)A('walk',.167,.974,.538,flip);
   focus=says?ax:/hare/i.test(speaker)||l===1495?hx:/dormouse/i.test(speaker)?.622:mx;
   z=.03;break}
 case 'garden':scene('garden','wildwoods');A('walk',.453,.872,.612);break;
 case 'roses':
   scene('garden','wildwoods');A('roses',.744,.819,.676);A('gardener',.578,.843,.465,flip);A('seven',.837,.911,.354,flip);A('five',.392,.799,.372);A(says?'speak':'think',.184,.897,.607);break;
 case 'queen':case 'duchess':case 'rabbitgame':
   scene('garden','wildwoods');
   if(l>=1862&&l<1875){
     A('ask',.18,.88,.57);
     A(l===1871?'knave':l===1868?'herald':'soldier',.42,.81,.427);
     A('soldier',.601,.842,.48);A('soldier',.797,.893,.545);break
   }
   if(l>=1932&&l<1937){
     A('defy',.201,.891,.613);A('hidden',.497,.908,.445);A('soldier',.797,.823,.538);
     title('三个园丁藏在花盆里');break
   }
   if(id==='queen'&&l<1947)A(l<1880?'herald':'king',.463,.687,.341);
   pair(id==='rabbitgame'?'search':id==='duchess'?'duchesswalk':'queen',l===1902?'defy':attitude,id==='rabbitgame'?.41:.652);break;
 case 'game':
   scene('lawn');
   if(l===2079){
     A('reach',.271,.904,.594);A('freebird',.68,.555,.468,still);
     title('火烈鸟想飞到树上');break
   }
   A('queen',.755,.615,.35);
   A(l===1985||l===1989||l===2082?'lookback':l===2076?'ask':'croquet',.345,.925,.731);
   if(l===1985)A('hedgehog',.539,.906,.14);
   if(l===1985)title('火烈鸟回过头，逗笑了爱丽丝');
   if(l===1989||l===2076)A('hedgehog',.749,.894,.15,flip);
   if(l===1989)title('刺猬伸展开身子爬走了');
   if(l===2076){A('hedgehog',.564,.912,.162);title('两只刺猬打起架来')}
   break;
 case 'skycat':
   scene('lawn');
   if(l>=2036)A(l>=2063||l<2042?'queen':'king',.792,.877,.452);
   A('ask',.292,.893,.57);A(l<2020?'grin':'head',.607,.427,l<2020?.142:.295,still);break;
 case 'gryphon':case 'trialrun':
   scene(id==='gryphon'?'garden':'beach');
   if(l<=2279){
     title('在阳光下熟睡的狮鹫');
     A('ask',.17,.879,.506);A('queen',.795,.76,.545);A('resting',.473,.936,.372)
   }else {A('gryphon',.668,.83,.625,id==='gryphon'?flip:{});A(id==='gryphon'?attitude:'run',.264,.892,id==='gryphon'?.61:.48)}
   break;
 case 'turtle':case 'dance':{
   const dancing=l>=2497&&l<2524, singing=l>=2693, crying=l<2329||l===2412;
   scene(l>=2693?'beach':'coast');
   if(dancing)title('两位朋友围着爱丽丝跳舞');
   else if(crying)title('伤心落泪的假海龟');
   else if(l>=2492&&l<2497)title('这次跳舞不用龙虾');
   else if(l>=2620&&l<2693)title('这次轮到爱丽丝背诗');
   else if(l>=2524&&l<2620)title('舞后的海边对话');
   A(dancing||l===2384?'dance':'gryphon',.206,.803,dancing?.536:.465);
   A(crying?'sob':singing||dancing?'singer':'turtle',.781,.832,crying?.405:.487);
   const pose=l>=2623&&l<2640||l>=2663&&l<2676?'recite':dancing?'start':l===2315||!says&&l>2315?'bored':says?'speak':'listen';
   A(pose,.482,.908,pose==='bored'?.31:.528);
   if(l>=2462&&l<=2484){
     A('lobster',.637,.934,.221,{r:-22});A('lobster',.318,.913,.206,{flip:true,r:25})
   }break}
 case 'trial':case 'witness':case 'court':case 'cook':case 'lettercourt':{
   scene('trial');
   const stand=l>=3190, hearing=l>=2752&&l<2784, growing=l>=2845&&l<=2862;
   const ordering=[2810,2871,2878,2882,2883,2924,2929,2939,2946,3043,3104].includes(l);
   A(ordering?'order':'judge',.432,.588,.32,ordering?{}:flip);
   A(stand?'queen':l>=2834&&l<2948?'specs':'throne',.61,.591,.34);
   if(l>=2888&&l<2924){
     A('witness',.215,.93,.59);
     if(l<2896){A('hare',.796,.903,.496);title('三月兔当庭否认')}
     else if(l<2908){A('awake',.754,.921,.25);title('睡鼠到底说了什么？')}
     else if(l<2913){A('tarts',.511,.924,.26);title('帽匠答不上来')}
     else {A('jury',.756,.936,.35);title('法庭上响起了喝彩声')}
     break
   }
   if(hearing||l>=2986&&l<=3007){
     title(hearing?'陪审员忙着记录':'爱丽丝碰翻了陪审席');
     A('jury',.693,.918,.412,{r:l===2989?19:0});
     A(l>=2986?'start':'think',.219,.927,l>=2986?.827:.619);
     if(l===3003)A('bill',.461,.884,.249,{air:true,r:180});
     break
   }
   if(growing){
     A('start',.247,.953,.899);A('awake',.468,.895,.207);
     title('爱丽丝又长大了，挤到了睡鼠');
   }else if(id==='trial'||id==='court')A(id==='trial'?'knave':l>=3194?'point':attitude,.237,.913,id==='trial'?.54:.719);
   else if(id==='lettercourt')A('think',.253,.915,.637);
   else if(id==='witness')A('witness',.246,.923,.621);
   else if(id==='cook')A('cook',.278,.923,.602,flip);
   if(l>=2812&&l<2824){
     A('hare',.782,.891,.512);A('awake',.595,.917,.183);
   }else A(l>=3106&&l<3150?'reader':'herald',.78,.887,id==='lettercourt'?.536:.415);
   if(!growing&&!(l>=2812&&l<2824))A('tarts',.507,.939,.263);
   if(l===2965)A('awake',.621,.9,.15);
   focus=says?.233:id==='lettercourt'?.764:.51;break}
 case 'pack':
   scene('trial');A(l===3205?'point':'defend',l===3205?.33:.452,.903,.739);
   if(l===3205){A('queen',.732,.86,.574);A('soldier',.552,.822,.383);break}
   for(let j=0;j<18;j++){
     angle=j*2.39996;
     A('card',.49+(.335+.084*Math.sin(j*3.2))*Math.cos(angle),.51+.398*Math.sin(angle),.093+(j%4)*.03,{mid:true,air:true,r:j*47-39});
   }break;
 case 'wake':case 'home':case 'retell':case 'dream':
   scene('bank','wildwoods');
   A('sister',id==='home'?.264:id==='dream'?.521:.648,.837,.584,id==='home'?flip:{});
   if(id==='wake')A('nap',.375,.885,.321);
   if(id==='retell')A('speak',.258,.875,.666);
   if(id==='home')A('run',.697,.84,.476);
   if(id==='dream'){
     if(l===3230||l===3232)A('speak',.231,.871,.546,{o:.73});
     if(l===3238){A('rabbit',.768,.695,.218,{air:true,o:.74});A('paddle',.276,.804,.135,{air:true,o:.72})}
     if(l===3241){A('queen',.21,.76,.434,{o:.69});A('plate',.794,.425,.133,{air:true,o:.8})}
     if(l===3245)A('sob',.799,.788,.278,{o:.75})
   }break;
 default:throw Error('Missing scene '+id);
 }
 // Keep the camera still when the action does not change.
 const named=String(speaker||'').toLowerCase();
 const speakerKey=[['queen','queen'],['king','king'],['cat','cat'],['mouse','mouse'],['dodo','dodo'],['gryphon','gryphon'],['turtle','turtle'],['hatter','hatter'],['hare','hare'],['rabbit','search'],['caterpillar','cater']].find(([a])=>named.includes(a));
 const subject=frames.find(f=>says?actors.test(f.n):speakerKey&&f.n===speakerKey[1]);
 const fx=bg==='well'?.5:focus??subject?.x??(frames.length===1?frames[0].x:.46);
 let zoom=1+z;
 if(choice===1)zoom=1.28+z;
 if(choice===2)zoom=1;
 const fx2=choice===1?(subject?.x??fx):fx;
 const fy=choice===1?.32:.5;
 if(edge)A(edge,.5,1.025,0,{w:1.02,air:true,front:true});
 return {id,i,bg,frames,zh,zoom,fx:fx2,fy,line,speaker,choice};
}
// Share pending loads, keeping only recently used images in memory.
const cache=new Map();
function load(n,quick=false){
 const url=window.ART?.[n]||(quick?'quick/':'art/')+n+'.webp';
 const key=window.ART||!quick?n:'quick/'+n;
 if(cache.has(key)){
  const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit
 }
 const img=new Image();
 const pending=new Promise((ok,fail)=>{
  img.onload=()=>ok(img);
  img.onerror=()=>{
   if(cache.get(key)===pending)cache.delete(key);
   if(quick&&!window.ART)ok(load(n));else fail(new Error(n))
  }
 });
 img.decoding='async';img.fetchPriority=quick?'high':'auto';
 cache.set(key,pending);img.src=url;
 if(cache.size>48)cache.delete(cache.keys().next().value);
 return pending
}
function shadow(ctx,x,y,w,scale){
 ctx.save();ctx.translate(x,y);
 ctx.scale(w*.6,w*.069*scale);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(44,23,9,.59)');g.addColorStop(.55,'rgba(50,27,5,.27)');g.addColorStop(1,'rgba(43,31,16,0)');
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
async function draw(s,canvas,mute=new Set(),quick=false){
 const list=[s.bg,...s.frames.map(f=>f.n)], pics=await Promise.all(list.map(n=>load(n,quick)));
 const W=canvas.width,H=canvas.height,ctx=canvas.getContext('2d');
 ctx.save();ctx.clearRect(0,0,W,H);ctx.imageSmoothingQuality='high';
 ctx.save();ctx.translate(s.fx*W*(1-s.zoom),s.fy*H*(1-s.zoom));ctx.scale(s.zoom,s.zoom);
 if(!mute.has(-1)){
  ctx.drawImage(pics[0],0,0,W,H);
  const haze=ctx.createRadialGradient(.48*W,.46*H,0,.5*W,.5*H,W*.67);
  haze.addColorStop(0,'rgba(255,237,193,.17)');haze.addColorStop(.6,'rgba(255,231,172,.085)');haze.addColorStop(1,'rgba(91,55,27,.18)');
  ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);
 }else{ctx.fillStyle='#f6efda';ctx.fillRect(0,0,W,H)}
 function layer(f,k){
  const p=pics[k+1],x=f.x*W,y=f.y*H,w=f.w?f.w*W:f.h*H*p.width/p.height,h=f.w?w*p.height/p.width:f.h*H;
  if(!f.air)shadow(ctx,x,y-w*.009,w,f.n==='run'?.93:1.15);
  if(f.n==='rabbit')shadow(ctx,x,y+.053*H,w*.84,1.05);
  ctx.save();ctx.translate(x,y-(f.mid?0:h/2));ctx.rotate((f.r||0)*Math.PI/180);
  if(f.flip)ctx.scale(-1,1);
  ctx.globalAlpha=f.o??1;
  if(f.clip){ctx.beginPath();ctx.rect(-w/2,-h/2,w,h*f.clip);ctx.clip()}
  if(!f.front){ctx.shadowColor=f.air?'rgba(54,32,10,.14)':'rgba(57,39,16,.28)';ctx.shadowOffsetX=.002*W;ctx.shadowOffsetY=.004*W;ctx.shadowBlur=.006*W}
  ctx.drawImage(p,-w/2,-h/2,w,h);
  ctx.restore();
 }
 s.frames.forEach((f,i)=>{if(!mute.has(i)&&!f.front)layer(f,i)});
 ctx.restore();
 s.frames.forEach((f,i)=>{if(f.front&&!mute.has(i))layer(f,i)});
 const vignette=ctx.createRadialGradient(.5*W,.45*H,.27*W,.5*W,.45*H,.67*W);
 vignette.addColorStop(0,'rgba(100,58,14,0)');vignette.addColorStop(1,'rgba(65,36,9,.28)');
 ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);ctx.restore();return canvas;
}
return {plan,draw,load,names,ranges,locate,moments,inserts};
})();
