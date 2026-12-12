const FavPicker = (() => {
  const norm = value => (value || '').normalize('NFKC').toLowerCase()
    .replace(/[\s\p{P}\u200b-\u200f\ufeff]/gu, '');

  function parse(text = '') {
    const aliases = new Map(), accounts = new Map(), videos = new Map();
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      const [name, folder, extra] = line.split(/[=＝]/).map(s => s.trim());
      const invalid = () => { throw Error('第 ' + (index + 1) + ' 行格式有误，请检查名称和目标夹。'); };
      if (!norm(name) || !norm(folder) || extra !== undefined) invalid();
      if (/^uid[:：]/i.test(name)) {
        if (!/^uid[:：][1-9]\d*$/i.test(name)) invalid();
        accounts.set(name.slice(4), folder);
      } else if (/^BV[a-zA-Z0-9]{10}$/.test(name)) {
        const targets = folder.split('|').map(s => s.trim());
        if (targets.length > 2 || targets.some(n => !norm(n))) invalid();
        videos.set(name, folder === '保留' ? [] : targets);
      } else {
        aliases.set(norm(name), folder);
      }
    }
    return { aliases, accounts, videos };
  }

  function pick({folders, up, uid, title, bvid}, text) {
    const {aliases, accounts, videos} = parse(text);
    const available = new Map();
    for (const name of folders) {
      const key = norm(name);
      if (!key || key === '默认收藏夹') continue;
      available.set(key, available.has(key) ? null : name);
    }
    const find = name => available.get(norm(name));
    if (videos.has(bvid)) return videos.get(bvid).map(find).filter(Boolean);
    if (accounts.has(uid)) return [find(accounts.get(uid))].filter(Boolean);
    const owner = find(aliases.get(norm(up)) || up);
    if (owner) return [owner];

    // Explicit aliases take precedence over automatic folder names.
    for (const [key, name] of available) {
      if (!aliases.has(key) && !/^(音乐|游戏|学习|视频|直播|歌切|翻唱|切片|收藏|其他|合集|日常|动漫|电影|美食|舞蹈|搞笑|科技|教程|娱乐|运动|动画|影视|vlog|cover|live|ai|mv|\d+)$/.test(key)) {
        aliases.set(key, name || key);
      }
    }
    const subject = title.normalize('NFKC').replace(/《[^》]*》|『[^』]*』/g, ' ');
    const words = subject.toLowerCase().match(/[a-z0-9]+/g) || [];
    let rest = norm(subject);
    const hits = new Set();
    for (const key of [...aliases.keys()].sort((a,b) => b.length - a.length)) {
      if ([...key].length < 2 || !rest.includes(key)) continue;
      if (/^[a-z0-9]+$/.test(key) && !words.includes(key)) continue;
      hits.add(norm(aliases.get(key)));
      rest = rest.replaceAll(key, ' ');
    }
    return hits.size === 1 ? [...hits].map(find).filter(Boolean) : [];
  }
  return {parse, pick};
})();
if (typeof module !== 'undefined') module.exports = FavPicker;
