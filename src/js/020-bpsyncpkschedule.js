
function syncPkSchedule(){
  var g=function(id){return document.getElementById(id);};
  var dIn=g("pkScheduledDate"), cIn=g("pkIsPreOrder");
  var dMain=g("orderScheduledDate"), cMain=g("orderIsScheduled");
  if(dMain && dIn) dMain.value = dIn.value;
  var src = window.event && window.event.target;
  if(src && src.id === "pkScheduledDate" && cIn && dIn){
    var n=new Date(), p2=function(x){return String(x).padStart(2,"0");};
    var today=n.getFullYear()+"-"+p2(n.getMonth()+1)+"-"+p2(n.getDate());
    cIn.checked = !!dIn.value && dIn.value > today;
  }
  if(cMain && cIn) cMain.checked = cIn.checked;
}
