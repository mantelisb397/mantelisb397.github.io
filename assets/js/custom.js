// LD11 – kontaktų forma
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('cv-contact-form');
  if (!form) return;
  const fields = [...form.querySelectorAll('input')];
  const send = document.getElementById('cv-send');
  const result = document.getElementById('cv-result');
  const phone = form.elements.phone;
  const labels = {firstName:'Vardas',lastName:'Pavardė',email:'El. paštas',phone:'Tel. numeris',address:'Adresas',design:'Dizainas',content:'Turinys',usability:'Patogumas'};
  function error(field) {
    const value = field.value.trim();
    if (!value) return 'Privalomas laukas.';
    if (['firstName','lastName'].includes(field.name) && !/^\p{L}+$/u.test(value)) return 'Įveskite tik raides.';
    if (field.name === 'email' && (!field.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) return 'Neteisingas el. pašto formatas.';
    if (field.name === 'phone' && !/^\+370 6\d{2} \d{5}$/.test(value)) return 'Naudokite formatą +370 6xx xxxxx.';
    if (field.type === 'number' && (!field.validity.valid || !Number.isInteger(Number(value)) || Number(value)<1 || Number(value)>10)) return 'Įveskite sveiką skaičių nuo 1 iki 10.';
    return '';
  }
  function validate(field, show) {
    const message = error(field);
    if (show) {
      field.classList.toggle('is-invalid', !!message);
      field.setAttribute('aria-invalid', String(!!message));
      document.getElementById(field.id+'-error').textContent = message;
    }
    return !message;
  }
  function refresh() { send.disabled = !fields.every(f => validate(f,false)); }
  function formatPhone() {
    let digits = phone.value.replace(/\D/g,'');
    if (digits.startsWith('370')) digits = digits.slice(3);
    else if (digits.startsWith('8') || digits.startsWith('0')) digits = digits.slice(1);
    digits = digits.slice(0,8);
    phone.value = digits ? '+370 '+digits.slice(0,3)+(digits.length>3?' '+digits.slice(3):'') : '';
  }
  fields.forEach(field => {
    field.addEventListener('input', () => {
      if (field === phone) formatPhone();
      validate(field,true);
      refresh();
    });
    field.addEventListener('blur', () => validate(field,true));
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!fields.map(f=>validate(f,true)).every(Boolean)) { refresh(); return; }
    const data = Object.fromEntries(fields.map(f=>[f.name,f.type==='number'?Number(f.value):f.value.trim()]));
    console.log(data);
    const average = (data.design+data.content+data.usability)/3;
    result.replaceChildren();
    for (const [key,value] of Object.entries(data)) {
      const p = document.createElement('p');
      p.textContent = labels[key]+': ';
      if (key==='email') { const a=document.createElement('a'); a.href='mailto:'+value; a.textContent=value; p.append(a); }
      else p.append(String(value));
      result.append(p);
    }
    const p=document.createElement('p');
    p.className='cv-average';
    p.textContent=data.firstName+' '+data.lastName+': '+average.toFixed(2);
    result.append(p);
    result.hidden=false;
  });
  form.addEventListener('reset', () => {
    fields.forEach(f=>{f.classList.remove('is-invalid');f.removeAttribute('aria-invalid');document.getElementById(f.id+'-error').textContent='';});
    result.replaceChildren(); result.hidden=true; send.disabled=true;
  });
  refresh();
});

// LD12 – kompetencijų pažanga
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('competencies');
  if (!root) return;
  const statuses = {planned:'Planuojama', learning:'Mokomasi', completed:'Atlikta'};
  const skills = [
    {id:'events',name:'JavaScript įvykiai',status:'planned',xp:60},
    {id:'dom',name:'DOM valdymas',status:'planned',xp:50},
    {id:'animations',name:'CSS animacijos',status:'learning',xp:50},
    {id:'validation',name:'Formų validacija',status:'learning',xp:40},
    {id:'matlab',name:'MATLAB',status:'learning',xp:60},
    {id:'html',name:'HTML pagrindai',status:'completed',xp:60},
    {id:'github',name:'GitHub Pages',status:'completed',xp:40},
    {id:'layout',name:'Flexbox ir Grid',status:'completed',xp:60}
  ];
  const storageKey = 'cv-ld12-skill-statuses';
  const byId = id => document.getElementById(id);
  function restoreStates() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      skills.forEach(skill => {
        if (saved && Object.hasOwn(statuses,saved[skill.id])) skill.status = saved[skill.id];
      });
    } catch (error) { console.warn('Nepavyko atkurti būsenų.',error); }
  }
  function saveStates() {
    try {
      localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(skills.map(s=>[s.id,s.status]))));
    } catch (error) { console.warn('Nepavyko išsaugoti būsenų.',error); }
  }
  function renderSkills(focusId) {
    Object.keys(statuses).forEach(status => byId('skills-'+status).replaceChildren());
    skills.forEach(skill => {
      const card = document.createElement('article');
      card.className = 'kanban-card';
      const title = document.createElement('h4');
      title.textContent = skill.name;
      const meta = document.createElement('div');
      meta.className = 'kanban-meta';
      const xp = document.createElement('strong');
      xp.textContent = skill.xp+' XP';
      const label = document.createElement('label');
      label.htmlFor = 'status-'+skill.id;
      label.textContent = 'Būsena';
      const select = document.createElement('select');
      select.id = label.htmlFor;
      select.className = 'skill-status';
      select.setAttribute('aria-label',skill.name+' – būsena');
      Object.entries(statuses).forEach(([value,text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.append(option);
      });
      select.value = skill.status;
      select.addEventListener('change', () => changeStatus(skill.id,select.value));
      meta.append(label,xp);
      card.append(title,meta,select);
      byId('skills-'+skill.status).append(card);
    });
    if (focusId) byId('status-'+focusId)?.focus({preventScroll:true});
  }
  function getLevel(xp) {
    if (xp >= 300) return {level:4,rank:'Profesionalas',start:300,end:300};
    if (xp >= 150) return {level:3,rank:'Specialistas',start:150,end:300};
    if (xp >= 50) return {level:2,rank:'Praktikantas',start:50,end:150};
    return {level:1,rank:'Pradedantysis',start:0,end:50};
  }
  function updateProgress(xp,info) {
    const percent = info.level===4 ? 100 : (xp-info.start)/(info.end-info.start)*100;
    byId('xp-bar').value = percent;
    byId('xp-label').textContent = info.level===4 ? 'Pasiektas maksimalus lygis – 100 %' : 'Progresas iki '+(info.level+1)+' lygio: '+(xp-info.start)+' / '+(info.end-info.start)+' XP ('+percent.toLocaleString('lt-LT',{maximumFractionDigits:1})+' %)';
  }
  function updateStats() {
    const completed = skills.filter(s=>s.status==='completed');
    const xp = completed.reduce((sum,s)=>sum+s.xp,0);
    const info = getLevel(xp);
    byId('total-xp').textContent = xp+' XP';
    byId('current-level').textContent = info.level;
    byId('current-rank').textContent = info.rank;
    byId('skill-count').textContent = skills.length;
    byId('completed-count').textContent = completed.length;
    byId('completed-percent').textContent = (100*completed.length/skills.length).toLocaleString('lt-LT',{maximumFractionDigits:1})+' %';
    updateProgress(xp,info);
  }
  function changeStatus(id,status) {
    const skill = skills.find(s=>s.id===id);
    if (!skill || !Object.hasOwn(statuses,status)) return;
    skill.status = status;
    saveStates();
    renderSkills(id);
    updateStats();
  }
  restoreStates();
  renderSkills();
  updateStats();
});
