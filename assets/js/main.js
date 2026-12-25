/* JS DreamWorks — small enhancements. Every page works without this file. */
(function () {
  'use strict';

  /* ---------- Opened straight from a folder (file://) ----------
     The hosted site uses clean addresses like /digital-studio/. A computer can't serve
     a folder as a page, so when the site is opened by double-click, point links at the
     index.html inside each folder instead. Online, nothing changes. */
  if (location.protocol === 'file:') {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      if (/^([a-z]+:|#|\/\/)/i.test(href)) return;
      var m = href.match(/^([^?#]*)(.*)$/);
      var path = m[1];
      if (path === '' ) return;
      if (path === '.' || path === './' || path === '..' || /\/$/.test(path)) {
        a.setAttribute('href', path.replace(/\/?$/, '/') + 'index.html' + m[2]);
      }
    });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.hidden = false;
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 52.01rem)').addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* ---------- Brand directory ---------- */
  var directory = document.querySelector('[data-directory]');
  if (directory) {
    var items = Array.prototype.slice.call(directory.querySelectorAll('.directory__item'));
    if (items.length > 1) {
      var activate = function (item) {
        items.forEach(function (i) { i.classList.toggle('is-active', i === item); });
      };
      activate(items[0]);
      items.forEach(function (item) {
        item.addEventListener('mouseenter', function () { activate(item); });
        item.addEventListener('focusin', function () { activate(item); });
        item.addEventListener('click', function () { activate(item); });
      });
    }
  }


  /* ---------- Motion ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Header style and scroll progress bar
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.scroll-progress');
  var timeline = document.querySelector('[data-timeline]');
  var statement = document.querySelector('[data-highlight]');
  var stmtWords = [];

  // Split headings into words so they can rise in one by one.
  function splitWords(el, wrap) {
    var index = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            frag.appendChild(wrap(part, index++));
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-split]'), function (el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    splitWords(el, function (word, i) {
      var outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.style.setProperty('--wi', i);
      inner.textContent = word;
      outer.appendChild(inner);
      return outer;
    });
  });
  if (statement) {
    var goldWords = /^(understand|work|next|step,|appointment|quote\.)$/i;
    splitWords(statement, function (word) {
      var span = document.createElement('span');
      span.className = 'hl' + (goldWords.test(word) ? ' is-gold' : '');
      span.textContent = word;
      stmtWords.push(span);
      return span;
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-reveal-group]'), function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) { child.style.setProperty('--gi', i); });
  });

  // Reveal on scroll
  var revealables = document.querySelectorAll('[data-reveal], [data-split], [data-reveal-group]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(revealables, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-in'); });
  }

  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (progress) progress.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    var vh = window.innerHeight;
    if (timeline && !reduce) {
      var r = timeline.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
      timeline.style.setProperty('--p', p.toFixed(3));
    }
    if (statement && stmtWords.length) {
      if (reduce) { stmtWords.forEach(function (w) { w.classList.add('is-lit'); }); }
      else {
        var sr = statement.getBoundingClientRect();
        var sp = Math.min(1, Math.max(0, (vh * 0.85 - sr.top) / (sr.height + vh * 0.35)));
        var lit = Math.round(sp * stmtWords.length);
        stmtWords.forEach(function (w, i) { w.classList.toggle('is-lit', i < lit); });
      }
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (!reduce && finePointer) {
    // 3D tilt on cards
    Array.prototype.forEach.call(document.querySelectorAll('[data-tilt], .package'), bindTilt);
  }
  function bindTilt(card) {
    if (reduce || !finePointer) return;
    card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = 'rotateX(' + ((0.5 - y) * 8).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 10).toFixed(2) + 'deg) translateZ(0)';
        card.style.setProperty('--px', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--py', (y * 100).toFixed(1) + '%');
      });
    card.addEventListener('pointerleave', function () { card.style.transform = ''; });
  }
  if (!reduce && finePointer) {
    // Magnetic buttons
    Array.prototype.forEach.call(document.querySelectorAll('[data-magnetic]'), function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + (dx * 0.18).toFixed(1) + 'px,' + (dy * 0.28).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    // Hero: 3D stage follows the pointer, gold glow follows the cursor
    var hero = document.querySelector('.hero');
    var scene = document.querySelector('.stage__scene');
    if (hero) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        hero.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        hero.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (scene) {
          scene.style.setProperty('--ry', ((x - 0.5) * 22).toFixed(2) + 'deg');
          scene.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(2) + 'deg');
        }
      });
      hero.addEventListener('pointerleave', function () {
        if (scene) { scene.style.setProperty('--ry', '0deg'); scene.style.setProperty('--rx', '0deg'); }
      });
    }
  }

  // Gold dust particles in the hero
  var canvas = document.querySelector('[data-particles]');
  if (canvas && !reduce && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var dots = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), running = true;
    var size = function () {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(90, Math.round(w * h / 14000));
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + 0.3, vx: (Math.random() - 0.5) * 0.15, vy: -(Math.random() * 0.25 + 0.05), a: Math.random() * 0.6 + 0.2, t: Math.random() * Math.PI * 2 });
      }
    };
    var draw = function () {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy; d.t += 0.02;
        if (d.y < -5) { d.y = h + 5; d.x = Math.random() * w; }
        if (d.x < -5) d.x = w + 5; if (d.x > w + 5) d.x = -5;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232, 213, 174,' + (d.a * (0.6 + 0.4 * Math.sin(d.t))).toFixed(3) + ')';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    size();
    window.addEventListener('resize', size);
    // Pause when the hero is off screen to save battery.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && !running) { running = true; requestAnimationFrame(draw); }
        running = visible;
      }).observe(canvas);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- Work page: newest projects from data/work.json ----------
     The Work Studio saves that file, so the page picks up edits without a rebuild. */
  var workList = document.querySelector('[data-work-src]');
  if (workList && location.protocol !== 'file:' && window.fetch) {
    var workRoot = workList.getAttribute('data-work-root') || '';
    fetch(workList.getAttribute('data-work-src') + '?v=' + Math.floor(Date.now() / 60000), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data.projects) || !data.projects.length) return;
        var cards = data.projects.map(workCard).filter(Boolean);
        if (!cards.length) return;
        workList.textContent = '';
        cards.forEach(function (li) { workList.appendChild(li); bindTilt(li.firstChild); });
      })
      .catch(function () { /* keep the built cards */ });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function workCard(w, i) {
    if (!w || typeof w.name !== 'string' || typeof w.url !== 'string') return null;
    var url;
    try { url = new URL(w.url); } catch (e) { return null; }
    if (url.protocol !== 'https:') return null;
    var domain = url.hostname.replace(/^www\./, '');
    var li = el('li', 'work__item is-in');
    li.setAttribute('data-reveal', '');
    li.style.setProperty('--accent', /^#[0-9a-f]{6}$/i.test(w.accent || '') ? w.accent : '#C27C45');
    li.style.setProperty('--d', (i * 100) + 'ms');
    var a = el('a', 'work__card');
    a.href = url.href; a.rel = 'noopener'; a.setAttribute('data-tilt', '');
    var bar = el('span', 'work__browser'); bar.setAttribute('aria-hidden', 'true');
    var dots = el('span', 'work__dots'); dots.appendChild(el('i')); dots.appendChild(el('i')); dots.appendChild(el('i'));
    bar.appendChild(dots); bar.appendChild(el('span', 'work__url', domain));
    var screen = el('span', 'work__screen'); screen.setAttribute('aria-hidden', 'true');
    if (/^assets\/img\/work\/[a-z0-9._-]+$/i.test(w.logo || '')) {
      var box = el('span', 'work__logo' + (w.logoBg === 'dark' ? ' work__logo--dark' : '')); var img = el('img');
      img.src = workRoot + w.logo; img.alt = (w.name || '') + ' logo'; img.width = 400; img.height = 240; img.loading = 'lazy'; img.decoding = 'async';
      box.appendChild(img); screen.appendChild(box);
    } else {
      screen.appendChild(el('span', 'work__mono', w.name.split(/\s+/).filter(Boolean).map(function (x) { return x[0]; }).join('').slice(0, 3)));
    }
    var meta = el('div', 'work__meta');
    if (w.kind) meta.appendChild(el('span', 'work__kind', String(w.kind)));
    meta.appendChild(el('span', 'work__name', w.name));
    if (w.summary) meta.appendChild(el('p', 'work__summary', String(w.summary)));
    var services = Array.isArray(w.services) ? w.services.filter(function (x) { return typeof x === 'string' && x.trim(); }) : [];
    if (services.length) {
      meta.appendChild(el('span', 'work__services-label', 'What we did'));
      var ul = el('ul', 'tags'); ul.setAttribute('role', 'list');
      services.forEach(function (x) { ul.appendChild(el('li', '', x)); });
      meta.appendChild(ul);
    }
    var go = el('span', 'link-arrow', 'Visit the live site');
    go.appendChild(el('span', 'visually-hidden', ' (opens ' + domain + ')'));
    meta.appendChild(go);
    a.appendChild(bar); a.appendChild(screen); a.appendChild(meta);
    li.appendChild(a);
    return li;
  }

  /* ---------- Project enquiry form ---------- */
  var form = document.getElementById('enquiry');
  if (!form) return;

  var submit = form.querySelector('[data-submit]');
  var summary = form.querySelector('[data-error-summary]');
  var result = document.querySelector('[data-result]');
  var briefEl = document.querySelector('[data-brief]');
  var copyStatus = document.querySelector('[data-copy-status]');
  var live = form.dataset.mode === 'live' && form.getAttribute('action');

  submit.disabled = false;
  submit.textContent = live ? 'Send my quote request' : 'Prepare my quote request';

  // Pre-fill from links such as contact/?project=online-store&package=growth
  var params = new URLSearchParams(window.location.search);
  var project = form.elements.project;
  var wanted = params.get('project');
  if (wanted && project.querySelector('option[value="' + CSS.escape(wanted) + '"]')) project.value = wanted;
  var pkg = params.get('package');
  if (pkg && /^[a-z0-9-]{1,40}$/.test(pkg)) {
    form.elements.package.value = pkg.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
    form.querySelector('[data-package-field]').hidden = false;
  }
  var about = params.get('about');
  if (about && /^[a-z0-9-]{1,40}$/.test(about) && !form.elements.message.value) {
    var heading = document.getElementById('brand-' + about);
    if (!project.value) project.value = 'not-sure';
    form.elements.message.value = 'I have a question about ' + (heading ? heading.textContent : about) + '.';
  }

  var rules = {
    name: function (v) { return v ? '' : 'Enter your name.'; },
    email: function (v) {
      if (!v) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email address like name@example.com.';
    },
    project: function (v) { return v ? '' : 'Choose what we can help with. "I\'m not sure yet" is fine.'; },
    website: function (v) {
      if (!v) return '';
      try { var u = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v); return u.hostname.indexOf('.') > 0 ? '' : 'Enter a website address like example.ca.'; }
      catch (e) { return 'Enter a website address like example.ca.'; }
    },
    message: function (v) {
      if (!v) return 'Tell us a little about your project.';
      return v.length < 10 ? 'Add a few more words about your project.' : '';
    }
  };

  function showError(name, message) {
    var field = form.elements[name];
    var el = document.getElementById(name + '-error');
    if (!el) return;
    if (message) {
      el.textContent = message;
      el.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', ((field.getAttribute('aria-describedby') || '').replace(name + '-error', '').trim() + ' ' + name + '-error').trim());
    } else {
      el.hidden = true;
      el.textContent = '';
      field.removeAttribute('aria-invalid');
      var d = (field.getAttribute('aria-describedby') || '').replace(name + '-error', '').trim();
      if (d) field.setAttribute('aria-describedby', d); else field.removeAttribute('aria-describedby');
    }
  }

  function validate() {
    var errors = [];
    Object.keys(rules).forEach(function (name) {
      var msg = rules[name](form.elements[name].value.trim());
      showError(name, msg);
      if (msg) errors.push({ name: name, message: msg });
    });
    var list = summary.querySelector('ul');
    list.innerHTML = '';
    errors.forEach(function (err) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + err.name;
      a.textContent = err.message;
      a.addEventListener('click', function (e) { e.preventDefault(); form.elements[err.name].focus(); });
      li.appendChild(a);
      list.appendChild(li);
    });
    summary.hidden = errors.length === 0;
    if (errors.length) summary.focus();
    return errors.length === 0;
  }

  // Clear a field's error as soon as it's fixed. (Done while typing rather than on
  // blur, so the layout doesn't shift under the pointer as someone clicks the button.)
  var attempted = false;
  Object.keys(rules).forEach(function (name) {
    var field = form.elements[name];
    var recheck = function () {
      if (attempted && field.getAttribute('aria-invalid') === 'true' && !rules[name](field.value.trim())) showError(name, '');
    };
    field.addEventListener('input', recheck);
    field.addEventListener('change', recheck);
  });

  function values() {
    var label = project.options[project.selectedIndex] ? project.options[project.selectedIndex].text : '';
    return {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      business: form.elements.business.value.trim(),
      project: project.value,
      projectLabel: label,
      package: form.elements.package.value.trim(),
      website: form.elements.website.value.trim(),
      message: form.elements.message.value.trim()
    };
  }

  function briefText(v) {
    var lines = [
      'FREE QUOTE REQUEST',
      '',
      'Name: ' + v.name,
      'Email: ' + v.email,
      'Business: ' + (v.business || 'Not given'),
      'Quote for: ' + v.projectLabel
    ];
    if (v.package) lines.push('Package: ' + v.package);
    lines.push('Current website: ' + (v.website || 'Not given'), '', 'Message:', v.message, '', 'Prepared on ' + new Date().toLocaleDateString('en-CA') + '.');
    return lines.join('\n');
  }

  function showResult(title, text, isError) {
    result.querySelector('[data-result-title]').textContent = title;
    result.querySelector('[data-result-text]').textContent = text;
    result.classList.toggle('result--error', !!isError);
    var oldDetail = result.querySelector('[data-error-detail]'); if (oldDetail) oldDetail.hidden = true;
    briefEl.textContent = briefText(values());
    copyStatus.textContent = '';
    result.hidden = false;
    result.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    attempted = true;
    if (!validate()) return;
    if (form.elements.company_url.value) return; // likely spam: do nothing

    if (!live) {
      form.hidden = true;
      var to = form.dataset.email;
      var mail = result.querySelector('[data-mailto]');
      if (to && mail) {
        var v = values();
        mail.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Free quote request: ' + v.projectLabel + (v.business ? ' (' + v.business + ')' : '')) + '&body=' + encodeURIComponent(briefText(v));
        mail.hidden = false;
        showResult('Your quote request is ready to send', 'Press "Send by email" to open your email app with everything filled in, then press send. Or copy the details and email them to ' + to + '.');
      } else {
        showResult('Your quote request is ready', 'Nothing has been sent. Copy or download your details below.');
      }
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    fetch(form.getAttribute('action'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify((function (v) { v._subject = 'Free quote request: ' + v.projectLabel + (v.business ? ' (' + v.business + ')' : ''); v._replyto = v.email; return v; })(values()))
    }).then(function (res) {
      if (!res.ok) {
        // Keep the service's own explanation, so problems can be diagnosed from a screenshot.
        return res.json().catch(function () { return {}; }).then(function (data) {
          var why = data && data.errors && data.errors.length ? data.errors.map(function (x) { return x.message; }).join(' ') : (data && data.error) || '';
          throw new Error('Error ' + res.status + (why ? ': ' + why : ''));
        });
      }
      form.hidden = true;
      result.querySelector('[data-brief]').hidden = true;
      result.querySelector('.actions').hidden = true;
      result.querySelector('[data-result-title]').textContent = 'Thanks, your quote request has been sent';
      result.querySelector('[data-result-text]').textContent = 'We\'ll reply by email' + (form.dataset.reply ? ' within ' + form.dataset.reply : '') + '.';
      result.hidden = false;
      result.focus();
    }).catch(function (err) {
      // Keep everything the visitor typed and offer a copy instead.
      var to = form.dataset.email;
      var mail = result.querySelector('[data-mailto]');
      if (to && mail) {
        var v = values();
        mail.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Free quote request: ' + v.projectLabel + (v.business ? ' (' + v.business + ')' : '')) + '&body=' + encodeURIComponent(briefText(v));
        mail.hidden = false;
      }
      showResult('Your quote request could not be sent', 'Something went wrong and nothing was sent. Press "Send by email" to send the same details from your email app instead, or try again.', true);
      var detail = result.querySelector('[data-error-detail]');
      if (detail) { detail.textContent = 'Details: ' + (location.protocol === 'file:' ? 'this page was opened from a file on your computer, and the form service only accepts requests from a website. ' : '') + (err && err.message ? err.message : 'network error'); detail.hidden = false; }
    }).then(function () {
      submit.disabled = false;
      submit.textContent = 'Send my quote request';
    });
  });

  document.querySelector('[data-edit]').addEventListener('click', function () {
    result.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  document.querySelector('[data-copy]').addEventListener('click', function () {
    var text = briefEl.textContent;
    var done = function () { copyStatus.textContent = 'Copied to your clipboard.'; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { copyStatus.textContent = 'Copy didn\'t work. Select the text above and copy it.'; });
    } else {
      var range = document.createRange();
      range.selectNodeContents(briefEl);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      try { document.execCommand('copy'); done(); } catch (err) { copyStatus.textContent = 'Text selected. Press Ctrl+C to copy it.'; }
    }
  });

  document.querySelector('[data-download]').addEventListener('click', function () {
    var blob = new Blob([briefEl.textContent], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'quote-request.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    copyStatus.textContent = 'Downloaded quote-request.txt.';
  });
})();

/* Newsletter signup in the footer */
(function () {
  var form = document.querySelector('[data-subscribe]');
  if (!form) return;
  var status = form.querySelector('.subscribe__status');
  var btn = form.querySelector('button');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.elements.email.value.trim();
    if (form.elements.company_url.value) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = 'Please enter a valid email address.';
      form.elements.email.focus();
      return;
    }
    btn.disabled = true; btn.textContent = 'Subscribing…'; status.textContent = '';
    fetch(form.getAttribute('action'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ email: email, _replyto: email, _subject: 'New subscriber: ' + email, type: 'Newsletter signup', page: location.pathname })
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Thanks, you\u2019re subscribed.';
    }).catch(function () {
      status.textContent = 'That didn\u2019t go through. Please try again, or email us to subscribe.';
    }).then(function () { btn.disabled = false; btn.textContent = 'Subscribe'; });
  });
})();

/* Light copy protection: no right-click menu or image dragging (form fields still work) */
(function () {
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
    showNotice(e.clientX, e.clientY);
  });
  var tip, timer;
  function showNotice(x, y) {
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'copy-notice';
      tip.setAttribute('role', 'status');
      tip.textContent = '\u00a9 2023\u2013' + new Date().getFullYear() + ' JS DreamWorks. All content is protected by copyright.';
      document.body.appendChild(tip);
    }
    tip.classList.remove('is-on');
    var w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(x + 14, window.innerWidth - w - 8)) + 'px';
    tip.style.top = Math.max(8, Math.min(y + 14, window.innerHeight - h - 8)) + 'px';
    void tip.offsetWidth;
    tip.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(function () { tip.classList.remove('is-on'); }, 2200);
  }
  document.addEventListener('dragstart', function (e) {
    if (e.target.tagName === 'IMG' || e.target.tagName === 'svg' || e.target.closest('svg')) e.preventDefault();
  });
})();
