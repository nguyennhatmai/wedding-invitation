/* Copy and data per URL variant: ?v=b (bride, default) | ?v=g (groom), ?a=p (parents' formal wording). */
const invitationVersion=document.documentElement.dataset.version;
const invitationAudience=new URLSearchParams(location.search).get('a')==='p'?'p':'f';
const requestedReceptionTime=new URLSearchParams(location.search).get('receptionTime');
const receptionTime=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(requestedReceptionTime)?requestedReceptionTime:'';
if(invitationAudience==='p'){
 document.querySelector('.invitation-panel .eyebrow .vi').textContent='HAI CON CHÚNG TÔI';
 const parentCopy={
 '.intro .vi':'TRÂN TRỌNG KÍNH MỜI',
 '.invitation-panel .copy .vi':invitationVersion==='g'?'Trân trọng kính mời quý khách đến dự lễ thành hôn và chung vui cùng gia đình chúng tôi.':'Trân trọng kính mời quý khách đến dự tiệc và chung vui cùng gia đình chúng tôi.',
 '#about-title .vi':'Câu chuyện của hai con',
 '.about-section .section-subtitle .vi':'Mai & Quang · Những kỷ niệm đáng nhớ',
 '.details > h2 .vi':'Kính mời quý khách đến chung vui',
 '.rsvp-section .copy .vi':'Kính mong quý khách xác nhận tham dự để gia đình được đón tiếp chu đáo.',
 'label[for="guest-name"] .vi':'Họ và tên quý khách',
 '#rsvp-form legend .vi':'Quý khách có thể tham dự không?',
 '.radio-label:first-of-type > span .vi':'Tôi sẽ tham dự',
 '.radio-label:nth-of-type(2) > span .vi':'Rất tiếc, tôi không thể tham dự',
 'label[for="party-size"] .vi':'Số người tham dự (bao gồm quý khách)',
 '.footer-love .vi':'Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.'
 };
 Object.entries(parentCopy).forEach(([selector,text])=>{document.querySelector(selector).textContent=text});

}
// ?to=Tên người nhận replaces the line above the envelope: "Kính mời <tên>" / "Dear <name>" (text only, max 80 chars).
const invitationRecipient=(new URLSearchParams(location.search).get('to')||'').trim().slice(0,80);
if(invitationRecipient){
 const line=(label)=>{const tag=document.createElement('span');tag.className='recipient-label';tag.textContent=label;const name=document.createElement('span');name.className='recipient-name';name.textContent=invitationRecipient;return [tag,name]};
 document.querySelector('.intro .vi').replaceChildren(...line(invitationAudience==='p'?'Trân trọng kính mời':'Kính mời'));
 document.querySelector('.intro .en').replaceChildren(...line('Dear'));
 document.querySelector('.intro').classList.add('has-recipient');
}
// Forms of address across all Vietnamese copy (friends wording only; text only, max 30 chars; keeps CAPS / Capitalised):
//  ?x=anh / chị / em / anh chị … replaces "bạn";  ?w=chúng em / chúng con / tụi mình … replaces "chúng mình".
const addressParam=k=>(new URLSearchParams(location.search).get(k)||'').normalize('NFC').trim().slice(0,30);
const invitationPronoun=invitationAudience==='p'?'':addressParam('x');
const invitationSelf=invitationAudience==='p'?'':addressParam('w');
window.personalizeVi=text=>{
 const swap=(t,word,by)=>!by?t:t.replace(new RegExp('(?<!\\p{L})('+word+')(?!\\p{L})','giu'),m=>
  m===m.toLocaleUpperCase('vi')?by.toLocaleUpperCase('vi'):m[0]!==m[0].toLocaleLowerCase('vi')?by[0].toLocaleUpperCase('vi')+by.slice(1):by);
 return swap(swap(text,'chúng mình',invitationSelf),'bạn',invitationPronoun);
};
if(invitationPronoun||invitationSelf){
 document.querySelectorAll('.vi').forEach(span=>{
  const walker=document.createTreeWalker(span,NodeFilter.SHOW_TEXT);
  for(let node;(node=walker.nextNode());) if(!node.parentElement.closest(".recipient-name")) node.nodeValue=personalizeVi(node.nodeValue);
 });
}


if(invitationVersion==='g'){
 const groomTimes=['16:00','16:30',receptionTime||'16:45','18:00'];
 const groomLabels=['Đón khách','Lễ thành hôn','Tiệc cưới','Kết thúc'];
 const groomEnglish=['Guest arrival','Wedding ceremony','Wedding reception','Farewell'];
 document.querySelectorAll('.wedding-timeline li').forEach((item,i)=>{item.querySelector('h3 .vi').textContent=groomLabels[i];item.querySelector('h3 .en').textContent=groomEnglish[i]});
 document.querySelectorAll('.wedding-timeline .timeline-time').forEach((time,i)=>{time.querySelectorAll('.vi,.en').forEach(label=>label.textContent=groomTimes[i])});
 document.querySelector('.timeline-section .section-subtitle .vi').textContent='Lịch trình tiệc cưới nhà trai';
 document.querySelector('.timeline-section .section-subtitle .en').textContent="Groom’s wedding celebration";
 document.querySelector('.monogram').textContent='Q & M';
 const names=document.querySelector('#names');names.innerHTML='<span class="name-mai">Quang</span><em>&</em><span class="name-quang">Mai</span>';names.setAttribute('aria-label','Tuấn Quang & Nhat Mai');
 document.querySelector('#open').setAttribute('aria-label','Mở thiệp Q & M / Open Q & M invitation');
 document.querySelectorAll('.section-subtitle,.footer-love').forEach(el=>{el.querySelectorAll('.vi,.en').forEach(t=>{t.textContent=t.textContent.replaceAll('Mai & Quang','Quang & Mai')})});
 const family=document.querySelector('.family-intro');family.prepend(family.lastElementChild);
 document.title='Quang & Mai — Wedding Invitation';

 document.querySelectorAll('.envelope-piece').forEach(piece=>{const seal=piece.classList.contains('piece-seal');piece.querySelector('source').srcset=seal?'assets/images/envelope-coral-desktop-qm.webp':'assets/images/envelope-coral-desktop.webp';piece.querySelector('img').src=seal?'assets/images/envelope-coral-mobile-qm.webp':'assets/images/envelope-coral-mobile.webp'});
 document.querySelector('#floral-lines feFlood')?.setAttribute('flood-color','#A45246');
 const venue=document.querySelectorAll('.details-grid .detail')[1];
 venue.querySelector('p .vi').textContent='Cổng số 4 Đại học Quốc gia, Đại lộ Thăng Long kéo dài, Thôn 7, Hòa Lạc, Hà Nội.';
 venue.querySelector('p .en').textContent='Gate 4, Vietnam National University, extended Thang Long Boulevard, Thon 7, Hoa Lac, Ha Noi';
 venue.querySelector('.notice .vi').textContent='Nhà trai';
 venue.querySelector('.notice .en').textContent="Groom's house";
 const directions=document.querySelector('a[href^="https://maps.app.goo.gl/"]');
 directions.href='https://maps.app.goo.gl/SJMbbuExxkKrRozDA';
 const calendar=document.querySelector('a[href*="calendar.google.com"]');
 const calendarUrl=new URL(calendar.href);
 calendarUrl.searchParams.set('location','Gate 4, Vietnam National University, extended Thang Long Boulevard, Thon 7, Hoa Lac, Ha Noi');
 calendarUrl.searchParams.set('details','Giờ tổ chức sẽ được thông báo. Nhà trai: Cổng số 4 Đại học Quốc gia, Đại lộ Thăng Long kéo dài, Thôn 7, Hòa Lạc, Hà Nội. / Ceremony time to be announced. Groom house: Gate 4, Vietnam National University, extended Thang Long Boulevard, Thon 7, Hoa Lac, Ha Noi. https://maps.app.goo.gl/SJMbbuExxkKrRozDA');
 calendar.href=calendarUrl.href;
 document.querySelector('a[download]').href='calendar/wedding-groom.ics';
 const calendarNote=document.querySelector('.actions + .notice');
 calendarNote.querySelector('.vi').textContent='Lịch lưu cả ngày vì chưa có giờ tổ chức.';
 calendarNote.querySelector('.en').textContent='The calendar saves an all-day event until the time is confirmed.';

}
if(invitationVersion!=='g'){
 const brideTimes=['09:30',receptionTime||'10:00','10:15','12:00'];
 const brideLabels=['Đón khách','Khai tiệc','Chung vui','Kết thúc'];
 const brideEnglish=['Guest arrival','Reception begins','Celebrate together','Farewell'];
 document.querySelectorAll('.wedding-timeline li').forEach((item,i)=>{
 item.querySelectorAll('.timeline-time .vi,.timeline-time .en').forEach(label=>label.textContent=brideTimes[i]);
 item.querySelector('h3 .vi').textContent=brideLabels[i];item.querySelector('h3 .en').textContent=brideEnglish[i];
 });
 document.querySelector('#timeline-title .vi').textContent='Lịch trình tiệc nhà gái';
 document.querySelector('.timeline-section .section-subtitle .vi').textContent='Cùng chung vui với gia đình nhà gái';
 document.querySelector('.timeline-section .section-subtitle .en').textContent='Celebrate with the bride’s family';
}
const ceremonyHour=invitationVersion==='g'?'16:30':'10:00';
document.querySelectorAll('.invitation-panel .notice, .details-grid .detail:first-child .notice').forEach(note=>{
 note.classList.add('event-time');note.querySelector('.vi').textContent=ceremonyHour;
 note.querySelector('.en').textContent=ceremonyHour;
});
const ceremonyCalendar=document.querySelector('a[href*="calendar.google.com"]');
const ceremonyUrl=new URL(ceremonyCalendar.href);
const ceremonyStart=invitationVersion==='g'?'20261227T093000Z':'20261227T030000Z';
const ceremonyEnd=invitationVersion==='g'?'20261227T110000Z':'20261227T050000Z';
ceremonyUrl.searchParams.set('dates',ceremonyStart+'/'+ceremonyEnd);
ceremonyUrl.searchParams.set('ctz','Asia/Ho_Chi_Minh');
ceremonyUrl.searchParams.set('details',ceremonyUrl.searchParams.get('details').replace('Giờ tổ chức sẽ được thông báo.',(invitationVersion==='g'?'Giờ làm lễ: ':'Giờ khai tiệc: ')+ceremonyHour+' (giờ Việt Nam).').replace('Ceremony time to be announced.',(invitationVersion==='g'?'Ceremony time: ':'Reception time: ')+ceremonyHour+' (Vietnam time).'));
ceremonyCalendar.href=ceremonyUrl.href;
const ceremonyNote=document.querySelector('.actions + .notice');
ceremonyNote.querySelector('.vi').textContent='Giờ Việt Nam (UTC+7).';
ceremonyNote.querySelector('.en').textContent='Vietnam time (UTC+7).';

