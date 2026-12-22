'use strict';
// Indices refer to exact passages in book.js, even when two start on the same line.
// The two archived pairs use the saved outputs for both conditions. Other pairs
// compare an independently illustrated reading with the reader's contextual scene.
window.Comparison={
 _meta:{purpose:'Compare the same passage under two readings',source:'data/book.js, 2026-12-13 local study (cat and tea), illustrated edition',generated_on:'2026-12-17'},
 pairs:[
  [10,'追赶白兔','aloneRun','只看见女孩在田野上奔跑。','前文掏出怀表的兔子，正是这里的 it 所指。',8,'the Rabbit actually took a watch out of its waistcoat-pocket'],
  [48,'猫和蝙蝠','aloneBat','猫在屋顶上望着蝙蝠。','爱丽丝一边下坠，一边想象黛娜也在空中。',47,'There are no mice in the air, I’m afraid, but you might catch a bat'],
  [172,'老鼠从哪儿跳起','aloneMouse','老鼠从林中的池塘跳了起来。','这是爱丽丝自己哭出的泪水潭，两人都在水里。',156,'the pool of tears which she had wept'],
  [245,'顶针的主人','aloneThimble','目光落在爱丽丝手中的顶针上。','渡渡鸟接过她的顶针，又把它当作奖品颁给她。',247,'the Dodo solemnly presented the thimble'],
  [328,'挤满房间的身体','aloneRoom','女孩独自站着，满脸担心。','上文写她长得太大，一只手臂伸出窗外，一只脚伸进烟囱。',327,'she put one arm out of the window, and one foot up the chimney'],
  [500,'鸽子认错了','aloneSnake','鸽子面前出现了一条蛇。','鸽子把爱丽丝能像蛇一样弯曲的长脖子认成了蛇。',497,'her neck would bend about easily in any direction, like a serpent'],
  [647,'猫坐在哪里','cat-sentence','猫坐在茶壶旁的石头上。','猫坐在上文提过的树枝上。',631,'the Cheshire Cat sitting on a bough of a tree','cat-context',1421],
  [690,'桌上真有葡萄酒吗？','tea-sentence','三月兔面前有一杯葡萄酒。','下一句写明桌上只有茶。兔子和爱丽丝之间摆着茶杯。',691,'there was nothing on it but tea','tea-roles',1424],
  [790,'吃糖浆的孩子','aloneSyrup','画面中心是一碗糖浆。','睡鼠故事里的三姐妹在井底吃糖浆。',788,'they lived at the bottom of a well'],
  [917,'跑掉的球','aloneHedgehog','刺猬在草地上走开了。','这场槌球赛里，刺猬是球，爱丽丝手里的火烈鸟是球槌。',914,'the balls were live hedgehogs, the mallets live flamingoes'],
  [1056,'海龟老师的教室','aloneTeacher','海龟老师坐在木桌前。','假海龟小时候在海底上学。',1055,'we went to school in the sea'],
  [1140,'谁的尾巴','alonePorpoise','画里有一只从后面追来的鼠海豚。','上一句歌词里，鳕鱼正跟蜗牛说话。这里说的是鳕鱼的尾巴。',1139,'said a whiting to a snail'],
  [1284,'端着茶出庭的证人','aloneToast','一个男人拿着茶杯和面包走进房间。','上一句点明，他是第一位出庭作证的帽匠。',1283,'The first witness was the Hatter'],
  [1456,'一副纸牌','aloneCards','桌上摊着一副纸牌。','这是爱丽丝反驳王后的话。紧接着纸牌就朝她飞来。',1457,'the whole pack rose up into the air']
 ].map(([i,name,left,a,b,clue,quote,right,seed])=>({i,name,left,a,b,clue,quote,right,seed}))
};
