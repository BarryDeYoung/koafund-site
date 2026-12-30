const one = selector => document.querySelector(selector);
const menu = one('button');
const links = one('nav');
const phone = matchMedia('(max-width:767px)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const fine = matchMedia('(hover:hover) and (pointer:fine)');
const scenes = one('.scenes');
const frames = [...scenes.querySelectorAll('figure')];
const copy = [...scenes.querySelectorAll('div')];
const primary = one('#primary');
const bloom = one('.bloom');
const photo = one('.garden img');
const progress = one('#progress');

function toggle(open) {
  links.hidden = phone.matches && !open;
  menu.setAttribute('aria-expanded', String(!links.hidden));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => toggle(links.hidden);
links.onclick = () => toggle(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && phone.matches && !links.hidden) {
    toggle(false);
    menu.focus();
  }
});

function update() {
  if (reduce.matches) return;
  progress.style.transform = 'scaleX(' + scrollY / (document.documentElement.scrollHeight-innerHeight) + ')';
  if (phone.matches) return;
  const offset = Math.min(scrollY, photo.clientHeight);
  photo.style.transform = 'translateY(' + offset*.04 + 'px)';
  bloom.style.transform = 'translateY(' + -offset*.09 + 'px) rotate(' + offset*.04 + 'deg)';
  copy.forEach((block,i) => frames[i].classList.toggle('closed', i>0 && block.getBoundingClientRect().top > innerHeight/2));
}
function configure(){
  menu.hidden = !phone.matches;
  toggle(false);
  scenes.classList.toggle('pin', !phone.matches && !reduce.matches);
  for (const item of [photo,bloom,primary]) item.style.transform = '';
  update();
}
for (const query of [phone,reduce,fine]) query.onchange = configure;
configure();
addEventListener('resize',update);
addEventListener('scroll',update,{passive:true});
primary.onpointermove = e => {
  if (!fine.matches || reduce.matches || phone.matches) return;
  const box = primary.getBoundingClientRect();
  primary.style.transform = 'translate(' + (e.clientX-box.x-box.width/2)*.04 + 'px,' + (e.clientY-box.y-box.height/2)*.1 + 'px)';
};
primary.onpointerleave = () => primary.style.transform = '';
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('blockquote,#community figure').forEach(item => observer.observe(item));
}
