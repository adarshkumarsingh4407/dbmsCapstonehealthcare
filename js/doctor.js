guard('doctor');
let current=null;
const cache={};

async function loadAppts(){
  const data=await api('/doctor/appointments?status='+$('fstatus').value);
  data.forEach(function(r){cache[r.appt_id]=r;});
  table('apptTable',data,
    [['appt_id','ID'],['patient','Patient'],['appt_date','Date'],['appt_time','Time'],['status','Status']],
    function(r){
      let b='<button class="sm" onclick="openAppt('+r.appt_id+')">Open</button>';
      if(r.status==='Scheduled')b+='<button class="sm" onclick="complete('+r.appt_id+')">Complete</button>';
      return b;
    });
}

async function loadPatients(){
  table('patientTable',await api('/doctor/patients'),
    [['patient_id','ID'],['name','Naam'],['gender','Gender'],['dob','DOB'],['phone','Phone'],['blood_group','Blood'],['visits','Visits']]);
}

async function openAppt(id){
  current=id;
  const r=cache[id];
  $('consultInfo').textContent='Appointment #'+id+' - '+r.patient+' ('+r.appt_date+')';
  $('consultInfo').className='';
  $('consultBody').hidden=false;
  showTab('consult');
}

async function loadConsult(){
  if(!current)return;
  const meds=await api('/doctor/medicines');
  opts('medSelect',meds,'medicine_id','name');
  const d=await api('/doctor/appointments/'+current+'/details');
  table('historyTable',d.history,[['condition_name','Condition'],['diagnosis_date','Date'],['notes','Notes']]);
  table('testTable',d.tests,[['test_name','Test'],['test_date','Date'],['result','Result'],['cost','Cost']]);
  table('prescTable',d.prescription,[['medicine','Medicine'],['dosage','Dosage'],['days','Din']]);
}

function complete(id){
  run(async function(){await api('/doctor/appointments/'+id+'/complete','PATCH');loadAppts();},'Appointment complete, bill ban gaya');
}

function post(formId,path,msg){
  $(formId).onsubmit=function(e){
    e.preventDefault();
    run(async function(){
      await api('/doctor/appointments/'+current+path,'POST',form(formId));
      $(formId).reset();loadConsult();
    },msg);
  };
}
post('historyForm','/history','History save ho gayi');
post('testForm','/tests','Test save ho gaya');
post('prescForm','/prescription','Prescription save ho gayi');

window.onTab=function(n){
  const map={appointments:loadAppts,patients:loadPatients,consult:loadConsult};
  run(map[n]);
};
tabs();
