(()=>{
  const dialog='.collection-m-exp, .collection-m';
  const visible=element=>element?.getClientRects().length&&getComputedStyle(element).visibility!=='hidden';
  let generation=0;
  const pause=ms=>new Promise(done=>setTimeout(done,ms));

  function readRows(panel){
    return [...panel.querySelectorAll('.group-list li')].map(row=>{
      const box=row.querySelector('input[type=checkbox]');
      const label=row.querySelector('label');
      const title=row.querySelector('.fav-title');
      let name=title?.textContent.trim()||label?.title;
      if(!name&&label){
        const copy=label.cloneNode(true);
        copy.querySelectorAll('i,.personal,.count,.kid-playlist-tag').forEach(n=>n.remove());
        name=copy.textContent.trim();
      }
      return {row,box,name};
    }).filter(r=>r.box&&r.name);
  }

  async function select(ticket){
    const path=location.pathname;
    const {enabled,rules}=await chrome.storage.local.get({enabled:true,rules:''});
    if(!enabled)return;
    const current=()=>ticket===generation&&path===location.pathname;
    const heading=()=>document.querySelector('h1.video-title,h1')?.textContent.trim();
    for(let i=0;i<80&&current();i++){
      await pause(100);
      const panel=[...document.querySelectorAll(dialog)].find(visible);
      if(!panel||!heading())continue;
      const rows=readRows(panel);
      if(!rows.length)continue;
      const author=document.querySelector('a.up-name,.up-info-container a[href*="space.bilibili.com"]');
      const title=heading();
      const folders=rows.map(r=>r.name);
      if(!current()||!chrome.runtime?.id)return;
      const wanted=FavPicker.pick({
        folders,title,bvid:path.split('/')[2],
        up:author?.textContent.trim(),uid:author?.href.match(/space\.bilibili\.com\/(\d+)/)?.[1]
      },rules);
      if(!current()||!visible(panel)||title!==heading())return;
      const fresh=readRows(panel);
      if(fresh.length!==rows.length||fresh.some((r,j)=>r.name!==folders[j]||r.box!==rows[j].box))continue;
      let first;
      for(const {row,box,name} of fresh){
        if(!wanted?.includes(name)||box.checked||box.indeterminate||box.matches(':disabled')||
           row.querySelector('.disable,.disabled,.kid-playlist-tag')||!visible(row))continue;
        box.click();
        first??=row;
      }
      first?.scrollIntoView({block:'nearest'});
      return;
    }
  }

  // A manual click cancels any pending selection.
  document.addEventListener('click',event=>{
    if(!event.isTrusted)return;
    if(event.target.closest(dialog)){generation++;return}
    if(event.target.closest('.video-fav,#arc_toolbar_report .collect,.video-toolbar-left .collect')){
      select(++generation).catch(()=>{});
    }
  },true);
})();
