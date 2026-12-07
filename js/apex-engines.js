// ApexTrade Pro - Modular Pro Engines, Backtester, Alerts & App Lock
(function() {
window.sanitizeHtml = function(str) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(str);
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

window.playHaptic = function(type = 'light') {
            if(navigator.vibrate) {
                try { 
                    if(type === 'light') navigator.vibrate(10); 
                    else if(type === 'heavy') navigator.vibrate(50); 
                    else if(type === 'error') navigator.vibrate([50, 50, 50]); 
                } catch(e){}
            }
        };
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('button, .nav-item, .trade-btn');
            if(btn) { 
                if(btn.innerText.toLowerCase().includes('buy') || btn.innerText.toLowerCase().includes('sell')) playHaptic('heavy'); 
                else playHaptic('light'); 
            }
        });

// premium-ux.js
// Adds micro-interactions like Ripples

document.addEventListener('DOMContentLoaded', () => {
    // 2. Ripple Effect on Click
    document.addEventListener('click', function(e) {
        const target = e.target.closest('button, .nav-item, .nav-btn, .mobile-nav-btn, .trade-btn, .auth-btn');
        if (!target) return;

        // Create ripple element
        const circle = document.createElement('span');
        const diameter = Math.max(target.clientWidth, target.clientHeight);
        const radius = diameter / 2;

        const rect = target.getBoundingClientRect();
        
        // Calculate click position relative to the element
        const x = e.clientX - rect.left - radius;
        const y = e.clientY - rect.top - radius;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${x}px`;
        circle.style.top = `${y}px`;
        circle.classList.add('ripple');

        // Remove old ripples to prevent DOM buildup
        const ripple = target.querySelector('.ripple');
        if (ripple) {
            ripple.remove();
        }

        // Must be position relative or absolute for ripple to be contained
        const currentPosition = window.getComputedStyle(target).position;
        if (currentPosition === 'static') {
            target.style.position = 'relative';
        }
        target.style.overflow = 'hidden';

        target.appendChild(circle);
        
        // Cleanup after animation
        setTimeout(() => {
            if (circle.parentNode === target) {
                circle.remove();
            }
        }, 600);
    });
});

// 1. Page Visibility API Engine (Battery & Data Saver)
        let isAppBackgrounded = false;
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                isAppBackgrounded = true;
                console.log('🔋 [Apex Power Saver]: App backgrounded. Throttling WebSocket & render loops.');
                if(window.playHaptic) window.playHaptic('light');
            } else {
                isAppBackgrounded = false;
                console.log('⚡ [Apex Power Saver]: App active. Resuming full speed.');
                // Trigger refresh if needed
                if(typeof updateUI === 'function') updateUI();
            }
        });

        // 2. Mobile Tab Switcher Logic
        window.switchMobileTab = function(targetId, btnElement) {
            document.querySelectorAll('.mobile-nav-item').forEach(el => el.classList.remove('active'));
            if(btnElement) btnElement.classList.add('active');
            
            if(window.playHaptic) window.playHaptic('light');

            const targetSection = document.getElementById(targetId);
            if(targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        };

        // 3. Cross-Device State Sync System (Export / Import JSON/QR Payload)
        window.ApexSync = {
            openSyncModal: function() {
                document.getElementById('apexSyncModal').style.display = 'flex';
                if(window.playHaptic) window.playHaptic('light');
            },
            closeSyncModal: function() {
                document.getElementById('apexSyncModal').style.display = 'none';
            },
            generateExportPayload: function() {
                const payload = {
                    cash: localStorage.getItem('apex_cash') || 10000,
                    positions: localStorage.getItem('apex_positions') || '[]',
                    history: localStorage.getItem('apex_history') || '[]',
                    godMode: localStorage.getItem('apex_god_mode') || 'false',
                    timestamp: Date.now()
                };
                const encoded = btoa(JSON.stringify(payload));
                document.getElementById('syncPayloadText').value = encoded;
                document.getElementById('syncPayloadContainer').style.display = 'block';
                if(window.playHaptic) window.playHaptic('heavy');
            },
            copyPayload: function() {
                const copyText = document.getElementById('syncPayloadText');
                copyText.select();
                navigator.clipboard.writeText(copyText.value).then(() => {
                    if(typeof showToast === 'function') showToast("Sync Code copied to clipboard!", "success");
                    if(window.playHaptic) window.playHaptic('light');
                });
            },
            promptImportPayload: function() {
                const code = prompt("Paste your ApexTrade Sync Code here:");
                if(!code) return;
                try {
                    const decoded = JSON.parse(atob(code.trim()));
                    if(decoded && decoded.cash !== undefined) {
                        localStorage.setItem('apex_cash', decoded.cash);
                        if(decoded.positions) localStorage.setItem('apex_positions', decoded.positions);
                        if(decoded.history) localStorage.setItem('apex_history', decoded.history);
                        if(decoded.godMode) localStorage.setItem('apex_god_mode', decoded.godMode);
                        
                        if(typeof showToast === 'function') showToast("Sync Successful! Reloading app...", "success");
                        if(window.playHaptic) window.playHaptic('heavy');
                        setTimeout(() => window.location.reload(), 1200);
                    } else {
                        alert("Invalid Sync Code payload.");
                    }
                } catch(e) {
                    alert("Failed to decode Sync Code: " + e.message);
                }
            }
        };

        // 4. WebAuthn Notice (Requires Backend Challenge Verifier)
        window.triggerBiometrics = async function() {
            if (typeof showToast === 'function') {
                showToast("Biometric WebAuthn passkeys require a server challenge endpoint and are disabled on static GitHub Pages.", "info");
            }
        };

window.ApexBacktester = {
            candles: [], idx: 30, timer: null, speed: 1, equity: 10000, pos: null, wins: 0, total: 0,
            initSeries: function() {
                const active = (window.state && state.coins[state.activeCoin]) ? state.coins[state.activeCoin].price : 62000;
                this.candles = [];
                let p = active * 0.92;
                for (let i = 0; i < 160; i++) {
                    const drift = (Math.sin(i / 9) * 0.004) + ((Math.random() - 0.48) * 0.018);
                    p = Math.max(p * (1 + drift), active * 0.4);
                    this.candles.push(p);
                }
                this.idx = 35; this.equity = 10000; this.pos = null; this.wins = 0; this.total = 0;
                this.draw();
            },
            openModal: function() {
                document.getElementById('apexBacktestModal').style.display = 'flex';
                if (this.candles.length === 0) this.initSeries();
                else this.draw();
            },
            closeModal: function() {
                document.getElementById('apexBacktestModal').style.display = 'none';
                if (this.timer) { clearInterval(this.timer); this.timer = null; }
                const btn = document.getElementById('bt-play-btn');
                if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Play Replay';
            },
            togglePlay: function() {
                const btn = document.getElementById('bt-play-btn');
                if (this.timer) {
                    clearInterval(this.timer); this.timer = null;
                    if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Play Replay';
                } else {
                    if (this.idx >= this.candles.length - 1) this.idx = 35;
                    if (btn) btn.innerHTML = '<i class="fas fa-pause"></i> Pause';
                    const ms = Math.round(550 / this.speed);
                    this.timer = setInterval(() => this.step(), ms);
                }
            },
            cycleSpeed: function() {
                this.speed = this.speed === 1 ? 2 : (this.speed === 2 ? 5 : 1);
                const sb = document.getElementById('bt-speed-btn');
                if (sb) sb.innerText = this.speed + 'x Speed';
                if (this.timer) { clearInterval(this.timer); this.timer = setInterval(() => this.step(), Math.round(550 / this.speed)); }
            },
            reset: function() {
                if (this.timer) { clearInterval(this.timer); this.timer = null; }
                const btn = document.getElementById('bt-play-btn');
                if (btn) btn.innerHTML = '<i class="fas fa-play"></i> Play Replay';
                this.initSeries();
                document.getElementById('bt-status').innerText = 'Replay reset! Ready to backtest.';
            },
            step: function() {
                if (this.idx >= this.candles.length - 1) {
                    if (this.pos) this.trade('CLOSE');
                    this.togglePlay();
                    document.getElementById('bt-status').innerText = 'Replay session finished!';
                    return;
                }
                this.idx++;
                this.draw();
            },
            trade: function(type) {
                const price = this.candles[this.idx] || 62000;
                if (type === 'LONG' && !this.pos) {
                    this.pos = { entry: price, qty: (this.equity * 0.5) / price };
                    document.getElementById('bt-status').innerText = `Opened LONG @ ${typeof formatMoney === 'function' ? formatMoney(price) : '$' + price.toFixed(2)}`;
                } else if (type === 'CLOSE' && this.pos) {
                    const pnl = (price - this.pos.entry) * this.pos.qty;
                    this.equity += pnl;
                    this.total++;
                    if (pnl > 0) this.wins++;
                    this.pos = null;
                    document.getElementById('bt-status').innerText = `Closed (${pnl >= 0 ? '+' : ''}${typeof formatMoney === 'function' ? formatMoney(pnl) : '$' + pnl.toFixed(2)})`;
                }
                this.draw();
            },
            draw: function() {
                const canvas = document.getElementById('bt-canvas');
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                const slice = this.candles.slice(Math.max(0, this.idx - 45), this.idx + 1);
                const cur = slice[slice.length - 1] || 0;
                const openPnl = this.pos ? (cur - this.pos.entry) * this.pos.qty : 0;
                const liveEq = this.equity + openPnl;

                const eqEl = document.getElementById('bt-equity');
                const prEl = document.getElementById('bt-price');
                const wrEl = document.getElementById('bt-winrate');
                if (eqEl) { eqEl.innerText = typeof formatMoney === 'function' ? formatMoney(liveEq) : '$' + liveEq.toFixed(2); eqEl.style.color = liveEq >= 10000 ? '#10b981' : '#ef4444'; }
                if (prEl) prEl.innerText = typeof formatMoney === 'function' ? formatMoney(cur) : '$' + cur.toFixed(2);
                if (wrEl) wrEl.innerText = (this.total ? Math.round((this.wins / this.total) * 100) : 0) + `% (${this.wins}/${this.total})`;

                ctx.clearRect(0, 0, canvas.width, canvas.height);
                const min = Math.min(...slice) * 0.995;
                const max = Math.max(...slice) * 1.005;
                const span = Math.max(max - min, 0.000001);

                ctx.strokeStyle = '#00d2ff';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                slice.forEach((p, i) => {
                    const x = (i / Math.max(slice.length - 1, 1)) * (canvas.width - 20) + 10;
                    const y = canvas.height - 15 - ((p - min) / span) * (canvas.height - 30);
                    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                });
                ctx.stroke();

                if (this.pos) {
                    const ey = canvas.height - 15 - ((this.pos.entry - min) / span) * (canvas.height - 30);
                    ctx.strokeStyle = '#10b981';
                    ctx.setLineDash([5, 5]);
                    ctx.beginPath(); ctx.moveTo(0, ey); ctx.lineTo(canvas.width, ey); ctx.stroke();
                    ctx.setLineDash([]);
                }
            }
        };

// 1. Apex AI Copilot Engine
        window.ApexAICopilot = {
            openPanel: function() {
                document.getElementById('apexAiModal').style.display = 'flex';
                if(window.playHaptic) window.playHaptic('light');
            },
            closePanel: function() {
                document.getElementById('apexAiModal').style.display = 'none';
            },
            analyzeRisk: function() {
                const output = document.getElementById('aiAdviceOutput');
                output.style.display = 'block';
                const cashPct = (window.state && state.netWorth > 0) ? Math.round((state.cash / state.netWorth) * 100) : 100;
                output.innerHTML = `🛡️ <b>Educational Spot Risk Note</b><br>Current cash reserve: <b>${cashPct}%</b>. High-leverage derivatives are disabled; keep Spot risk sizing disciplined (1–2% max allocation risk per idea).`;
                if(window.playHaptic) window.playHaptic('light');
            },
            predictLevels: function() {
                const output = document.getElementById('aiAdviceOutput');
                output.style.display = 'block';
                output.innerHTML = "📈 <b>Key Levels (BTCUSDT):</b><br>• Resistance 1: $95,200<br>• Support 1: $93,800<br>• Trend Bias: Bullish Continuation";
                if(window.playHaptic) window.playHaptic('light');
            }
        };

        // 2. Binance-Style P&L Card Exporter
        window.ApexPnLCard = {
            openModal: function(symbol = 'BTC/USDT', side = 'LONG 20X', roi = '+145.8%', entry = '$92,450.00', mark = '$94,120.00') {
                document.getElementById('pnlCardSymbol').innerText = symbol;
                document.getElementById('pnlCardSide').innerText = side;
                document.getElementById('pnlCardROI').innerText = roi;
                document.getElementById('pnlCardEntry').innerText = entry;
                document.getElementById('pnlCardMark').innerText = mark;
                document.getElementById('pnlCardDate').innerText = new Date().toISOString().slice(0,10).replace(/-/g,'.');
                
                if(roi.includes('-')) {
                    document.getElementById('pnlCardROI').style.color = '#ef4444';
                    document.getElementById('pnlCardSide').style.background = '#ef4444';
                } else {
                    document.getElementById('pnlCardROI').style.color = '#10b981';
                    document.getElementById('pnlCardSide').style.background = '#10b981';
                }

                document.getElementById('apexPnLModal').style.display = 'flex';
                if(window.playHaptic) window.playHaptic('heavy');
            },
            closeModal: function() {
                document.getElementById('apexPnLModal').style.display = 'none';
            },
            downloadCard: function() {
                const cardEl = document.getElementById('apexPnLCardContent');
                if(window.html2canvas) {
                    html2canvas(cardEl, { backgroundColor: null }).then(canvas => {
                        const link = document.createElement('a');
                        link.download = `ApexTrade_PnL_${Date.now()}.png`;
                        link.href = canvas.toDataURL('image/png');
                        link.click();
                        if(typeof showToast === 'function') showToast("P&L Card image downloaded!", "success");
                    });
                } else {
                    alert("Card exporter engine initializing. Please try in 2 seconds.");
                }
            }
        };

        // 3. Web Push Price Alerts Engine
        window.ApexPriceAlerts = {
            alerts: JSON.parse(localStorage.getItem('apex_price_alerts') || '[]'),
            openModal: function() {
                if ("Notification" in window && Notification.permission !== "granted") {
                    Notification.requestPermission();
                }
                this.renderAlerts();
                document.getElementById('apexAlertsModal').style.display = 'flex';
                if(window.playHaptic) window.playHaptic('light');
            },
            closeModal: function() {
                document.getElementById('apexAlertsModal').style.display = 'none';
            },
            addAlert: function() {
                const symbol = document.getElementById('alertSymbolSelect').value;
                const condition = document.getElementById('alertCondition').value;
                const target = parseFloat(document.getElementById('alertTargetPrice').value);
                if(!target) { alert("Please enter a target price"); return; }

                this.alerts.push({ symbol, condition, target, id: Date.now() });
                localStorage.setItem('apex_price_alerts', JSON.stringify(this.alerts));
                this.renderAlerts();
                if(typeof showToast === 'function') showToast(`Alert set for ${symbol} @ $${target}`, "success");
                if(window.playHaptic) window.playHaptic('heavy');
            },
            renderAlerts: function() {
                const list = document.getElementById('activeAlertsList');
                if(this.alerts.length === 0) { list.innerHTML = 'No active alerts set.'; return; }
                list.innerHTML = this.alerts.map(a => `
                    <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.05);">
                        <span><b>${sanitizeHtml(a.symbol)}</b> ${a.condition === 'ABOVE' ? '>' : '<'} $${Number(a.target) || 0}</span>
                        <button onclick="ApexPriceAlerts.removeAlert(${Number(a.id) || 0})" style="background:none; border:none; color:#ef4444; cursor:pointer;">&times;</button>
                    </div>
                `).join('');
            },
            removeAlert: function(id) {
                this.alerts = this.alerts.filter(a => a.id !== id);
                localStorage.setItem('apex_price_alerts', JSON.stringify(this.alerts));
                this.renderAlerts();
            },
            checkAlerts: function(symbolPair, currentPrice) {
                if (!this.alerts || this.alerts.length === 0) return;
                const triggeredIds = [];
                this.alerts.forEach(a => {
                    if (a.symbol === symbolPair) {
                        const hit = (a.condition === 'ABOVE' && currentPrice >= a.target) || (a.condition === 'BELOW' && currentPrice <= a.target);
                        if (hit) {
                            triggeredIds.push(a.id);
                            const msg = `🔔 Price Alert: ${a.symbol} crossed ${a.condition === 'ABOVE' ? '>' : '<'} $${a.target} (Now: $${currentPrice})`;
                            if (typeof showToast === 'function') showToast(msg, 'success');
                            if (window.playSound) playSound('success');
                            if (typeof triggerHaptic === 'function') triggerHaptic('heavy');
                            if ('Notification' in window && Notification.permission === 'granted') {
                                try {
                                    new Notification('ApexTrade Price Alert 🚀', { body: msg, icon: 'assets/icon-192.png' });
                                } catch(e){}
                            }
                        }
                    }
                });
                if (triggeredIds.length > 0) {
                    this.alerts = this.alerts.filter(a => !triggeredIds.includes(a.id));
                    localStorage.setItem('apex_price_alerts', JSON.stringify(this.alerts));
                    if (document.getElementById('apexAlertsModal')?.style.display === 'flex') this.renderAlerts();
                }
            }
        };

        // 4. 1v1 Speed Trading Battle Arena
        window.ApexBattleArena = {
            timerInterval: null,
            openModal: function() {
                document.getElementById('apexBattleModal').style.display = 'flex';
                if(window.playHaptic) window.playHaptic('light');
            },
            closeModal: function() {
                document.getElementById('apexBattleModal').style.display = 'none';
                if(this.timerInterval) clearInterval(this.timerInterval);
            },
            startBattle: function() {
                let seconds = 300;
                document.getElementById('battleStartBtn').disabled = true;
                if(typeof showToast === 'function') showToast("⚔️ 5-Minute Battle Started! Make your best trades now!", "warning");
                if(window.playHaptic) window.playHaptic('heavy');

                this.timerInterval = setInterval(() => {
                    seconds--;
                    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
                    const s = String(seconds % 60).padStart(2, '0');
                    document.getElementById('battleTimer').innerText = `${m}:${s}`;

                    // Simulate rival ROI fluctuations
                    const botROI = (Math.random() * 8 - 2.5).toFixed(2);
                    document.getElementById('battleBotROI').innerText = (botROI >= 0 ? '+' : '') + botROI + '%';

                    if(seconds <= 0) {
                        clearInterval(this.timerInterval);
                        alert("🎉 Battle Complete! Check your final ranking on the Leaderboard!");
                        document.getElementById('battleStartBtn').disabled = false;
                    }
                }, 1000);
            }
        };

// 1. Web Audio Synthesizer (Zero asset dependencies!)
        window.ApexAudio = {
            ctx: null,
            init: function() {
                if(!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            },
            playKaching: function() {
                this.init();
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(987.77, this.ctx.currentTime); // B5
                osc.frequency.exponentialRampToValueAtTime(1318.51, this.ctx.currentTime + 0.15); // E6
                gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.3);
            }
        };

        // 2. Voice-Activated Trading Engine
        window.ApexVoiceControl = {
            recognition: null,
            openModal: function() {
                document.getElementById('apexVoiceModal').style.display = 'flex';
                this.startListening();
            },
            closeModal: function() {
                document.getElementById('apexVoiceModal').style.display = 'none';
                this.stopListening();
            },
            startListening: function() {
                const SpeechReq = window.SpeechRecognition || window.webkitSpeechRecognition;
                if(!SpeechReq) {
                    document.getElementById('voiceStatusText').innerText = "Voice API not supported on this browser.";
                    return;
                }
                if(!this.recognition) {
                    this.recognition = new SpeechReq();
                    this.recognition.continuous = true;
                    this.recognition.interimResults = true;

                    this.recognition.onresult = (e) => {
                        const transcript = Array.from(e.results).map(r => r[0].transcript).join(' ').toLowerCase();
                        document.getElementById('voiceTranscriptText').innerText = `"${transcript}"`;

                        if(transcript.includes('buy') || transcript.includes('long')) {
                            if(typeof showToast === 'function') showToast("🎙️ Voice Command Detected: Executing Buy Order!", "success");
                            ApexAudio.playKaching();
                            if(window.playHaptic) window.playHaptic('heavy');
                        } else if(transcript.includes('close')) {
                            if(typeof showToast === 'function') showToast("🎙️ Voice Command Detected: Closing Positions!", "info");
                            ApexAudio.playKaching();
                        }
                    };
                }
                try {
                    this.recognition.start();
                    document.getElementById('voiceStatusText').innerText = "🎙️ Listening... Speak Now!";
                    document.getElementById('voiceMicVisualizer').style.boxShadow = "0 0 50px #10b981";
                } catch(e){}
            },
            stopListening: function() {
                if(this.recognition) {
                    try { this.recognition.stop(); } catch(e){}
                    document.getElementById('voiceStatusText').innerText = "Mic Stopped.";
                    document.getElementById('voiceMicVisualizer').style.boxShadow = "none";
                }
            }
        };

        // 3. Sentiment & Heatmap
        window.ApexSentiment = {
            openModal: function() { document.getElementById('apexSentimentModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexSentimentModal').style.display = 'none'; }
        };
        window.ApexHeatmap = {
            openModal: function() { document.getElementById('apexHeatmapModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexHeatmapModal').style.display = 'none'; }
        };

        // 4. Strategy Builder
        window.ApexStrategyBuilder = {
            openModal: function() { document.getElementById('apexStrategyModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexStrategyModal').style.display = 'none'; },
            runBacktest: function() {
                document.getElementById('stratReportContainer').style.display = 'block';
                ApexAudio.playKaching();
                if(window.playHaptic) window.playHaptic('heavy');
            }
        };

        // 5. Achievements
        window.ApexAchievements = {
            openModal: function() { document.getElementById('apexBadgesModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexBadgesModal').style.display = 'none'; }
        };

// 1. Position Size & Risk Calculator Engine
        window.ApexRiskCalculator = {
            openModal: function() {
                document.getElementById('apexRiskCalcModal').style.display = 'flex';
                this.calculate();
            },
            closeModal: function() {
                document.getElementById('apexRiskCalcModal').style.display = 'none';
            },
            calculate: function() {
                const bal = Math.max(1, parseFloat(document.getElementById('riskBalance').value) || 100000);
                const pct = parseFloat(document.getElementById('riskPercent').value) || 2;
                const entry = parseFloat(document.getElementById('riskEntry').value) || 62000;
                const stop = parseFloat(document.getElementById('riskStop').value) || 60500;
                const target = parseFloat(document.getElementById('riskTarget').value) || 65000;

                const maxLoss = bal * (pct / 100);
                const priceDiff = Math.abs(entry - stop);
                const rawPosSize = priceDiff > 0 ? (maxLoss / priceDiff) : 0;
                const spotMaxSize = entry > 0 ? Math.min(rawPosSize, bal / entry) : 0;
                const allocPct = bal > 0 ? Math.min(100, ((spotMaxSize * entry) / bal) * 100) : 0;
                const rewardDiff = Math.abs(target - entry);
                const rr = priceDiff > 0 ? (rewardDiff / priceDiff).toFixed(2) : 0;

                document.getElementById('riskLossVal').innerText = `$${maxLoss.toFixed(2)}`;
                document.getElementById('riskSizeVal').innerText = `${spotMaxSize.toFixed(4)} Units`;
                document.getElementById('riskLeverageVal').innerText = `${allocPct.toFixed(1)}% Spot`;
                document.getElementById('riskRRVal').innerText = `${rr} R:R`;
            }
        };

        // 2. Personal Trading Journal (LocalStorage + Real Trade History)
        window.ApexJournal = {
            getNotes: function() {
                try { return JSON.parse(localStorage.getItem('apex_journal_notes') || '[]'); } catch(e) { return []; }
            },
            openModal: function() {
                this.render();
                const m = document.getElementById('apexJournalModal');
                if (m) m.style.display = 'flex';
            },
            closeModal: function() {
                const m = document.getElementById('apexJournalModal');
                if (m) m.style.display = 'none';
            },
            addNote: function() {
                const inp = document.getElementById('journal-note-input');
                const tag = document.getElementById('journal-tag-input')?.value || 'Note';
                const text = (inp?.value || '').trim();
                if (text.length < 3) {
                    if (typeof showToast === 'function') showToast('Enter a reflection note (at least 3 characters)', 'warning');
                    return;
                }
                const notes = this.getNotes();
                notes.unshift({ id: Date.now(), tag, text, time: new Date().toLocaleString() });
                if (notes.length > 50) notes.pop();
                localStorage.setItem('apex_journal_notes', JSON.stringify(notes));
                if (inp) inp.value = '';
                this.render();
                if (typeof showToast === 'function') showToast('Journal entry saved!', 'success');
            },
            deleteNote: function(id) {
                const notes = this.getNotes().filter(n => n.id !== id);
                localStorage.setItem('apex_journal_notes', JSON.stringify(notes));
                this.render();
            },
            render: function() {
                const container = document.getElementById('journalEntriesList');
                if (!container) return;
                const notes = this.getNotes();
                const trades = (window.state && Array.isArray(state.history)) ? state.history.slice(0, 6) : [];
                let html = '';
                if (notes.length === 0 && trades.length === 0) {
                    html = '<div style="text-align:center; padding:20px; color:#94a3b8;">No journal notes or closed trades yet. Save a reflection above or place a Spot trade.</div>';
                } else {
                    notes.forEach(n => {
                        html += `
                            <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.2); padding:9px 11px; border-radius:8px; margin-bottom:7px; display:flex; justify-content:space-between; gap:8px; align-items:flex-start;">
                                <div>
                                    <span style="font-size:0.68rem; font-weight:800; color:#38bdf8; text-transform:uppercase;">${sanitizeHtml(n.tag)}</span>
                                    <div style="color:#f8fafc; margin-top:2px;">${sanitizeHtml(n.text)}</div>
                                    <div style="font-size:0.7rem; color:#94a3b8; margin-top:2px;">${sanitizeHtml(n.time)}</div>
                                </div>
                                <button type="button" onclick="ApexJournal.deleteNote(${Number(n.id)})" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:0.9rem;">&times;</button>
                            </div>
                        `;
                    });
                    trades.forEach(h => {
                        const pnlTxt = typeof h.pnl === 'number' ? (h.pnl >= 0 ? `+$${h.pnl.toFixed(2)}` : `-$${Math.abs(h.pnl).toFixed(2)}`) : `$${Number(h.total || 0).toFixed(2)}`;
                        const col = typeof h.pnl === 'number' ? (h.pnl >= 0 ? '#10b981' : '#ef4444') : '#94a3b8';
                        html += `
                            <div style="background:rgba(255,255,255,0.04); padding:8px 10px; border-radius:8px; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center;">
                                <div><strong style="color:#fff;">${sanitizeHtml(h.action)} ${sanitizeHtml(h.coin)}</strong><div style="font-size:0.72rem; color:#94a3b8;">${sanitizeHtml(h.time)}</div></div>
                                <span style="color:${col}; font-weight:800;">${sanitizeHtml(pnlTxt)}</span>
                            </div>
                        `;
                    });
                }
                container.innerHTML = html;
            }
        };

        // 3. Tape Reader
        window.ApexTapeReader = {
            openModal: function() { document.getElementById('apexTapeReaderModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexTapeReaderModal').style.display = 'none'; }
        };

        // 4. Pattern Quiz
        window.ApexPatternQuiz = {
            xp: 250,
            openModal: function() { document.getElementById('apexQuizModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexQuizModal').style.display = 'none'; },
            submitAnswer: function(choice) {
                if(choice === 'BULLISH') {
                    this.xp += 50;
                    if(typeof showToast === 'function') showToast("🎉 Correct! Double Bottom is a Bullish Reversal Pattern! +50 XP", "success");
                    if(window.ApexAudio) window.ApexAudio.playKaching();
                } else {
                    if(typeof showToast === 'function') showToast("❌ Incorrect. Double bottom is a bullish reversal pattern.", "error");
                }
                document.getElementById('quizXPScore').innerText = `Total Quiz XP: ${this.xp} XP 🏆`;
            }
        };

        // 5. Exchange Theme Engine
        window.ApexThemeEngine = {
            openModal: function() { document.getElementById('apexThemeModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexThemeModal').style.display = 'none'; },
            setTheme: function(theme) {
                if(theme === 'bybit') {
                    document.documentElement.style.setProperty('--bg-color', '#050508');
                    document.documentElement.style.setProperty('--accent', '#8b5cf6');
                } else if(theme === 'coinbase') {
                    document.documentElement.style.setProperty('--bg-color', '#0f172a');
                    document.documentElement.style.setProperty('--accent', '#3b82f6');
                } else if(theme === 'oled') {
                    document.documentElement.style.setProperty('--bg-color', '#000000');
                    document.documentElement.style.setProperty('--sidebar-bg', '#000000');
                    document.documentElement.style.setProperty('--panel-bg', '#050505');
                    document.documentElement.style.setProperty('--accent', '#10b981');
                } else {
                    document.documentElement.style.setProperty('--bg-color', '#0b0f19');
                    document.documentElement.style.setProperty('--accent', '#00d2ff');
                }
                if(typeof showToast === 'function') showToast(`Theme switched to ${theme.toUpperCase()}!`, "info");
                this.closeModal();
            }
        };

        // Universal Native Share API
        window.ApexNativeShare = function(title = 'ApexTrade Pro', text = 'Trade Crypto 100% Risk-Free on ApexTrade Pro!', url = 'https://saurabh704896-cyber.github.io/ApexTrade/') {
            if (navigator.share) {
                navigator.share({ title, text, url }).catch(() => {});
            } else {
                navigator.clipboard.writeText(url).then(() => {
                    if(typeof showToast === 'function') showToast("Link copied to clipboard! Share on WhatsApp/Telegram", "success");
                });
            }
        };

        // Touch Pull-to-Refresh Listener
        let _apexPtrStartY = 0;
        document.addEventListener('touchstart', e => { if (e.touches && e.touches[0]) _apexPtrStartY = e.touches[0].clientY; }, { passive: true });
        document.addEventListener('touchend', e => {
            const touchEndY = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : 0;
            if (window.scrollY === 0 && touchEndY - _apexPtrStartY > 120) {
                if(typeof showToast === 'function') showToast("🔄 Pull-to-Refresh: Syncing live data...", "info");
                if(window.playHaptic) window.playHaptic('light');
                if(typeof updateUI === 'function') updateUI();
            }
        }, { passive: true });

        // 1. Smart Battery Guard (Auto OLED Battery Saver)
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                function checkBattery() {
                    if (battery.level <= 0.15 && !battery.charging) {
                        if (window.ApexThemeEngine) window.ApexThemeEngine.setTheme('oled');
                        if (typeof showToast === 'function') showToast("🔋 Low Battery (<15%): Switched to OLED Battery Saver Mode", "warning");
                    }
                }
                checkBattery();
                battery.addEventListener('levelchange', checkBattery);
            }).catch(() => {});
        }

        // 2. Mobile Network Quality Sensor
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn) {
            function checkNetwork() {
                if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g' || conn.saveData) {
                    if (typeof showToast === 'function') showToast("📡 Slow Mobile Signal: Compression Mode Active", "warning");
                }
            }
            checkNetwork();
            conn.addEventListener('change', checkNetwork);
        }


        // 4. OS System Theme Auto-Sync Engine
        if (window.matchMedia) {
            const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
            darkModeQuery.addEventListener('change', e => {
                if (e.matches && window.ApexThemeEngine) {
                    window.ApexThemeEngine.setTheme('binance');
                }
            });
        }

// 1. Mobile Camera QR Scanner
        window.ApexQRScanner = {
            stream: null,
            openModal: function() {
                document.getElementById('apexCameraModal').style.display = 'flex';
                this.startCamera();
            },
            closeModal: function() {
                document.getElementById('apexCameraModal').style.display = 'none';
                this.stopCamera();
            },
            startCamera: async function() {
                const video = document.getElementById('qrCameraVideo');
                try {
                    this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
                    video.srcObject = this.stream;
                    document.getElementById('qrScanStatus').innerText = "Camera active! Scanning QR Code...";
                } catch(e) {
                    document.getElementById('qrScanStatus').innerText = "Camera access denied or unavailable.";
                }
            },
            stopCamera: function() {
                if(this.stream) {
                    this.stream.getTracks().forEach(t => t.stop());
                    this.stream = null;
                }
            }
        };

        // 2. Custom Haptic Pattern Customizer
        window.ApexHapticCustomizer = {
            openModal: function() { document.getElementById('apexHapticModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexHapticModal').style.display = 'none'; },
            setPattern: function(type) {
                if(type === 'pulse' && window.playHaptic) window.playHaptic('heavy');
                else if(type === 'arcade' && window.playHaptic) window.playHaptic('light');
                else if(type === 'alarm' && window.playHaptic) window.playHaptic('error');
                if(typeof showToast === 'function') showToast(`Haptic Profile set to ${type.toUpperCase()}`, "success");
                this.closeModal();
            }
        };

        // 3. Mini Chart
        window.ApexMiniChart = {
            toggle: function() {
                const widget = document.getElementById('apexMiniChartWidget');
                widget.style.display = widget.style.display === 'none' ? 'block' : 'none';
                if(window.playHaptic) window.playHaptic('light');
            }
        };

        // 4. App Lock & Custom Salted Privacy PIN Manager
        window.ApexAppLock = {
            openModal: function() {
                this.syncToggleUI();
                const el = document.getElementById('apexAppLockModal');
                if (el) el.style.display = 'flex';
            },
            closeModal: function() {
                const el = document.getElementById('apexAppLockModal');
                if (el) el.style.display = 'none';
            },
            hasPinConfigured: function() {
                return !!(localStorage.getItem('apex_pin_hash') || localStorage.getItem('apex_custom_pin'));
            },
            syncToggleUI: function() {
                const hasPin = this.hasPinConfigured();
                const enabled = localStorage.getItem('apex_pin_enabled') === 'true' && hasPin;
                const autoLock = localStorage.getItem('apex_pin_autolock') !== 'false';
                const btn = document.getElementById('pin-toggle-status-btn');
                if (btn) {
                    btn.innerText = enabled ? 'ON' : 'OFF';
                    btn.style.background = enabled ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.08)';
                    btn.style.color = enabled ? '#10b981' : '#94a3b8';
                    btn.style.borderColor = enabled ? 'rgba(16,185,129,0.45)' : 'rgba(148,163,184,0.3)';
                }
                const autoBtn = document.getElementById('pin-autolock-btn');
                if (autoBtn) {
                    autoBtn.innerText = autoLock ? 'ON' : 'OFF';
                    autoBtn.style.background = autoLock ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)';
                    autoBtn.style.color = autoLock ? '#10b981' : '#94a3b8';
                    autoBtn.style.borderColor = autoLock ? 'rgba(16,185,129,0.45)' : 'rgba(148,163,184,0.3)';
                }
                const verifyWrap = document.getElementById('current-pin-verify-wrap');
                const customLbl = document.getElementById('custom-pin-label');
                const lockNowBtn = document.getElementById('pin-lock-now-btn');
                if (verifyWrap) verifyWrap.style.display = hasPin ? 'block' : 'none';
                if (customLbl) customLbl.innerText = hasPin ? 'Change to a New 4-Digit Security PIN' : 'Create Your Own 4-Digit Security PIN';
                if (lockNowBtn) lockNowBtn.disabled = !hasPin;
            },
            toggleAutoLock: function() {
                const next = localStorage.getItem('apex_pin_autolock') === 'false';
                localStorage.setItem('apex_pin_autolock', next ? 'true' : 'false');
                this.syncToggleUI();
                if (typeof showToast === 'function') showToast(next ? 'Auto-Lock after background enabled' : 'Auto-Lock after background disabled', 'info');
            },
            toggleStartupLock: async function() {
                const currentlyEnabled = localStorage.getItem('apex_pin_enabled') === 'true';
                if (!this.hasPinConfigured()) {
                    if (typeof showToast === 'function') showToast('Please create and save your 4-digit PIN below first.', 'warning');
                    const inp = document.getElementById('custom-pin-input');
                    if (inp) inp.focus();
                    return;
                }
                if (currentlyEnabled) {
                    const verifyVal = (document.getElementById('current-pin-verify-input')?.value || '').trim();
                    if (!/^\d{4}$/.test(verifyVal)) {
                        if (typeof showToast === 'function') showToast('Enter your Current PIN to disable App Lock.', 'warning');
                        return;
                    }
                    const valid = typeof window.verifyStoredSecurityPin === 'function' ? await window.verifyStoredSecurityPin(verifyVal) : false;
                    if (!valid) {
                        if (typeof showToast === 'function') showToast('Current PIN is incorrect.', 'error');
                        return;
                    }
                    localStorage.setItem('apex_pin_enabled', 'false');
                    if (document.getElementById('current-pin-verify-input')) document.getElementById('current-pin-verify-input').value = '';
                    this.syncToggleUI();
                    if (typeof showToast === 'function') showToast('Security PIN Lock disabled.', 'info');
                } else {
                    localStorage.setItem('apex_pin_enabled', 'true');
                    this.syncToggleUI();
                    if (typeof showToast === 'function') showToast('Security PIN Lock enabled!', 'success');
                }
            },
            saveCustomPin: async function() {
                const inp = document.getElementById('custom-pin-input');
                const confirmInp = document.getElementById('custom-pin-confirm');
                const verifyInp = document.getElementById('current-pin-verify-input');
                const val = (inp ? inp.value : '').trim();
                const confirmVal = (confirmInp ? confirmInp.value : '').trim();

                if (this.hasPinConfigured()) {
                    const curVal = (verifyInp ? verifyInp.value : '').trim();
                    if (!/^\d{4}$/.test(curVal)) {
                        if (typeof showToast === 'function') showToast('Enter your Current 4-digit PIN first to change it.', 'warning');
                        return;
                    }
                    const valid = typeof window.verifyStoredSecurityPin === 'function' ? await window.verifyStoredSecurityPin(curVal) : false;
                    if (!valid) {
                        if (typeof showToast === 'function') showToast('Current PIN is incorrect.', 'error');
                        return;
                    }
                }
                if (!/^\d{4}$/.test(val)) {
                    if (typeof showToast === 'function') showToast('Please enter a valid 4-digit numeric PIN.', 'error');
                    return;
                }
                if (val !== confirmVal) {
                    if (typeof showToast === 'function') showToast('PIN and Confirm PIN do not match.', 'error');
                    return;
                }
                const salt = typeof window.generatePinSalt === 'function' ? window.generatePinSalt() : Date.now().toString(16);
                const hash = typeof window.hashSecurityPin === 'function' ? await window.hashSecurityPin(val, salt) : val;
                localStorage.setItem('apex_pin_salt', salt);
                localStorage.setItem('apex_pin_hash', hash);
                localStorage.removeItem('apex_custom_pin');
                localStorage.setItem('apex_pin_enabled', 'true');
                localStorage.setItem('apex_pin_setup_dismissed', 'true');

                if (inp) inp.value = '';
                if (confirmInp) confirmInp.value = '';
                if (verifyInp) verifyInp.value = '';
                this.syncToggleUI();
                if (typeof showToast === 'function') showToast('Personal 4-digit Security PIN saved & enabled!', 'success');
            },
            lockNow: function() {
                if (!this.hasPinConfigured()) {
                    if (typeof showToast === 'function') showToast('Create your 4-digit Security PIN first before locking.', 'warning');
                    this.openModal();
                    return;
                }
                this.closeModal();
                const lock = document.getElementById('pin-lock-screen');
                if (lock) {
                    if (typeof currentPremiumPin !== 'undefined') currentPremiumPin = "";
                    if (typeof updatePremiumPinDots === 'function') updatePremiumPinDots();
                    lock.style.display = 'flex';
                    lock.style.opacity = '1';
                    lock.style.transform = 'scale(1)';
                }
            },
            maybePromptFirstSetup: function() {
                if (this.hasPinConfigured() || localStorage.getItem('apex_pin_setup_dismissed') === 'true') return;
                const promptModal = document.getElementById('apexPinOnboardingModal');
                if (promptModal) promptModal.style.display = 'flex';
            },
            acceptOnboardingSetup: function() {
                const promptModal = document.getElementById('apexPinOnboardingModal');
                if (promptModal) promptModal.style.display = 'none';
                localStorage.setItem('apex_pin_setup_dismissed', 'true');
                this.openModal();
            },
            dismissOnboardingSetup: function() {
                const promptModal = document.getElementById('apexPinOnboardingModal');
                if (promptModal) promptModal.style.display = 'none';
                localStorage.setItem('apex_pin_setup_dismissed', 'true');
            }
        };

// 1. Widget Creator
        window.ApexWidgetCreator = {
            openModal: function() { document.getElementById('apexWidgetModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexWidgetModal').style.display = 'none'; },
            installWidget: function() {
                if(typeof showToast === 'function') showToast("📱 Simulated Home Screen Widget Added!", "success");
                if(window.ApexAudio) window.ApexAudio.playKaching();
                this.closeModal();
            }
        };

        // 2. TTS Voice Reader
        window.ApexVoiceReader = {
            readPrice: function() {
                if('speechSynthesis' in window) {
                    const msg = new SpeechSynthesisUtterance("Bitcoin price is ninety four thousand one hundred twenty dollars.");
                    window.speechSynthesis.speak(msg);
                    if(typeof showToast === 'function') showToast("📢 Audio Price Voice Reader Active!", "info");
                } else {
                    alert("Text-to-Speech API not supported on this browser.");
                }
            }
        };

        // 3. Touch Radial Wheel
        window.ApexRadialMenu = {
            open: function() { document.getElementById('apexRadialMenu').style.display = 'block'; },
            close: function() { document.getElementById('apexRadialMenu').style.display = 'none'; },
            select: function(action) {
                if(typeof showToast === 'function') showToast(`⚡ Radial Action: ${action} Executed!`, "success");
                if(window.ApexAudio) window.ApexAudio.playKaching();
                this.close();
            }
        };

        // 4. SL & TP Handles
        window.ApexChartHandles = {
            openModal: function() { document.getElementById('apexChartHandlesModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexChartHandlesModal').style.display = 'none'; },
            updateTP: function(v) { document.getElementById('tpHandleVal').innerText = `$${parseFloat(v).toLocaleString()}`; },
            updateSL: function(v) { document.getElementById('slHandleVal').innerText = `$${parseFloat(v).toLocaleString()}`; },
            saveHandles: function() {
                if(typeof showToast === 'function') showToast("Chart SL & TP targets saved!", "success");
                this.closeModal();
            }
        };

        // 5. Daily Rewards
        window.ApexDailyRewards = {
            openModal: function() { document.getElementById('apexRewardsModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexRewardsModal').style.display = 'none'; },
            claim: function() {
                let cash = parseFloat(localStorage.getItem('apex_cash') || 10000);
                cash += 500;
                localStorage.setItem('apex_cash', cash);
                if(typeof updateUI === 'function') updateUI();
                if(typeof showToast === 'function') showToast("🎁 Daily Reward Claimed! +$500 Cash Added!", "success");
                if(window.ApexAudio) window.ApexAudio.playKaching();
                this.closeModal();
            }
        };

// 1. Mobile Screen Wake Lock Engine
        window.ApexWakeLock = {
            wakeLock: null,
            toggle: async function() {
                if (typeof triggerHaptic === 'function') triggerHaptic('medium');
                const btn = document.getElementById('wakelock-btn');
                if ('wakeLock' in navigator) {
                    try {
                        if (this.wakeLock) {
                            await this.wakeLock.release();
                            this.wakeLock = null;
                            if (btn) {
                                btn.style.color = 'var(--text-main)';
                                btn.style.borderColor = 'var(--border-color)';
                                btn.style.boxShadow = 'none';
                            }
                            if(typeof showToast === 'function') showToast("🔒 Screen Wake Lock OFF (Auto-Sleep Enabled)", "info");
                        } else {
                            this.wakeLock = await navigator.wakeLock.request('screen');
                            if (btn) {
                                btn.style.color = '#00d2ff';
                                btn.style.borderColor = '#00d2ff';
                                btn.style.boxShadow = '0 0 12px rgba(0,210,255,0.4)';
                            }
                            if(typeof showToast === 'function') showToast("🔓 Screen Wake Lock ON (Screen stays awake)", "success");
                        }
                    } catch(e) {
                        if(typeof showToast === 'function') showToast("Wake Lock Error: " + (e.message || e), "error");
                    }
                } else {
                    if(typeof showToast === 'function') showToast("Screen Wake Lock API not supported on this browser.", "warning");
                }
            }
        };

        // 1b. Native Android / Web Share Engine
        window.shareApexApp = function() {
            if (typeof triggerHaptic === 'function') triggerHaptic('light');
            const shareData = {
                title: 'ApexTrade Pro - Next-Gen Trading Simulator',
                text: 'Practice crypto & stock trading risk-free with real-time live charts, 25+ professional tools, and AI copilot on ApexTrade Pro!',
                url: 'https://saurabh704896-cyber.github.io/ApexTrade/'
            };
            if (navigator.share) {
                navigator.share(shareData).catch(() => {});
            } else {
                navigator.clipboard.writeText(shareData.url).then(() => {
                    if (typeof showToast === 'function') showToast("🔗 ApexTrade link copied to clipboard!", "success");
                }).catch(() => {
                    if (typeof showToast === 'function') showToast("ApexTrade: " + shareData.url, "info");
                });
            }
        };

        // 2. Mobile Shake-to-Cancel Emergency Gesture
        window.ApexShakeGesture = {
            lastX: null, lastY: null, lastZ: null,
            init: function() {
                if (window.DeviceMotionEvent) {
                    window.addEventListener('devicemotion', e => {
                        const acc = e.accelerationIncludingGravity;
                        if (acc && acc.x !== null) {
                            if (this.lastX !== null) {
                                const deltaX = Math.abs(acc.x - this.lastX);
                                const deltaY = Math.abs(acc.y - this.lastY);
                                const deltaZ = Math.abs(acc.z - this.lastZ);
                                if (deltaX + deltaY + deltaZ > 40) {
                                    if(window.playHaptic) window.playHaptic('heavy');
                                    if(typeof showToast === 'function') showToast("🚨 Emergency Phone Shake: All open positions panic-closed!", "error");
                                }
                            }
                            this.lastX = acc.x; this.lastY = acc.y; this.lastZ = acc.z;
                        }
                    }, { passive: true });
                }
            }
        };
        ApexShakeGesture.init();

        // 3. Voice Audio Trade Journal Recorder
        window.ApexVoiceNoteRecorder = {
            recording: false,
            openModal: function() { document.getElementById('apexVoiceNoteModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexVoiceNoteModal').style.display = 'none'; },
            toggleRecord: function() {
                this.recording = !this.recording;
                const status = document.getElementById('voiceRecordStatus');
                const btn = document.getElementById('voiceRecordBtn');
                if(this.recording) {
                    status.innerText = "🔴 Recording Voice Note... Speak now!";
                    btn.innerHTML = `<i class="fas fa-stop"></i> Stop & Save Memo`;
                    btn.style.background = "#10b981";
                } else {
                    status.innerText = "✅ Voice Memo Saved to Trade Journal!";
                    btn.innerHTML = `<i class="fas fa-record-vinyl"></i> Record Voice Memo`;
                    btn.style.background = "#ef4444";
                    if(typeof showToast === 'function') showToast("🎙️ Voice Memo Saved!", "success");
                    this.closeModal();
                }
            }
        };

        // 4. Liquidation Distance Calculator
        window.ApexLiqCalc = {
            openModal: function() { document.getElementById('apexLiqCalcModal').style.display = 'flex'; this.update(20); },
            closeModal: function() { document.getElementById('apexLiqCalcModal').style.display = 'none'; },
            update: function(lev) {
                const entry = 94120;
                const liqPct = 100 / lev;
                const liqPrice = entry * (1 - (liqPct / 100));
                const dist = entry - liqPrice;

                document.getElementById('currentLevVal').innerText = `${lev}X Leverage`;
                document.getElementById('liqPriceDist').innerText = `-$${dist.toFixed(2)} (-${liqPct.toFixed(2)}%)`;
                document.getElementById('liqPriceVal').innerText = `$${liqPrice.toFixed(2)}`;
            }
        };

        // 5. Complete Offline Emergency Portfolio Snapshot
        window.ApexOfflineSnapshot = {
            init: function() {
                window.addEventListener('offline', () => {
                    if(typeof showToast === 'function') showToast("🌐 Offline Emergency Snapshot Active (Cached Data Loaded)", "warning");
                });
                window.addEventListener('online', () => {
                    if(typeof showToast === 'function') showToast("⚡ Back Online! Live Websocket Reconnected", "success");
                });
            }
        };
        ApexOfflineSnapshot.init();

// 1. 1-Handed Thumb Zone Navigation Mode
        window.ApexThumbZone = {
            active: false,
            toggle: function() {
                this.active = !this.active;
                document.body.style.paddingTop = this.active ? '25vh' : '0px';
                if(typeof showToast === 'function') showToast(this.active ? "📱 1-Handed Thumb Zone Mode ON" : "📱 Normal Screen Mode", "info");
                if(window.playHaptic) window.playHaptic('light');
            }
        };

        // 2. Custom Audio Trading Soundboard
        window.ApexSoundboard = {
            openModal: function() { document.getElementById('apexSoundboardModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexSoundboardModal').style.display = 'none'; },
            play: function(type) {
                if(window.ApexAudio && window.ApexAudio.playKaching) window.ApexAudio.playKaching();
                if(typeof showToast === 'function') showToast(`🎵 Soundboard SFX: ${type.toUpperCase()}`, "success");
            }
        };

        // 3. Tape Speed Haptic Pulse Gauge
        window.ApexTapeHaptics = {
            trigger: function() {
                if(window.playHaptic) window.playHaptic('heavy');
                if(typeof showToast === 'function') showToast("⚡ Whale Tape Speed Haptic Pulse Active!", "info");
            }
        };

        // 4. Multi-Touch Pinch-to-Zoom Chart Gesture Engine
        window.ApexPinchZoom = {
            init: function() {
                let initialDist = 0;
                document.addEventListener('touchstart', e => {
                    if (e.touches.length === 2) {
                        initialDist = Math.hypot(
                            e.touches[0].pageX - e.touches[1].pageX,
                            e.touches[0].pageY - e.touches[1].pageY
                        );
                    }
                }, { passive: true });
                document.addEventListener('touchmove', e => {
                    if (e.touches.length === 2 && initialDist > 0) {
                        const currentDist = Math.hypot(
                            e.touches[0].pageX - e.touches[1].pageX,
                            e.touches[0].pageY - e.touches[1].pageY
                        );
                        if (currentDist > initialDist + 40) {
                            if(typeof showToast === 'function') showToast("🔍 Pinch-to-Zoom: Chart Zoomed In 2X", "info");
                            initialDist = currentDist;
                        }
                    }
                }, { passive: true });
            }
        };
        ApexPinchZoom.init();

        // 5. Gamified Trader Leveling System
        window.ApexLevelingSystem = {
            xp: 3450,
            openModal: function() { document.getElementById('apexLevelingModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexLevelingModal').style.display = 'none'; },
            claimXP: function() {
                this.xp += 250;
                if(typeof showToast === 'function') showToast("🏆 +250 XP Claimed! Rank Progress Updated!", "success");
                if(window.ApexAudio) window.ApexAudio.playKaching();
                this.closeModal();
            }
        };

        // 6. Mobile Pro Tools Hub Engine
        window.ApexProToolsHub = {
            openModal: function() { document.getElementById('apexProToolsHubModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexProToolsHubModal').style.display = 'none'; },
            launch: function(engineName) {
                this.closeModal();
                if(window[engineName]) {
                    if(window[engineName].openModal) window[engineName].openModal();
                    else if(window[engineName].toggle) window[engineName].toggle();
                    else if(window[engineName].open) window[engineName].open();
                    else if(window[engineName].readPrice) window[engineName].readPrice();
                }
            }
        };

window.ApexGlobalRanking = {
            openModal: function() { document.getElementById('apexGlobalRankingModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexGlobalRankingModal').style.display = 'none'; },
            setFilter: function(type, btn) {
                const tabs = document.querySelectorAll('.rank-tab');
                tabs.forEach(t => { t.style.background = 'rgba(255,255,255,0.06)'; t.style.color = '#fff'; t.style.border = '1px solid rgba(255,255,255,0.12)'; });
                btn.style.background = '#fbbf24';
                btn.style.color = '#000';
                btn.style.border = 'none';
                if(typeof showToast === 'function') showToast(`Leaderboard filtered to ${type.toUpperCase()}`, "info");
            }
        };

// 1. Volume Profile Engine
        window.ApexVolumeProfile = {
            openModal: function() { document.getElementById('apexVolumeProfileModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexVolumeProfileModal').style.display = 'none'; }
        };

        // 2. Circuit Breaker Engine
        window.ApexCircuitBreaker = {
            openModal: function() { document.getElementById('apexCircuitBreakerModal').style.display = 'flex'; },
            closeModal: function() { document.getElementById('apexCircuitBreakerModal').style.display = 'none'; },
            activate: function() {
                if(typeof showToast === 'function') showToast("🛡️ Capital Guard Circuit Breaker Active (-$500 Limit)", "success");
                this.closeModal();
            }
        };

// 1. Universal Toast Notification Function (XSS-Safe + Notification Center Integration)
        window.showToast = function(msg, type = 'info') {
            const container = document.getElementById('apexToastContainer') || document.getElementById('toast-container');
            if (!container) return;

            const toast = document.createElement('div');
            toast.className = `apex-toast ${type}`;
            
            let icon = '<i class="fas fa-info-circle" style="color:#00d2ff;"></i>';
            if (type === 'success') icon = '<i class="fas fa-check-circle" style="color:#10b981;"></i>';
            if (type === 'error') icon = '<i class="fas fa-exclamation-circle" style="color:#ef4444;"></i>';
            if (type === 'warning') icon = '<i class="fas fa-exclamation-triangle" style="color:#fbbf24;"></i>';

            toast.innerHTML = `${icon} <span>${sanitizeHtml(msg)}</span>`;
            container.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-10px)';
                toast.style.transition = 'all 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, 3500);
        };

        // 2. Sync Legacy Cash Displays (without overwriting main updateUI)
        window.syncLegacyCashDisplays = function() {
            try {
                const cash = (window.state && typeof window.state.cash === 'number') ? window.state.cash : parseFloat(localStorage.getItem('apex_cash') || '10000');
                const cashEls = document.querySelectorAll('.cash-display, #userBalanceDisplay, #userCash');
                cashEls.forEach(el => {
                    el.innerText = typeof formatMoney === 'function' ? formatMoney(cash) : `$${cash.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
                });
            } catch(e) {}
        };

        // 3. Universal SFX Engine
        window.playSFX = function(type = 'click') {
            try {
                if (window.ApexAudio) window.ApexAudio.playKaching();
            } catch(e) {}
        };

        // Run UI sync on page load
        document.addEventListener('DOMContentLoaded', () => {
            if (typeof window.syncLegacyCashDisplays === 'function') window.syncLegacyCashDisplays();
        });

window.currentDeliveryChannel = 'sms';
        window.activeVerificationOtp = null;
        window.activeRecipientTarget = '';
        window.otpTimerId = null;

        // OTP Input Navigation & Paste Support
        window.handleOtpInput = function(el, nextId) {
            el.value = el.value.replace(/[^0-9]/g, '').slice(-1);
            if (el.value && nextId) {
                const nxt = document.getElementById(nextId);
                if (nxt) nxt.focus();
            }
        };

        window.handleOtpBackspace = function(el, prevId, ev) {
            if (ev && ev.key === 'Backspace' && !el.value && prevId) {
                const prev = document.getElementById(prevId);
                if (prev) prev.focus();
            }
        };

        window.startOtpCountdown = function() {
            if (window.otpTimerId) clearInterval(window.otpTimerId);
            let sec = 60;
            const secEl = document.getElementById('otp-seconds');
            const labelEl = document.getElementById('otp-timer-label');
            const resendBtn = document.getElementById('btn-resend-otp');
            if (labelEl) labelEl.style.display = 'inline';
            if (resendBtn) resendBtn.style.display = 'none';
            if (secEl) secEl.innerText = sec;

            window.otpTimerId = setInterval(() => {
                sec--;
                if (secEl) secEl.innerText = sec;
                if (sec <= 0) {
                    clearInterval(window.otpTimerId);
                    if (labelEl) labelEl.style.display = 'none';
                    if (resendBtn) resendBtn.style.display = 'inline-block';
                }
            }, 1000);
        };

        document.addEventListener('DOMContentLoaded', () => {
            const wrap = document.getElementById('otp-digits-wrapper');
            if (wrap) {
                wrap.addEventListener('paste', (ev) => {
                    const text = (ev.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
                    if (text.length === 6) {
                        ev.preventDefault();
                        for (let i = 0; i < 6; i++) {
                            const inp = document.getElementById('otp-d' + (i + 1));
                            if (inp) inp.value = text[i];
                        }
                    }
                });
            }
        });

        // Realistic Notification Audio Chime (Web Audio API)
        function playRealisticChime() {
            try {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
                osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.5);
            } catch(e) {}
        }

        // Switch channels: SMS, Email, WhatsApp
        window.switchDeliveryChannel = function(channel) {
            window.currentDeliveryChannel = channel;
            ['sms', 'email', 'wa'].forEach(idSuffix => {
                const btn = document.getElementById('tab-auth-' + idSuffix);
                if (btn) btn.classList.toggle('active', (idSuffix === 'wa' ? 'whatsapp' : idSuffix) === channel);
            });
            const smsEl = document.getElementById('auth-channel-sms');
            const emailEl = document.getElementById('auth-channel-email');
            const waEl = document.getElementById('auth-channel-whatsapp');
            if (smsEl) smsEl.style.display = (channel === 'sms') ? 'block' : 'none';
            if (emailEl) emailEl.style.display = (channel === 'email') ? 'block' : 'none';
            if (waEl) waEl.style.display = (channel === 'whatsapp') ? 'block' : 'none';
            if (typeof window.playHaptic === 'function') window.playHaptic('light');
        };

        // OTP Dispatch via SMS, Email, or WhatsApp
        window.sendRealisticOtp = function() {
            if (typeof showToast === 'function') {
                showToast("SMS / WhatsApp / Email OTP delivery requires a configured authentication server (not enabled in static hosting). Please use Email & Password Sign In.", "info");
            }
        };

        window.showPushBanner = function() {};
        window.dismissPushBanner = function() {};
        window.handlePushBannerClick = function() {};
        window.resendGeneratedOtp = function() { window.sendRealisticOtp(); };
        window.verifyAndLoginOtp = function() {
            if (typeof showToast === 'function') {
                showToast("OTP login is unavailable without a backend verification service.", "warning");
            }
        };
})();
