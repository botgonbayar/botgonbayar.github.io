(()=>{
 const from=new URLSearchParams(location.search).get('from');
 if(from!=='projects' && from!=='about')return;
 const label=from==='projects'?'Projects':'About';
 const back=document.querySelector('[data-back]');
 const project=back.dataset.back;
 if(project==='directory'){
   for(const link of document.querySelectorAll('a[href="/writeups/ad-lab-part1/"],a[href="/writeups/ad-lab-part2/"]')){
     link.search='?from='+from;
   }
 }
 const target=from==='projects'?'/#'+project:'/about/';
 for(const link of document.querySelectorAll('[data-back]')){
   link.href=target;
   const title=link.querySelector('.nav-title');
   if(title){
     link.querySelector('.nav-label').textContent='← RETURN';
     title.textContent=label;
   }else link.textContent='← '+label;
 }
 for(const link of document.querySelectorAll('header a,nav a')){
   if(['Projects','Lab notes','About'].includes(link.textContent.trim())){
     const active=link.textContent.trim()===label;
     link.classList.toggle('active',active);
     if(active)link.setAttribute('aria-current','location');
     else link.removeAttribute('aria-current');
   }
 }
})();