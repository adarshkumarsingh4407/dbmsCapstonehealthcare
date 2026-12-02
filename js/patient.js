guard('patient');

async function loadProfile(){
  const d=await api('/patient/me');
  const p=d.profile;
  const f=[['Patient ID',p.patient_id],['Naam',p.name],['Gender',p.gender],['Date of birth',p.dob],
           ['Phone',p.phone],['Blood group',p.blood_group],['Address',p.address]];
  $('profileBox').innerHTML=f.map(function(x){return '<div><span>'+x[0]+'</span>'+esc(x[1]||'-')+'</div>';}).join('');
  table('historyTable',d.history,[['condition_name','Condition'],['diagnosis_date','Date'],['notes','Notes']]);
}

async function loadAppts(){
  const docs=await api('/patient/doctors');
  opts('docSelect',docs,'doctor_id',function(r){
    return r.name+' - '+r.specialization+' ('+r.department+') Rs '+Number(r.consultation_fee).toLocaleString();
  });
  let slots='';
  for(let h=9;h<17;h++)['00','30'].forEach(function(m){
    const t=(h<10?'0':'')+h+':'+m+':00';
    slots+='<option value="'+t+'">'+t.slice(0,5)+'</option>';
  });
  $('timeSelect').innerHTML=slots;
  $('bookDate').min=today();

  table('apptTable',await api('/patient/appointments'),
    [['appt_id','ID'],['doctor','Doctor'],['department','Department'],['appt_date','Date'],['appt_time','Time'],['status','Status']],
    function(r){
      return r.status==='Scheduled'
        ?'<button class="sm danger" onclick="cancelAppt('+r.appt_id+')">Cancel</button>':'';
    });
}

async function loadPresc(){
  table('prescTable',await api('/patient/prescriptions'),
    [['presc_date','Date'],['doctor','Doctor'],['medicine','Medicine'],['dosage','Dosage'],['days','Din']]);
}
async function loadTests(){
  table('testTable',await api('/patient/tests'),
    [['test_date','Date'],['test_name','Test'],['result','Result'],['cost','Cost']]);
}
async function loadBills(){
  table('billTable',await api('/patient/bills'),
    [['bill_id','Bill'],['bill_date','Date'],['total_amount','Total'],['paid','Paid'],['balance','Baaki'],['status','Status']],
    function(r){
      return Number(r.balance)>0
        ?'<button class="sm" onclick="pay('+r.bill_id+')">Pay karo</button>':'';
    });
}

function cancelAppt(id){
  run(async function(){await api('/patient/appointments/'+id+'/cancel','PATCH');loadAppts();},'Appointment cancel ho gayi');
}
function pay(id){
  run(async function(){await api('/patient/bills/'+id+'/pay','POST',{method:$('payMethod').value});loadBills();},'Payment ho gayi');
}

$('bookForm').onsubmit=function(e){
  e.preventDefault();
  run(async function(){await api('/patient/appointments','POST',form('bookForm'));loadAppts();},'Appointment book ho gayi');
};

window.onTab=function(n){
  const map={profile:loadProfile,appointments:loadAppts,prescriptions:loadPresc,tests:loadTests,bills:loadBills};
  run(map[n]);
};
tabs();
