// The setup choices map onto the existing student profile fields.
function setupGuidedProfile(profile){
 const byId=id=>document.getElementById(id);
 const form=byId('profileForm');
 const field=key=>byId('p_'+key).closest('.field');
 const funding=form.querySelector('input[name="fundingSource"]').closest('.wide');
 const coverage=form.querySelector('input[name="coverageItem"]').closest('.wide');
 funding.querySelector('h2').hidden=true;
 funding.querySelector('p').hidden=true;
 form.querySelector('[data-stage="0"] .formgrid > .wide').hidden=true;
 const phoneGroup=document.createElement('div');
 phoneGroup.className='profile-phone wide';
 field('phoneCountry').before(phoneGroup);
 phoneGroup.append(field('phoneCountry'),field('phone'));
 function choice(label,id,initial,before,noLabel){
  const box=document.createElement('div'),caption=document.createElement('label'),menu=document.createElement('select');
  box.className='field wide';caption.htmlFor=id;caption.textContent=label;menu.id=id;
  for(const [value,text] of [['','Choose an answer'],['yes','Yes'],['no',noLabel]])menu.add(new Option(text,value));
  menu.value=initial;box.append(caption,menu);before.before(box);return menu;
 }
 const booked=choice('Have you booked your visa interview?','appointmentBooked',
  profile.interviewCity==='Not booked yet'?'no':profile.interviewDate||profile.interviewCity?'yes':'',field('interviewDate'),'Not yet');
 const applied=choice('Have you applied for a U.S. visa before?','priorApplication',
  Number(profile.previousAttempts)>0||profile.previousRefusal==='Yes'?'yes':String(profile.previousAttempts)==='0'&&profile.previousRefusal==='No'?'no':'',field('previousRefusal'),'No');
 const undecided=document.createElement('button');
 undecided.type='button';undecided.className='profile-home-link';undecided.textContent='I’m still deciding';
 field('postGradPlan').append(undecided);
 undecided.onclick=()=>{const input=byId('p_postGradPlan');input.value=undecided.textContent;input.dispatchEvent(new Event('input',{bubbles:true}));};
 const payer=byId('p_remainingSponsor');
 const noCosts=document.createElement('button');
 noCosts.type='button';noCosts.className='btn secondary';noCosts.textContent='No remaining costs';
 payer.before(noCosts);
 noCosts.onclick=()=>{
  payer.value=noCosts.textContent;
  payer.dispatchEvent(new Event('input',{bubbles:true}));
 };
 const selected=()=>Array.from(funding.querySelectorAll('input:checked'),input=>input.value);
 let fundingEdited=false;
 function update(){
  noCosts.setAttribute('aria-pressed',String(payer.value===noCosts.textContent));
  const sources=selected(),sport=sources.includes('Athletic scholarship'),award=sources.some(value=>/scholarship|assistantship/i.test(value));
  field('sport').hidden=!sport;
  field('sportOther').hidden=!sport||byId('p_sport').value!=='Other';
  for(const el of [coverage,field('scholarshipCoverage'),field('remainingSponsor')])el.hidden=!award;
  for(const key of ['interviewDate','interviewCountry','interviewCity'])field(key).hidden=booked.value!=='yes';
  const note=field('interviewCity').parentElement.querySelector('p.small');if(note)note.hidden=booked.value!=='yes';
  for(const key of ['previousRefusal','previousAttempts','previousTravel'])field(key).hidden=applied.value!=='yes';
 }
 window.applyProfileAnswers=values=>{
  if(fundingEdited){
   const sources=selected();
   if(!sources.includes('Athletic scholarship')){values.sport='';values.sportOther='';}
   if(!sources.some(value=>/scholarship|assistantship/i.test(value))){for(const key of ['scholarshipCoverage','remainingSponsor','coverageItems'])values[key]='';}
  }
  if(booked.value==='no'){values.interviewCity='Not booked yet';values.interviewDate='';values.interviewCountry='';}
  if(applied.value==='no'){values.previousAttempts='0';values.previousRefusal='No';}
 };
 booked.onchange=()=>{if(booked.value==='yes'&&byId('p_interviewCity').value==='Not booked yet')byId('p_interviewCity').value='';};
 applied.onchange=()=>{if(applied.value==='yes'&&byId('p_previousAttempts').value==='0')byId('p_previousAttempts').value='';};
 function edited(event){
  if(event.target.name==='fundingSource')fundingEdited=true;
  if(event.target.name==='fundingSource'&&event.target.checked){
   for(const input of funding.querySelectorAll('input:checked')){
    if(input!==event.target&&(input.value==='Not decided yet'||event.target.value==='Not decided yet'))input.checked=false;
   }
  }
  window.VisaAtlasStudentProfile.changed();
  update();
  byId('profileMockButton').hidden=true;
  byId('profileSaveButton').hidden=window.VisaAtlasStudentProfile.getStep()!==3;
  queueProfileSave();
 }
 form.oninput=edited;form.onchange=edited;update();window.VisaAtlasStudentProfile.progress();
}
