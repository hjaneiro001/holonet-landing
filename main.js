const $ = s => document.querySelector(s)
const menuToggle = $('.menu-toggle')
const navigationMenu = $('#navigation-menu')
function setMenuOpen(open, restoreFocus = false) {
  navigationMenu.classList.toggle('is-open', open)
  menuToggle.setAttribute('aria-expanded', String(open))
  menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
  if (restoreFocus) menuToggle.focus()
}
menuToggle.onclick = () => setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true')
navigationMenu.addEventListener('click', event => {
  if (event.target.closest('a,button')) setMenuOpen(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false, true)
  }
})
document.addEventListener('click', event => {
  if (!event.target.closest('header nav')) setMenuOpen(false)
})
matchMedia('(max-width: 930px)').addEventListener('change', () => setMenuOpen(false))
const examples=[
 ['¿Cómo vienen las ventas esta semana?','Vendiste un <b>24% más</b> que la semana pasada. El viernes fue tu mejor día.','Ventas de la semana','$ 1.240.000',['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],[120,160,130,210,280,190,150],' mil'],
 ['¿Qué tengo que reponer primero?','Empezá por las <b>remeras negras</b>. Te quedan 6 y vendés 3 por día.','Stock para los próximos','2 días',['Remeras','Buzos','Jeans','Camisas'],[6,12,15,19],' unidades'],
 ['¿Cuánto tengo pendiente de cobro?','El <b>60% vence el lunes</b>. Podés enviar un recordatorio antes del fin de semana.','Pendiente de cobro','$ 500.000',['Lun','Mar','Mié','Jue','Vie'],[300,40,80,50,30],' mil']
]
const tabs=[...document.querySelectorAll('.tabs button')]
function show(i){
 const [q,a,t,total,days,values,unit]=examples[i]
 $('.question').textContent=q
 $('.reply').innerHTML=`<div class="answer"><img src="assets/Holo.svg" width="30" alt="Holo"><div>${a}</div></div><div class="chart"><small>${t}</small><strong>${total}</strong><div class="bars">${days.map((d,j)=>`<div><i style="height:${values[j]/Math.max(...values)*100}%" title="${d} · ${values[j]+unit}"></i>${d}</div>`).join('')}</div></div>`
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
tabs.forEach((b,i)=>b.onclick=()=>show(i))
show(0)
const dialog=$('dialog')
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function openInfo(icon,title,text){
 $('dialog img').src='assets/'+icon+'.svg'
 $('#title').textContent=title
 $('dialog p').textContent=text
 $('.options').replaceChildren()
 dialog.showModal()
}
document.querySelectorAll('[data-demo]').forEach(btn=>btn.onclick=()=>{
 openInfo('Holo','Preguntale a Holo','Elegí una pregunta para ver la respuesta con datos de ejemplo.')
 examples.forEach(([q],i)=>{
 const button=document.createElement('button')
 button.textContent=q
 button.onclick=()=>{show(i);dialog.close();tabs[i].focus({preventScroll:true});$('#holo').scrollIntoView({block:'center'})}
 $('.options').append(button)
 })
})
const apps={Meli:'Integración con Mercado Libre.',Planta:'Seguimiento y control de la producción.',ARCA:'Conexión con los servicios de ARCA.',Salary:'Gestión y liquidación de sueldos.',Team:'Organización del trabajo en equipo.',Portal:'Acceso para tus clientes.',eShop:'Tu tienda en línea.',Agentes:'Asistentes de IA para ventas, soporte, datos, stock y finanzas.'}
for(const [name,description] of Object.entries(apps)){
 const button=document.createElement('button')
 button.innerHTML=`<img src="assets/${name}.svg" alt="">${name}`
 button.onclick=()=>openInfo(name,'Holonet '+name,description)
 $('.icons').append(button)
}

const stages = [...document.querySelectorAll('.steps button')]
const details = [
  ['Presupuesto #0042', $('.detail p').textContent],
  ['Pedido #0186', 'Depósito recibe el pedido de 24 remeras, registra la cantidad de bultos y marca el pedido como preparado.'],
  ['Remito #0091', 'Al entregar la mercadería, emitís el remito por las 24 remeras. La entrega queda pendiente de facturación.'],
  ['Factura #0125', 'Seleccionás el remito y facturás $ 360.000 a Casa Norte. También podés facturar directamente desde el pedido.']
]
function selectStage(index) {
  stages.forEach((stage, i) => stage.setAttribute('aria-pressed', i === index))
  $('.detail strong').textContent = details[index][0]
  $('.detail p').textContent = details[index][1]
  $('.detail').style.setProperty('--tone', stages[index].style.getPropertyValue('--tone'))
  $('.detail button').onclick = () => selectStage((index + 1) % stages.length)
}
stages.forEach((stage, i) => stage.onclick = () => selectStage(i))
selectStage(0)

const packagesInput = $('#packages')
$('#prepare').onclick = () => {
  if (!packagesInput.reportValidity()) return
  const ready = !packagesInput.disabled
  packagesInput.disabled = ready
  $('#status').textContent = ready ? 'Preparado' : 'Pendiente'
  $('#status').classList.toggle('ready', ready)
  $('#prepare').textContent = ready ? 'Volver a pendiente' : 'Marcar como preparado'
  $('#result').textContent = ready
    ? 'Pedido preparado en ' + packagesInput.value + (packagesInput.valueAsNumber === 1 ? ' bulto.' : ' bultos.')
    : 'Probá el cambio de estado con este pedido.'
}

// Demos locales: no suben archivos, graban audio ni crean registros reales.
const invoiceButton = $('#read-invoice')
invoiceButton.onclick = () => {
  const result = $('#invoice-result')
  result.hidden = !result.hidden
  invoiceButton.lastChild.textContent = result.hidden ? ' →' : ' ↑'
  invoiceButton.setAttribute('aria-expanded', String(!result.hidden))
  $('#invoice-status').textContent = result.hidden
    ? 'Probá la lectura con esta factura de ejemplo.'
    : 'Lectura de ejemplo completada. No se registró ninguna compra.'
}
invoiceButton.setAttribute('aria-controls', 'invoice-result')
invoiceButton.setAttribute('aria-expanded', 'false')

const dictateButton = $('#dictate-order')
let voiceTimer
dictateButton.onclick = () => {
  clearTimeout(voiceTimer)
  $('#voice-transcript').hidden = false
  $('#voice-order').hidden = true
  $('#voice-order > strong').textContent = 'Pedido listo para confirmar'
  $('#confirm-voice-order').hidden = false
  $('.voice-wave').classList.add('is-playing')
  dictateButton.disabled = true
  $('#voice-status').textContent = 'Holo está organizando el pedido de ejemplo…'
  voiceTimer = setTimeout(() => {
    $('.voice-wave').classList.remove('is-playing')
    $('#voice-order').hidden = false
    dictateButton.disabled = false
    dictateButton.lastChild.textContent = ' Repetir ejemplo'
    $('#voice-status').textContent = 'Revisá los datos y confirmá el pedido de ejemplo.'
  }, 1600)
}
$('#confirm-voice-order').onclick = () => {
  $('#voice-order > strong').textContent = 'Pedido de ejemplo registrado ✓'
  $('#confirm-voice-order').hidden = true
  $('#voice-status').textContent = 'Demo completada. El pedido no se guardó en una cuenta real.'
}
$('#contact-form').addEventListener('submit', event => {
  event.preventDefault()
  if (!event.currentTarget.reportValidity()) return
  $('#contact-status').textContent = 'Los campos están completos. Tu consulta todavía no se envió; por ahora podés contactarnos por WhatsApp al 11 5730-1987.'
})
$('#contact-form').addEventListener('input', () => {
  $('#contact-status').textContent = ''
})
