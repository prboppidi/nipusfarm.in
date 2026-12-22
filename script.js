{
  const $ = id => document.getElementById(id);
  const WHATSAPP = '919010091144';

  // Navigation
  const nav = $('nav'), menu = $('menu');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  $('links').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  $('year').textContent = new Date().getFullYear();

  // Activities
  $('chips').innerHTML = ['Swimming pool', 'Bonfire', 'BBQ', 'Volleyball', 'Farm tour', 'Cooking class', 'Animal feeding', 'Fruit picking']
    .map(a => `<label class="pick"><input type="checkbox" name="activity" value="${a}"><span>${a}</span></label>`).join('');

  // Dates, kept in the visitor's own time zone
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nextDay = s => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + 1)); };
  const today = iso(new Date());
  const checkin = $('checkin'), checkout = $('checkout');
  checkin.min = today;
  checkout.min = nextDay(today);
  checkin.onchange = () => {
    checkout.min = nextDay(checkin.value || today);
    if (checkout.value && checkout.value < checkout.min) checkout.value = checkout.min;
  };

  // Day outing or night stay: one choice shared by the hero and the form
  const lines = {
    day: 'Swim, pick fruit, feed the hens and be home by evening. An acre of green, about 10 km from the Outer Ring Road near Shamirpet.',
    night: 'BBQ on the coals, a fire under the stars and a cottage to wake up in. An acre of quiet, about 10 km from the Outer Ring Road near Shamirpet.'
  };
  const setVisit = v => {
    const night = v === 'night';
    $('home').classList.toggle('is-night', night);
    document.querySelectorAll('[data-visit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.visit === v));
    document.querySelector(`input[name=visit][value=${v}]`).checked = true;
    $('hero-line').textContent = lines[v];
    $('hero-cta').textContent = night ? 'Book a night stay' : 'Book a day outing';
    $('in-label').textContent = night ? 'Check-in date' : 'Date of visit';
    $('slot-wrap').hidden = night;
    $('out-wrap').hidden = !night;
    checkout.required = night;
    checkout.disabled = !night;
  };
  document.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => setVisit(b.dataset.visit));
  document.querySelectorAll('input[name=visit]').forEach(r => r.onchange = () => setVisit(r.value));
  setVisit(document.querySelector('input[name=visit]:checked').value);

  // Enquiry opens WhatsApp with the message ready to send
  $('form').onsubmit = e => {
    e.preventDefault();
    const night = document.querySelector('input[name=visit]:checked').value === 'night';
    const likes = [...document.querySelectorAll('input[name=activity]:checked')].map(i => i.value);
    const note = $('note').value.trim();
    const text = [
      "Hi! I'd like to enquire about a visit to Nipun's Farm.", '',
      `*Name:* ${$('name').value.trim()}`,
      `*Contact:* ${$('reach').value.trim()}`,
      `*Type:* ${night ? 'Night stay' : 'Day outing'}`,
      night ? `*Dates:* ${checkin.value} to ${checkout.value}` : `*Date:* ${checkin.value}, ${$('slot').value}`,
      `*Guests:* ${$('guests').value}`,
      `*Occasion:* ${$('occasion').value}`,
      likes.length && `*Interested in:* ${likes.join(', ')}`,
      note && `*Notes:* ${note}`
    ].filter(l => l || l === '').join('\n');
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener');
    $('status').innerHTML = 'Your message is ready in WhatsApp. Press send there to reach us. <a target="_blank" rel="noopener">Didn\'t open? Try again.</a>';
    $('status').querySelector('a').href = url;
  };
}
