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
