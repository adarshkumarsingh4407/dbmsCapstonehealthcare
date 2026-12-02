guard('admin');
const rows = {};

async function loadStats(){
  const s=await api('/admin/stats');
  const items=[['Patients',s.patients],['Doctors',s.doctors],['Upcoming appointments',s.upcoming],
               ['Pending bills',s.pending_bills],['Revenue collected','Rs '+Number(s.revenue).toLocaleString()]];
  $('stats').innerHTML=items.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>';}).join('');
  table('upcoming',await api('/admin/reports/upcoming'),
    [['appt_id','ID'],['patient','Patient'],['doctor','Doctor'],['appt_date','Date'],['appt_time','Time']]);
}

async function loadPatients(){
  table('patientTable',await api('/admin/patients?q='+encodeURIComponent($('q').value)),
    [['patient_id','ID'],['name','Naam'],['gender','Gender'],['dob','DOB'],['phone','Phone'],['address','Address'],['blood_group','Blood']]);
}

async function loadDoctors(){
  const [docs,depts]=await Promise.all([api('/admin/doctors'),api('/admin/departments')]);
  opts('deptSelect',depts,'dept_id','dept_name');
  table('doctorTable',docs,
    [['doctor_id','ID'],['name','Naam'],['specialization','Specialization'],['department','Department'],['phone','Phone'],['consultation_fee','Fee']]);
}

async function loadApptForm(){
  const [p,d]=await Promise.all([api('/admin/patients'),api('/admin/doctors')]);
  opts('apPatient',p,'patient_id',function(r){return r.patient_id+' - '+r.name;});
  opts('apDoctor',d,'doctor_id',function(r){return r.name+' ('+r.specialization+')';});
}

async function loadAppts(){
  const data=await api('/admin/appointments?status='+$('apFilter').value);
  table('apptTable',data,
    [['appt_id','ID'],['patient','Patient'],['doctor','Doctor'],['department','Department'],['appt_date','Date'],['appt_time','Time'],['status','Status']],
    function(r){
      let b='';
      if(r.status==='Scheduled')
        b+='<button class="sm" onclick="setStatus('+r.appt_id+',\'Completed\')">Complete</button>'
          +'<button class="sm danger" onclick="setStatus('+r.appt_id+',\'Cancelled\')">Cancel</button>';
      if(r.status==='Completed')
        b+='<button class="sm" onclick="makeBill('+r.appt_id+')">Bill banao</button>';
      return b;
    });
}

async function loadBilling(){
  table('billTable',await api('/admin/billing'),
    [['bill_id','Bill'],['patient','Patient'],['total_amount','Total'],['paid_amount','Paid'],['balance','Baaki'],['status','Status']]);
}

async function loadReports(){
  table('deptReport',await api('/admin/reports/departments'),
    [['dept_name','Department'],['total_doctors','Doctors'],['total_appointments','Appointments'],['total_patients','Patients'],['revenue_collected','Revenue']]);
}

function setStatus(id,status){
  run(async function(){await api('/admin/appointments/'+id,'PATCH',{status:status});
    if(status==='Completed')await api('/admin/billing/'+id,'POST');
    loadAppts();},'Status update ho gaya');
}
function makeBill(id){run(async function(){await api('/admin/billing/'+id,'POST');},'Bill ban gaya');}

$('patientSearch').onsubmit=function(e){e.preventDefault();run(loadPatients);};
$('patientForm').onsubmit=function(e){e.preventDefault();
  run(async function(){await api('/admin/patients','POST',form('patientForm'));$('patientForm').reset();loadPatients();},'Patient save ho gaya');};
$('doctorForm').onsubmit=function(e){e.preventDefault();
  run(async function(){await api('/admin/doctors','POST',form('doctorForm'));$('doctorForm').reset();loadDoctors();},'Doctor save ho gaya');};
$('apptForm').onsubmit=function(e){e.preventDefault();
  run(async function(){await api('/admin/appointments','POST',form('apptForm'));loadAppts();},'Appointment book ho gayi');};
$('payForm').onsubmit=function(e){e.preventDefault();
  run(async function(){await api('/admin/payments','POST',form('payForm'));$('payForm').reset();loadBilling();},'Payment record ho gayi');};

window.onTab=function(n){
  const map={overview:loadStats,patients:loadPatients,doctors:loadDoctors,
    appointments:function(){loadApptForm();return loadAppts();},billing:loadBilling,reports:loadReports};
  run(map[n]);
};
tabs();
