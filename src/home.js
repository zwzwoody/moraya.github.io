const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const filters = all('.filters button')
const cards = all('.card')
const input = $('input')
const params = new URLSearchParams(location.search)
let current = Math.max(0, filters.findIndex(b=>b.textContent===params.get('category')))
input.value = params.get('q') || ''
$('.query').hidden = !input.value

function render(){
  const term = input.value.trim().toLowerCase()
  let count=0
  filters.forEach((button,i)=>button.setAttribute('aria-pressed', String(current===i)))
  cards.forEach(card=>{
    card.hidden = Boolean((current && Number(card.dataset.cat)!==current) ||
      !(card.textContent+' '+card.dataset.tags).toLowerCase().includes(term))
    if(!card.hidden) count++
  })
  $('small').textContent=count+' 篇'
  $('#empty').hidden=!!count
  const url = new URL(location.href)
  for(const [key,value] of [['category',current && filters[current].textContent],['q',term]]){
    if(value) url.searchParams.set(key,value)
    else url.searchParams.delete(key)
  }
  history.replaceState(null,'',url)
}
filters.forEach((button,i)=>button.onclick=()=>{current=i;render()})
input.oninput=render
function search(open){
  $('.query').hidden=!open
  if(open){
    $('#articles').scrollIntoView()
    input.focus({preventScroll:true})
    input.select()
  }else{
    input.value=''
    render()
    filters[current].focus({preventScroll:true})
  }
}
$('#empty button').onclick=()=>{current=0;search(false)}
$('#find').onclick=()=>search(true)
$('.query button').onclick=()=>search(false)
document.addEventListener('keydown', e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search(true)}
  if(e.key==='Escape'&&!$('.query').hidden) search(false)
})
function view(list){
  $('.cards').classList.toggle('list',list)
  all('.views button').forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===list)))
  localStorage.setItem('mountain-view',list?'list':'grid')
}
all('.views button').forEach((button,i)=>button.onclick=()=>view(Boolean(i)))
$('#theme').onclick=()=>{
  const light=document.documentElement.classList.toggle('light')
  localStorage.setItem('mountain-theme',light?'light':'dark')
}
view(localStorage.getItem('mountain-view')==='list')
render()
