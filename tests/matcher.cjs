const assert = require('node:assert/strict');
const {pick, parse} = require('../extension/matcher.js');
const base = {folders:['星光电台','月亮台','翻唱','星光'], up:'投稿人', uid:'123456', title:'星光电台翻唱', bvid:'BV1xxxxxxxxx'};
function check(expected, changes={}, rules='') {
  assert.deepEqual(pick({...base,...changes},rules),expected);
}
check(['星光电台']);
check(['月亮台'],{up:'月亮台'});
check(['月亮台'],{},'UID:123456 = 月亮台');
check(['月亮台'],{title:'小月歌切'},'小月 = 月亮台');
check([],{title:'星光电台和月亮台'});
check([],{title:'翻唱《星光》'});
check([],{folders:['星光电台','星光 电台']});
check([],{title:'today',folders:['day']});
check([] ,{},'BV1xxxxxxxxx = 保留');
check(['星光','月亮台'],{},'BV1xxxxxxxxx = 星光 | 月亮台');
assert.throws(()=>parse('# test\nUID:abc = 星光'),/第 2 行/);
console.log('Matcher OK');
