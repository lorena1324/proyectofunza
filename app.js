
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
let cargas = [];
let documentoFotoBase64 = null;

function fileToBase64(f){return new Promise(r=>{if(!f)r(null);const rd=new FileReader();rd.onload=()=>r(rd.result);rd.readAsDataURL(f);});}

// Modal
const modalBack=$('#modalBack');
$('#addCarga').onclick=()=>openModal();
$('#closeModal').onclick=$('#cancelModal').onclick=()=>modalBack.style.display='none';
function openModal(){
  modalBack.style.display='flex';
  $('#destino').value='';$('#tipoVeh').value='Tráiler';$('#placa').value='';
  $('#muelle').value='Muelle 1';$('#horaInicio').value='';$('#horaFin').value='';
  $('#cantidad').value='';$('#funcionarios').value='';$('#cajasPorFuncionario').value='';
  $$('input[name=tm]').forEach(r=>r.checked=r.value==='No');$('#tmFields').classList.add('hidden');
}

// TM show/hide y duración automática
$$('input[name=tm]').forEach(r=>r.onchange=()=>$('#tmFields').classList.toggle('hidden',r.value!=='Si'));
$('#tmInicio').onchange=$('#tmFin').onchange=()=>{
  const s=$('#tmInicio').value, e=$('#tmFin').value;
  if(s&&e){const [sh,sm]=s.split(':').map(Number),[eh,em]=e.split(':').map(Number);
  const mins=(eh*60+em)-(sh*60+sm);$('#tmDuracion').value=mins>0?mins:'';}
};

// cajas por funcionario
$('#cantidad').oninput=$('#funcionarios').oninput=()=>{
  const c=+$('#cantidad').value||0,f=+$('#funcionarios').value||0;
  $('#cajasPorFuncionario').value=f?(c/f).toFixed(2)+' cajas/hombre':'';
};

// guardar cargue
$('#saveCarga').onclick=async()=>{
  const tm=$('input[name=tm]:checked').value;
  const c={
    id:Date.now(),destino:$('#destino').value,placa:$('#placa').value,tipoVeh:$('#tipoVeh').value,
    muelle:$('#muelle').value,horaInicio:$('#horaInicio').value,horaFin:$('#horaFin').value,
    cantidad:+$('#cantidad').value,funcionarios:+$('#funcionarios').value,
    cajasPorFuncionario:+$('#funcionarios').value?(+$('#cantidad').value / +$('#funcionarios').value):0,
    tiempoMuerto:tm==='Si',tmInicio:$('#tmInicio').value,tmFin:$('#tmFin').value,
    duracionTM:tm==='Si'?+$('#tmDuracion').value:0,motivoTM:$('#motivoTM').value,
    foto:$('#fotoCarga').files[0]?await fileToBase64($('#fotoCarga').files[0]):null
  };
  cargas.push(c);render();modalBack.style.display='none';
};

function render(){
  const div=$('#cargasList');div.innerHTML='';
  cargas.forEach(c=>{
    const el=document.createElement('div');el.className='card';
    el.innerHTML=`<b>${c.destino}</b> — ${c.placa}<br>
    ${c.tipoVeh} | Muelle ${c.muelle}<br>
    Cajas: ${c.cantidad} | Func: ${c.funcionarios}<br>
    ${c.tiempoMuerto?`⏸️ TM ${c.duracionTM}min — ${c.motivoTM}`:'Sin TM'}<br>
    <button class="btn ghost" data-id="${c.id}">Eliminar</button>`;
    el.querySelector('button').onclick=()=>{cargas=cargas.filter(x=>x.id!==c.id);render();};
    div.append(el);
  });
  const totC=cargas.length,totCx=cargas.reduce((s,c)=>s+(c.cantidad||0),0),
        totF=cargas.reduce((s,c)=>s+(c.funcionarios||0),0),
        totTM=cargas.reduce((s,c)=>s+(c.duracionTM||0),0),
        prom=totF?(totCx/totF).toFixed(2):0;
  $('#totalCargues').textContent=totC;$('#totalCajas').textContent=totCx;
  $('#totalFunc').textContent=totF;$('#totalTM').textContent=totTM;
  $('#promCajas').textContent=prom;$('#carguesTM').textContent=cargas.filter(c=>c.tiempoMuerto).length;
}

// guardar borrador
$('#guardarBtn').onclick=()=>{
  const draft={fecha:$('#fecha').value,turno:$('#turno').value,coord:$('#coordinador').value,cargas};
  localStorage.setItem('inlotrans_draft',JSON.stringify(draft));
  alert('Borrador guardado.');
};

// cargar borrador
(function(){
  const d=localStorage.getItem('inlotrans_draft');if(!d)return;
  try{const j=JSON.parse(d);$('#fecha').value=j.fecha||'';$('#turno').value=j.turno||'';$('#coordinador').value=j.coord||'';cargas=j.cargas||[];render();}catch{}
})();

// enviar
$('#enviarBtn').onclick=async()=>{
  if(!$('#fecha').value||!$('#turno').value||!$('#coordinador').value){alert('Complete los campos principales');return;}
  const payload={fecha:$('#fecha').value,turno:$('#turno').value,coord:$('#coordinador').value,cargas,enviadoEn:new Date().toISOString()};
  const API_URL='https://tuproyecto.vercel.app/api/cargues';
  try{
    $('#enviarBtn').disabled=true;$('#enviarBtn').textContent='Enviando...';
    const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    alert(r.ok?'Enviado con éxito':'Error al enviar');
  }catch(e){alert('Error '+e.message);}finally{$('#enviarBtn').disabled=false;$('#enviarBtn').textContent='Enviar informe';}
};

