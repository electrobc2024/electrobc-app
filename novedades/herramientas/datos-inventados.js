// Datos de ejemplo (ficticios) para mostrar la app sin datos reales.
(function(){
  if (localStorage.getItem('ebc-seeded')) return;
  var rnd = (function(s){ return function(){ s = (s*16807)%2147483647; return (s-1)/2147483646; }; })(42);
  var pick = a => a[Math.floor(rnd()*a.length)];
  var id = () => Math.random().toString(36).slice(2,9);
  var iso = d => d.toISOString().slice(0,10);
  var today = new Date('2026-12-09T12:00:00');
  var daysAgo = n => { var d = new Date(today); d.setDate(d.getDate()-n); return d; };

  var clients = [
    {nombre:'Adm. Torres & Asoc.', tipo:'admin', administracion:'Adm. Torres & Asoc.', telefonoAdm:'2215550101'},
    {nombre:'Adm. Del Bosque', tipo:'admin', administracion:'Adm. Del Bosque', telefonoAdm:'2215550102'},
    {nombre:'Consorcio Plaza Italia', tipo:'admin', administracion:'Consorcio Plaza Italia', telefonoAdm:'2215550103'},
    {nombre:'Clínica del Parque', tipo:'empresa', empresa:'Clínica del Parque', telefono:'2215550104'},
    {nombre:'Estudio Romero', tipo:'empresa', empresa:'Estudio Romero', telefono:'2215550105'},
    {nombre:'Panadería La Espiga', tipo:'empresa', empresa:'La Espiga', telefono:'2215550106'},
    {nombre:'Colegio San Martín', tipo:'licitacion', empresa:'Colegio San Martín', telefono:'2215550107'},
    {nombre:'Laura Méndez', tipo:'particular', telefono:'2215550108'},
    {nombre:'Pablo Giménez', tipo:'particular', telefono:'2215550109'},
    {nombre:'Carolina Paz', tipo:'particular', telefono:'2215550110'},
    {nombre:'Martín Rivas', tipo:'particular', telefono:'2215550111'},
    {nombre:'Sofía Acosta', tipo:'particular', telefono:'2215550112'}
  ].map(function(c,i){ return Object.assign({empresa:'',administracion:'',telefonoAdm:'',telefono:'',calle:'',depto:'',entreCalles:'',email:''},c,{id:'cl'+i,num:i+1}); });

  var calles = ['7','12','50','44','53','60','13','1','19','122'];
  var trabajos = [
    ['electricidad','Recambio de tablero principal'],['electricidad','Iluminación LED en palier'],
    ['electricidad','Instalación de tomas y circuito nuevo'],['plomeria','Cambio de cañería de agua'],
    ['plomeria','Reparación de pérdida en baño'],['pintura','Pintura de hall y escaleras'],
    ['pintura','Pintura exterior de fachada'],['aire','Instalación de aire split 3000 fg'],
    ['electricidad','Puesta a tierra y disyuntor'],['aire','Mantenimiento de equipos de aire']
  ];
  var statuses = ['aceptado','aceptado','aceptado','aceptado','espera','revision','generado','rechazado'];
  var quotes = [];
  for (var i=0;i<46;i++){
    var c = clients[i%clients.length]; if (i%3===0) c = clients[i%3];
    var t = pick(trabajos);
    var dago = Math.floor(i*6.3 + rnd()*4);
    var f = daysAgo(dago);
    var st = (c.id==='cl0'&&dago>=14&&dago<30)?'espera': dago<14 ? pick(['espera','revision','generado','aceptado']) : pick(statuses);
    var mo = Math.round((120 + rnd()*900))*1000, ma = rnd()<0.75 ? Math.round((60+rnd()*600))*1000 : 0;
    var tot = mo+ma, pagos=[];
    if (st==='aceptado'){
      var frac = dago>40 ? 1 : pick([0,0.5,1]); if(c.id==='cl0' && dago<130) frac = dago<70?0.5:1;
      if (frac>0) pagos.push({id:id(),desc:'Pago 1',monto:String(Math.round(tot*frac)),fecha:iso(daysAgo(Math.max(0,dago-5)))});
    }
    quotes.push({
      id:'q'+i, numero:String(355-i).padStart(4,'0'), fecha:iso(f), referencia:t[1], tipoTrabajo:[t[0]],
      cliente:{nombre:c.nombre, administracion:c.administracion, telefonoAdm:c.telefonoAdm, calle:pick(calles), numero:String(100+Math.floor(rnd()*1500)), depto:'', entreCalles:'', telefono:c.telefono},
      mdo:[{id:id(),catId:'',desc:t[1],pu:String(mo),qty:1}],
      mat: ma?[{id:id(),catId:'',desc:'Materiales',pu:String(ma),qty:1}]:[],
      aclaraciones:'Fecha a coordinar.\nPresupuesto válido por 15 días.',
      status:st, esperaDesde: st==='espera'? f.toISOString():undefined, pagos:pagos,
      responsable: i%2?'guille':'fede', autor: i%2?'guille':'fede',
      createdAt:f.toISOString()
    });
  }
  var colors = ['#F26B1D','#9333EA','#DB2777','#0891B2','#475569'];
  var acts = [];
  quotes.filter(q=>q.status==='aceptado').slice(0,9).forEach(function(q,k){
    var d = new Date(today); d.setDate(d.getDate()+(k-3));
    acts.push({id:'a'+k, quoteId:q.id, titulo:q.referencia+' · '+q.cliente.nombre, fecha:iso(d), equipo:k%2?['p1']:['p2','p3'],
      color:colors[k%colors.length], estado: k<3?'hecho':'programado', horasEst:String(k%3===0?16:8), horasReal:'', horasPorDia:'8',
      trabajaSab:false, trabajaDom:false, durManual:false, durDias:'', notas:'', createdAt:today.toISOString(), autor:'guille'});
  });
  var personas = [
    {id:'p1',nombre:'Guille',puesto:'Electricista',precioHora:'14000',horasSemana:'40',rubro:['electricidad'],activo:true},
    {id:'p2',nombre:'Fede',puesto:'Plomero',precioHora:'13000',horasSemana:'40',rubro:['plomeria'],activo:true},
    {id:'p3',nombre:'Nico',puesto:'Ayudante',precioHora:'9000',horasSemana:'36',rubro:['pintura'],activo:true}
  ].map(p=>Object.assign({descripcionPuesto:'',historial:[]},p));
  var pedidos = [
    ['Laura Méndez','Se corta la luz cuando prende el horno','12 n° 845', 'por_cotizar', 1],
    ['Adm. Del Bosque','Filtración en terraza, ver presupuesto de impermeabilización','50 n° 1210','por_visitar',0],
    ['Pablo Giménez','Instalar 2 aires en dormitorios','44 n° 377','por_cotizar',2],
    ['Clínica del Parque','Cambiar luminarias de consultorios','7 n° 1520','por_visitar',3],
    ['Carolina Paz','Pintar living y comedor','19 n° 610','por_cotizar',4]
  ].map(function(p,k){ return {id:'pd'+k,tipo:'visita',nombre:p[0],celular:'2215550'+(200+k),direccion:p[2],descripcion:p[1],notas:'',
      tipoTrabajo:[['electricidad','plomeria','aire','electricidad','pintura'][k]],fechaVisita:p[3]==='por_visitar'?iso(daysAgo(k===1?0:-2)):'', horaVisita:k===1?'10:00':'16:30',
      montoTerceros:'',gananciaPct:'',estado:p[3],fecha:daysAgo(p[4]).toISOString(),autor:k%2?'fede':'guille',responsable:k%2?'fede':'guille'}; });
  var cat = {
    mdo:[['Boca de luz',38000],['Tomacorriente',32000],['Tablero hasta 12 bocas',260000],['Pintura m2 interior',9500],['Instalación split hasta 3500 fg',180000]].map((x,k)=>({id:'m'+k,num:k+1,desc:x[0],pu:String(x[1]),unidad:'u'})),
    mat:[['Cable 2,5 mm (rollo 100 m)',89000],['Disyuntor 40A',46000],['Térmica bipolar 20A',21000],['Látex interior 20 L',118000],['Caño termofusión 20 mm',7800]].map((x,k)=>({id:'t'+k,num:k+1,desc:x[0],pu:String(x[1]),unidad:'u'}))
  };
  var S = (k,v)=>localStorage.setItem(k,JSON.stringify(v));
  S('ebc-clients-v2',clients); S('ebc-quotes-v6',quotes); S('ebc-actividades-v1',acts); S('ebc-personas-v1',personas);
  S('ebc-pedidos-v1',pedidos); S('ebc-catalog-v2',cat); var eg=[]; var cats=[['sueldos',0.28],['materiales',0.16],['combustible',0.03],['herramientas',0.02],['seguros',0.02],['varios',0.01]];
  for(var m=0;m<10;m++){ cats.forEach(function(c,k){ var d=new Date(2026,2+m,5+k*3); if(d>today) return; eg.push({id:'e'+m+'_'+k,tipo:'egreso',cat:c[0],desc:c[0]==='sueldos'?'Sueldos de la quincena':'',monto:String(Math.round(c[1]*2100000*(0.8+rnd()*0.4)/1000)*1000),fecha:iso(d),medio:'transferencia',moneda:'$',tcambio:''}); }); }
  S('ebc-egresos-v2',eg);
  S('ebc-portales-v1',{'torres-asoc':'Adm. Torres & Asoc.'});
  S('ebc-login',{u:'guille',h:'x'}); localStorage.setItem('ebc-user','guille');
  localStorage.setItem('ebc-seeded','1');
})();
