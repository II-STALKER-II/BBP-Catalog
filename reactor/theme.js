const pref=localStorage.getItem('fdTheme')||'reactor'
document.body.dataset.theme=pref
const themeSelect=document.getElementById('theme')
if(themeSelect){themeSelect.value=pref;themeSelect.onchange=()=>{document.body.dataset.theme=themeSelect.value;localStorage.setItem('fdTheme',themeSelect.value)}}
