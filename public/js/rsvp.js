/* Confirm success only after Apps Script acknowledges the saved row.
   text/plain avoids a preflight; never use no-cors (its response is unreadable). */
const rsvpForm=document.querySelector('#rsvp-form'),rsvpStatus=document.querySelector('#rsvp-status');
const rsvpName=document.querySelector('#guest-name'),rsvpParty=document.querySelector('#party-size');
const rsvpButton=document.querySelector('#rsvp-submit');
const recipient=(new URLSearchParams(location.search).get('to')||'').trim().slice(0,120);
if(recipient)rsvpName.value=recipient;
let sending=false,lastFingerprint='',rsvpId='';
function statusMessage(vi,en){
 rsvpStatus.replaceChildren();
 for(const [lang,text] of [['vi',window.personalizeVi?window.personalizeVi(vi):vi],['en',en]]){
  const span=document.createElement('span');span.className=lang;span.textContent=text;rsvpStatus.append(span);
 }
}
function updatePartySize(){
 const attending=rsvpForm.elements.attendance.value==='yes';
 document.querySelector('#party-size-field').hidden=!attending;rsvpParty.disabled=!attending;
}
rsvpForm.querySelectorAll('[name=attendance]').forEach(r=>r.addEventListener('change',updatePartySize));
updatePartySize();
rsvpForm.addEventListener('submit',async event=>{
 event.preventDefault();
 if(sending||!rsvpForm.reportValidity())return;
 if(!rsvpName.value.trim()){rsvpName.setCustomValidity(document.body.dataset.lang==='en'?'Please enter your name.':'Vui lòng nhập họ tên.');rsvpName.reportValidity();return;}
 if(!window.RSVP_ENDPOINT){
  statusMessage('Chức năng xác nhận chưa được kết nối. Vui lòng liên hệ Mai hoặc Quang để phản hồi.','RSVP is not connected yet. Please contact Mai or Quang to reply.');return;
 }
 const form=new FormData(rsvpForm);
 const payload={name:rsvpName.value.trim(),attendance:form.get('attendance'),guests:form.get('attendance')==='yes'?Number(form.get('guests')):0,message:String(form.get('message')||'').trim(),website:String(form.get('website')||''),side:invitationVersion,audience:invitationAudience};
 const fingerprint=JSON.stringify(payload);
 if(fingerprint!==lastFingerprint){rsvpId=crypto.randomUUID();lastFingerprint=fingerprint;}
 payload.id=rsvpId;
 sending=true;rsvpButton.disabled=true;rsvpForm.setAttribute('aria-busy','true');
 statusMessage('Đang gửi…','Sending…');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch(window.RSVP_ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:controller.signal});
  const result=await response.json();
  if(!response.ok||result.ok!==true)throw Error('Save not confirmed');
  statusMessage(invitationAudience==='p'?'Xin trân trọng cảm ơn quý khách. Gia đình đã nhận được phản hồi và rất mong được đón tiếp quý khách trong ngày vui.':'Cảm ơn bạn đã phản hồi. Mai & Quang rất mong được gặp bạn trong ngày vui!','Thank you for your reply. Mai & Quang look forward to celebrating with you!');
  if(payload.attendance==='no')statusMessage(invitationAudience==='p'?'Xin trân trọng cảm ơn quý khách đã phản hồi. Gia đình rất tiếc chưa thể đón tiếp quý khách trong dịp này.':'Cảm ơn bạn đã phản hồi. Thật tiếc khi không thể gặp bạn trong ngày vui này!','Thank you for letting us know. We will miss you on our special day!');
 }catch{
  statusMessage('Chưa xác nhận được phản hồi. Vui lòng thử lại; thông tin đã nhập vẫn được giữ.','Your reply could not be confirmed. Please try again; your information has been kept.');
 }finally{clearTimeout(timeout);sending=false;rsvpButton.disabled=false;rsvpForm.removeAttribute('aria-busy');}
});
rsvpName.addEventListener('input',()=>rsvpName.setCustomValidity(''));

const motionObserver=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)entry.target.classList.add('in-view')}},{threshold:.12}):null;
if(motionObserver)document.querySelectorAll('.detail,.rsvp-section,.about-grid,.timeline-section').forEach(el=>{el.classList.add('motion-section');motionObserver.observe(el)});
