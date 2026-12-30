// === PROFILE / SESSION (/) ===

(function () {
  var LIVE = !!(window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase);
  var SUPA = LIVE ? window.kojohSupa() : null;

  function initials(first, last, username, email) {
    var a = (first || '').trim().charAt(0);
    var b = (last || '').trim().charAt(0);
    if (a || b) return (a + b).toUpperCase() || a.toUpperCase();
    if (username) return username.slice(0, 2).toUpperCase();
    if (email) return email.slice(0, 2).toUpperCase();
    return '?';
  }
  function $ (id) { return document.getElementById(id); }
  function setText(id, val){ var el = $(id); if (el) el.textContent = val; }

  function setGuestState() {
    setText('navAvatar', '?');
    setText('navAvatarMobile', '?');
    setText('navName', 'Log in');
    setText('welcomeName', 'Welcome to');
    var ml = $('menuLogin'); if (ml) ml.hidden = false;
    var ww = $('welcomeWord'); if (ww) ww.hidden = true;
    setText('panelAvatar', '?');
    setText('panelDisplayName', 'Guest');
    setText('panelUsername', 'Not signed in');
    setText('panelEmail', '');
    var pg = $('pfGuest'), pu = $('pfUser'); if (pg) pg.hidden = false; if (pu) pu.hidden = true;
    var editLink = $('panelEditLink'); if (editLink) editLink.hidden = true;
    var emailRow = $('panelEmailRow'); if (emailRow) emailRow.style.pointerEvents = 'none';
    var logoutBtn = $('panelLogoutBtn'); if (logoutBtn) logoutBtn.hidden = true;
    var loginBtn = $('panelLoginBtn'); if (loginBtn) loginBtn.hidden = false;
  }

  function setUserState(profile, email) {
    var first = profile && profile.first_name;
    var last = profile && profile.last_name;
    var username = profile && profile.username;
    var displayName = first || username || (email ? email.split('@')[0] : 'Member');
    var initialsText = initials(first, last, username, email);

    setText('navAvatar', initialsText);
    setText('navAvatarMobile', initialsText);
    setText('navName', displayName);
    var ml = $('menuLogin'); if (ml) ml.hidden = true;
    var ww = $('welcomeWord'); if (ww) ww.hidden = false;
    setText('panelAvatar', initialsText);
    setText('panelDisplayName', [first, last].filter(Boolean).join(' ') || displayName);
    setText('panelUsername', username ? '@' + username : '');
    setText('panelEmail', email || '');

    var editLink = $('panelEditLink'); if (editLink) editLink.hidden = false;
    var emailRow = $('panelEmailRow'); if (emailRow) emailRow.style.pointerEvents = '';
    var logoutBtn = $('panelLogoutBtn'); if (logoutBtn) logoutBtn.hidden = false;
    if (window.kojohLoadMe) window.kojohLoadMe();
    var pg = $('pfGuest'), pu = $('pfUser'); if (pg) pg.hidden = true; if (pu) pu.hidden = false;
    if (window.kojohMyStats) window.kojohMyStats().then(paintStats);
    var loginBtn = $('panelLoginBtn'); if (loginBtn) loginBtn.hidden = true;
  }

  function paintStats(st) {
    if (!st) return;
    setText('pfProjects', st.projects); setText('pfCerts', st.certs); setText('pfPoints', st.points);
    var n = $('pfNext'); if (!n) return;
    setText('pfNextK', st.last ? 'Continue' : 'Start here');
    setText('pfNextT', st.last ? st.last.title.split(':')[0] : 'Pick your first free project');
    n.setAttribute('href', st.last ? '/dataset?slug=' + encodeURIComponent(st.last.slug) : '/free'); n.hidden = false;
  }

  window.handleLogout = async function () {
    if (!LIVE) { setGuestState(); return; }
    if (window.kojohSetMe) window.kojohSetMe(null);
    try { await SUPA.auth.signOut(); } catch (e) { console.warn('Logout error', e); }
    try { sessionStorage.removeItem('kojoh_skip_welcome'); } catch (e) {}
    window.location.href = '/';
  };

  async function materializeProfileIfMissing(user) {
    var pending = user && user.user_metadata && user.user_metadata.kojoh_pending_profile;
    if (!pending) return null;
    try {
      var insertRes = await SUPA.from('profiles').insert({
        id: user.id,
        username: pending.username,
        email: user.email,
        first_name: pending.first_name,
        middle_name: pending.middle_name || null,
        last_name: pending.last_name,
        gender: pending.gender,
        country: pending.country,
        auth_provider: pending.auth_provider || 'email'
      }).select().maybeSingle();
      if (insertRes.error) { console.warn('Profile materialize error', insertRes.error); return null; }
      if (pending.goal) { try { await SUPA.from('profiles').update({ goal: pending.goal }).eq('id', user.id); } catch (e) {} }
      if (pending.professions && pending.professions.length) {
        var jobNames = window.kojohProfessionJobs ? await window.kojohProfessionJobs(pending.professions) : pending.professions;
        var jt = await SUPA.from('job_titles').select('id, name').in('name', jobNames);
        if (jt.data && jt.data.length) {
          var rows = jt.data.map(function(j){ return { profile_id: user.id, job_title_id: j.id }; });
          await SUPA.from('profile_job_titles').insert(rows);
        }
      }
      SUPA.auth.updateUser({ data: { kojoh_pending_profile: null } });
      return insertRes.data;
    } catch (e) {
      console.warn('Profile materialize threw', e);
      return null;
    }
  }

  async function loadSession() {
    if (!LIVE) { setGuestState(); return; }
    try {
      var sessionRes = await SUPA.auth.getSession();
      var session = sessionRes.data && sessionRes.data.session;
      if (!session || !session.user) { setGuestState(); return; }
      var user = session.user;
      var pr = await SUPA.from('profiles')
        .select('first_name, last_name, username')
        .eq('id', user.id)
        .maybeSingle();
      var profile = pr.data;
      if (!profile) profile = await materializeProfileIfMissing(user);
      setUserState(profile, user.email);
    } catch (e) {
      console.warn('Session load error', e);
      setGuestState();
    }
  }

  // ---------- Version display ----------
  function renderVersion(){
    var v = window.KOJOH_VERSION || '0.0.0';
    var el = $('panelVersion'); if (el) el.textContent = 'v' + v;
  }

  // ---------- Like / dislike ----------
  window.handleFeedback = async function(vote){
    var noteEl = $('panelFeedbackNote');
    var likeBtn = document.querySelector('.panel-vote-btn[data-vote="like"]');
    var disBtn = document.querySelector('.panel-vote-btn[data-vote="dislike"]');
    if (!LIVE) { if (noteEl) noteEl.textContent = "We couldn't connect right now. Check your internet and refresh the page."; return; }
    var s = await SUPA.auth.getSession();
    if (!s.data.session) { if (noteEl) noteEl.textContent = 'Sign in to leave a vote.'; return; }
    var uid = s.data.session.user.id;
    var res = await SUPA.from('app_feedback').upsert({ user_id: uid, vote: vote, updated_at: new Date().toISOString() });
    if (res.error) { if (noteEl) noteEl.textContent = (window.kojohFriendly || String)(res.error.message); return; }
    if (likeBtn) likeBtn.classList.toggle('on', vote === 'like');
    if (disBtn) disBtn.classList.toggle('on', vote === 'dislike');
    if (noteEl) noteEl.textContent = 'Thanks for the feedback!';
  };
  async function loadFeedbackState(){
    if (!LIVE) return;
    var s = await SUPA.auth.getSession();
    if (!s.data.session) return;
    var uid = s.data.session.user.id;
    var res = await SUPA.from('app_feedback').select('vote').eq('user_id', uid).maybeSingle();
    if (res.data && res.data.vote){
      var btn = document.querySelector('.panel-vote-btn[data-vote="' + res.data.vote + '"]');
      if (btn) btn.classList.add('on');
    }
  }

  window.kReady(function(){
    renderVersion();
    loadSession();
    loadFeedbackState();
  });
})();
