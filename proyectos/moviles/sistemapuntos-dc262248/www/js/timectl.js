// Hora y codificacion — generado por AppFactory. Offline, sin CDNs.
// Por defecto TODAS las horas se muestran en hora de Costa Rica
// (America/Costa_Rica, UTC-6 fijo, sin horario de verano).
// Si la app es comercial, se ajusta automaticamente a la hora global
// del dispositivo (zona horaria local del usuario).
(function(){
window.TIME_CFG={
  modo:'costarica',   // 'costarica' (defecto) | 'global' (apps comerciales — hora del dispositivo)
  zonaCR:'America/Costa_Rica',
  locale:'es-CR'
};
window.esComercial=function(){window.TIME_CFG.modo='global'};
function zona(){return window.TIME_CFG.modo==='costarica'?window.TIME_CFG.zonaCR:undefined}
window.ahora=function(){
  // Date en la zona activa — CR por defecto, dispositivo si es comercial
  return new Date(new Date().toLocaleString('en-US',{timeZone:zona()||undefined}));
};
window.horaStr=function(fecha,conSegundos){
  var d=fecha||new Date();
  return d.toLocaleTimeString(window.TIME_CFG.locale,{timeZone:zona(),hour:'2-digit',minute:'2-digit',second:conSegundos?'2-digit':undefined,hour12:true});
};
window.fechaStr=function(fecha,largo){
  var d=fecha||new Date();
  return d.toLocaleDateString(window.TIME_CFG.locale,{timeZone:zona(),weekday:largo?'long':undefined,year:'numeric',month:largo?'long':'2-digit',day:'numeric'});
};
window.fechaHora=function(fecha){return window.fechaStr(fecha)+' '+window.horaStr(fecha)};
// Para guardar en SQLite: ISO en UTC (estandar) + copia legible en zona activa
window.sello=function(){
  var d=new Date();
  return {iso:d.toISOString(),legible:window.fechaHora(d),zona:window.TIME_CFG.modo==='costarica'?'America/Costa_Rica':(Intl.DateTimeFormat().resolvedOptions().timeZone||'dispositivo')};
};
console.log('[time] modo:',window.TIME_CFG.modo,'— zona:',zona()||'dispositivo','| es-CR UTF-8');
})();
