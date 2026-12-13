// ETHICAL HACKER: ZERO TO HERO - Core Logic
(() => {
  const STORAGE_KEY = 'eh_zero_to_hero_state_v1';
  const LEADERBOARD_KEY = 'eh_zero_to_hero_leaderboard_v1';

  const DEFAULT_LEADERBOARD = [
    { name: 'Surya_Sec', xp: 750, rank: 'Master', completed: 5 },
    { name: 'Nadia_CTF', xp: 520, rank: 'Ethical Hacker', completed: 4 },
    { name: 'Raka_DevSec', xp: 310, rank: 'Security Analyst', completed: 3 }
  ];

  // Mapping perintah cepat per level supaya user tidak perlu mengetik ulang perintah dasar di HP
  const quickCommands = {
    1: ['whois target-corp.lab', 'scan target-corp.lab', 'ls', 'cat osint_employees.txt', 'help'],
    2: ['cat web_audit.txt', 'ls', 'help'],
    3: ['ls', 'cat hashes.txt', 'crack lab_hash_4b7e1d02_backup', 'help'],
    4: ['ls', 'cat phishing_checklist.txt', 'help'],
    5: ['ls', 'cat page_source.html', 'cat server_access.log', 'stegocheck evidence.png', 'help'],
    6: ['curl /api/profile?id=101', 'curl /api/profile?id=102', 'cat api_audit.txt', 'help']
  };

  let gameData = null;
  let state = loadState();
  let currentLevelId = 1;
  let hintCountdown = 30;
  let hintTimerInterval = null;
  let revealedHints = 0;
  let commandHistory = [];
  let historyIndex = -1;
  let audioCtx = null;

  // Dibungkus try/catch agar tidak crash saat browser berada di mode private atau storage penuh
  function loadState() {
    try {
      const rawState = localStorage.getItem(STORAGE_KEY);
      if (rawState) return JSON.parse(rawState);
    } catch (error) {}
    return {
      playerName: 'Andar',
      xp: 0,
      completedLevels: [],
      badges: [],
      theme: 'dark',
      soundOn: true,
      disclaimerAccepted: false
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncLeaderboard();
    } catch (error) {}
  }

  function getRank(totalXp) {
    if (!gameData) return { name: 'Script Kiddie', minXp: 0, color: '#94a3b8' };
    let currentRank = gameData.ranks[0];
    for (const rankItem of gameData.ranks) {
      if (totalXp >= rankItem.minXp) currentRank = rankItem;
    }
    return currentRank;
  }

  function syncLeaderboard() {
    try {
      let leaderboard = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || 'null');
      if (!Array.isArray(leaderboard)) leaderboard = [...DEFAULT_LEADERBOARD];
      const rankName = getRank(state.xp).name;
      const playerIndex = leaderboard.findIndex(entry => entry.isPlayer);
      const playerEntry = {
        name: state.playerName || 'Andar',
        xp: state.xp,
        rank: rankName,
        completed: state.completedLevels.length,
        isPlayer: true
      };
      if (playerIndex >= 0) leaderboard[playerIndex] = playerEntry;
      else leaderboard.push(playerEntry);
      leaderboard.sort((a, b) => b.xp - a.xp);
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
    } catch (error) {}
  }

  // Web Audio API dipakai supaya SFX jalan offline tanpa perlu asset file MP3/WAV
  function playTone(frequency, duration = 0.03, waveType = 'square', volume = 0.025) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = waveType;
      oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (error) {}
  }

  function playKeyClick() {
    playTone(520 + Math.random() * 140, 0.025, 'triangle', 0.02);
  }

  function playSuccessSound() {
    playTone(523.25, 0.09, 'sine', 0.05);
    setTimeout(() => playTone(659.25, 0.09, 'sine', 0.05), 90);
    setTimeout(() => playTone(783.99, 0.16, 'sine', 0.06), 180);
  }

  function playErrorSound() {
    playTone(210, 0.12, 'sawtooth', 0.04);
  }

  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }

  function initMatrixRain() {
    const canvas = document.getElementById('matrixCanvas');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    const matrixChars = '01AEGISSECXYZT0101#$_';
    let columns = 0;
    let drops = [];
    let matrixIntervalId = null;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / 18);
      drops = Array(columns).fill(1);
    }

    function drawFrame() {
      if (document.hidden) return;
      context.fillStyle = state.theme === 'dark' ? 'rgba(5, 10, 8, 0.08)' : 'rgba(241, 245, 249, 0.12)';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = state.theme === 'dark' ? '#00ff88' : '#059669';
      context.font = '14px JetBrains Mono, monospace';
      for (let i = 0; i < drops.length; i++) {
        const randomChar = matrixChars[Math.floor(Math.random() * matrixChars.length)];
        context.fillText(randomChar, i * 18, drops[i] * 18);
        if (drops[i] * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }

    function startRain() {
      if (matrixIntervalId !== null) return;
      matrixIntervalId = setInterval(drawFrame, 65);
    }

    function stopRain() {
      if (matrixIntervalId !== null) {
        clearInterval(matrixIntervalId);
        matrixIntervalId = null;
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    startRain();

    // Pause interval saat tab tidak aktif supaya tidak boros baterai dan CPU
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopRain();
      else startRain();
    });
  }

  function showToast(message, isError = false) {
    const toastBox = document.getElementById('toastBox');
    if (!toastBox) return;
    toastBox.textContent = message;
    toastBox.className = `fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-2xl text-xs sm:text-sm font-mono-code ${
      isError
        ? 'border-rose-500 bg-rose-950 text-rose-100'
        : 'border-cyber-neon bg-cyber-panel text-cyber-neon'
    }`;
    toastBox.classList.remove('hidden');
    setTimeout(() => toastBox.classList.add('hidden'), 3200);
  }

  function setupCommonControls() {
    applyTheme();
    initMatrixRain();

    const themeButton = document.getElementById('themeToggleBtn');
    if (themeButton) {
      themeButton.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme();
        saveState();
      });
    }

    const soundButton = document.getElementById('soundToggleBtn');
    const updateSoundLabel = () => {
      if (!soundButton) return;
      soundButton.textContent = soundButton.textContent.includes('SFX')
        ? `🔊 SFX: ${state.soundOn ? 'ON' : 'OFF'}`
        : state.soundOn ? '🔊' : '🔇';
      soundButton.setAttribute('aria-label', state.soundOn ? 'Matikan suara ketikan' : 'Aktifkan suara ketikan');
    };
    updateSoundLabel();
    if (soundButton) {
      soundButton.addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        saveState();
        updateSoundLabel();
        if (state.soundOn) playSuccessSound();
      });
    }
  }

  function renderBadges() {
    const badgeContainer = document.getElementById('badge-list');
    if (!badgeContainer || !gameData) return;

    if (!state.badges.length) {
      badgeContainer.innerHTML = `<p class="text-[11px] text-slate-500 dark:text-slate-400">Belum ada badge. Selesaikan 1 misi untuk dapat badge pertama.</p>`;
      return;
    }

    badgeContainer.innerHTML = state.badges.map(badgeId => {
      const matchedLevel = gameData.levels.find(level => level.badge && level.badge.id === badgeId);
      const badgeLabel = matchedLevel ? matchedLevel.badge.name : badgeId;
      return `<span class="px-2 py-0.5 rounded-md text-[11px] font-mono-code border border-emerald-500/50 dark:border-cyber-neon/60 bg-emerald-50 dark:bg-cyber-neon/10 text-emerald-800 dark:text-cyber-neon">${escapeHTML(badgeLabel)}</span>`;
    }).join('');
  }

  function renderHomeData() {
    const currentRank = getRank(state.xp);
    const rankBadge = document.getElementById('homeRankBadge');
    const xpText = document.getElementById('homeXpText');
    const xpBar = document.getElementById('homeXpBar');
    const completedCount = document.getElementById('homeCompletedCount');
    const badgeCount = document.getElementById('homeBadgeCount');

    if (rankBadge) rankBadge.textContent = currentRank.name;
    if (xpText) xpText.textContent = `${state.xp} XP`;
    if (xpBar) xpBar.style.width = `${Math.min(100, Math.round((state.xp / 1050) * 100))}%`;
    if (completedCount) completedCount.textContent = `${state.completedLevels.length}/${gameData.levels.length}`;
    if (badgeCount) badgeCount.textContent = `${state.badges.length}/${gameData.levels.length}`;

    renderBadges();
    renderCampaignCards();
  }

  function renderCampaignCards() {
    const cardsContainer = document.getElementById('campaignCards');
    if (!cardsContainer || !gameData) return;

    cardsContainer.innerHTML = gameData.levels.map(levelData => {
      const isCompleted = state.completedLevels.includes(levelData.id);
      const isFinalBoss = levelData.id === 5;

      // Level 5 dibuat menonjol dengan lebar 2 kolom dan aksen amber sebagai pembeda tantangan akhir
      const cardClasses = isFinalBoss
        ? `md:col-span-2 rounded-xl border-2 border-amber-500 dark:border-cyber-amber bg-gradient-to-br from-amber-50 to-white dark:from-cyber-panel dark:to-cyber-amberBg p-5 flex flex-col justify-between gap-4`
        : `rounded-xl border ${isCompleted ? 'border-emerald-500 dark:border-cyber-neon/60' : 'border-slate-300 dark:border-cyber-border'} bg-white/90 dark:bg-cyber-panel/90 p-5 flex flex-col justify-between gap-4`;

      const bossBadge = isFinalBoss
        ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono-code font-bold bg-amber-500/20 text-amber-700 dark:text-cyber-amber border border-amber-500/40">FINAL BOSS</span>`
        : '';

      const titleSize = isFinalBoss ? 'text-lg sm:text-xl' : 'text-base';

      return `
        <div class="${cardClasses}">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono-code font-bold ${isFinalBoss ? 'text-amber-600 dark:text-cyber-amber' : 'text-emerald-600 dark:text-cyber-neon'}">${levelData.code}</span>
                ${bossBadge}
              </div>
              <span class="text-xs font-mono-code ${isCompleted ? 'text-emerald-600 dark:text-cyber-neon' : 'text-slate-500'}">
                ${isCompleted ? '✓ SELESAI' : `+${levelData.xpReward} XP`}
              </span>
            </div>
            <h4 class="font-bold ${titleSize}">${escapeHTML(levelData.title)}</h4>
            <p class="text-xs text-slate-600 dark:text-slate-400">${escapeHTML(levelData.subtitle)}</p>
          </div>
          <a href="game.html?level=${levelData.id}" class="inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-bold ${
            isFinalBoss
              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              : isCompleted
                ? 'bg-emerald-100 text-emerald-800 dark:bg-cyber-card dark:text-cyber-neon'
                : 'bg-slate-900 text-white dark:bg-cyber-neon/15 dark:text-cyber-neon border border-emerald-500/30 dark:border-cyber-border'
          } hover:opacity-90">
            ${isCompleted ? 'Mainkan Ulang' : 'Buka Lab Misi →'}
          </a>
        </div>
      `;
    }).join('');
  }

  function initHomePage() {
    const navPlayerName = document.getElementById('navPlayerName');
    const playerNameInput = document.getElementById('playerNameInput');
    const saveNameBtn = document.getElementById('saveNameBtn');
    if (navPlayerName) navPlayerName.textContent = state.playerName;
    if (playerNameInput) playerNameInput.value = state.playerName;

    if (saveNameBtn && playerNameInput) {
      saveNameBtn.addEventListener('click', () => {
        const cleanedName = playerNameInput.value.trim();
        if (cleanedName) {
          state.playerName = cleanedName;
          if (navPlayerName) navPlayerName.textContent = cleanedName;
          saveState();
          renderLeaderboard();
          playSuccessSound();
        }
      });
    }

    document.querySelectorAll('.tab-btn').forEach(tabButton => {
      tabButton.addEventListener('click', () => {
        const targetTab = tabButton.dataset.navTab;
        ['home', 'ethics', 'leaderboard'].forEach(tabName => {
          const section = document.getElementById(`tab-${tabName}`);
          if (section) section.classList.toggle('hidden', tabName !== targetTab);
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
          const isActive = btn.dataset.navTab === targetTab;
          btn.className = isActive
            ? 'tab-btn px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-emerald-600 text-white dark:bg-cyber-neon/20 dark:text-cyber-neon border border-emerald-500/40 dark:border-cyber-neon/40'
            : 'tab-btn px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-cyber-panel';
        });
      });
    });

    const disclaimerModal = document.getElementById('disclaimerModal');
    const acceptDisclaimerLink = document.getElementById('acceptDisclaimerLink');
    const openDisclaimerBtn = document.getElementById('openDisclaimerBtn');
    const closeDisclaimerBtn = document.getElementById('closeDisclaimerBtn');
    const startCampaignBtn = document.getElementById('startCampaignBtn');

    function openDisclaimerModal(targetUrl = 'game.html') {
      if (!disclaimerModal) return;
      if (acceptDisclaimerLink) acceptDisclaimerLink.setAttribute('href', targetUrl);
      disclaimerModal.classList.remove('hidden');
      disclaimerModal.classList.add('flex');
      // Kunci scroll halaman belakang agar fokus tetap di dalam dialog modal
      document.body.classList.add('overflow-hidden');
      if (acceptDisclaimerLink) {
        setTimeout(() => acceptDisclaimerLink.focus(), 10);
      }
    }

    function closeDisclaimerModal() {
      if (!disclaimerModal || disclaimerModal.classList.contains('hidden')) return;
      disclaimerModal.classList.add('hidden');
      disclaimerModal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    }

    if (startCampaignBtn) {
      startCampaignBtn.addEventListener('click', () => openDisclaimerModal('game.html'));
    }
    if (openDisclaimerBtn) {
      openDisclaimerBtn.addEventListener('click', () => openDisclaimerModal('game.html'));
    }
    if (closeDisclaimerBtn) {
      closeDisclaimerBtn.addEventListener('click', closeDisclaimerModal);
    }
    if (disclaimerModal) {
      disclaimerModal.addEventListener('click', event => {
        if (event.target === disclaimerModal) closeDisclaimerModal();
      });
    }
    if (acceptDisclaimerLink) {
      acceptDisclaimerLink.addEventListener('click', () => {
        state.disclaimerAccepted = true;
        saveState();
      });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeDisclaimerModal();
    });

    renderHomeData();

    const ethicsListEl = document.getElementById('ethicsList');
    if (ethicsListEl) {
      ethicsListEl.innerHTML = gameData.ethicsRules.map(rule => `
        <div class="rounded-xl border border-slate-200 dark:border-cyber-border bg-slate-50 dark:bg-cyber-bg/80 p-4 space-y-2">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-emerald-600 text-white dark:bg-cyber-neon dark:text-cyber-bg font-mono-code font-bold text-xs flex items-center justify-center">${rule.id}</span>
            <h3 class="font-bold text-sm">${escapeHTML(rule.title)}</h3>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHTML(rule.description)}</p>
        </div>
      `).join('');
    }

    const resetBtn = document.getElementById('resetProgressBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.xp = 0;
        state.completedLevels = [];
        state.badges = [];
        saveState();
        renderHomeData();
        renderLeaderboard();
        playErrorSound();
      });
    }

    renderLeaderboard();
  }

  function renderLeaderboard() {
    const tableBody = document.getElementById('leaderboardBody');
    if (!tableBody) return;
    syncLeaderboard();
    let leaderboard = DEFAULT_LEADERBOARD;
    try {
      const stored = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || 'null');
      if (Array.isArray(stored)) leaderboard = stored;
    } catch (error) {}

    tableBody.innerHTML = leaderboard.map((row, idx) => `
      <tr class="${row.isPlayer ? 'bg-emerald-50 dark:bg-cyber-neon/10 font-semibold' : ''}">
        <td class="py-3 px-3 font-mono-code">${idx + 1}</td>
        <td class="py-3 px-3">${escapeHTML(row.name)} ${row.isPlayer ? '<span class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white dark:bg-cyber-neon dark:text-cyber-bg">ANDA</span>' : ''}</td>
        <td class="py-3 px-3 font-mono-code text-xs">${escapeHTML(row.rank)}</td>
        <td class="py-3 px-3 text-right font-mono-code text-emerald-600 dark:text-cyber-neon">${row.xp} XP</td>
        <td class="py-3 px-3 text-right font-mono-code">${row.completed}/5</td>
      </tr>
    `).join('');
  }

  // --- GAMEPLAY PAGE ---
  function initGamePage() {
    const queryParams = new URLSearchParams(window.location.search);
    const requestedLevel = parseInt(queryParams.get('level') || '1', 10);
    currentLevelId = gameData.levels.some(level => level.id === requestedLevel) ? requestedLevel : 1;

    renderLevelPills();
    loadLevel(currentLevelId);
    setupTerminal();
  }

  function renderLevelPills() {
    const pillsContainer = document.getElementById('levelPills');
    if (!pillsContainer) return;
    pillsContainer.innerHTML = gameData.levels.map(levelData => {
      const isActive = levelData.id === currentLevelId;
      const isCompleted = state.completedLevels.includes(levelData.id);
      return `
        <button data-lvl-id="${levelData.id}" class="lvl-pill shrink-0 px-3 py-1 rounded-full text-xs font-mono-code border transition ${
          isActive
            ? 'bg-emerald-600 text-white dark:bg-cyber-neon dark:text-cyber-bg border-emerald-500 font-bold'
            : isCompleted
              ? 'border-emerald-500/50 dark:border-cyber-neon/50 text-emerald-700 dark:text-cyber-neon bg-emerald-50 dark:bg-cyber-card'
              : 'border-slate-300 dark:border-cyber-border text-slate-600 dark:text-slate-400'
        }">
          ${isCompleted ? '✓ ' : ''}${levelData.code}: ${escapeHTML(levelData.title)}
        </button>
      `;
    }).join('');

    pillsContainer.querySelectorAll('.lvl-pill').forEach(pillBtn => {
      pillBtn.addEventListener('click', () => {
        const targetId = parseInt(pillBtn.dataset.lvlId, 10);
        loadLevel(targetId);
      });
    });
  }

  function renderQuickCommands(levelId) {
    const bar = document.getElementById('quickCommandsBar');
    const terminalInput = document.getElementById('terminalInput');
    if (!bar) return;

    const commandsForLevel = quickCommands[levelId] || ['help', 'ls', 'clear'];
    bar.innerHTML = `<span class="text-slate-400 shrink-0">Quick:</span>` + commandsForLevel.map(cmdText =>
      `<button type="button" data-quick-cmd="${escapeHTML(cmdText)}" class="quick-cmd px-2 py-0.5 rounded bg-cyber-card border border-cyber-border hover:border-cyber-neon shrink-0">${escapeHTML(cmdText)}</button>`
    ).join('');

    bar.querySelectorAll('.quick-cmd').forEach(cmdBtn => {
      cmdBtn.addEventListener('click', () => {
        const commandToRun = cmdBtn.dataset.quickCmd;
        if (terminalInput) {
          terminalInput.value = commandToRun;
          terminalInput.focus();
        }
        handleCommand(commandToRun);
        if (terminalInput) terminalInput.value = '';
      });
    });
  }

  function updateHud() {
    const currentRank = getRank(state.xp);
    const rankEl = document.getElementById('hudRank');
    const xpEl = document.getElementById('hudXp');
    if (rankEl) rankEl.textContent = currentRank.name;
    if (xpEl) xpEl.textContent = `${state.xp} XP`;
  }

  function startHintTimer() {
    clearInterval(hintTimerInterval);
    hintCountdown = 30;
    revealedHints = 0;
    const hintBtn = document.getElementById('hintBtn');
    const hintBox = document.getElementById('hintBox');
    if (hintBox) {
      hintBox.classList.add('hidden');
      hintBox.innerHTML = '';
    }
    if (!hintBtn) return;

    hintBtn.disabled = true;
    hintBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono-code border border-amber-500/40 dark:border-cyber-warn/40 text-amber-600 dark:text-cyber-warn opacity-50 cursor-not-allowed transition';
    hintBtn.innerHTML = `💡 Hint (<span id="hintTimer">${hintCountdown}s</span>)`;

    hintTimerInterval = setInterval(() => {
      hintCountdown--;
      const timerSpan = document.getElementById('hintTimer');
      if (timerSpan) timerSpan.textContent = `${hintCountdown}s`;
      if (hintCountdown <= 0) {
        clearInterval(hintTimerInterval);
        hintBtn.disabled = false;
        hintBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono-code border border-amber-500 dark:border-cyber-warn bg-amber-500/15 text-amber-600 dark:text-cyber-warn animate-pulse cursor-pointer';
        hintBtn.textContent = '💡 Minta Hint';
      }
    }, 1000);

    hintBtn.onclick = () => {
      if (hintBtn.disabled) return;
      const levelData = gameData.levels.find(level => level.id === currentLevelId);
      if (!levelData || !levelData.hints.length) return;
      if (revealedHints < levelData.hints.length) revealedHints++;
      hintBox.classList.remove('hidden');
      hintBox.innerHTML = levelData.hints.slice(0, revealedHints).map((hintText, idx) =>
        `<p><strong>Hint #${idx + 1}:</strong> ${escapeHTML(hintText)}</p>`
      ).join('');
      playTone(440, 0.08, 'sine', 0.04);
    };
  }

  function loadLevel(levelId) {
    currentLevelId = levelId;
    const levelData = gameData.levels.find(level => level.id === levelId);
    if (!levelData) return;

    renderLevelPills();
    renderQuickCommands(levelId);
    updateHud();
    startHintTimer();

    document.getElementById('hudLevelCode').textContent = levelData.code;
    document.getElementById('hudLevelTitle').textContent = levelData.title;
    document.getElementById('hudLevelSubtitle').textContent = levelData.subtitle;
    document.getElementById('levelRewardBadge').textContent = `+${levelData.xpReward} XP`;
    document.getElementById('missionBriefing').textContent = levelData.briefing;

    const mitigationCard = document.getElementById('mitigationCard');
    if (state.completedLevels.includes(levelData.id)) showMitigation(levelData);
    else mitigationCard.classList.add('hidden');

    renderChallenge(levelData);
    appendTerminalLine(`\n[SYSTEM] Memuat ${levelData.code}: ${levelData.title}`, 'text-cyber-cyan font-bold');
    appendTerminalLine(`[INFO] Ketik 'ls' untuk melihat artefak lab atau 'help' untuk daftar perintah.`, 'text-slate-400');
  }

  function renderChallenge(levelData) {
    const container = document.getElementById('challengeContainer');
    if (!container) return;

    if (levelData.challenge && levelData.challenge.type === 'quiz-mitigation') {
      const webSandboxHtml = levelData.id === 2 ? `
        <div class="space-y-3 border-b border-slate-200 dark:border-cyber-border pb-4">
          <h4 class="text-xs font-mono-code uppercase text-cyan-600 dark:text-cyber-cyan">Sandbox Web Lab: dev.target-corp.lab</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="p-3 rounded-lg bg-slate-100 dark:bg-cyber-bg border border-slate-300 dark:border-cyber-border space-y-2">
              <div class="text-xs font-bold">1. Simulasi Login (SQLi)</div>
              <input id="simSqliInput" type="text" value="' OR '1'='1" class="w-full px-2 py-1 text-xs font-mono-code rounded bg-white dark:bg-cyber-panel border border-slate-300 dark:border-cyber-border" />
              <button id="testSqliBtn" type="button" class="w-full py-1.5 rounded text-xs font-mono-code bg-amber-600 text-white hover:bg-amber-500">Uji Payload SQLi</button>
              <div id="simSqliResult" class="text-[11px] font-mono-code text-slate-500"></div>
            </div>
            <div class="p-3 rounded-lg bg-slate-100 dark:bg-cyber-bg border border-slate-300 dark:border-cyber-border space-y-2">
              <div class="text-xs font-bold">2. Simulasi Komentar (XSS)</div>
              <input id="simXssInput" type="text" value="&lt;script&gt;console.log('XSS')&lt;/script&gt;" class="w-full px-2 py-1 text-xs font-mono-code rounded bg-white dark:bg-cyber-panel border border-slate-300 dark:border-cyber-border" />
              <button id="testXssBtn" type="button" class="w-full py-1.5 rounded text-xs font-mono-code bg-amber-600 text-white hover:bg-amber-500">Uji Payload XSS</button>
              <div id="simXssResult" class="text-[11px] font-mono-code text-slate-500"></div>
            </div>
          </div>
        </div>` : '';
      container.innerHTML = `
        ${webSandboxHtml}
        <form id="challengeForm" class="space-y-4">
          <h4 class="text-xs font-mono-code uppercase text-emerald-600 dark:text-cyber-neon">Pilih Cara Perbaikan (Mitigasi)</h4>
          ${levelData.challenge.questions.map(question => `
            <div class="space-y-2">
              <p class="text-xs font-semibold">${escapeHTML(question.prompt)}</p>
              <div class="space-y-1.5">
                ${question.options.map(option => `
                  <label class="flex items-start gap-2 text-xs p-2 rounded-lg border border-slate-200 dark:border-cyber-border hover:bg-slate-50 dark:hover:bg-cyber-card cursor-pointer">
                    <input type="radio" name="${question.id}" value="${option.value}" class="mt-0.5 accent-emerald-500" required />
                    <span>${escapeHTML(option.text)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <button type="submit" class="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-cyber-neon dark:text-cyber-bg">
            Verifikasi Mitigasi
          </button>
        </form>
      `;

      if (levelData.id === 2) {
      document.getElementById('testSqliBtn').addEventListener('click', () => {
        const inputValue = document.getElementById('simSqliInput').value;
        const outputElement = document.getElementById('simSqliResult');
        if (inputValue.includes("'") || inputValue.toUpperCase().includes('OR')) {
          outputElement.innerHTML = `<span class="text-rose-500">⚠️ RENTAN! Query berubah jadi: SELECT * FROM users WHERE user='' OR '1'='1' (Bypass Login!)</span>`;
        } else {
          outputElement.textContent = 'Input normal diproses.';
        }
        playKeyClick();
      });

      document.getElementById('testXssBtn').addEventListener('click', () => {
        const inputValue = document.getElementById('simXssInput').value;
        const outputElement = document.getElementById('simXssResult');
        if (inputValue.includes('<script') || inputValue.includes('onerror')) {
          outputElement.innerHTML = `<span class="text-rose-500">⚠️ RENTAN! Script dieksekusi di browser korban (Simulasi XSS).</span>`;
        } else {
          outputElement.textContent = 'Komentar aman.';
        }
        playKeyClick();
      });
      }

      document.getElementById('challengeForm').addEventListener('submit', event => {
        event.preventDefault();
        const formData = new FormData(event.target);
        const allCorrect = levelData.challenge.questions.every(question => formData.get(question.id) === question.answer);
        if (allCorrect) completeLevel(levelData);
        else {
          playErrorSound();
          showToast('Mitigasi kurang tepat! Pikirkan cara mengamankan query & output.', true);
        }
      });
      return;
    }

    if (levelData.id === 4) {
      container.innerHTML = `
        <form id="emailTriageForm" class="space-y-3">
          <h4 class="text-xs font-mono-code uppercase text-emerald-600 dark:text-cyber-neon">Inbox Simulasi (5 Email Masuk)</h4>
          <div class="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            ${levelData.emails.map((emailItem, idx) => `
              <div class="p-3 rounded-lg border border-slate-200 dark:border-cyber-border bg-slate-50 dark:bg-cyber-bg space-y-2">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="font-bold text-cyan-700 dark:text-cyber-cyan">#${idx + 1} ${escapeHTML(emailItem.subject)}</span>
                  <span class="text-[11px] text-slate-400">${emailItem.date}</span>
                </div>
                <div class="text-[11px] font-mono-code text-slate-500 dark:text-slate-400">
                  From: <span class="text-slate-800 dark:text-slate-200">${escapeHTML(emailItem.from)}</span><br/>
                  Reply-To: <span class="text-slate-800 dark:text-slate-200">${escapeHTML(emailItem.replyTo)}</span>
                </div>
                <p class="text-xs text-slate-700 dark:text-slate-300">${escapeHTML(emailItem.body)}</p>
                <div class="text-[11px] font-mono-code text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-1 rounded">
                  Preview: ${escapeHTML(emailItem.linkPreview)}
                </div>
                <div class="flex gap-3 pt-1 text-xs">
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="${emailItem.id}" value="safe" required class="accent-emerald-500" />
                    <span class="text-emerald-700 dark:text-cyber-neon font-medium">Aman</span>
                  </label>
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="${emailItem.id}" value="phishing" required class="accent-rose-500" />
                    <span class="text-rose-600 dark:text-rose-400 font-medium">Phishing</span>
                  </label>
                </div>
              </div>
            `).join('')}
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-cyber-neon dark:text-cyber-bg">
            Kirim Hasil Analisis Email
          </button>
        </form>
      `;

      document.getElementById('emailTriageForm').addEventListener('submit', event => {
        event.preventDefault();
        const formData = new FormData(event.target);
        let wrongCount = 0;
        levelData.emails.forEach(emailItem => {
          const picked = formData.get(emailItem.id);
          const expected = emailItem.isPhishing ? 'phishing' : 'safe';
          if (picked !== expected) wrongCount++;
        });
        if (wrongCount === 0) completeLevel(levelData);
        else {
          playErrorSound();
          showToast(`Masih ada ${wrongCount} klasifikasi email yang keliru. Cek domain pengirim & link!`, true);
        }
      });
      return;
    }

    const extraStegoBanner = levelData.id === 5
      ? `<div class="p-3 rounded-lg border border-cyan-500/40 dark:border-cyber-cyan/40 bg-cyan-50 dark:bg-cyber-card flex items-center justify-between gap-2">
           <div class="text-xs">
             <div class="font-bold text-cyan-700 dark:text-cyber-cyan">Artefak Gambar: evidence.png</div>
             <div class="text-[11px] text-slate-500 dark:text-slate-400">Periksa metadata &amp; LSB steganografi simulasi</div>
           </div>
           <button type="button" id="runStegoUiBtn" class="px-3 py-1.5 rounded-lg text-xs font-mono-code bg-cyan-600 text-white hover:bg-cyan-500 shrink-0">Analisis Steganografi</button>
         </div>`
      : '';

    container.innerHTML = `
      ${extraStegoBanner}
      <form id="challengeForm" class="space-y-3">
        <h4 class="text-xs font-mono-code uppercase text-emerald-600 dark:text-cyber-neon">Laporan Temuan Misi</h4>
        ${levelData.challenge.fields.map(field => `
          <div class="space-y-1">
            <label class="block text-xs font-medium text-slate-700 dark:text-slate-300">${escapeHTML(field.label)}</label>
            <input name="${field.id}" type="text" required placeholder="${escapeHTML(field.placeholder)}" class="w-full px-3 py-2 text-xs font-mono-code rounded-lg bg-slate-50 dark:bg-cyber-bg border border-slate-300 dark:border-cyber-border focus:outline-none focus:border-emerald-500 dark:focus:border-cyber-neon" />
          </div>
        `).join('')}
        <button type="submit" class="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-cyber-neon dark:text-cyber-bg">
          Submit Temuan
        </button>
      </form>
    `;

    const stegoButton = document.getElementById('runStegoUiBtn');
    if (stegoButton) {
      stegoButton.addEventListener('click', () => {
        handleCommand('stegocheck evidence.png');
      });
    }

    document.getElementById('challengeForm').addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(event.target);
      const allCorrect = levelData.challenge.fields.every(field => {
        const submittedValue = (formData.get(field.id) || '').toString().trim();
        return submittedValue.toLowerCase() === field.answer.toLowerCase();
      });
      if (allCorrect) completeLevel(levelData);
      else {
        playErrorSound();
        showToast('Ada jawaban yang belum sesuai temuan lab. Cek lagi output terminal!', true);
      }
    });
  }

  function completeLevel(levelData) {
    clearInterval(hintTimerInterval);
    const alreadyDone = state.completedLevels.includes(levelData.id);
    if (!alreadyDone) {
      state.completedLevels.push(levelData.id);
      state.xp += levelData.xpReward;
      if (!state.badges.includes(levelData.badge.id)) state.badges.push(levelData.badge.id);
      saveState();
      showToast(`🎉 ${levelData.code} Selesai! +${levelData.xpReward} XP | Badge: ${levelData.badge.name}`);
    } else {
      showToast(`✓ ${levelData.code} diverifikasi ulang!`);
    }
    playSuccessSound();
    updateHud();
    renderLevelPills();
    showMitigation(levelData);
  }

  function generateAndDownloadCertificate() {
    const canvas = document.getElementById('certificateCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const agentName = (state.playerName || 'Andar').trim();
    const currentRank = getRank(state.xp).name;
    const dateLabel = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const certId = `AEGIS-${new Date().getFullYear()}-${state.xp}-${agentName.slice(0, 3).toUpperCase()}`;

    // Latar belakang gelap & grid cyber halus
    ctx.fillStyle = '#050a08';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(0, 255, 136, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }

    // Bingkai ganda neon & sudut amber
    ctx.strokeStyle = '#17382b';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, width - 56, height - 56);

    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, width - 84, height - 84);

    // Header sertifikat
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText('AEGISSEC VIRTUAL CYBER LAB  •  CERTIFICATE OF COMPLETION', width / 2, 115);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 42px Inter, sans-serif';
    ctx.fillText('ETHICAL HACKER: ZERO TO HERO', width / 2, 185);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '20px Inter, sans-serif';
    ctx.fillText('Diberikan secara resmi kepada agen:', width / 2, 260);

    // Nama penerima
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 54px "JetBrains Mono", monospace';
    ctx.fillText(agentName, width / 2, 335);

    ctx.strokeStyle = '#17382b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 358);
    ctx.lineTo(width - 300, 358);
    ctx.stroke();

    // Deskripsi pencapaian
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '20px Inter, sans-serif';
    ctx.fillText('Telah menyelesaikan seluruh 5 misi simulasi audit keamanan legal:', width / 2, 415);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '17px "JetBrains Mono", monospace';
    ctx.fillText('Recon & OSINT  •  Web Hacking (SQLi/XSS)  •  Password Cracking  •  Phishing Defense  •  Final Boss CTF', width / 2, 450);

    // Kotak statistik
    const stats = [
      { label: 'RANK AKHIR', value: currentRank },
      { label: 'TOTAL XP', value: `${state.xp} XP` },
      { label: 'MISI SELESAI', value: `${state.completedLevels.length}/5` },
      { label: 'TANGGAL', value: dateLabel }
    ];
    const boxWidth = 230;
    const boxGap = 24;
    const startX = (width - (boxWidth * 4 + boxGap * 3)) / 2;
    stats.forEach((stat, idx) => {
      const bx = startX + idx * (boxWidth + boxGap);
      ctx.fillStyle = '#0a1410';
      ctx.fillRect(bx, 505, boxWidth, 100);
      ctx.strokeStyle = '#17382b';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, 505, boxWidth, 100);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText(stat.label, bx + boxWidth / 2, 540);

      ctx.fillStyle = '#00ff88';
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.fillText(stat.value, bx + boxWidth / 2, 578);
    });

    // Footer & ID lokal
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '14px "JetBrains Mono", monospace';
    ctx.fillText(`Verification ID: ${certId}`, 75, 715);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText('Andar — AegisSec Lab Director', width - 75, 700);
    ctx.fillStyle = '#64748b';
    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.fillText('100% Client-Side Educational Simulation', width - 75, 722);

    // Unduh hasil render sebagai PNG
    const downloadLink = document.createElement('a');
    const safeSlug = agentName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'agen';
    downloadLink.download = `sertifikat-ethical-hacker-${safeSlug}.png`;
    downloadLink.href = canvas.toDataURL('image/png');
    downloadLink.click();

    playSuccessSound();
    showToast('🎓 Sertifikat PNG berhasil dibuat dan diunduh!');
  }

  function showMitigation(levelData) {
    const mitigationCard = document.getElementById('mitigationCard');
    document.getElementById('mitigationTitle').textContent = levelData.mitigation.title;
    document.getElementById('mitigationSummary').textContent = levelData.mitigation.summary;
    document.getElementById('mitigationSteps').innerHTML = levelData.mitigation.steps.map(step => `<li>${escapeHTML(step)}</li>`).join('');
    const nextLevelBtn = document.getElementById('nextLevelBtn');
    const downloadCertBtn = document.getElementById('downloadCertBtn');
    const nextLevelData = gameData.levels.find(level => level.id === levelData.id + 1);
    if (nextLevelData) {
      nextLevelBtn.classList.remove('hidden');
      nextLevelBtn.textContent = `Lanjut ke ${nextLevelData.code} →`;
      nextLevelBtn.onclick = () => loadLevel(nextLevelData.id);
      if (downloadCertBtn) downloadCertBtn.classList.toggle('hidden', levelData.id < 5);
    } else {
      nextLevelBtn.textContent = '🏆 Semua Misi Tamat! Lihat Leaderboard';
      nextLevelBtn.onclick = () => { window.location.href = 'index.html'; };
      if (downloadCertBtn) {
        downloadCertBtn.classList.remove('hidden');
        downloadCertBtn.onclick = generateAndDownloadCertificate;
      }
    }
    mitigationCard.classList.remove('hidden');
  }

  // --- TERMINAL ENGINE ---
  function setupTerminal() {
    const terminalForm = document.getElementById('terminalForm');
    const terminalInput = document.getElementById('terminalInput');
    const clearButton = document.getElementById('clearTermBtn');

    if (clearButton) {
      clearButton.addEventListener('click', () => {
        document.getElementById('terminalOutput').innerHTML = '';
      });
    }

    terminalInput.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        event.preventDefault();
        const currentVal = terminalInput.value;
        const parts = currentVal.split(/\s+/);
        const availableCmds = ['help', 'ls', 'cat', 'whois', 'scan', 'nmap', 'crack', 'stegocheck', 'curl', 'whoami', 'clear'];
        const currentLevel = gameData && gameData.levels.find(level => level.id === currentLevelId);
        if (parts.length <= 1) {
          const match = availableCmds.find(c => c.startsWith(parts[0].toLowerCase()));
          if (match) terminalInput.value = match + ' ';
        } else {
          const cmd = parts[0].toLowerCase();
          const argPrefix = parts[1] || '';
          let candidates = [];
          if (cmd === 'cat' || cmd === 'stegocheck') {
            candidates = Object.keys((currentLevel && currentLevel.virtualFiles) || {});
          } else if (cmd === 'whois' || cmd === 'scan') {
            candidates = ['target-corp.lab', 'dev.target-corp.lab'];
          } else if (cmd === 'curl') {
            candidates = ['/api/profile?id=101', '/api/profile?id=102'];
          }
          const match = candidates.find(item => item.startsWith(argPrefix));
          if (match) terminalInput.value = `${parts[0]} ${match}`;
        }
        return;
      }
      playKeyClick();
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (historyIndex > 0) {
          historyIndex--;
          terminalInput.value = commandHistory[historyIndex];
        }
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (historyIndex < commandHistory.length - 1) {
          historyIndex++;
          terminalInput.value = commandHistory[historyIndex];
        } else {
          historyIndex = commandHistory.length;
          terminalInput.value = '';
        }
      }
    });

    terminalForm.addEventListener('submit', event => {
      event.preventDefault();
      const rawCommand = terminalInput.value.trim();
      if (!rawCommand) return;
      commandHistory.push(rawCommand);
      historyIndex = commandHistory.length;
      terminalInput.value = '';
      handleCommand(rawCommand);
    });
  }

  // Pakai textContent bukan innerHTML agar input user di terminal aman dari injeksi XSS
  function appendTerminalLine(text, colorClass = 'text-cyber-neon') {
    const terminalOutput = document.getElementById('terminalOutput');
    if (!terminalOutput) return;
    const preElement = document.createElement('pre');
    preElement.className = `whitespace-pre-wrap break-words font-mono-code ${colorClass}`;
    preElement.textContent = text;
    terminalOutput.appendChild(preElement);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function handleCommand(rawCommand) {
    appendTerminalLine(`andar@lab:~$ ${rawCommand}`, 'text-cyber-cyan');
    const commandParts = rawCommand.split(/\s+/);
    const commandName = commandParts[0].toLowerCase();
    const commandArg = commandParts.slice(1).join(' ');
    const currentLevel = gameData.levels.find(level => level.id === currentLevelId);

    switch (commandName) {
      case 'help':
        appendTerminalLine(
`=== DAFTAR PERINTAH TERMINAL AEGISSEC ===
  help                : Menampilkan semua perintah
  ls                  : Melihat file di direktori lab level ini
  cat [file]          : Membaca isi file virtual
  whois [domain]      : Info registrasi domain fiktif (contoh: whois target-corp.lab)
  scan [target]       : Pemindaian port & subdomain lab (contoh: scan target-corp.lab)
  nmap --help         : Penjelasan edukatif tentang tool Nmap
  crack [hash]        : Simulasi dictionary attack pada hash lab
  stegocheck [file]   : Cek metadata & steganografi gambar lab
  curl [endpoint]     : Simulasi request API lab (contoh: curl /api/profile?id=101)
  whoami              : Menampilkan identitas agen & rank saat ini
  clear               : Membersihkan layar terminal`
        );
        break;

      case 'clear':
        document.getElementById('terminalOutput').innerHTML = '';
        break;

      case 'whoami': {
        const currentRank = getRank(state.xp);
        appendTerminalLine(`Agen: ${state.playerName} | Rank: ${currentRank.name} | XP: ${state.xp}`);
        break;
      }

      case 'ls': {
        const fileNames = Object.keys((currentLevel && currentLevel.virtualFiles) || {});
        appendTerminalLine(fileNames.length ? fileNames.join('   ') : '(direktori kosong)');
        break;
      }

      case 'cat': {
        if (!commandArg) {
          playErrorSound();
          appendTerminalLine('[Edukasi] Perintah "cat" butuh nama file. Contoh: cat readme_l1.txt. Ketik "ls" untuk melihat daftar file.', 'text-amber-400');
          return;
        }
        const virtualFiles = (currentLevel && currentLevel.virtualFiles) || {};
        if (virtualFiles[commandArg]) appendTerminalLine(virtualFiles[commandArg], 'text-slate-200');
        else {
          playErrorSound();
          appendTerminalLine(`[Error] File "${commandArg}" tidak ditemukan di level ini. Ketik "ls" untuk mengecek nama file yang tersedia.`, 'text-rose-400');
        }
        break;
      }

      case 'nmap': {
        if (commandArg === '--help' || commandArg === '-h') {
          appendTerminalLine(
`=== EDUKASI NMAP (NETWORK MAPPER) ===
Nmap digunakan oleh Ethical Hacker (dengan izin) untuk memetakan jaringan:
  -sS : TCP SYN Scan (cepat & senyap)
  -sV : Mendeteksi versi layanan pada port terbuka
  -p  : Menentukan port spesifik (misal -p 80,443)
  -A  : Deteksi OS dan skrip standar
Di lab virtual ini, gunakan perintah: scan target-corp.lab`, 'text-cyber-cyan'
          );
        } else {
          appendTerminalLine('[Edukasi] Untuk panduan Nmap ketik "nmap --help", atau jalankan scanner lab dengan "scan target-corp.lab".', 'text-amber-400');
        }
        break;
      }

      case 'whois': {
        if (!commandArg) {
          playErrorSound();
          appendTerminalLine('[Edukasi] Sertakan domain target fiktif! Contoh: whois target-corp.lab', 'text-amber-400');
          return;
        }
        const reconLevel = gameData.levels.find(level => level.id === 1);
        const whoisResult = reconLevel && reconLevel.whoisData && reconLevel.whoisData[commandArg.toLowerCase()];
        if (whoisResult) {
          appendTerminalLine(whoisResult, 'text-slate-200');
        } else {
          playErrorSound();
          appendTerminalLine(`[Lab Sandbox] Domain "${commandArg}" tidak terdaftar di lab virtual. Coba: whois target-corp.lab`, 'text-rose-400');
        }
        break;
      }

      case 'scan': {
        if (!commandArg) {
          playErrorSound();
          appendTerminalLine('[Edukasi] Perintah "scan" butuh target domain lab. Contoh: scan target-corp.lab', 'text-amber-400');
          return;
        }
        const reconLevel = gameData.levels.find(level => level.id === 1);
        const scanOutput = reconLevel && reconLevel.scanData && reconLevel.scanData[commandArg.toLowerCase()];
        if (scanOutput) {
          appendTerminalLine(scanOutput, 'text-cyber-neon');
        } else {
          playErrorSound();
          appendTerminalLine(`[Lab Sandbox] Target "${commandArg}" berada di luar cakupan izin (ROE). Gunakan hanya target lab resmi: target-corp.lab`, 'text-rose-400');
        }
        break;
      }

      case 'crack': {
        if (!commandArg) {
          playErrorSound();
          appendTerminalLine('[Edukasi] Masukkan hash simulasi dari hashes.txt. Contoh: crack lab_hash_4b7e1d02_backup', 'text-amber-400');
          return;
        }
        const crackingLevel = gameData.levels.find(level => level.id === 3);
        const crackedPassword = crackingLevel && crackingLevel.crackDictionary && crackingLevel.crackDictionary[commandArg.toLowerCase()];
        if (crackedPassword) {
          playSuccessSound();
          appendTerminalLine(`[WORDLIST MATCH] Hash ${commandArg} berhasil dipecahkan -> "${crackedPassword}"`, 'text-cyber-neon font-bold');
        } else {
          playErrorSound();
          appendTerminalLine(`[Crack Failed] Hash tidak cocok di wordlist lab. Pastikan Anda menyalin hash dari "cat hashes.txt" di Level 3.`, 'text-rose-400');
        }
        break;
      }

      case 'stegocheck': {
        if (!commandArg) {
          playErrorSound();
          appendTerminalLine('[Edukasi] Sertakan nama file gambar lab. Contoh: stegocheck evidence.png', 'text-amber-400');
          return;
        }
        const ctfLevel = gameData.levels.find(level => level.id === 5);
        const stegoResult = ctfLevel && ctfLevel.stegoData && ctfLevel.stegoData[commandArg];
        if (stegoResult) {
          playSuccessSound();
          appendTerminalLine(
`=== HASIL ANALISIS STEGANOGRAFI (${stegoResult.filename}) ===
Dimensi      : ${stegoResult.dimensions}
EXIF Comment : ${stegoResult.exifComment}
LSB Payload  : ${stegoResult.lsbPayload}`, 'text-cyber-cyan font-bold'
          );
        } else {
          playErrorSound();
          appendTerminalLine(`[Error] File "${commandArg}" tidak memiliki data steganografi di level ini.`, 'text-rose-400');
        }
        break;
      }

      case 'curl': {
        if (!commandArg) {
          playErrorSound();
          appendTerminalLine('[Edukasi] Sertakan endpoint API lab. Contoh: curl /api/profile?id=101', 'text-amber-400');
          return;
        }
        const apiLevel = gameData.levels.find(level => level.id === 6);
        const apiResponse = apiLevel && apiLevel.apiEndpoints && apiLevel.apiEndpoints[commandArg];
        if (apiResponse) {
          appendTerminalLine(apiResponse, commandArg.includes('102') ? 'text-amber-300' : 'text-cyber-neon');
        } else {
          playErrorSound();
          appendTerminalLine(`[Lab API] Endpoint "${commandArg}" tidak ditemukan. Coba: curl /api/profile?id=101`, 'text-rose-400');
        }
        break;
      }

      default:
        playErrorSound();
        appendTerminalLine(`[Edukasi] Perintah "${commandName}" tidak dikenali. Ketik "help" untuk melihat daftar perintah yang tersedia di lab.`, 'text-amber-400');
    }
  }

  function escapeHTML(rawString) {
    return String(rawString)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function boot() {
    setupCommonControls();
    try {
      const fetchResponse = await fetch('levels.json');
      if (!fetchResponse.ok) throw new Error(`HTTP ${fetchResponse.status}`);
      gameData = await fetchResponse.json();
    } catch (error) {
      console.error('Gagal memuat levels.json:', error);
      const cardsEl = document.getElementById('campaignCards');
      const errorHtml = `
        <div class="col-span-full mx-auto max-w-xl rounded-2xl border border-rose-500/50 bg-cyber-panel p-6 text-center text-slate-200 space-y-3">
          <h2 class="font-mono-code text-lg font-bold text-rose-400">Gagal Memuat Data Level</h2>
          <p class="text-sm text-slate-300">
            Gagal memuat data level. Jalankan dengan local server:
            <code class="rounded bg-black/50 px-2 py-0.5 text-cyber-neon">python3 -m http.server 8080</code>
          </p>
        </div>
      `;
      if (cardsEl) {
        cardsEl.innerHTML = errorHtml;
      } else {
        const mainElement = document.querySelector('main');
        if (mainElement) mainElement.innerHTML = errorHtml;
      }
      return;
    }

    if (document.getElementById('campaignCards')) initHomePage();
    if (document.getElementById('terminalOutput')) initGamePage();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
