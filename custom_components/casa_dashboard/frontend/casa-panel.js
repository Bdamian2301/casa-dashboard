/*
 * Casa: a home dashboard panel for Home Assistant (energy, heating, thermostats, bills, devices).
 * Every entity comes from panel.config (the integration's options); nothing is hard-coded here.
 * Author: Bogdan Damian. SPDX-License-Identifier: MIT
 */
(() => {
const VERSION = '0.43.3';
const CAR_CONTROLS = false;

const CSS = `
/* VOICE  calm household instrument: read at a glance from a phone or a PC, nothing to decode
   IDEA   the house itself is the panel: its photo on top, the rooms and the boiler room below
   PICTURE the house photo with the live power flow over it, then an animated energy flow
   COLOUR charcoal ground, terracotta (the roof) for heat, sun yellow for solar, green battery, blue grid
   TYPE   Manrope 400/600/700, figures large and tabular
   LAYOUT hero across, then a 12-column grid that collapses to one column under 760px */
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap');
:host{--bg:#1d242e;--card:#28313c;--card2:#323c49;--line:#414d5b;--ink:#f2f4f6;--mut:#b0bbc7;
  --sun:#f5b82e;--heat:#e2623d;--bat:#3dcf8e;--grid:#6aa6ff;--home:#c9d2dc;--bad:#ff6b6b;--icm:100%;--icw:100%;--cg:rgba(38,47,58,.84);--veil:.52;--lum:1.12;
  display:block;position:relative;min-height:100vh;background:var(--bg);color:var(--ink);
  font:15px/1.5 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
:host([light]){--bg:#eef0f2;--card:#fff;--card2:#f4f5f7;--line:#e1e4e8;--ink:#15181b;--mut:#5f6a75;--home:#4b5563;--icm:72%;--icw:88%;--cg:rgba(255,255,255,.84);--veil:.5;--lum:1.15}
*{box-sizing:border-box;min-width:0}
.wrap{max-width:1280px;margin:0 auto;padding:0 clamp(12px,2.4vw,28px) 40px}
.num{font-variant-numeric:tabular-nums}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit}
button:focus-visible{outline:2px solid var(--grid);outline-offset:2px;border-radius:12px}

/* hero */
.head{position:relative;margin:0 calc(-1 * clamp(12px,2.4vw,28px))}
.hero{position:relative;height:clamp(200px,30vw,360px);overflow:hidden;background:#2a2f35}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 40%}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,14,.55) 0%,rgba(10,12,14,0) 38%,rgba(10,12,14,0) 55%,rgba(10,12,14,.78) 100%)}
.top{position:absolute;z-index:2;left:clamp(14px,2.6vw,32px);right:clamp(14px,2.6vw,32px);top:clamp(10px,1.6vw,20px);display:flex;align-items:flex-start;gap:12px;color:#fff}
.menu{width:40px;height:40px;border-radius:12px;display:none;place-items:center;background:rgba(0,0,0,.28);backdrop-filter:blur(6px)}
:host([narrow]) .menu{display:grid}
.menu svg{width:22px;height:22px}
.title{min-width:0}
.title h1{margin:0;font-size:clamp(24px,3.2vw,36px);line-height:1.05;font-weight:800;letter-spacing:-.01em}
.title p{margin:2px 0 0;font-size:14px;opacity:.9}
.lang{display:inline-flex;padding:3px;border-radius:12px;background:var(--card);border:1px solid var(--line)}
.lang button{min-width:36px;height:30px;border-radius:9px;font-size:12.5px;font-weight:800;color:var(--mut);text-align:center}
.lang button.on{background:var(--card2);color:var(--ink)}
.wx{position:absolute;z-index:2;right:clamp(14px,2.6vw,32px);top:clamp(10px,1.6vw,20px);color:#fff;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:14px;background:rgba(0,0,0,.28);backdrop-filter:blur(6px);font-size:14px;white-space:nowrap}
.wx b{font-size:20px;font-weight:700}
.wx svg{width:26px;height:26px}
/* live flow strip: node | wires + inverter | node, two rows */
.fx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr);gap:12px 0;margin-top:16px}
.fxm{grid-column:2;grid-row:1/3;position:relative;display:grid;place-items:center}
.fxm>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fxm .w0,.fxm .w1{fill:none;stroke-width:3;stroke-linecap:round;vector-effect:non-scaling-stroke}.fxm .w0{stroke:var(--line)}
.fxm .w1{stroke:color-mix(in srgb,var(--c) var(--icw),var(--ink));stroke-width:5;stroke-dasharray:.1 14;opacity:0}
.fxm .w1.go{opacity:1;animation:fxr 1.2s linear infinite}.fxm .w1.go.rev{animation-direction:reverse}
@keyframes fxr{from{stroke-dashoffset:14.1}to{stroke-dashoffset:0}}
.fxn{display:grid;grid-template-columns:44px minmax(0,1fr) auto;column-gap:12px;align-items:center;padding:11px 16px 11px 12px;border-radius:18px;background:var(--card);border:1px solid var(--line);min-height:68px}
.fxn i,.fxh i{display:grid;place-items:center;color:color-mix(in srgb,var(--c) var(--icm),var(--ink))}
.fxn i{grid-row:1/3;width:44px;height:44px;border-radius:13px;background:color-mix(in srgb,var(--c) 18%,var(--card))}.fxn i svg{width:25px;height:25px}
.fxn span{font-size:13px;color:var(--mut);line-height:1.3;grid-column:2;grid-row:1}
.fxn b{font-size:22px;font-weight:800;line-height:1.15;white-space:nowrap;grid-column:2;grid-row:2}
.fxn small{grid-column:3;grid-row:1/3;font-size:13px;color:var(--mut);white-space:nowrap}
.fxn.on{border-color:color-mix(in srgb,var(--c) 45%,var(--line))}
.n-pv{grid-area:1/1}.n-load{grid-area:1/3}.n-bat{grid-area:2/1}.n-grid{grid-area:2/3}
.fxh{--c:var(--home);position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:124px;min-height:88px;padding:8px 14px;border-radius:20px;background:var(--card);border:1px solid var(--line);text-align:center}
.fxh i svg{width:24px;height:24px}.fxh span{font-size:12.5px;color:var(--mut);line-height:1.25}.fxh b{font-size:14px;font-weight:700;white-space:nowrap}
@media (max-width:1100px){.fxn{grid-template-columns:44px minmax(0,1fr)}.fxn i{grid-row:1/4}.fxn small{grid-column:2;grid-row:3}}
/* today's charts straight on the page, wide screens only */
.dash{display:none}
@media (min-width:1001px){.dash:not([hidden]){display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:14px;margin-top:14px}.dash .gc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 18px 28px 14px}.dash .gc:only-child{grid-column:1/-1}.dash .gc{display:flex;flex-direction:column}.dash .gb{flex:1;height:auto!important;min-height:210px}.dash .gb svg{position:absolute;inset:0}}

/* the photo behind the whole page: soft, under a veil of the page colour; it stays put while the page scrolls.
   Sticky inside the panel (not fixed), so it never slides under Home Assistant's sidebar. */
.bgw{position:absolute;inset:0;overflow:clip;pointer-events:none}
.bgp{position:sticky;top:0;height:100vh;overflow:hidden}
.bgp img{position:absolute;inset:-90px;width:calc(100% + 180px);height:calc(100% + 180px);object-fit:cover;object-position:center 40%;filter:blur(42px) brightness(var(--lum))}
.bgp::after{content:"";position:absolute;inset:0;background:var(--bg);opacity:var(--veil)}
.wrap.ph{position:relative}
.ph .hero{background:none}
.ph .hero img{-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent);mask-image:linear-gradient(180deg,#000 62%,transparent)}
.ph .hero::after{background:linear-gradient(180deg,rgba(10,12,14,.55),rgba(10,12,14,0) 45%)}
.ph .mb,.ph .fxn,.ph .fxh,.ph .al,.ph .dash .gc,.ph .lang{--card:var(--cg)}
.ph .fxh{background:color-mix(in srgb,var(--cg) 30%,var(--bg))}:host([light]) .ph .fxh{background:#fff}
.ph .fxm .w0{stroke:color-mix(in srgb,var(--ink) 28%,transparent)}
.ph footer>span{padding:4px 10px;border-radius:9px;background:var(--cg);color:var(--ink)}
@media (max-width:760px){.ph .wx{background:var(--cg)}}
@media (min-width:1281px){.ph .hero img{-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent),linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(180deg,#000 62%,transparent),linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);-webkit-mask-composite:source-in;mask-composite:intersect}.ph .hero::after{background:none}.ph .title{text-shadow:0 1px 10px rgba(0,0,0,.65)}}

/* grid of cards */
.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:16px;margin-top:18px;
  grid-template-areas:"cl cl cl cl cl cl cr cr cr cr cr cr" "gr gr gr gr gr gr gr gr gr gr gr gr" "bal bal bal bal bal bal bal bal bal bal bal bal"}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px}
.card h2{margin:0 0 14px;font-size:17px;font-weight:700;display:flex;align-items:center;gap:8px}
.card h2 svg{width:21px;height:21px;flex:none;color:var(--mut)}
.card h2 small{margin-left:auto;font-size:13px;font-weight:600;color:var(--mut)}
.col{display:flex;flex-direction:column;gap:16px;min-width:0}.cl{grid-area:cl}.cr{grid-area:cr}.col>.card{align-self:stretch}
.heat{grid-area:heat}.prog{grid-area:prog;align-self:start}.prog[hidden]{display:none}.car{grid-area:car}.car[hidden]{display:none}.cc[hidden]{display:none}.flow{grid-area:flow}.room{grid-area:room}.bill{grid-area:bill}.dev{grid-area:dev}

/* thermostats */
.ths{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.th{display:block;width:100%;padding:14px;border-radius:16px;background:var(--card2);border:1px solid transparent;transition:border-color .3s,background .3s}
.th.on{border-color:color-mix(in srgb,var(--heat) 55%,transparent);background:color-mix(in srgb,var(--heat) 10%,var(--card2))}
.th.na{opacity:.55}
.th .n{display:flex;align-items:center;gap:6px;font-weight:600;font-size:14.5px}
.th .n em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;background:var(--line);color:var(--mut);white-space:nowrap}
.th.on .n em{background:var(--heat);color:#fff}
.th .t{font-size:clamp(30px,3.6vw,40px);font-weight:800;line-height:1.1;margin-top:6px;letter-spacing:-.02em}
.th .t sup{font-size:.45em;font-weight:700;margin-left:2px;vertical-align:.9em}
.th .s{font-size:13px;color:var(--mut)}
.scale{position:relative;height:6px;border-radius:9px;margin:12px 0 4px;background:linear-gradient(90deg,#4f8cff,#9ad0a9 45%,var(--heat))}
.scale .cur{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--ink);border:3px solid var(--card2);transition:left .6s}
.scale .tgt{position:absolute;top:-4px;width:2px;height:14px;margin-left:-1px;background:var(--ink);opacity:.7;transition:left .6s}

/* energy flow */
.fsvg{width:100%;height:auto;display:block;max-height:300px}
.fsvg .ln{fill:none;stroke:var(--line);stroke-width:3}
.fsvg .fl{fill:none;stroke-width:3;stroke-linecap:round;stroke-dasharray:2 10;opacity:0}
.fsvg .fl.go{opacity:1;animation:run 1.1s linear infinite}
.fsvg .fl.go.rev{animation-direction:reverse}
@keyframes run{to{stroke-dashoffset:-24}}
.fsvg .nd{fill:var(--card2);stroke-width:2.5}
.fsvg text{fill:var(--ink);font:700 15px Manrope,system-ui,sans-serif}
.fsvg text.l{fill:var(--mut);font-size:12px;font-weight:600}
.fsvg .hub{fill:var(--line)}
.wxm{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:rgba(8,10,12,.5);backdrop-filter:blur(3px)}
.wxm[hidden]{display:none}
.wxp.ivp{width:min(760px,100%);padding:18px 18px 16px}.ivp h3{margin:0 40px 2px 0;font-size:18px;display:flex;gap:8px;align-items:center}.ivp h3 svg{width:20px;height:20px;color:var(--grid)}
.ivp .sub{color:var(--mut);font-size:12.5px;margin:0 0 12px}
.ivs{margin-top:14px;padding:12px;border-radius:16px;background:var(--card2)}.ivs h4{margin:0 0 8px;font-size:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ivs h4 small{color:var(--mut);font-weight:500;font-size:12px}
.ivt{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}.ivt th:nth-child(1){width:22px}.ivt th:nth-child(2),.ivt th:nth-child(3){width:52px}.ivt th:nth-child(5){width:52px}.ivt th:nth-child(7){width:70px}.ivt th{color:var(--mut);font-weight:600;text-align:left;padding:4px 4px}.ivt td{padding:3px 4px}.ivt tr.now td{background:color-mix(in srgb,var(--grid) 14%,transparent)}.ivt tr.now td:first-child{border-radius:8px 0 0 8px}.ivt tr.now td:last-child{border-radius:0 8px 8px 0}
.ivp input,.ivp select{width:100%;min-width:0;padding:6px 8px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:13px}
.ivp input.chg,.ivp select.chg{border-color:var(--sun);box-shadow:0 0 0 1px var(--sun)}
.ivr{display:grid;grid-template-columns:1fr minmax(90px,140px);gap:6px 10px;align-items:center;font-size:13px}.ivr>span{color:var(--ink)}.ivr>span small{display:block;color:var(--mut);font-size:11.5px}
.ivb{display:flex;gap:6px;flex-wrap:wrap}.ivb button{flex:1 1 auto;min-height:32px;padding:0 10px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:12.5px;font-weight:700;color:var(--ink)}.ivb button.on{background:var(--grid);border-color:var(--grid);color:#fff}.ivb button.chg{outline:2px solid var(--sun)}
.tgl{width:40px;height:22px;border-radius:11px;background:var(--line);position:relative;padding:0;vertical-align:middle}.tgl i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}.tgl.on{background:var(--grid)}.tgl.on i{left:21px}.tgl.chg{outline:2px solid var(--sun);outline-offset:1px}.tgl:disabled{opacity:.5}
.ivt td.ive{color:var(--mut)}.rpt{table-layout:auto}.rpt th{width:auto!important;white-space:nowrap}.rpt td:first-child{white-space:nowrap}#rpm .wxp.ivp{width:min(560px,100%)}.rpt th:not(:first-child),.rpt td:not(:first-child){text-align:right}.rpt td{padding:7px 4px;border-top:1px solid var(--line)}.ivh{margin:8px 0 0;color:var(--mut);font-size:11.5px}
.ivf{display:flex;gap:10px;align-items:center;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}.ivf p{margin:0 auto 0 0;color:var(--mut);font-size:12.5px}.ivf p.err{color:var(--bad)}
.ivf button{min-height:38px;padding:0 16px;border-radius:12px;font-weight:800;background:var(--card2);color:var(--ink)}.ivf button.go{background:var(--grid);color:#fff}.ivf button.go.cf{background:var(--sun);color:#111}.ivf button:disabled{opacity:.45}
@media (max-width:760px){.ivp{padding:14px 10px}.ivt th:nth-child(1){width:14px}.ivt th:nth-child(2),.ivt th:nth-child(3){width:44px}.ivt th:nth-child(5){width:40px}.ivt th:nth-child(7){width:46px}.tgl{width:36px}.tgl.on i{left:17px}.ivt td{padding:3px 2px}.ivt input,.ivt select{padding:5px 4px;font-size:12px}.ivt input[type=time]::-webkit-calendar-picker-indicator{display:none}}
.thp{width:min(680px,100%)!important}
.tht{display:grid;grid-template-columns:280px minmax(0,1fr);gap:16px;align-items:center;margin-top:6px}
.thdl{position:relative;width:280px;height:270px}.thd{position:absolute;inset:0;width:280px;height:262px}
.thd .trk{fill:none;stroke:var(--line);stroke-width:15;stroke-linecap:round}.thd .val{fill:none;stroke:url(#thg);stroke-width:15;stroke-linecap:round}
.thd .sp{fill:#fff;stroke:var(--heat);stroke-width:4}.thd .cu{fill:var(--sun)}
.thm{position:absolute;inset:0 0 30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;pointer-events:none}
.thm b{font-size:54px;font-weight:800;line-height:1.05;letter-spacing:-.02em}.thm b sup{font-size:20px;font-weight:600;margin-left:2px}
.thm>span:last-child{font-size:14px;color:var(--mut);margin-top:8px}.thm>span:last-child b{font-size:14px;color:var(--ink);letter-spacing:0}
.ths2{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}.ths2.heating{color:var(--heat)}
.thpm{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:center;gap:64px}
.thpm button{width:52px;height:52px;border-radius:50%;background:var(--card2);color:var(--ink);font-size:26px;font-weight:700;display:grid;place-items:center}.thpm button:disabled{opacity:.4}
.thi{display:grid;gap:10px}.tic{background:var(--card2);border-radius:14px;padding:10px 14px}.tic span{display:block;font-size:12.5px;color:var(--mut)}.tic b{font-size:18px}.tic small{color:var(--mut)}
.tic b.wrn{color:var(--sun)}.tic b.cold{color:var(--grid)}
.thmd{display:flex;gap:6px}.thmd button{flex:1;display:grid;place-items:center;text-align:center;height:38px;border-radius:10px;background:var(--card2);color:var(--ink);font-weight:700;font-size:13px}.thmd button.sel{background:var(--heat);color:#fff}
.thmo{justify-self:start;color:var(--mut);font-size:12.5px;padding:2px 0}
.thch{margin-top:14px;background:var(--card2);border-radius:16px;padding:10px 12px 8px}.thch h4{margin:0 0 6px;font-size:12.5px;color:var(--mut);display:flex;flex-wrap:wrap;gap:4px 12px;font-weight:600}.thch h4 i{font-style:normal}.thch .thb{color:var(--heat);opacity:.8}
.thsv{position:relative;height:130px;margin-left:26px}.thsv svg{width:100%;height:100%;display:block;overflow:visible}
.thsv .gl{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}.thsv .hb{fill:var(--heat);opacity:.16}
.thsv .ar{fill:var(--heat);opacity:.06}.thsv .ln{fill:none;stroke:var(--heat);stroke-width:2;vector-effect:non-scaling-stroke}.thsv .st{fill:none;stroke:var(--ink);stroke-width:1.3;stroke-dasharray:5 4;opacity:.6;vector-effect:non-scaling-stroke}
.thsv .yl{position:absolute;left:-26px;transform:translateY(-50%);font-size:10.5px;color:var(--mut)}
.thx{position:relative;height:16px;margin:4px 0 0 26px;font-size:10.5px;color:var(--mut)}.thx span{position:absolute;transform:translateX(-50%);white-space:nowrap}.thx span:last-child{transform:translateX(-100%)}.thx span.z{transform:none}
@media (max-width:620px){.tht{grid-template-columns:minmax(0,1fr)}.thdl{margin:0 auto}.thi{grid-template-columns:repeat(2,minmax(0,1fr))}.thi .tic:first-child,.thmd,.thmo{grid-column:1/-1}}
.cna{margin-top:10px;background:var(--card2);border-radius:16px;padding:12px 14px}.cna .cnt{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:15px}.cna .cnt span{margin-right:auto}.cna .cnt small{color:var(--mut);font-weight:400;font-size:13px}.cna .note{margin:6px 0 0}.cna h4{margin:0 0 8px;font-size:12.5px;color:var(--mut);font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.cnr{display:grid;grid-template-columns:minmax(0,1fr) 86px 92px;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:14px}
.cnr b{text-align:right;font-weight:700}.cnr .n{position:relative;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:5px}
.cnr .n i{position:absolute;left:0;bottom:0;height:3px;border-radius:2px;background:var(--sun);opacity:.8}.cnr:not(.on) b:first-of-type{color:var(--mut)}
.cnh{border-top:0;padding-top:0;font-size:11.5px;color:var(--mut)}.cnh span{text-align:right}.cnh span:first-child{text-align:left}
.cnt{font-weight:800}.cnt span{font-weight:800}.cnr.cnt b{color:var(--ink)}
.wxp{position:relative;width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:22px;background:var(--card);color:var(--ink);box-shadow:0 20px 60px rgba(0,0,0,.35)}
.wxp .empty{padding:36px 24px 8px;text-align:center}
.wxx{position:absolute;z-index:2;top:10px;right:10px;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--card2);color:var(--ink);font-size:16px}
.wxd{display:block;margin:8px auto 22px;padding:8px 16px;border-radius:12px;background:var(--card2);color:var(--ink);font-weight:700}
#wxc ha-card,#wxc>*{border:0;box-shadow:none}
.fsvg.sc{max-height:none;border-radius:16px;margin:2px 0 4px}
.fsvg.sc .lnw{fill:none;stroke-opacity:.1;stroke-linecap:round;stroke-linejoin:round}
.fsvg.sc .fl{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:10 9;opacity:0;filter:drop-shadow(0 0 4px currentColor)}
.fsvg.sc .fl.go{opacity:1;animation:runsc 1s linear infinite}.fsvg.sc .fl.go.rev{animation-direction:reverse}
@keyframes runsc{to{stroke-dashoffset:-38}}
.fsvg.sc .pnl{transition:opacity .6s}.fsvg.sc .pnl:not(.on){opacity:.55}
.fsvg.sc .gw{transition:opacity .6s}.fsvg.sc.dim .gw{opacity:.35}
.fsvg.sc .bs{fill:#1e2a26;transition:fill .5s}.fsvg.sc .bs.on{fill:#3ee39b;filter:drop-shadow(0 0 4px #3ee39b)}.fsvg.sc .bs.low{fill:#ef5350;filter:drop-shadow(0 0 4px #ef5350)}
.fsvg.sc text.sv{font:800 26px Manrope,Inter,system-ui,sans-serif;paint-order:stroke;stroke:#0b1220;stroke-width:4px}
.fsvg.sc text.sv.pv{fill:#ffb547}.fsvg.sc text.sv.ho{fill:#fff}.fsvg.sc text.sv.bt{fill:#3ee39b}.fsvg.sc text.sv.gr{fill:#5aa2ff}
.fsvg.sc text.ss{fill:#a8b7c9;font:600 16px Manrope,Inter,system-ui,sans-serif;paint-order:stroke;stroke:#0b1220;stroke-width:3px}
.fsvg.iso{max-height:340px}.fsvg .gnd{fill:color-mix(in srgb,var(--ink) 5%,transparent)}
.fsvg .wl.lf{fill:#c8b393}.fsvg .wl.rt{fill:#a8946f}.fsvg .wl.gb{fill:#b7a27e}
.fsvg .rf.fr{fill:#9a4433}.fsvg .rf.bk{fill:#6e2e23}.fsvg .dr{fill:#5b4030}
.fsvg .pn{fill:#1d3157;stroke:#3d5a91;stroke-width:.8;transition:fill .6s}.fsvg .pnl.on .pn{fill:#2b4f93;stroke:#ffd27a}
.fsvg .wn{fill:#2a3340;transition:fill .6s}.fsvg .wins.on .wn{fill:#ffd27a}
.fsvg .bt.tp{fill:#4a5561}.fsvg .bt.lf{fill:#333b44}.fsvg .bt.rt{fill:#262d35}
.fsvg .bs{fill:#1b2026;transition:fill .5s}.fsvg .bs.on{fill:var(--bat)}.fsvg .bs.low{fill:var(--bad)}
.fsvg .iv.tp{fill:#e9edf1}.fsvg .iv.lf{fill:#cfd5dc}.fsvg .iv.rt{fill:#aab2bb}.fsvg .scr{fill:#123a2b;stroke:var(--bat);stroke-width:.7}
.fsvg .py path{fill:none;stroke:#7d8793;stroke-width:1.6;stroke-linecap:round}.fsvg .py circle{fill:#b8c0c8}
.fsvg .sun circle{fill:var(--sun);opacity:.25;transition:opacity .6s}.fsvg .sun line{stroke:var(--sun);stroke-width:2;stroke-linecap:round;opacity:.25}
.fsvg .sun.on circle,.fsvg .sun.on line{opacity:1}
.fsvg.iso .ln{stroke-width:3.5;opacity:.7}.fsvg.iso .fl{stroke-width:4;stroke-dasharray:2 9}
.fsvg .iv-l{font-size:10.5px}
.legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin-top:10px;font-size:13.5px}
.legend div{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:8px}
.legend span{color:var(--mut)}

/* boiler room */
.rm{display:grid;grid-template-columns:150px minmax(0,1fr);gap:18px;align-items:stretch}
.tanks{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px}
.rm.two{grid-template-columns:220px minmax(0,1fr)}
.rm.two .tank .vs{width:52px}.rm.two .tank b{font-size:26px}
.tank{position:relative;border-radius:18px;background:var(--card2);padding:14px 12px;display:flex;flex-direction:column;align-items:center;text-align:center}
.tank .vs{position:relative;width:64px;flex:1;min-height:120px;border-radius:32px;border:3px solid var(--line);overflow:hidden;margin:6px 0 10px;background:var(--bg)}
.tank .lv{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,#4f8cff,#f2a03d 60%,var(--heat));transition:height .8s}
.tank b{font-size:30px;font-weight:800;line-height:1}
.tank span{font-size:13px;color:var(--mut)}
.meta{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px}
.meta>div{padding:10px 12px;border-radius:14px;background:var(--card2)}
.meta span{display:block;font-size:12.5px;color:var(--mut)}
.meta b{display:block;font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.meta small{display:block;font-size:12px;color:var(--mut);margin-top:2px;line-height:1.35}
.meta .mode{display:block;width:100%;padding:10px 12px;border-radius:14px;background:var(--card2);border:1px solid transparent;min-height:48px}
.meta .mode b::after{content:" ▾";font-size:12px;color:var(--mut);font-weight:600}
.meta .mode.man{background:color-mix(in srgb,var(--heat) 13%,var(--card2));border-color:color-mix(in srgb,var(--heat) 45%,transparent)}
.meta .mode.man b{color:var(--heat)}
.opts{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}.opts[hidden]{display:none}
.opts button{flex:1 1 0;min-height:44px;padding:8px 10px;border-radius:12px;background:var(--card2);border:1px solid var(--line);font-weight:700;font-size:14px;text-align:center;line-height:1.2}
.opts button.on{background:var(--grid);border-color:var(--grid);color:#fff}
.opts p{flex-basis:100%;margin:0;font-size:12.5px;color:var(--bad)}
.eq{display:grid;gap:8px}
.eq>div{display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:14px;background:var(--card2);min-height:48px}
.eq i{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--line);color:var(--mut);transition:.3s}
.eq i svg{width:19px;height:19px}
.eq .on i{background:color-mix(in srgb,var(--bat) 22%,transparent);color:var(--bat)}
.eq .on.al i{background:color-mix(in srgb,var(--heat) 24%,transparent);color:var(--heat)}
.eq span{min-width:0}.eq .why{color:var(--ink);opacity:.8;margin-top:1px}.card.hp input{width:100%;min-width:0;padding:6px 8px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:13px}.card.hp input.chg{border-color:var(--sun);box-shadow:0 0 0 1px var(--sun)}.card.hp .sub{margin:0 0 4px;color:var(--mut);font-size:12.5px}.hpg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.hpg .tic{padding:8px 10px;border-radius:12px;background:var(--card)}.hpg .tic span{display:block;color:var(--mut);font-size:11.5px}.hpg .tic b{font-size:16px}@media (max-width:420px){.hpg{grid-template-columns:repeat(2,minmax(0,1fr))}}.eq .eqv{white-space:normal}.eq .nw{white-space:nowrap}.eq .eqv b{color:var(--ink)}
.eq .eqm{margin-left:auto;flex:none;padding:5px 10px;border-radius:10px;background:var(--line);font-size:12.5px;font-weight:700;color:var(--ink);white-space:nowrap}
.eq .eqm::after{content:" ▾";color:var(--mut);font-size:11px}
.eq .eqm.man{background:color-mix(in srgb,var(--heat) 18%,var(--card2));color:var(--heat);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--heat) 45%,transparent)}
.eq .eqm+em{margin-left:6px}
.eq em{margin-left:auto;flex:none;font-style:normal;font-size:13px;font-weight:700;color:var(--mut)}
.eq .on em{color:var(--bat)}.eq .on.al em{color:var(--heat)}.eq .na em{color:var(--bad)}

/* bill and devices */
.bills{display:grid;gap:14px}.b1+.b1{border-top:1px solid var(--line);padding-top:14px}
.bh{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}.bh b{font-size:15px}.bh span{margin-left:auto;font-size:12.5px;color:var(--mut)}
.bpdf{display:inline-block;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--grid);text-decoration:none}.bpdf:hover{text-decoration:underline}
.big{font-size:clamp(24px,2.6vw,30px);font-weight:800;line-height:1.1}
.ok{color:var(--bat)}.due{color:var(--heat)}.soon{color:var(--sun)}.over{color:var(--bad)}
.kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin-top:12px;font-size:14px}
.kv span{color:var(--mut)}.kv b{font-weight:600;text-align:right}
.kv b.pcred{color:var(--bat);font-weight:800}
.bal{grid-area:bal}.bal[hidden]{display:none}
.bsum{display:flex;flex-wrap:wrap;gap:10px 28px;align-items:baseline;margin:4px 0 14px}.bsum .big{font-size:30px;font-weight:800;color:var(--good,#1fa463)}.bsum span{color:var(--mut);font-size:14px}.bsum b{color:var(--ink)}
.btw{overflow-x:auto}.btb{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
.btb th{font-weight:600;color:var(--mut);text-align:right;padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap}.btb th:first-child,.btb td:first-child{text-align:left;padding-left:0}
.btb td{text-align:right;padding:7px 8px;border-bottom:1px solid var(--line);white-space:nowrap}.btb tr.cur td{font-weight:700}.btb tfoot td{font-weight:800;border-bottom:0}
.btb .sv{color:var(--good,#1fa463)}.bnote{margin-top:10px;font-size:12.5px;color:var(--mut)}
@media (max-width:760px){.btb .nx{display:none}.btb{font-size:13px}.btb td,.btb th{padding:6px 5px}}
.gr{grid-area:gr}.gr h2 .gday{margin-left:auto;display:inline-flex;padding:3px;border-radius:11px;background:var(--card2);gap:2px}
.gr h2 .gday button{padding:5px 14px;border-radius:8px;font-size:13px;font-weight:700;color:var(--mut);background:transparent}.gr h2 .gday button.on{background:var(--bg);color:var(--ink)}
.gr h2 .mx{margin-left:8px}.gtl div.tz span{--c:var(--th)}
:host{--th:#d4537e}.gcs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.gcs .wide{grid-column:1/-1}
.gc{padding:12px 12px 8px;border-radius:16px;background:var(--card2);min-width:0}
.gc .gh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}.gc .gh b{font-size:14px}
.gc .gl{display:flex;gap:4px;flex-wrap:wrap;margin-left:auto}
.gc .gl button{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:8px;font-size:12px;color:var(--mut);background:transparent}
.gc .gl button i{width:10px;height:10px;border-radius:3px;background:var(--c)}.gc .gl button.off{opacity:.4;text-decoration:line-through}
.gb{position:relative;margin-left:38px}.gb svg{display:block;width:100%;height:100%;overflow:visible}
.gb .gy{position:absolute;left:-40px;width:34px;text-align:right;font-size:11px;color:var(--mut);transform:translateY(-50%)}
.gb .gx{position:absolute;top:100%;margin-top:4px;font-size:11px;color:var(--mut);transform:translateX(-50%);white-space:nowrap}
.gb .gx.e{transform:translateX(-100%)}
.gb .gg{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}.gb .gz{stroke:var(--mut);stroke-width:1;opacity:.6;vector-effect:non-scaling-stroke}
.gb .gs{fill:none;stroke:var(--c);stroke-width:1.8;vector-effect:non-scaling-stroke;stroke-linejoin:round}.gb .gs.d{stroke-dasharray:5 4;stroke-width:1.4;opacity:.85}
.gb .gk{fill:var(--c);opacity:.62}.gb .gy.r{left:auto;right:-36px;width:32px;text-align:left}.gc:has(.gy.r) .gb{margin-right:36px}.gb .ga{fill:var(--c);opacity:.18}.gb .gband{fill:var(--heat);opacity:.12}
.gb .cur{position:absolute;top:0;bottom:0;width:1px;background:var(--mut);opacity:.7;pointer-events:none}
.gb .tip{position:absolute;top:4px;z-index:2;pointer-events:none;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:12px;min-width:120px;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.gb .tip div{display:flex;align-items:center;gap:6px;white-space:nowrap}.gb .tip div b{margin-left:auto;padding-left:10px}.gb .tip i{width:9px;height:9px;border-radius:2px;background:var(--c)}
.gb .tip .tt{color:var(--mut);margin-bottom:3px}
.gb .hit{position:absolute;inset:0;touch-action:pan-y;cursor:crosshair}
.gtl{margin:24px 0 0 38px;display:grid;gap:4px;position:relative;--prg:#8f7cf7;touch-action:pan-y}
.gtl .tlc{position:absolute;top:-4px;bottom:-4px;width:1px;margin:0;background:var(--ink);opacity:.55;z-index:2;pointer-events:none}
.gtl .tlt{position:absolute;bottom:calc(100% + 6px);z-index:3;margin:0;pointer-events:none;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:6px 10px;font-size:12px;display:flex;flex-direction:column;gap:2px;min-width:110px;box-shadow:0 6px 18px rgba(0,0,0,.35);white-space:nowrap}
.gtl .tlt b{color:var(--mut);font-weight:600}.gtl .tlt i{font-style:normal;display:flex;align-items:center;gap:6px}.gtl .tlt i::before{content:"";width:9px;height:9px;border-radius:2px;background:var(--c)}.gtl .tlt i.no{color:var(--mut)}.gtl .tlt i.no::before{display:none}
.gtl .tlc[hidden],.gtl .tlt[hidden]{display:none}.gtl div{position:relative;height:18px;border-radius:5px;background:var(--bg);overflow:hidden}
.gtl div span{position:absolute;top:0;bottom:0;border-radius:4px;background:var(--c);opacity:.85}
.gtl div span.hz{background:repeating-linear-gradient(135deg,var(--c) 0 3px,transparent 3px 7px);opacity:.5;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 70%,transparent)}
.gtl div em{position:absolute;left:6px;top:0;z-index:1;font-style:normal;font-size:11px;font-weight:600;line-height:18px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.8);white-space:nowrap}
@media (max-width:1000px){.gcs{grid-template-columns:minmax(0,1fr)}}
.cns{grid-area:cns}.cns[hidden]{display:none}.cns .acp{margin:0}.acu.gata .hd em{color:var(--good,#1fa463)}
.dhm{grid-area:dhm}.dhm[hidden]{display:none}.dhm .cmsg:empty{display:none}.dhm .tm{margin-top:0}.dhm .acp{margin:0}
.dhal{display:flex;flex-wrap:wrap;gap:6px}.dhal span{padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--bad) 18%,transparent);color:var(--bad);font-size:12.5px;font-weight:700}
.acs{grid-area:acs}.acs .cmsg:empty{display:none}.acs[hidden]{display:none}
.acp:empty{display:none}.acp{display:flex;align-items:center;gap:6px;color:var(--mut);font-size:13px;margin:-2px 0 8px}.acp svg{width:15px;height:15px;color:var(--sun)}.acp b{color:var(--ink)}
.eqp svg{width:12px;height:12px;color:var(--sun);vertical-align:-1px;margin-right:3px}.eqp b{color:var(--ink)}
.acu{padding:12px;border-radius:16px;background:var(--card2);display:grid;gap:10px}.acu+.acu{margin-top:10px}
.acu .hd{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.acu .hd b{font-size:15px}.acu .hd em{font-style:normal;font-weight:800;font-size:17px}
.acu .hd span{color:var(--mut);font-size:13px}.acu.on .hd em{color:var(--grid)}.acu.on.heat .hd em{color:var(--heat)}
.acu .tt{display:flex;align-items:center;gap:8px}.acu .tt button{width:38px;height:38px;border-radius:12px;background:var(--bg);font-size:20px;font-weight:700}
.acu .tt strong{min-width:64px;text-align:center;font-size:24px;font-weight:800}.acu .tt.dim strong{opacity:.45}
.acu .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.acu .row>small{width:100%;color:var(--mut);font-size:12px}
.acu .row button{flex:1 1 auto;text-align:center;justify-content:center;min-width:64px;min-height:34px;padding:0 10px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font-size:13px;font-weight:700}
.acu .row button.on{background:var(--grid);border-color:var(--grid);color:#fff}.acu .row button.on.heat{background:var(--heat);border-color:var(--heat)}
.acu .row button.on.off{background:var(--line);border-color:var(--mut);color:var(--ink)}
.lit{grid-area:lit;align-self:start}.lit[hidden]{display:none}.lts{display:grid;gap:8px}
.lts button{display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:14px;background:var(--card2);min-height:52px;text-align:left}
.lts i{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--line);color:var(--mut);transition:.3s}
.lts i svg{width:19px;height:19px}
.lts span{min-width:0;font-weight:600}.lts small{display:block;font-size:12px;color:var(--mut);font-weight:500}
.lts .sw{margin-left:auto;flex:none;width:44px;height:26px;border-radius:13px;background:var(--line);position:relative;transition:.25s}
.lts .sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:var(--ink);opacity:.75;transition:.25s}
.lts .on .sw{background:var(--sun)}.lts .on .sw::after{left:21px;background:#fff;opacity:1}
.lts .on i{background:color-mix(in srgb,var(--sun) 24%,transparent);color:var(--sun)}
.lts .au.on .sw{background:var(--grid)}.lts .au.on i{background:color-mix(in srgb,var(--grid) 22%,transparent);color:var(--grid)}
.lts .na{opacity:.55}.lts .na small{color:var(--bad)}
.devs{display:flex;flex-wrap:wrap;gap:8px}
.devs button{display:flex;align-items:center;gap:7px;padding:7px 11px;border-radius:99px;background:var(--card2);font-size:13.5px;font-weight:600}
.devs i{width:8px;height:8px;border-radius:50%;background:var(--bat)}
.devs .bad i{background:var(--bad)}.devs .wait i{background:var(--sun)}.devs .bad{color:var(--bad)}
.note{font-size:13px;color:var(--mut);margin:10px 0 0}
.empty{color:var(--mut);font-size:14px}
/* alerts, forecast, charts, today */
.alerts{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.alerts:empty{display:none}
.al{display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:14px;font-weight:600;font-size:14px;min-height:44px;--a:var(--sun);
  background:color-mix(in srgb,var(--a) 13%,var(--card));border:1px solid color-mix(in srgb,var(--a) 48%,transparent)}
.al.bad{--a:var(--bad)}.al.info{--a:var(--heat);background:var(--card);border-color:var(--line)}
.al svg{width:18px;height:18px;flex:none;color:color-mix(in srgb,var(--a) var(--icm),var(--ink))}
.wn{display:flex;align-items:center;gap:8px}
.wx .fc{display:flex;gap:12px;margin-left:4px;padding-left:12px;border-left:1px solid rgba(255,255,255,.25)}
.fc div{text-align:center;font-size:12px;line-height:1.25}.fc svg{width:18px;height:18px;display:block;margin:2px auto}
.fc b{font-size:13px;font-weight:700}.fc small{opacity:.75;margin-left:3px}
.spark{display:block;width:100%;height:26px;margin-top:6px;overflow:visible}
.spark path{fill:none;stroke:var(--mut);stroke-width:1.6;opacity:.7;vector-effect:non-scaling-stroke}
.th.on .spark path{stroke:var(--heat);opacity:.9}
.pch{margin-top:16px;padding:12px 14px;border-radius:16px;background:var(--card2)}
.pch .ph{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--mut)}.pch .ph b{color:var(--ink);font-weight:600}
.pch svg{display:block;width:100%;height:72px;margin:8px 0 4px}
.pch .ln2{fill:none;stroke:var(--heat);stroke-width:2;vector-effect:non-scaling-stroke}
.pch .ln3{fill:none;stroke:var(--sun);stroke-width:2;vector-effect:non-scaling-stroke}
.pch .lg{display:inline-flex;align-items:center;gap:5px;margin-left:10px;white-space:nowrap}.pch .lg i{width:9px;height:9px;border-radius:50%}
.pch .ax{display:flex;justify-content:space-between;font-size:12px;color:var(--mut)}
.eq span small{display:block;font-size:12px;color:var(--mut);font-weight:500}.eq span small b{color:var(--ink);font-weight:700}
.sub{margin:16px 0 0;font-size:13px;font-weight:700;color:var(--mut)}
/* fixed programs (Shelly) */
.pl{display:grid;gap:8px;cursor:pointer;border-radius:14px}
.pl[hidden],.hint[hidden]{display:none}
.pl:focus-visible{outline:2px solid var(--grid);outline-offset:3px}
.pr{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:var(--card2);min-height:52px}
.pr b{display:block;font-size:14.5px}.pr span{display:block;font-size:12.5px;color:var(--mut)}
.pr em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:var(--line);color:var(--mut);white-space:nowrap}
.pr.en em{background:color-mix(in srgb,var(--bat) 20%,transparent);color:var(--bat)}
.pr.run{background:color-mix(in srgb,var(--heat) 12%,var(--card2));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--heat) 45%,transparent)}
.pr.run em{background:var(--heat);color:#fff}
.pr.off{opacity:.7}
.pr.skp em{background:color-mix(in srgb,var(--sun) 22%,transparent);color:var(--sun)}
.hint{margin:10px 0 0;font-size:12.5px;color:var(--mut);text-align:center}
.pe{display:grid;gap:10px}.pe[hidden]{display:none}
.pe1{padding:12px;border-radius:14px;background:var(--card2)}
.pt{display:flex;align-items:center;gap:10px}.pt b{font-size:15px}.pt span{font-size:12.5px;color:var(--mut)}
.tg{position:relative;width:48px;height:28px;flex:none;margin-left:auto}
.tg input{position:absolute;inset:0;margin:0;opacity:0;cursor:pointer;z-index:1}
.tg i{position:absolute;inset:0;border-radius:99px;background:var(--line);transition:background .2s}
.tg i::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.tg input:checked+i{background:var(--bat)}.tg input:checked+i::after{transform:translateX(20px)}
.tg input:focus-visible+i{outline:2px solid var(--grid);outline-offset:2px}.tg input:disabled+i{opacity:.5}
.tm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}
.tm label span{display:block;font-size:12.5px;color:var(--mut);margin-bottom:4px}
.tm input{width:100%;min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:16px;font-variant-numeric:tabular-nums}
.tm input:focus-visible{outline:2px solid var(--grid);outline-offset:1px}
.perr{margin:8px 0 0;font-size:12.5px;color:var(--bad)}.perr:empty{display:none}
.done{justify-self:end;min-height:44px;padding:0 22px;border-radius:12px;background:var(--grid);color:#fff;font-weight:700}
/* car (OverDrive) */
.cg{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr);gap:16px}
.cb{padding:14px;border-radius:16px;background:var(--card2)}
.cb .big{color:var(--bat)}.cb .big.low{color:var(--heat)}
.bar{position:relative;height:10px;border-radius:9px;background:var(--line);margin:10px 0 6px;overflow:visible}
.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:9px;background:var(--bat);transition:width .6s}
.bar.fuel i{background:var(--sun)}
.bar b{position:absolute;top:-4px;width:2px;height:18px;margin-left:-1px;background:var(--ink);opacity:.75}
.rg{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--mut)}.rg b{color:var(--ink);font-weight:700}
.pills{display:flex;flex-wrap:wrap;gap:8px}
.pill{display:flex;align-items:center;gap:7px;padding:8px 12px;border-radius:99px;background:var(--card2);font-size:13.5px;font-weight:600;min-height:40px}
.pill i{width:8px;height:8px;border-radius:50%;background:var(--bat)}.pill.warn i{background:var(--heat)}.pill.warn{color:var(--heat)}.pill.mut i{background:var(--mut)}
.pill.chg{background:color-mix(in srgb,var(--bat) 16%,var(--card2));color:var(--bat)}
.tyres{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ty{padding:9px 10px;border-radius:12px;background:var(--card2);text-align:center}
.ty span{display:block;font-size:12px;color:var(--mut)}.ty b{font-size:17px}.ty.low{box-shadow:inset 0 0 0 1px var(--bad)}.ty.low b{color:var(--bad)}.ty.dif{box-shadow:inset 0 0 0 1px var(--sun)}
.cf{margin:12px 0 0;font-size:13px;color:var(--mut)}.cf b{color:var(--ink);font-weight:600}
/* car climate controls */
.cc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:16px;margin-top:16px}
.cc h3{margin:0 0 10px;font-size:14px;font-weight:700;color:var(--mut)}
.ccl{display:grid;gap:10px;align-content:start}
.clim .ch{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.clim .ch h3{margin:0}.clim .ch b{font-size:17px;font-weight:800}.clim .ch span{color:var(--mut);font-size:13px}
.clim .tt{flex-wrap:wrap;gap:8px}.clim .tt button{width:38px;height:38px;font-size:18px}.clim .tt b{min-width:48px;font-size:18px}
.clim .tt .act{height:38px;min-height:38px;min-width:0;flex:1 1 90px;font-size:14px;padding:0 10px}.clim .tt .act.pre{flex-basis:110px}
.clim .tt .act.pre:not(.arm){background:var(--line);color:var(--ink)}
.clim .ch.lk{align-items:center}.clim .ch.lk .act{margin-left:auto;min-height:36px;padding:0 16px;font-size:14px}
.clim .tb .act{min-height:38px;font-size:14px}.clim .tb{display:grid;grid-template-columns:1fr 1fr auto;gap:8px}.clim .tb .z{background:var(--card);color:var(--ink);padding-inline:18px}.clim .tb .dim{opacity:.55}
.clim{padding:10px 12px;border-radius:14px;background:var(--card2);display:grid;gap:8px;align-content:start}
.clim .st{display:flex;align-items:center;gap:10px}.clim .st b{font-size:24px;font-weight:800}.clim .st span{color:var(--mut);font-size:13.5px}
.tt{display:flex;align-items:center;gap:10px}
.tt button{width:44px;height:44px;border-radius:12px;background:var(--bg);border:1px solid var(--line);font-size:20px;font-weight:700;text-align:center}
.tt b{min-width:64px;text-align:center;font-size:20px}
.tt .act{width:auto;flex:1;height:44px;font-size:15px;background:var(--grid);border:0;color:#fff}.tt .act.off{background:var(--line);color:var(--ink)}
.act{min-height:46px;padding:0 16px;border-radius:12px;background:var(--grid);color:#fff;font-weight:700;text-align:center}
.act.off{background:var(--line);color:var(--ink)}.act.arm{background:var(--heat)}
.seats{display:grid;gap:5px}
.seat{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr);align-items:center;gap:8px;padding:4px 6px 4px 10px;border-radius:12px;background:var(--card2)}
.seat>span{font-size:13px;font-weight:600;line-height:1.2}
.lv{display:flex;gap:5px}
.lv button{flex:1;min-height:32px;border-radius:9px;background:var(--bg);border:1px solid var(--line);font-weight:700;font-size:13.5px;text-align:center}
.lv button.on{background:var(--heat);border-color:var(--heat);color:#fff}
.lv button.on.z{background:var(--line);border-color:var(--mut);color:var(--ink)}
.lv.vent button.on:not(.z){background:var(--grid);border-color:var(--grid)}
.rbe{color:var(--bad);font-weight:700}.rbb{display:flex;gap:8px;flex-wrap:wrap}.rbb button{padding:9px 16px;border-radius:12px;background:var(--bg);font-weight:700;font-size:14px}.rbb button.pri{background:var(--grid);color:#fff}.rbb button:disabled{opacity:.4}
.rbs{margin-top:10px;background:var(--card2);border-radius:16px;padding:12px 14px}.rbs h4{margin:0 0 8px;font-size:12.5px;color:var(--mut);font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.rbr{display:flex;flex-wrap:wrap;gap:8px}.rbr button{padding:8px 14px;border-radius:12px;background:var(--bg);font-weight:600;font-size:14px;display:flex;flex-direction:column;align-items:flex-start}.rbr button.on{color:var(--grid)}.rbr button.pend{outline:2px solid var(--grid)}.rbr small{font-size:11px;color:var(--mut);font-weight:500}
.rbt{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 16px;font-size:14px}.rbt div{display:flex;justify-content:space-between;gap:8px}.rbt span{color:var(--mut)}
.rbc{display:grid;grid-template-columns:110px minmax(0,1fr) 52px;gap:10px;align-items:center;font-size:14px;padding:3px 0}.rbc span{color:var(--mut)}.rbc i{height:6px;border-radius:3px;background:var(--bg);overflow:hidden}.rbc u{display:block;height:100%;background:var(--good,#2a9d5c)}.rbc.warn u{background:var(--sun)}.rbc.bad u{background:var(--bad)}.rbc b{text-align:right}
.rbm{margin-top:10px;background:var(--card2);border-radius:16px;padding:8px;text-align:center}.rbm img{max-width:100%;max-height:420px;border-radius:10px}
.cmsg{margin:8px 0 0;font-size:12.5px;color:var(--mut);min-height:1em}.cmsg.err{color:var(--bad)}
@media (max-width:900px){.cc{grid-template-columns:minmax(0,1fr)}}
@media (max-width:420px){.seat{grid-template-columns:minmax(0,6.6em) minmax(0,1fr);gap:6px}.seat>span{font-size:12.5px}}
.car{container-type:inline-size}
@container (max-width:860px){.cg{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.cg>.cb{grid-column:1/-1}}
@container (max-width:440px){.cg{grid-template-columns:minmax(0,1fr)}}
footer{margin-top:22px;display:flex;align-items:center;justify-content:center;gap:14px;font-size:12.5px;color:var(--mut)}

@media (max-width:1000px){.rm{grid-template-columns:120px minmax(0,1fr)}.rm.two{grid-template-columns:190px minmax(0,1fr)}}
@media (max-width:760px){
  .grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"flow" "bill" "heat" "room" "prog" "lit" "acs" "car" "dhm" "cns" "dev" "gr" "bal";gap:12px}.col{display:contents}
  .hero{height:190px}
  .wx{position:static;width:auto;margin:10px clamp(12px,2.4vw,28px) 0;display:flex;justify-content:space-between;gap:10px;padding:8px 12px;background:var(--card);border:1px solid var(--line);color:var(--ink);backdrop-filter:none;width:calc(100% - 2*clamp(12px,2.4vw,28px))}
  .wx .wn{flex:1 1 auto}.wx .wn div{overflow:hidden;text-overflow:ellipsis}.wx .wn b{font-size:18px}
  .wx .fc{flex:none;margin:0;gap:12px;padding-left:12px;border-left-color:var(--line)}
  .fx{grid-template-columns:minmax(0,1fr) minmax(92px,.8fr) minmax(0,1fr);gap:8px 0;margin-top:10px}
  .fxn{grid-template-columns:22px minmax(0,1fr);column-gap:6px;padding:9px 8px 9px 10px;min-height:84px;border-radius:16px}
  .fxn i{grid-row:1;width:22px;height:22px;border-radius:0;background:none}.fxn i svg{width:20px;height:20px}
  .fxn b{grid-column:1/-1;font-size:19px}.fxn small{grid-column:1/-1;grid-row:3;font-size:11.5px;line-height:1.3;letter-spacing:-.01em;white-space:normal}
  .fxh{min-width:0;min-height:62px;padding:6px 5px;border-radius:16px}.fxh span{font-size:11px;white-space:nowrap}.fxh b{font-size:12.5px}.fxh i svg{width:20px;height:20px}
  .alerts{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:12px calc(-1*clamp(12px,2.4vw,28px)) 0;padding:0 clamp(12px,2.4vw,28px);scroll-padding:0 clamp(12px,2.4vw,28px);scroll-snap-type:x proximity}
  .alerts::-webkit-scrollbar{display:none}.al{flex:none;white-space:nowrap;scroll-snap-align:start}
  .card{padding:14px;border-radius:18px}
  /* phone: tiles; a card opens as a sheet from the bottom */
  .grid{display:block}
  .mts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .grid .card{display:none}
  .grid .card.mo{display:block;position:fixed;left:0;right:0;bottom:0;z-index:20;max-height:86vh;overflow-y:auto;overscroll-behavior:contain;border-radius:22px 22px 0 0;padding:6px 14px calc(18px + env(safe-area-inset-bottom));animation:up .24s ease-out;transition:transform .2s}
  .grid .card.mo::before{content:"";display:block;width:38px;height:5px;border-radius:3px;background:var(--line);margin:4px auto 6px}
  .grid .card.mo>h2{position:sticky;top:-6px;z-index:3;background:var(--card);margin:0 -14px 10px;padding:8px 14px}
  .mx{display:grid;place-items:center;margin-left:8px;width:32px;height:32px;border-radius:50%;background:var(--card2);color:var(--ink);font-size:18px;line-height:1;flex:none}
  .scrim{position:fixed;inset:0;z-index:19;background:rgba(0,0,0,.55);animation:fade .2s}
  .scrim[hidden]{display:none}
}
@keyframes up{from{transform:translateY(100%)}to{transform:none}}@keyframes fade{from{opacity:0}}
/* tiles on every screen: one button per card; on wide screens the card opens as a centred window */
  .mb{display:flex;flex-direction:column;align-items:stretch;gap:2px;min-height:96px;padding:11px 12px;border-radius:18px;background:var(--card);border:1px solid var(--line);text-align:left;color:var(--ink);--t:var(--mut)}
  .mb[hidden]{display:none}
  .mb .mh{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12.5px;color:var(--t);font-weight:600}
  .mb .mh i{display:grid;place-items:center;width:26px;height:26px;border-radius:9px;background:var(--card2);color:var(--t)}.mb .mh i svg{width:16px;height:16px}
  .mb b{font-size:21px;font-weight:800;line-height:1.15;margin-top:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mb b.ml{display:grid;gap:3px;font-size:15px!important;line-height:1.3;font-weight:700}.mb b.ml span{overflow:hidden;text-overflow:ellipsis}.mb b.ml i{font-style:normal;font-weight:600;color:var(--mut)}
  .mb small{font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  /* calm by default: a state only colours the icon. The whole tile is tinted for a fault (red) or a deadline (amber) */
  .mb.s-hot{--t:var(--heat)}.mb.s-lit,.mb.s-soon{--t:var(--sun)}.mb.s-cool{--t:var(--grid)}.mb.s-good{--t:var(--bat)}.mb.s-bad{--t:var(--bad)}
  .mb .mh{color:var(--mut)}
  .mb[class*="s-"] .mh i{background:color-mix(in srgb,var(--t) 18%,var(--card));color:color-mix(in srgb,var(--t) var(--icm),var(--ink))}
  .mb.s-soon,.mb.s-bad{background:color-mix(in srgb,var(--t) 12%,var(--card));border-color:color-mix(in srgb,var(--t) 50%,var(--line))}
@media (min-width:761px){
  .grid{display:block}.col{display:contents}
  .mts{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
  .mb{min-height:112px;padding:14px 16px;cursor:pointer;transition:transform .12s,border-color .12s}
  .mb:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--t) 55%,var(--line))}
  .mb .mh{font-size:13.5px}.mb b{font-size:24px}.mb small{font-size:12.5px}
  .grid .card{display:none}
  .grid .card.mo{display:block;position:fixed;inset:0;margin:auto;z-index:20;width:min(980px,94vw);height:fit-content;max-height:88vh;overflow-y:auto;overscroll-behavior:contain;border-radius:22px;padding:0 22px 22px;box-shadow:0 24px 70px rgba(0,0,0,.5);animation:pop .18s ease-out}
  .grid .card.gr.mo,.grid .card.bal.mo{width:min(1240px,96vw)}
  .grid .card.mo>h2{position:sticky;top:0;z-index:3;background:var(--card);margin:0 -22px 12px;padding:16px 22px 10px}
  .mx{display:grid;place-items:center;margin-left:auto;width:34px;height:34px;border-radius:50%;background:var(--card2);color:var(--ink);font-size:19px;line-height:1;flex:none;cursor:pointer}
  .scrim{position:fixed;inset:0;z-index:19;background:rgba(0,0,0,.55);animation:fade .2s}
  .scrim[hidden]{display:none}
}
/* outside the three-column view the alerts have no heading and there is no "Now" tile */
.als h3,.alok,.mb.now,.upc{display:none}
/* three columns: tiles | photo and the open card | alerts */
:host([wide]) .wrap{max-width:1760px;padding:14px 18px 24px;display:grid;grid-template-columns:286px minmax(0,1fr) 248px;grid-template-rows:auto auto 1fr auto;min-height:100vh;column-gap:20px}
:host([wide]) .grid{display:contents}:host([wide]) .scrim{display:none}
:host([wide]) .head{grid-area:1/2;margin:-14px 0 0}:host([wide]) .hero{height:clamp(230px,33vh,330px)}
:host([wide]) .fx{grid-area:2/2}:host([wide]) .dash:not([hidden]){grid-area:3/2;max-height:560px}:host([wide]) footer{grid-area:4/2;align-self:end;margin-top:14px}
:host([wide]) .op .fx,:host([wide]) .op .dash:not([hidden]){display:none}
:host([wide]) .mts,:host([wide]) .als{position:sticky;top:14px;align-self:start;max-height:calc(100vh - 28px);overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
:host([wide]) .mts{grid-area:1/1/5/2;display:flex;flex-direction:column;gap:5px;padding:1px}
:host([wide]) .als{grid-area:1/3/5/4}
:host([wide]) .als h3{display:block;margin:0 0 10px;font-size:16px;font-weight:700;text-shadow:0 1px 8px color-mix(in srgb,var(--bg) 70%,transparent)}
:host([wide]) .alerts{flex-direction:column;margin:0}:host([wide]) .al{width:100%;line-height:1.35}
:host([wide]) .alerts:empty+.alok{display:block;margin:0;padding:12px 14px;border-radius:14px;background:var(--cg);border:1px solid var(--line);font-size:14px;color:var(--mut)}
:host([wide]) .upc{display:grid;gap:8px;margin-top:22px}:host([wide]) .upc:empty{display:none}:host([wide]) .upc h3{margin:0 0 2px}
.up{display:flex;align-items:center;gap:9px;padding:9px 13px;min-height:44px;border-radius:14px;background:var(--cg);border:1px solid var(--line);font-size:13.5px;line-height:1.3}
.up:hover{border-color:color-mix(in srgb,var(--ink) 35%,var(--line))}.up svg{width:18px;height:18px;flex:none;color:var(--mut)}.up span{flex:1;font-weight:600}.up small{display:block;color:var(--mut);font-weight:500;font-size:12px}.up b{flex:none;font-weight:700;white-space:nowrap}
:host([wide]) .mb:not([hidden]){display:grid;grid-template-columns:34px auto minmax(0,1fr);column-gap:8px;align-items:baseline;flex:1 0 auto;align-content:center;min-height:46px;max-height:62px;padding:3px 12px 3px 9px;border-radius:14px}
:host([wide]) .mb:hover{transform:none}
:host([wide]) .mb .mh{grid-area:1/2/2/4;font-size:12.5px;line-height:1.3;position:static}:host([wide]) .mb .mh i{position:absolute;left:9px;top:50%;transform:translateY(-50%);width:32px;height:32px;border-radius:10px}:host([wide]) .mb .mh i svg{width:19px;height:19px}
:host([wide]) .mb{position:relative}
:host([wide]) .mb b{grid-area:2/2;margin:0;font-size:16px;line-height:1.3}:host([wide]) .mb small{grid-area:2/3;font-size:11.5px}
:host([wide]) .mb b.ml{grid-area:2/2/3/4;display:flex;gap:9px;font-size:13px!important}:host([wide]) .mb b.ml span{flex:0 1 auto}
:host([mid]) .wrap{grid-template-columns:270px minmax(0,1fr) 220px;column-gap:16px}
:host([mid]) .fxn{grid-template-columns:44px minmax(0,1fr)}:host([mid]) .fxn i{grid-row:1/4}:host([mid]) .fxn small{grid-column:2;grid-row:3}
:host([wide]) .flow .fsvg.sc{max-height:50vh;width:auto;max-width:100%;margin:2px auto 4px}
:host([wide]) .mb.sel{border-color:var(--grid);box-shadow:inset 3px 0 0 var(--grid)}
:host([wide]) .grid .card.card.mo{grid-area:2/2/4/3;position:static;inset:auto;margin:16px 0 0;width:auto;height:auto;max-height:none;overflow:visible;align-self:start;padding:0 20px 20px;border-radius:20px;box-shadow:none;animation:fade .18s}
:host([wide]) .grid .card.card.mo>h2{position:static;margin:0;padding:14px 0 12px;background:none}
@keyframes pop{from{opacity:0;transform:scale(.97)}}

@media (max-width:480px){.legend{grid-template-columns:minmax(0,1fr)}}
@media (max-width:420px){.ths,.meta{gap:8px}.th{padding:12px}.rm,.rm.two{grid-template-columns:minmax(0,1fr)}.tank{flex-direction:row;gap:14px;text-align:left}.tank .vs{width:46px;min-height:96px;flex:none;margin:0}
  .rm.two .tank{flex-direction:column;text-align:center;gap:0;padding:12px 8px}.rm.two .tank .vs{width:44px;min-height:110px;flex:1;margin:6px 0 8px}.rm.two .tank b{font-size:24px}}
@media (prefers-reduced-motion:reduce){.fsvg .fl.go{animation:none;stroke-dasharray:none}.fxm .w1.go{animation:none;stroke-dasharray:none;stroke-width:3}}
`;

/* simple line icons, 24x24 */
/* ---------- languages: RO / EN, switched in the page and remembered per device */
let L = 'ro';
const LOC = () => (L === 'ro' ? 'ro-RO' : 'en-GB');
const T = {
  ro: {
    home: 'Acasă', menu: 'Meniu', solar: 'Solar', load: 'Casa consumă', battery: 'Baterie', grid: 'Rețea',
    gridImport: 'Rețea · import', gridExport: 'Rețea · export', charging: (w) => `Se încarcă · ${w}`, discharging: (w) => `Se descarcă · ${w}`,
    navNow: 'Acum', navBat: (x) => `baterie ${x} %`, upTitle: 'Urmează', upSun: 'Soare mâine', upOn: 'Aprind luminile', upOff: 'Sting luminile', upBill: (n) => `Factură ${n}`, upTom: 'mâine', biDue: (n) => (n < 0 ? 'restantă' : n === 0 ? 'scadentă azi' : n === 1 ? 'scadentă mâine' : `scadentă în ${n} ${n < 20 ? 'zile' : 'de zile'}`), cSrc: 'Consum pe surse', cProd: 'Producție', cLvl: 'Nivel baterie', aTyreD: (w, x, d) => `${w}: ${x} bar, cu ${d} sub perechea ei`, alTitle: 'Alerte', alNone: 'Nicio alertă. Totul e în regulă.', stby: 'Repaus', tMode: (m) => `mod: ${m}`, cnTile: (n, a) => `${n} consumatori · ${a === 1 ? '1 activ' : `${a} activi`}`, carSince: (h) => `date de la ${h}`, tProd: 'Produs azi', tProdSub: (c, x) => `consum ${c} · export ${x}`, fxMore: (x) => `azi încă ~${x}\u00a0kWh`, fxSelf: (x) => `${x} % propriu`, fxChg: (w) => `se încarcă ${w}`, fxDis: (w) => `se descarcă ${w}`, dTemps: 'Temperaturi camere',
    thermostats: 'Termostate', energyNow: 'Energie acum', boilerRoom: 'Camera tehnică', bill: 'Factura de curent', devices: 'Dispozitive', close: 'Închide', down: (n) => (n === 1 ? '1 căzut' : `${n} căzute`), lights: 'Lumini exterior', charts: 'Grafice', last24: 'ultimele 24 h', gToday: 'Azi', gYest: 'Ieri', gDevs: 'Consum echipamente', gEnergy: 'Energie', gCons: 'Consum', gGrid: 'Rețea', gSolar: 'Solar', gBat: 'Baterie', gSoc: 'Baterie (SOC)', gVolt: 'Tensiune rețea', gLimit: 'prag 253 V',
    gTanks: 'Puffer și ACM', gProg: 'Program fix', tlNone: 'nimic pornit', gTemp: 'Temperatură', gSet: 'Setat', gHeatOn: 'încălzește', gEquip: 'Echipamente', tChartsSub: 'energie, temperaturi', tAll: 'Achitat', tAllSub: 'toate facturile', tActive: 'active', tIdle: 'Repaus', tRuns: 'Rulează', acTitle: 'Aer condiționat', acNow: 'acum', acToday: 'azi', acRoom: (t) => `în cameră ${t}`, acMode: 'Mod', acFan: 'Ventilator', dhTitle: 'Dezumidificator', dhTarget: 'Umiditate țintă', dhNow: (h) => `umiditate ${h} %`, dhWin: (i) => `Interval ${i}`, dhOn: 'Usucă', dhOff: 'Oprit', dhModes: { Auto: 'Auto', On: 'Pornit', Off: 'Oprit' }, acOn: (n) => n ? `${n} pornit${n > 1 ? 'e' : ''}` : 'oprit', acPlugOff: 'Priză oprită', ivTitle: 'Invertor', hpTitle: 'Pompă de căldură', hpSub: 'Valori citite acum din pompă prin Modbus. Setările se scriu în pompă doar când apeși Salvează și confirmi.', hpRead: 'Citiri', hpFlow: 'Tur', hpRet: 'Retur', hpDT: 'Diferență tur–retur', hpOut: 'Exterior', hpBuf: 'Puffer', hpComp: 'Compresor', hpDis: 'Refulare', hpDef: 'Degivrare', hpMode: 'Mod', hpOffC: 'oprit', hpSet: 'Setări', hpFix: 'Tur fix', hpFixH: 'temperatura turului când pompa nu folosește curba', hpBufSet: 'Puffer setat', hpBufSetH: 'parametrul 21 61', hpCurve: 'Curbă climatică', hpCurveH: 'Curba se folosește doar dacă e activată din telecomanda pompei (parametrul 21 00). Aici schimbi doar punctele ei.', hpTm1: 'Tur maxim', hpTm1H: 'la exteriorul minim', hpTm2: 'Tur minim', hpTm2H: 'la exteriorul maxim', hpTe1: 'Exterior minim', hpTe2: 'Exterior maxim', hpNow: (o, t) => `Acum, la ${o} afară, curba ar cere tur de ${t}.`, hpSave: 'Salvează în pompă', hpSure: 'Apasă încă o dată ca să scrii în pompă. Scrie rar: memoria pompei suportă un număr limitat de scrieri.', hpDone: 'Salvat în pompă.', hpNoWrite: 'Setările nu se pot schimba: lipsesc entitățile number.pdc_*.', ivSub: 'Valorile citite acum din invertor. Modificările se scriu doar când apeși Salvează și confirmi.', ivTou: 'Program pe ore (Time of Use)', ivTouHint: 'Ora de final e startul programului următor. Rețea = încarcă bateria din rețea până la Batt %; în rest bateria nu coboară sub Batt %.', ivFrom: 'Start', ivTo: 'Până', ivGridS: 'Rețea', ivPow: 'Putere W', ivChg: 'Încărcare', ivGrid: 'Încărcare din rețea', ivGridOn: 'Încărcare baterie din rețea', ivGridA: 'Curent de încărcare', ivGridStart: 'Pornește sub', ivGridStartH: 'încarcă din rețea când bateria scade sub', ivBat: 'Baterie', ivLow: 'Baterie descărcată (Low)', ivLowH: 'sub acest prag invertorul ia din rețea', ivRestart: 'Repornire descărcare', ivShut: 'Oprire (Shutdown)', ivMaxC: 'Curent max. încărcare', ivMaxD: 'Curent max. descărcare', ivMode: 'Mod de lucru', ivWork: 'Mod de lucru', ivPattern: 'Prioritate energie', ivSell: 'Export surplus (Solar Sell)', ivMaxSell: 'Max Sell Power', ivMaxSellH: 'puterea maximă trimisă în rețea', ivMaxSolar: 'Max Solar Power', ivMaxSolarH: 'limita puterii luate din panouri', ivZero: 'Putere zero export', ivOn: 'Pornit', ivOff: 'Oprit', ivTouOff: 'TOU oprit', ivGridChg: 'încarcă din rețea', ivPending: (n) => `${n} modificar${n === 1 ? 'e' : 'i'} nesalvat${n === 1 ? 'ă' : 'e'}`, ivNoChg: 'Nicio modificare', ivAdmin: 'Doar un administrator poate modifica setările.', ivUndo: 'Renunță', ivSave: 'Salvează în invertor', ivConfirm: (n) => `Confirmă (${n})`, ivSure: 'Apasă încă o dată ca să scrii în invertor.', ivSaving: 'Se scrie…', ivDone: 'Salvat în invertor.', ivFail: (x) => `Nu s-a putut scrie: ${x}`, ivOver: (m) => `valoarea din invertor e peste limita integrării (${m}); se schimbă din Deye Cloud`, ivSigned: 'valoare negativă citită greșit de integrare; se schimbă doar din invertor sau Deye Cloud', cnAll: 'Toți consumatorii măsurați', cnTotal: 'Total măsurat', cnShare: (a, b, p) => `Măsurat acum ${a} din ${b} consum casă (${p} %)`, cnsTitle: 'Consumatori', cnLast: (t) => `terminat la ${t}`, cnSince: (t) => `din ${t}`,
    hv: { off: 'Oprit', cool: 'Răcire', heat: 'Încălzire', auto: 'Auto', heat_cool: 'Auto', dry: 'Uscare', fan_only: 'Ventilație' },
    fanM: { auto: 'Auto', low: 'Mic', medium: 'Mediu', middle: 'Mediu', high: 'Mare', quiet: 'Silențios', turbo: 'Turbo' }, lAuto: 'Automat', lAutoOff: 'Automat oprit', lOnAt: (t) => `aprindere ${t}`, lOffAt: (t) => `stingere ${t}`, lAutoHint: 'apus / răsărit', lOn: (n, m) => `${n} din ${m} aprinse`, lToday: 'azi', lTomorrow: 'mâine',
    pickThermostats: 'Alege termostatele în opțiunile integrării.', pickEquipment: 'Alege echipamentele în opțiuni.',
    pickContracts: 'Scrie contractele în opțiuni.', pickDevices: 'Alege dispozitivele urmărite în opțiuni.',
    weather: 'Vremea', balance: 'Bilanț lunar', balSub: 'ultimele 12 luni', balMonth: 'Lună', balProd: 'Produs', balCons: 'Consum', balImp: 'Import', balExp: 'Export', balCost: 'Cost net', balSave: 'Economie', balTotal: 'Total', balManual: '* Lună introdusă manual (Configurează → Energia de azi).', balNow: 'economie luna asta', balNet: 'cost net rețea', balAuto: 'din surse proprii', balNote: (a, b) => `Cost net = import × ${a} − export × ${b} lei/kWh (fără abonament și taxe fixe). Economie = cât ai fi plătit pe tot consumul fără panouri, minus costul net.`, balNeed: 'Pentru bilanț alege senzorii „Import azi” și „Export azi” în Configurează → Energie azi.', balNoStats: 'Nu există statistici lunare pentru senzorii de import/export (trebuie să aibă state_class total_increasing).', balErr: (m) => `Bilanțul nu s-a putut încărca: ${m}`, tBalSub: (x) => `cost net ${x} lei`, wxMissing: 'Clock Weather Card nu e instalat (HACS → caută „Clock Weather Card”).', wxDetails: 'Detalii vreme', noBillData: 'Integrarea Hidroelectrica nu are date pentru acest contract acum.', credit: 'Credit prosumator', creditNote: (n, d) => `Estimat din ${n ?? '?'} ${n === 1 ? 'factură' : 'facturi'} de report${d ? ` · regularizare până la ${d}` : ''}`,
    puffer: 'Puffer', puffer24: 'Puffer · ultimele 24 h', acm: 'ACM', acm24: 'ACM · ultimele 24 h', temps24: 'Temperaturi · ultimele 24 h', ago24: 'acum 24 h', ago12: 'acum 12 h', now: 'acum',
    heatMode: 'Mod încălzire', heatDemand: 'Cerere căldură', modeError: (e) => `Nu am putut schimba modul: ${e}`,
    flow: 'Fluxul de energie', fSolar: 'solar', fInverter: 'invertor', fHouseT: 'Casa', fNow: 'consum acum', fToday: (x) => `azi ${x} kWh`, fHouse: 'casa', fBattery: 'baterie', fGrid: 'rețea', import: 'import', export: 'export', idleBat: 'în repaus',
    selfNow: (x) => `${x} % din surse proprii`, gridV: 'Tensiune rețea', today: 'Azi',
    produced: 'Produs', used: 'Consumat', imported: 'Import', exported: 'Export', selfToday: 'Din surse proprii',
    fcRest: 'Prognoză rest azi', fcTomorrow: 'Prognoză mâine',
    rest: 'repaus', chargingW: 'încărcare', dischargingW: 'descărcare', full: 'plină', fullIn: (d) => `plină în ~${d}`, atReserve: 'la rezervă', lasts: (d) => `ține ~${d}`,
    unavailable: 'Indisponibil', on: 'Pornit', off: 'Oprit', setTo: (x) => `Setat la ${x}°`, noTarget: 'Fără temperatură setată', humidity: (x) => `umiditate ${x} %`,
    zonesHeating: (n) => (n === 0 ? 'nicio zonă nu încălzește' : n === 1 ? '1 zonă încălzește' : `${n} zone încălzesc`),
    hot: 'cald', warm: 'călduț', cold: 'rece', unavail: 'indisponibil', noHistory: 'fără istoric', loading: 'se încarcă…',
    ranToday: (d) => `a mers ${d} azi`, notToday: 'nu a mers azi', running: (a, b) => `${a} din ${b} pornite`,
    rpTitle: 'Rezumat încălzire', rpAlert: (d) => `Rezumat încălzire · săptămâna până la ${d}`, rpDev: 'Echipament', rpStarts: 'Porniri', rpHours: 'Timp pornit', rpAvg: 'Medie/pornire', rpNone: 'Niciun echipament n-a pornit săptămâna aceasta.', rpOut: (t) => `exterior ${t} °C la final`, rpHint: 'Pentru analiza completă: Istoric → eticheta „Analiză încălzire” → ultimele 7 zile → Descarcă datele.', bills: 'Facturi', billSum: 'sold total facturi', billPaid: 'Achitat integral', billAhead: 'Plătit în avans – se scade din factura următoare', billDue: 'De plată', billIn: (n) => (n === 0 ? 'De plată – scadență azi' : `De plată – scadență în ${n} ${n === 1 ? 'zi' : 'zile'}`), billLate: (n) => `Restantă de ${n} ${n === 1 ? 'zi' : 'zile'}`, billFrom: 'din', viewBill: 'Vezi factura (PDF)', billTotal: (v) => `${v} de plată`, lastBill: 'Ultima factură', due: 'Scadență', unpaid: 'Neachitat',
    devOff: (n) => (n === 1 ? '1 indisponibil' : `${n} indisponibile`), allOnline: (n) => `toate ${n} online`,
    aDevOff: (x) => `${x} indisponibil`, aDevsOff: (n, x) => `${n} dispozitive indisponibile: ${x}`,
    aOverdue: (w, s) => `Factura ${w} e restantă · ${s}`, aDue: (w, d, s) => `Factura ${w}: scadență ${d === 0 ? 'azi' : d === 1 ? 'mâine' : `în ${d} zile`} · ${s}`,
    aBattery: (x) => `Baterie ${x} %`, aPuffer: (x) => `Puffer rece: ${x}°`, aRunning: (n, d) => `${n} · pornit de ${d}`,
    days: (n) => `${n} zile`, notConfigured: 'Casa nu e configurată',
    cnLitOn: 'Pornit', rbTitle: 'Robot aspirator', rbSt: { cleaning: 'Curăță', docked: 'La bază', returning: 'Se întoarce', paused: 'Pauză', idle: 'Inactiv', error: 'Eroare' },
    rbVal: { installed: 'montat', not_installed: 'lipsă', no_warning: 'ok', charging: 'se încarcă', charging_completed: 'încărcat', sleeping: 'repaus', idle: 'repaus', cleaning: 'curăță', returning: 'se întoarce', paused: 'pauză', building: 'cartografiază', washing: 'spală mopul', drying: 'usucă mopul', full: 'plin', empty: 'gol', normal: 'normal', ok: 'ok', no_water: 'fără apă' },
    rbRoom: (r) => `în ${r}`, rbDone: 'gata', rbCharging: 'se încarcă', rbStart: 'Pornește', rbResume: 'Continuă', rbPause: 'Pauză', rbHome: 'Acasă', rbEmpty: 'Golește praful', rbRooms: 'Curăță o cameră', rbSure: 'apasă din nou', rbStation: 'Stație', rbClean: 'Apă curată', rbDirty: 'Apă murdară', rbBag: 'Sac praf', rbBase: 'Bază spălare', rbLow: 'Nivel apă', rbCons: 'Consumabile', rbMain: 'Perie principală', rbSide: 'Perie laterală', rbFilter: 'Filtru', rbSensor: 'Senzori', rbWheel: 'Roată', rbMop: 'Mop', rbMap: 'Hartă', rbSent: 'Comandă trimisă.', rbFail: (x) => `Nu s-a putut: ${x}`,
    carDef: 'Mașina', atHome: 'acasă', away: 'plecată', offline: 'fără conexiune', lastSeen: (h) => `ultima actualizare ${h}`,
    target: (x) => `țintă ${x} %`, ev: 'Electric', fuel: 'Benzină', locked: 'Încuiată', unlocked: 'Descuiată', doorsShut: 'Uși închise', doorOpen: 'Ușă deschisă',
    chargingKw: (x) => `Se încarcă · ${x}`, notCharging: 'Nu se încarcă', online: 'Conectată', tyres: 'Pneuri', fl: 'Față st.', fr: 'Față dr.', rl: 'Spate st.', rr: 'Spate dr.',
    odo: 'Kilometraj', cons: 'Consum', outside: 'Afară',
    aTyre: (w, x) => `Presiune scăzută: ${w} ${x} bar`, aTyreLeak: (w) => `Pierdere de aer: ${w}`, aUnlocked: (n) => `${n} e descuiată`, aCarLow: (n, x) => `${n} are ${x} % și nu e la încărcat`,
    climate: 'Climatizare', climOn: 'Pornită', climOff: 'Oprită', turnOn: 'Pornește', turnOff: 'Oprește', preheat: 'Preîncălzire', preheatArm: 'Atinge din nou ca să pornești',
    preheatHint: 'climă, scaun șofer și volan', seats: 'Scaune și volan', drvHeat: 'Șofer · încălzire', drvVent: 'Șofer · ventilație', psgHeat: 'Pasager · încălzire', psgVent: 'Pasager · ventilație',
    inside: 'în mașină', wheel: 'Volan · încălzire', lockTitle: 'Încuietoare', tailTitle: 'Hayon', tOpen: 'Deschis', tClosed: 'Închis', tOpening: 'Se deschide…', tClosing: 'Se închide…', tDoOpen: 'Deschide', tArm: 'Atinge din nou ca să deschizi', tDoClose: 'Închide', tStop: 'Stop', doLock: 'Încuie', lkArm: 'Atinge din nou', doUnlock: 'Descuie', sent: 'Trimis, aștept confirmarea mașinii…', noConfirm: 'Nicio confirmare într-un minut. Verifică în aplicația BYD; poate mașina nu are semnal.', cmdErr: (e) => `Comanda nu a mers: ${e}`, lvOff: 'Oprit',
    programs: 'Programe Wilo', weekdays: 'Luni–vineri', daily: 'Zilnic', thDiff: 'Diferență față de setat', thAbove: (x) => `+${x} °C peste`, thBelow: (x) => `${x} °C sub`, thOk: 'la temperatura setată', thHum: 'Umiditate', thToday: 'Cerere de căldură azi', thStarts: (n) => (n === 1 ? '1 pornire' : `${n} porniri`), th24: 'Ultimele 24 de ore', thTodayCh: 'Azi, de la 00:00', thRoom: 'cameră', thSetL: 'setat', thHeatL: 'cere căldură', thMore: 'Detalii în Home Assistant', thSending: 'se trimite…', pRunning: 'Rulează', pSkipped: 'Sărit – nu e nevoie', pEarly: 'Oprit mai devreme', pEnabled: 'Activat', pDisabled: 'Dezactivat',
    tapToEdit: 'Atinge pentru a modifica programele', start: 'Început', end: 'Sfârșit', done: 'Gata',
    runningNow: (n) => `rulează: ${n}`, skippedNow: (n) => `sărit acum: ${n} (casa e caldă)`, nextAt: (n, d, h) => `următorul: ${n}, ${d} la ${h}`, noneEnabled: 'niciun program activat',
    todayW: 'azi', tomorrowW: 'mâine', badTime: 'Scrie ora ca 05:45 (de la 00:00 la 23:59).', sameTime: 'Începutul și sfârșitul nu pot fi la aceeași oră.', saveErr: (e) => `Nu am putut salva: ${e}`,
    wx: { 'clear-night': 'Senin', cloudy: 'Înnorat', fog: 'Ceață', hail: 'Grindină', lightning: 'Furtună', 'lightning-rainy': 'Furtună', partlycloudy: 'Parțial noros',
      pouring: 'Ploaie torențială', rainy: 'Ploaie', snowy: 'Ninsoare', 'snowy-rainy': 'Lapoviță', sunny: 'Însorit', windy: 'Vânt', 'windy-variant': 'Vânt', exceptional: 'Vreme extremă' },
    action: { heating: 'Încălzește', idle: 'În așteptare', off: 'Oprit', cooling: 'Răcește', fan: 'Ventilează', drying: 'Usucă' },
    mode: { heat: 'Încălzire', off: 'Oprit', auto: 'Automat', cool: 'Răcire', heat_cool: 'Automat', fan_only: 'Ventilație', dry: 'Uscare' },
  },
  en: {
    home: 'Home', menu: 'Menu', solar: 'Solar', load: 'House load', battery: 'Battery', grid: 'Grid',
    gridImport: 'Grid · import', gridExport: 'Grid · export', charging: (w) => `Charging · ${w}`, discharging: (w) => `Discharging · ${w}`,
    navNow: 'Now', navBat: (x) => `battery ${x} %`, upTitle: 'Coming up', upSun: 'Sun tomorrow', upOn: 'Lights on', upOff: 'Lights off', upBill: (n) => `${n} bill`, upTom: 'tomorrow', biDue: (n) => (n < 0 ? 'overdue' : n === 0 ? 'due today' : n === 1 ? 'due tomorrow' : `due in ${n} days`), cSrc: 'Use by source', cProd: 'Production', cLvl: 'Battery level', aTyreD: (w, x, d) => `${w}: ${x} bar, ${d} below its pair`, alTitle: 'Alerts', alNone: 'No alerts. All is well.', stby: 'Standby', tMode: (m) => `mode: ${m}`, cnTile: (n, a) => `${n} consumers · ${a} active`, carSince: (h) => `data from ${h}`, tProd: 'Produced today', tProdSub: (c, x) => `used ${c} · export ${x}`, fxMore: (x) => `~${x}\u00a0kWh more today`, fxSelf: (x) => `${x} % own`, fxChg: (w) => `charging ${w}`, fxDis: (w) => `discharging ${w}`, dTemps: 'Room temperatures',
    thermostats: 'Thermostats', energyNow: 'Energy now', boilerRoom: 'Boiler room', bill: 'Electricity bill', devices: 'Devices', close: 'Close', down: (n) => `${n} down`, lights: 'Outdoor lights', charts: 'Charts', last24: 'last 24 h', gToday: 'Today', gYest: 'Yesterday', gDevs: 'Equipment power', gEnergy: 'Energy', gCons: 'Load', gGrid: 'Grid', gSolar: 'Solar', gBat: 'Battery', gSoc: 'Battery (SOC)', gVolt: 'Grid voltage', gLimit: '253 V limit',
    gTanks: 'Buffer and DHW', gProg: 'Fixed program', tlNone: 'nothing on', gTemp: 'Temperature', gSet: 'Set', gHeatOn: 'heating', gEquip: 'Equipment', tChartsSub: 'energy, temperatures', tAll: 'Paid', tAllSub: 'all bills', tActive: 'active', tIdle: 'Idle', tRuns: 'Running', acTitle: 'Air conditioning', acNow: 'now', acToday: 'today', acRoom: (t) => `room ${t}`, acMode: 'Mode', acFan: 'Fan', dhTitle: 'Dehumidifier', dhTarget: 'Target humidity', dhNow: (h) => `humidity ${h} %`, dhWin: (i) => `Window ${i}`, dhOn: 'Drying', dhOff: 'Off', dhModes: { Auto: 'Auto', On: 'On', Off: 'Off' }, acOn: (n) => n ? `${n} on` : 'off', acPlugOff: 'Plug off', ivTitle: 'Inverter', hpTitle: 'Heat pump', hpSub: 'Values read from the heat pump now over Modbus. Settings are written to the pump only when you press Save and confirm.', hpRead: 'Readings', hpFlow: 'Flow', hpRet: 'Return', hpDT: 'Flow–return difference', hpOut: 'Outdoor', hpBuf: 'Buffer', hpComp: 'Compressor', hpDis: 'Discharge', hpDef: 'Defrost', hpMode: 'Mode', hpOffC: 'off', hpSet: 'Settings', hpFix: 'Fixed flow', hpFixH: 'flow temperature when the pump does not use the curve', hpBufSet: 'Buffer setpoint', hpBufSetH: 'parameter 21 61', hpCurve: 'Weather curve', hpCurveH: 'The curve is used only if enabled on the heat pump controller (parameter 21 00). Here you only change its points.', hpTm1: 'Max flow', hpTm1H: 'at minimum outdoor', hpTm2: 'Min flow', hpTm2H: 'at maximum outdoor', hpTe1: 'Min outdoor', hpTe2: 'Max outdoor', hpNow: (o, t) => `Now, at ${o} outdoor, the curve would ask for ${t} flow.`, hpSave: 'Save to heat pump', hpSure: 'Press again to write to the heat pump. Write rarely: the pump memory allows a limited number of writes.', hpDone: 'Saved to heat pump.', hpNoWrite: 'Settings cannot be changed: the number.pdc_* entities are missing.', ivSub: 'Values read from the inverter now. Changes are written only when you press Save and confirm.', ivTou: 'Time of Use', ivTouHint: 'The end time is the next program\'s start. Grid = charge the battery from the grid up to Batt %; otherwise the battery does not go below Batt %.', ivFrom: 'Start', ivTo: 'End', ivGridS: 'Grid', ivPow: 'Power W', ivChg: 'Charge', ivGrid: 'Grid charging', ivGridOn: 'Charge battery from grid', ivGridA: 'Charge current', ivGridStart: 'Start below', ivGridStartH: 'charges from the grid when the battery drops below', ivBat: 'Battery', ivLow: 'Battery low', ivLowH: 'below this the inverter uses the grid', ivRestart: 'Restart discharge', ivShut: 'Shutdown', ivMaxC: 'Max charge current', ivMaxD: 'Max discharge current', ivMode: 'Work mode', ivWork: 'Work mode', ivPattern: 'Energy priority', ivSell: 'Export surplus (Solar Sell)', ivMaxSell: 'Max Sell Power', ivMaxSellH: 'maximum power sent to the grid', ivMaxSolar: 'Max Solar Power', ivMaxSolarH: 'limit on power taken from the panels', ivZero: 'Zero export power', ivOn: 'On', ivOff: 'Off', ivTouOff: 'TOU off', ivGridChg: 'grid charging', ivPending: (n) => `${n} unsaved change${n === 1 ? '' : 's'}`, ivNoChg: 'No changes', ivAdmin: 'Only an administrator can change settings.', ivUndo: 'Discard', ivSave: 'Save to inverter', ivConfirm: (n) => `Confirm (${n})`, ivSure: 'Press again to write to the inverter.', ivSaving: 'Writing…', ivDone: 'Saved to inverter.', ivFail: (x) => `Could not write: ${x}`, ivOver: (m) => `the inverter value is above the integration limit (${m}); change it in Deye Cloud`, ivSigned: 'negative value misread by the integration; change it on the inverter or in Deye Cloud', cnAll: 'All measured devices', cnTotal: 'Total measured', cnShare: (a, b, p) => `Measured now ${a} of ${b} house load (${p} %)`, cnsTitle: 'Appliances', cnLast: (t) => `finished at ${t}`, cnSince: (t) => `since ${t}`,
    hv: { off: 'Off', cool: 'Cool', heat: 'Heat', auto: 'Auto', heat_cool: 'Auto', dry: 'Dry', fan_only: 'Fan' },
    fanM: { auto: 'Auto', low: 'Low', medium: 'Medium', middle: 'Medium', high: 'High', quiet: 'Quiet', turbo: 'Turbo' }, lAuto: 'Automatic', lAutoOff: 'Automatic off', lOnAt: (t) => `on ${t}`, lOffAt: (t) => `off ${t}`, lAutoHint: 'sunset / sunrise', lOn: (n, m) => `${n} of ${m} on`, lToday: 'today', lTomorrow: 'tomorrow',
    pickThermostats: 'Choose the thermostats in the integration options.', pickEquipment: 'Choose the equipment in the options.',
    pickContracts: 'Enter the contracts in the options.', pickDevices: 'Choose the watched devices in the options.',
    weather: 'Weather', balance: 'Monthly balance', balSub: 'last 12 months', balMonth: 'Month', balProd: 'Produced', balCons: 'Used', balImp: 'Import', balExp: 'Export', balCost: 'Net cost', balSave: 'Saved', balTotal: 'Total', balManual: '* Month typed in by hand (Configure → Energy today).', balNow: 'saved this month', balNet: 'net grid cost', balAuto: 'self-supplied', balNote: (a, b) => `Net cost = import × ${a} − export × ${b} per kWh (no fixed fees). Saved = what all the use would have cost without solar, minus the net cost.`, balNeed: 'For the balance pick the “Import today” and “Export today” sensors in Configure → Energy today.', balNoStats: 'No monthly statistics for the import/export sensors (they need state_class total_increasing).', balErr: (m) => `Could not load the balance: ${m}`, tBalSub: (x) => `net cost ${x}`, wxMissing: 'Clock Weather Card is not installed (HACS → search “Clock Weather Card”).', wxDetails: 'Weather details', noBillData: 'The Hidroelectrica integration has no data for this contract right now.', credit: 'Prosumer credit', creditNote: (n, d) => `Estimated from ${n ?? '?'} carry-over ${n === 1 ? 'bill' : 'bills'}${d ? ` · settlement by ${d}` : ''}`,
    puffer: 'Buffer tank', puffer24: 'Buffer tank · last 24 h', acm: 'Hot water', acm24: 'Hot water · last 24 h', temps24: 'Temperatures · last 24 h', ago24: '24 h ago', ago12: '12 h ago', now: 'now',
    heatMode: 'Heating mode', heatDemand: 'Heat demand', modeError: (e) => `Could not change the mode: ${e}`,
    flow: 'Energy flow', fSolar: 'solar', fInverter: 'inverter', fHouseT: 'House', fNow: 'using now', fToday: (x) => `today ${x} kWh`, fHouse: 'house', fBattery: 'battery', fGrid: 'grid', import: 'import', export: 'export', idleBat: 'idle',
    selfNow: (x) => `${x} % self-supplied`, gridV: 'Grid voltage', today: 'Today',
    produced: 'Produced', used: 'Used', imported: 'Imported', exported: 'Exported', selfToday: 'Self-supplied',
    fcRest: 'Forecast rest of today', fcTomorrow: 'Forecast tomorrow',
    rest: 'idle', chargingW: 'charging', dischargingW: 'discharging', full: 'full', fullIn: (d) => `full in ~${d}`, atReserve: 'at reserve', lasts: (d) => `lasts ~${d}`,
    unavailable: 'Unavailable', on: 'On', off: 'Off', setTo: (x) => `Set to ${x}°`, noTarget: 'No target temperature', humidity: (x) => `humidity ${x} %`,
    zonesHeating: (n) => (n === 0 ? 'no zone is heating' : n === 1 ? '1 zone heating' : `${n} zones heating`),
    hot: 'hot', warm: 'warm', cold: 'cold', unavail: 'unavailable', noHistory: 'no history', loading: 'loading…',
    ranToday: (d) => `ran ${d} today`, notToday: 'did not run today', running: (a, b) => `${a} of ${b} on`,
    rpTitle: 'Heating summary', rpAlert: (d) => `Heating summary · week to ${d}`, rpDev: 'Device', rpStarts: 'Starts', rpHours: 'Time on', rpAvg: 'Avg/start', rpNone: 'No device started this week.', rpOut: (t) => `outdoor ${t} °C at the end`, rpHint: 'For the full analysis: History → label "Analiză încălzire" → last 7 days → Download data.', bills: 'Bills', billSum: 'total of bills', billPaid: 'Paid in full', billAhead: 'Paid in advance – taken off the next bill', billDue: 'To pay', billIn: (n) => (n === 0 ? 'To pay – due today' : `To pay – due in ${n} day${n === 1 ? '' : 's'}`), billLate: (n) => `Overdue by ${n} day${n === 1 ? '' : 's'}`, billFrom: 'from', viewBill: 'View bill (PDF)', billTotal: (v) => `${v} to pay`, lastBill: 'Last bill', due: 'Due date', unpaid: 'Overdue',
    devOff: (n) => `${n} unavailable`, allOnline: (n) => `all ${n} online`,
    aDevOff: (x) => `${x} unavailable`, aDevsOff: (n, x) => `${n} devices unavailable: ${x}`,
    aOverdue: (w, s) => `${w} bill is overdue · ${s}`, aDue: (w, d, s) => `${w} bill due ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`} · ${s}`,
    aBattery: (x) => `Battery ${x} %`, aPuffer: (x) => `Buffer tank cold: ${x}°`, aRunning: (n, d) => `${n} · on for ${d}`,
    days: (n) => `${n} days`, notConfigured: 'Casa is not set up',
    cnLitOn: 'On', rbTitle: 'Robot vacuum', rbSt: { cleaning: 'Cleaning', docked: 'Docked', returning: 'Returning', paused: 'Paused', idle: 'Idle', error: 'Error' },
    rbVal: { sleeping: 'standby', idle: 'standby', installed: 'installed', not_installed: 'missing', no_warning: 'ok', no_water: 'no water' },
    rbRoom: (r) => `in ${r}`, rbDone: 'done', rbCharging: 'charging', rbStart: 'Start', rbResume: 'Resume', rbPause: 'Pause', rbHome: 'Home', rbEmpty: 'Empty dust', rbRooms: 'Clean a room', rbSure: 'tap again', rbStation: 'Station', rbClean: 'Clean water', rbDirty: 'Dirty water', rbBag: 'Dust bag', rbBase: 'Wash base', rbLow: 'Water level', rbCons: 'Consumables', rbMain: 'Main brush', rbSide: 'Side brush', rbFilter: 'Filter', rbSensor: 'Sensors', rbWheel: 'Wheel', rbMop: 'Mop', rbMap: 'Map', rbSent: 'Command sent.', rbFail: (x) => `Could not: ${x}`,
    carDef: 'Car', atHome: 'home', away: 'away', offline: 'offline', lastSeen: (h) => `last update ${h}`,
    target: (x) => `target ${x} %`, ev: 'Electric', fuel: 'Fuel', locked: 'Locked', unlocked: 'Unlocked', doorsShut: 'Doors closed', doorOpen: 'Door open',
    chargingKw: (x) => `Charging · ${x}`, notCharging: 'Not charging', online: 'Connected', tyres: 'Tyres', fl: 'Front L', fr: 'Front R', rl: 'Rear L', rr: 'Rear R',
    odo: 'Odometer', cons: 'Consumption', outside: 'Outside',
    aTyre: (w, x) => `Low tyre pressure: ${w} ${x} bar`, aTyreLeak: (w) => `Tyre leak: ${w}`, aUnlocked: (n) => `${n} is unlocked`, aCarLow: (n, x) => `${n} is at ${x} % and not charging`,
    climate: 'Climate', climOn: 'On', climOff: 'Off', turnOn: 'Turn on', turnOff: 'Turn off', preheat: 'Pre-heat', preheatArm: 'Tap again to start',
    preheatHint: 'climate, driver seat and wheel', seats: 'Seats and wheel', drvHeat: 'Driver · heating', drvVent: 'Driver · ventilation', psgHeat: 'Passenger · heating', psgVent: 'Passenger · ventilation',
    inside: 'inside', wheel: 'Wheel · heating', lockTitle: 'Lock', tailTitle: 'Tailgate', tOpen: 'Open', tClosed: 'Closed', tOpening: 'Opening…', tClosing: 'Closing…', tDoOpen: 'Open', tArm: 'Tap again to open', tDoClose: 'Close', tStop: 'Stop', doLock: 'Lock', lkArm: 'Tap again', doUnlock: 'Unlock', sent: 'Sent, waiting for the car…', noConfirm: 'No confirmation within a minute. Check the BYD app; the car may have no signal.', cmdErr: (e) => `Command failed: ${e}`, lvOff: 'Off',
    programs: 'Wilo programs', weekdays: 'Mon–Fri', daily: 'Daily', thDiff: 'Difference from set', thAbove: (x) => `+${x} °C above`, thBelow: (x) => `${x} °C below`, thOk: 'at the set temperature', thHum: 'Humidity', thToday: 'Heat demand today', thStarts: (n) => (n === 1 ? '1 start' : `${n} starts`), th24: 'Last 24 hours', thTodayCh: 'Today, since 00:00', thRoom: 'room', thSetL: 'set', thHeatL: 'asks for heat', thMore: 'Details in Home Assistant', thSending: 'sending…', pRunning: 'Running', pSkipped: 'Skipped – not needed', pEarly: 'Stopped early', pEnabled: 'Enabled', pDisabled: 'Disabled',
    tapToEdit: 'Tap to change the programs', start: 'Start', end: 'End', done: 'Done',
    runningNow: (n) => `running: ${n}`, skippedNow: (n) => `skipped now: ${n} (house is warm)`, nextAt: (n, d, h) => `next: ${n}, ${d} at ${h}`, noneEnabled: 'no program enabled',
    todayW: 'today', tomorrowW: 'tomorrow', badTime: 'Write the time as 05:45 (00:00 to 23:59).', sameTime: 'Start and end cannot be the same time.', saveErr: (e) => `Could not save: ${e}`,
    wx: { 'clear-night': 'Clear', cloudy: 'Cloudy', fog: 'Fog', hail: 'Hail', lightning: 'Thunderstorm', 'lightning-rainy': 'Thunderstorm', partlycloudy: 'Partly cloudy',
      pouring: 'Heavy rain', rainy: 'Rain', snowy: 'Snow', 'snowy-rainy': 'Sleet', sunny: 'Sunny', windy: 'Windy', 'windy-variant': 'Windy', exceptional: 'Extreme weather' },
    action: { heating: 'Heating', idle: 'Idle', off: 'Off', cooling: 'Cooling', fan: 'Fan', drying: 'Drying' },
    mode: { heat: 'Heat', off: 'Off', auto: 'Auto', cool: 'Cool', heat_cool: 'Auto', fan_only: 'Fan only', dry: 'Dry' },
  },
};
// phone menu: one button per card, in this order; the card opens right under its button
const MNAV = [['flow', 'bolt', 'energyNow'], ['bill', 'bill', 'bill'], ['heat', 'thermo', 'thermostats'], ['room', 'flame', 'boilerRoom'], ['hp', 'hp', 'hpTitle'],
  ['prog', 'clock', 'programs'], ['lit', 'bulb', 'lights'], ['acs', 'ac', 'acTitle'], ['dhm', 'drop', 'dhTitle'], ['cns', 'dryer', 'cnsTitle'], ['car', 'car', 'carDef'], ['rob', 'robot', 'rbTitle'], ['dev', 'dev', 'devices'], ['gr', 'chart', 'charts'], ['bal', 'bill', 'balance']];
const tr = (k, ...a) => { const v = T[L][k] ?? T.ro[k] ?? k; return typeof v === 'function' ? v(...a) : v; };

const P = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.8 9.5V20h12.4V9.5"/><path d="M10 20v-5.5h4V20"/>',
  bat: '<rect x="6.5" y="4.5" width="11" height="16" rx="2.2"/><path d="M10 2.8h4"/><path d="M9.2 14.5h5.6M9.2 11h5.6" />',
  inv: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 11.5h7"/><path d="m11 14.5-1.5 2.5h3l-1.5 2.5"/>',
  grid: '<path d="M12 2.5 7 21.5M12 2.5l5 19M5 8h14M6 13h12M8.5 21.5h7"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.5-6-5.8 0-3.4 2.6-5 3.4-8.2.9 1.6 1.9 2.4 2.9 2.7-.2-2.4.6-5 2.6-6.7.2 3.3 3.1 5.4 3.1 9.9C18 18.4 15.6 21 12 21Z"/>',
  pump: '<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5v7.5l5.3 5.3M12 12l-5.3 5.3"/>',
  boiler: '<rect x="5.5" y="3" width="13" height="18" rx="2.5"/><path d="M9 17h6"/><circle cx="12" cy="10" r="3"/>',
  hp: '<rect x="3" y="5" width="18" height="12" rx="2.2"/><circle cx="9" cy="11" r="3.3"/><path d="M15 9h3M15 12h3M7 20h10"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z"/>',
  ac: '<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M7 10h10M8 17c0 1.5-1 2-1 3M12 17v3M16 17c0 1.5 1 2 1 3"/>',
  chart: '<path d="M4 19h16M5 15l4-5 4 3 6-7"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>',
  dev: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>',
  bill: '<path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2v-19Z"/><path d="M9 7.5h6M9 11h6M9 14.5h4"/>',
  dryer: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="M8 6h.01M11 6h.01"/>',
  drop: '<path d="M12 3.5c3.2 4 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.8-6.6 6-10.6z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  robot: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M6 8.5h12"/>',
  car: '<path d="M4 16.5v-4l2-5h12l2 5v4"/><path d="M3 16.5h18v2.5H3z"/><circle cx="7.5" cy="16.5" r="1.6"/><circle cx="16.5" cy="16.5" r="1.6"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  thermo: '<path d="M10 14.2V5a2 2 0 1 1 4 0v9.2a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/>',
  cloud: '<path d="M7 18.5h10.5a3.8 3.8 0 0 0 .4-7.6A5.6 5.6 0 0 0 7.2 9.4 4.6 4.6 0 0 0 7 18.5Z"/>',
  rain: '<path d="M7 15.5h10.5a3.8 3.8 0 0 0 .4-7.6A5.6 5.6 0 0 0 7.2 6.4 4.6 4.6 0 0 0 7 15.5Z"/><path d="M9 18.5l-1 2.5M13 18.5l-1 2.5M17 18.5l-1 2.5"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
};
const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[k] || P.dev}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fmt = (v, d = 0) => (isNum(v) ? v.toLocaleString(LOC(), { minimumFractionDigits: d, maximumFractionDigits: d }) : '–');
const fmtW = (w) => (!isNum(w) ? '–' : Math.abs(w) >= 1000 ? `${fmt(w / 1000, Math.abs(w) >= 10000 ? 1 : 2)} kW` : `${fmt(w)} W`);
const dur = (ms) => { if (!isNum(ms)) return ''; const m = Math.round(ms / 60000); if (m < 60) return `${m} min`; const h = Math.floor(m / 60), r = m % 60; return h >= 48 ? tr('days', Math.round(h / 24)) : r ? `${h} h ${r} min` : `${h} h`; };
const money = (t) => { let c = String(t ?? '').replace(/[^\d,.-]/g, ''); if (c.includes(',')) c = c.replace(/\./g, '').replace(',', '.'); const v = parseFloat(c); return isNum(v) ? v : NaN; };
const pdate = (v) => {                                                // "2026-12-17", "30-11-2026", "30.11.2026", "30/11/2026" -> local midnight
  const t = String(v ?? '').trim(); let m;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t))) return new Date(+m[1], m[2] - 1, +m[3]);
  if ((m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})/.exec(t))) return new Date(+m[3], m[2] - 1, +m[1]);
  return null;
};
const dfmt = (d) => (d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : '–');
const lei = (v) => (isNum(v) ? `${fmt(v, 2)} lei` : '–');
const WX = { 'clear-night': 'moon', cloudy: 'cloud', fog: 'cloud', hail: 'rain', lightning: 'rain', 'lightning-rainy': 'rain', partlycloudy: 'cloud',
  pouring: 'rain', rainy: 'rain', snowy: 'snow', 'snowy-rainy': 'snow', sunny: 'sun', windy: 'cloud', 'windy-variant': 'cloud', exceptional: 'cloud' };

class CasaPanel extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  set panel(p) { const c = (p && p.config) || {}; if (c === this._cfg) return; this._cfg = c; if (this._hass) this._render(); }
  set narrow(n) { this.toggleAttribute('narrow', !!n); }
  set hass(h) {
    const first = !this._hass; this._hass = h;
    if (first) {
      let saved = null; try { saved = localStorage.getItem('casa_lang'); } catch (e) { /* storage off */ }
      L = saved === 'ro' || saved === 'en' ? saved : /^ro/i.test(h.language || (h.locale && h.locale.language) || 'ro') ? 'ro' : 'en';
    }
    const dark = h.themes && typeof h.themes.darkMode === 'boolean' ? h.themes.darkMode : !matchMedia('(prefers-color-scheme: light)').matches;
    this.toggleAttribute('light', !dark);
    if (first || !this._built) this._render(); else this._update();
    if (first) this._loadHist();
    this._subFc();
  }
  connectedCallback() {
    this._onRs = () => { clearTimeout(this._rsT); this._rsT = setTimeout(() => this._layout(), 300); };
    window.addEventListener('resize', this._onRs);
    // three columns when the panel itself (without Home Assistant's sidebar) is wide enough
    this._ro = new ResizeObserver(() => { const n = this.offsetWidth, w = n >= 1360; this.toggleAttribute('mid', w && n < 1560); if (w !== this.hasAttribute('wide')) { this.toggleAttribute('wide', w); if (this._built) this._mnav(); } }); this._ro.observe(this);
    this._clock = setInterval(() => this._time(), 15000);
    this._histT = setInterval(() => this._loadHist(), 300000);     // history: every 5 minutes
  }
  disconnectedCallback() {
    clearInterval(this._clock); clearInterval(this._histT); this._ro?.disconnect(); window.removeEventListener('resize', this._onRs);
    if (this._fcUnsub) { this._fcUnsub.then((u) => u && u()).catch(() => {}); this._fcUnsub = null; }
  }

  /* ---------- history (last 24 h): runtimes, the buffer tank chart, thermostat lines */
  async _loadHist() {
    if (!this._hass || !this._hass.callWS || this._histBusy) return;
    this._histBusy = true;
    const end = new Date(), out = await this._fetchHist(new Date(end.getTime() - 864e5), end);
    this._histBusy = false; this._hist = out; this._update(); this._charts();
  }
  /* yesterday 00:00 – 24:00, for the charts only (fetched when asked, again after midnight) */
  async _loadYesterday() {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const key = d0.toDateString();
    if (this._histYKey === key || this._histYBusy) return;
    this._histYBusy = true;
    this._histY = await this._fetchHist(new Date(d0.getTime() - 864e5), d0); this._histYKey = key; this._histYBusy = false;
    this._charts();
  }
  async _fetchHist(start, end) {
    const c = this._cfg, h = c.heating || {};
    const base = { type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString(), significant_changes_only: false };
    const e = c.energy || {};
    const simple = [...new Set([h.puffer, h.acm, ...(h.equipment || []).map((x) => x.entity), e.pv, e.pv1, e.pv2, e.load, e.grid, e.battery, e.soc, e.grid_v,
      ...(c.thermostats || []).map((t) => t.heat), ...(h.equipment || []).map((x) => x.power), ...(h.equipment || []).map((x) => x.reason), ...(c.ac || []).map((x) => x.power), ...(c.loads || []).map((x) => x.power)].filter(Boolean))];
    const clim = (c.thermostats || []).map((t) => t.entity).filter(Boolean);
    const out = {};
    try {
      if (simple.length) Object.assign(out, await this._hass.callWS({ ...base, entity_ids: simple, minimal_response: true, no_attributes: true }) || {});
      if (clim.length) Object.assign(out, await this._hass.callWS({ ...base, entity_ids: clim }) || {});   // climate: the temperature is an attribute
    } catch (e) { console.warn('Casa: history', e); }
    /* drop impossible readings (a sensor that drops out reports -273 °C for a moment) so they don't wreck the charts */
    const tmp = new Set([h.puffer, h.acm, ...Object.keys(out).filter((id) => /temp/i.test(id))].filter(Boolean));
    const bad = (v) => v !== null && v !== undefined && v !== '' && isFinite(+v) && +v <= -100;
    Object.keys(out).forEach((id) => { if (Array.isArray(out[id])) out[id] = out[id].filter((x) => !(x && (bad(x.s) && tmp.has(id) || (x.a && bad(x.a.current_temperature))))); });
    return out;
  }
  /* [[ms, state, attributes]] of an entity, oldest first, ending with the live state */
  rows(id) {
    const r = ((this._hist || {})[id] || []).map((x) => [1000 * (x.lu ?? x.lc ?? 0), x.s, x.a]).filter((x) => x[0] > 0);
    const live = this.st(id);
    if (live) { const t = Date.parse(live.last_changed || live.last_updated || 0); if (!r.length || t > r[r.length - 1][0] || r[r.length - 1][1] !== live.state) r.push([Math.max(t, r.length ? r[r.length - 1][0] : t), live.state, live.attributes]); }
    return r;
  }
  /* milliseconds an entity was "on" since midnight */
  onToday(id) {
    const r = this.rows(id), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const now = Date.now(); let ms = 0;
    r.forEach(([t, st], i) => { const a = Math.max(t, d0.getTime()), b = i + 1 < r.length ? r[i + 1][0] : now; if (st === 'on' && b > a) ms += b - a; });
    return this._hist ? ms : NaN;
  }
  series(id, pick) {
    const t0 = Date.now() - 864e5;
    return this.rows(id).map(([t, st, a]) => [Math.max(t, t0), pick(st, a)]).filter((p) => isNum(p[1]));
  }
  /* svg path of a series in a W x H box (time on x from 24 h ago to now) */
  path(pts, W, H, lo, hi, area) {
    if (pts.length < 2) return '';
    const t0 = Date.now() - 864e5, X = (t) => ((t - t0) / 864e5 * W).toFixed(1), Y = (v) => (H - (v - lo) / ((hi - lo) || 1) * H).toFixed(1);
    let d = ''; pts.forEach(([t, v], i) => { d += (i ? `H${X(t)}V${Y(v)}` : `M${X(t)} ${Y(v)}`); });   // steps: a value holds until the next one
    d += `H${W}`;
    return area ? `${d}V${H}H${X(pts[0][0])}Z` : d;
  }

  /* ---------- charts (last 24 h). Each chart: series of [ms, value] on a 2-minute grid, drawn in a 600-wide
     SVG stretched to the box; labels and the touch / mouse tooltip are HTML on top. */
  /* the charts' window: today 00:00 → now, or yesterday 00:00 → 24:00 */
  gRange() {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const m = d0.getTime();
    return this._gDay === 'y' ? [m - 864e5, m] : [m, Math.max(m + 6e4, Date.now())];
  }
  grows(id) {
    if (this._gDay !== 'y') return this.rows(id);
    return ((this._histY || {})[id] || []).map((x) => [1000 * (x.lu ?? x.lc ?? 0), x.s, x.a]).filter((x) => x[0] > 0);
  }
  gseries(id, pick) {
    const [t0, t1] = this.gRange();
    const pts = this.grows(id).filter((p) => p[0] < t1).map(([t, st, a]) => [Math.max(t, t0), pick(st, a)]).filter((p) => isNum(p[1]));
    return pts.filter((p, i) => i + 1 >= pts.length || pts[i + 1][0] > t0);   // only the last value before the window
  }
  grid24(id, conv, mean) {
    const r = this.grows(id); if (!r.length) return [];
    const [t0, now] = this.gRange(), B = 12e4, n = Math.ceil((now - t0) / B), out = [];
    let k = 0, last = NaN;
    while (k < r.length && r[k][0] <= t0) { const v = conv(r[k][1]); if (isNum(v)) last = v; k++; }
    for (let b = 0; b < n; b++) {
      const a = t0 + b * B, z = Math.min(now, a + B); let sum = 0, cnt = 0, w = 0;
      while (k < r.length && r[k][0] < z) { const v = conv(r[k][1]); if (isNum(v)) { if (mean) { sum += v; cnt++; } last = v; } k++; }
      w = mean && cnt ? sum / cnt : last;
      if (isNum(w)) out.push([a + B / 2, w]);
    }
    return out;
  }
  unitK(id) { const u = (this.st(id)?.attributes?.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? 1000 : u === 'mw' ? 1e6 : 1; }
  bands(id, isOn) {
    const r = this.grows(id), [t0, t1] = this.gRange(), out = [];
    r.forEach(([t, st, a], i) => {
      const b = Math.min(t1, i + 1 < r.length ? r[i + 1][0] : t1); if (!(b > t0 && t < t1 && isOn(st, a))) return;
      const a0 = Math.max(t, t0), last = out[out.length - 1];
      if (last && a0 - last[1] < 6e4) last[1] = b; else out.push([a0, b]);   // one band while it stays on
    });
    return out;
  }
  /* the fixed (clock) programs as bands over the chart window, from their current hours (weekday rule included) */
  progBands() {
    const list = ((this._cfg.heating || {}).programs) || [], [t0, t1] = this.gRange(), raw = [];
    const d0 = new Date(t0); d0.setHours(0, 0, 0, 0);
    list.forEach((p) => {
      const x = this.progState(p); if (!x.on || x.s === null || x.e === null || x.s === x.e) return;
      for (let dd = -1; dd <= 1; dd++) {                       // the day before covers programs that run past midnight
        const d = new Date(d0); d.setDate(d.getDate() + dd);
        if (p.weekdays && (d.getDay() === 0 || d.getDay() === 6)) continue;
        let a = d.getTime() + x.s * 6e4, b = d.getTime() + x.e * 6e4; if (b <= a) b += 864e5;
        a = Math.max(a, t0); b = Math.min(b, t1); if (b > a) raw.push([a, b]);
      }
    });
    raw.sort((x, y) => x[0] - y[0]);
    return raw.reduce((o, r) => { const l = o[o.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else o.push(r); return o; }, []);
  }
  /* program windows split into the time the program really ran and the time it was skipped or stopped early.
     "Ran" = the Wilo pump was on inside the window and its reason did not say it ran for a thermostat's demand.
     Without the pump's history the whole window counts as ran. */
  progSplit() {
    const win = this.progBands(), c = this._cfg, eqs = ((c.heating || {}).equipment || []);
    const eq = eqs.find((x) => /wilo/i.test(`${x.entity} ${x.name || ''}`)) || eqs.find((x) => x.reason && this.grows(x.reason).some((q) => /program/i.test(String(q[1]))));
    if (!eq || this.grows(eq.entity).length < 1) return { ran: win, skip: [] };
    const pump = this.bands(eq.entity, (st) => st === 'on');
    // while the pump's reason says "Cerere încălzire…" it runs for a thermostat, not for the program
    const dem = eq.reason ? this.bands(eq.reason, (st) => /^(pornit:\s*)?cerere/i.test(String(st))) : [];
    const minus = (list, cut) => list.reduce((o, [x, y]) => { let parts = [[x, y]];
      cut.forEach(([p, q]) => { parts = parts.reduce((n, [u, v]) => { if (q <= u || p >= v) n.push([u, v]); else { if (p > u) n.push([u, p]); if (q < v) n.push([q, v]); } return n; }, []); });
      return o.concat(parts); }, []);
    const inter = (A, B) => { const o = []; A.forEach(([x, y]) => B.forEach(([p, q]) => { const u = Math.max(x, p), v = Math.min(y, q); if (v > u) o.push([u, v]); })); return o; };
    const ran = minus(inter(win, pump), dem).filter(([x, y]) => y - x >= 6e4).sort((p, q) => p[0] - q[0]);
    return { ran, skip: minus(win, ran).filter(([x, y]) => y - x >= 6e4) };
  }
  /* two charts of today on the page itself (wide screens): energy and every room's temperature. They always show
     today, whatever day the charts window is on, and have keys of their own so the window can be open as well. */
  _today24(fn) { const d = this._gDay; this._gDay = 't'; try { return fn(); } finally { this._gDay = d; } }
  _dash() {
    const box = this.$('#dash'); if (!box || !this._hist) return;
    this._dd = {}; this._gOff = this._gOff || { en3: true };
    this._today24(() => {
      const c = this._cfg, e = this.e, W = (id) => (st) => parseFloat(st) * this.unitK(id), out = [];
      let pv = e.pv ? this.grid24(e.pv, W(e.pv), true) : [];
      if (!pv.length && (e.pv1 || e.pv2)) { const m = new Map();
        [e.pv1, e.pv2].filter(Boolean).forEach((id) => this.grid24(id, W(id), true).forEach(([t, v]) => m.set(t, (m.get(t) || 0) + v))); pv = [...m.entries()].sort((x, y) => x[0] - y[0]); }
      const load = e.load ? this.grid24(e.load, W(e.load), true) : [];
      if (load.length) {
        const M = (p) => new Map(p), P = M(pv), G = M(e.grid ? this.grid24(e.grid, W(e.grid), true) : []);
        const B = M(e.battery ? this.grid24(e.battery, (st) => parseFloat(st) * this.unitK(e.battery) * (e.battery_invert ? -1 : 1), true) : []);
        // every moment's consumption shared out: solar first, then what the battery gave, the rest from the grid
        // (without import it is only measuring noise, and it goes to the bigger of the other two)
        const a = [], b = [], g = [];
        load.forEach(([t, l]) => { const L0 = Math.max(0, l), p = Math.max(0, P.get(t) || 0), d = Math.max(0, -(B.get(t) || 0));
          let sP = Math.min(p, L0), sB = Math.min(d, L0 - sP), sG = L0 - sP - sB;
          if (sG > 0 && !((G.get(t) || 0) > 50) && G.size && p + d > 0) { if (p >= d) sP += sG; else sB += sG; sG = 0; }
          a.push([t, sP]); b.push([t, sB]); g.push([t, sG]); });
        const ser = [{ n: tr('gSolar'), c: 'var(--sun)', pts: a, stack: true }, (e.battery || e.soc) && { n: tr('gBat'), c: 'var(--bat)', pts: b, stack: true }, { n: tr('gGrid'), c: 'var(--grid)', pts: g, stack: true },
          pv.length && { n: tr('cProd'), c: 'color-mix(in srgb,var(--sun) 70%,var(--ink))', pts: pv }, e.soc && { n: tr('cLvl'), c: 'var(--ink)', pts: this.grid24(e.soc, (st) => parseFloat(st)), pct: true, dash: true }].filter((x) => x && x.pts.length);
        out.push({ k: 'den', title: tr('cSrc'), H: 210, unit: 'W', lo: 0, ser });
      }
      const col = ['var(--heat)', 'var(--grid)', 'var(--bat)', '#a78bfa', 'var(--th)', 'var(--sun)', 'var(--home)'];
      const th = (c.thermostats || []).map((t, i) => ({ n: String(t.name || this.st(t.entity)?.attributes?.friendly_name || t.entity).replace(/^(termostat|thermostat)\s+(\S)/i, (m, a, b) => b.toUpperCase()), c: col[i % col.length], pts: this.gseries(t.entity, (st, a) => parseFloat(a && a.current_temperature)) })).filter((x) => x.pts.length);
      if (th.length) out.push({ k: 'dth', title: tr('dTemps'), H: 210, unit: '°', step: true, ser: th });
      this._dd = Object.fromEntries(out.map((x) => [x.k, x]));
      box.innerHTML = out.map((x) => this._chartHtml(x)).join(''); box.hidden = !out.length;
    });
    this._gd = { ...(this._gd || {}), ...this._dd };
  }
  _charts() {
    this._dash();
    const box = this.$('#gcs'); if (!box || !this._hist) return;
    this.$$('[data-gday]').forEach((b) => b.classList.toggle('on', (b.dataset.gday === 'y') === (this._gDay === 'y')));
    if (this._gDay === 'y' && !this._histY) { box.innerHTML = `<p class="empty">${tr('loading')}</p>`; this._loadYesterday(); return; }
    if (this._gDay === 'y') this._loadYesterday();   // refreshes itself after midnight
    const c = this._cfg, e = c.energy || {}, h = c.heating || {}, W = (id) => (st) => parseFloat(st) * this.unitK(id), N = (st) => parseFloat(st);
    const C = { load: 'var(--home)', grid: 'var(--grid)', pv: 'var(--sun)', bat: 'var(--bat)', heat: 'var(--heat)', acm: 'var(--sun)', mut: 'var(--mut)', bad: 'var(--bad)' };
    const charts = [];
    // energy: load, grid (signed), solar (filled), battery (off by default)
    let pv = e.pv ? this.grid24(e.pv, W(e.pv), true) : [];
    if (!pv.length && (e.pv1 || e.pv2)) {
      const a = e.pv1 ? this.grid24(e.pv1, W(e.pv1), true) : [], b = e.pv2 ? this.grid24(e.pv2, W(e.pv2), true) : [], m = new Map();
      [...a, ...b].forEach(([t, v]) => m.set(t, (m.get(t) || 0) + v)); pv = [...m.entries()].sort((x, y) => x[0] - y[0]);
    }
    const en = [
      e.load && { n: tr('gCons'), c: C.load, pts: this.grid24(e.load, W(e.load), true) },
      e.grid && { n: tr('gGrid'), c: C.grid, pts: this.grid24(e.grid, W(e.grid), true) },
      pv.length && { n: tr('gSolar'), c: C.pv, pts: pv, area: true },
      e.battery && { n: tr('gBat'), c: C.bat, pts: this.grid24(e.battery, (st) => parseFloat(st) * this.unitK(e.battery) * (e.battery_invert ? -1 : 1), true), hide: true },
    ].filter((x) => x && x.pts.length);
    if (en.length) charts.push({ k: 'en', title: tr('gEnergy'), wide: true, H: 200, unit: 'W', zero: true, ser: en });
    if (e.soc) charts.push({ k: 'soc', title: tr('gSoc'), H: 120, unit: '%', lo: 0, hi: 100, ser: [{ n: tr('gBat'), c: C.bat, pts: this.grid24(e.soc, N), area: true }] });
    if (e.grid_v) charts.push({ k: 'v', title: tr('gVolt'), H: 120, unit: 'V', lines: [[253, C.bad, tr('gLimit')]], ser: [{ n: tr('gVolt'), c: C.grid, pts: this.grid24(e.grid_v, N, true) }] });
    // power of the metered equipment (heat pump, resistor, AC plugs …)
    const pcol = ['var(--heat)', 'var(--sun)', 'var(--grid)', 'var(--bat)', 'var(--home)', 'var(--prg)'];
    const dv = [...(h.equipment || []), ...(c.ac || []), ...(c.loads || [])].filter((x) => x.power)
      .map((x, i) => ({ n: x.name || this.st(x.power)?.attributes?.friendly_name || x.power, c: pcol[i % pcol.length], pts: this.grid24(x.power, W(x.power), true) }))
      .filter((x) => x.pts.length);
    if (dv.length) charts.push({ k: 'dv', title: tr('gDevs'), wide: true, H: 160, unit: 'W', lo: 0, ser: dv });
    // tanks + when the equipment ran
    const tk = [h.puffer && { n: tr('puffer'), c: C.heat, pts: this.grid24(h.puffer, N) }, h.acm && { n: tr('acm'), c: C.acm, pts: this.grid24(h.acm, N) }].filter((x) => x && x.pts.length);
    if (tk.length) charts.push({ k: 'tk', title: tr('gTanks'), wide: true, H: 150, unit: '°', ser: tk,
      tl: [...(h.equipment || []).map((x, i) => ({ n: x.name, c: ['var(--grid)', 'var(--heat)', 'var(--bat)', 'var(--sun)'][i % 4], b: this.bands(x.entity, (st) => st === 'on') })),
        ...((h.programs || []).length ? [(() => { const ps = this.progSplit(); return { n: tr('gProg'), c: 'var(--prg)', b: ps.ran, h: ps.skip }; })()] : []),
        // thermostats: when each zone asked for heat (its relay entity, or the climate's hvac_action)
        ...(c.thermostats || []).map((t) => ({ n: t.name || this.st(t.entity)?.attributes?.friendly_name || t.entity, c: 'var(--th)', th: true,
          b: t.heat ? this.bands(t.heat, (st) => /^(on|true|1|pornit|heating|da|yes)$/i.test(st)) : this.bands(t.entity, (st, a) => a && a.hvac_action === 'heating') }))] });
    // every thermostat: temperature, set point (dashed) and the hours it heated (shaded)
    (c.thermostats || []).forEach((t, i) => {
      const temp = this.gseries(t.entity, (st, a) => parseFloat(a && a.current_temperature)), set = this.gseries(t.entity, (st, a) => (st === 'off' ? NaN : parseFloat(a && a.temperature)));
      const heatOn = t.heat ? this.bands(t.heat, (st) => /^(on|true|1|pornit|heating|da|yes)$/i.test(st)) : this.bands(t.entity, (st, a) => a && a.hvac_action === 'heating');
      if (!temp.length) return;
      charts.push({ k: 'th' + i, title: t.name || this.st(t.entity)?.attributes?.friendly_name || t.entity, H: 110, unit: '°', step: true, band: heatOn,
        ser: [{ n: tr('gTemp'), c: C.heat, pts: temp }, set.length && { n: tr('gSet'), c: C.mut, pts: set, dash: true }].filter(Boolean) });
    });
    this._gd = { ...Object.fromEntries(charts.map((x) => [x.k, x])), ...(this._dd || {}) };
    this._gOff = this._gOff || { en3: true };
    box.innerHTML = charts.length ? charts.map((x) => this._chartHtml(x)).join('') : `<p class="empty">${tr('noHistory')}</p>`;
  }
  _chartHtml(g) {
    const W = 600, H = g.H, [t0, t1] = this.gRange(), X = (t) => ((t - t0) / (t1 - t0)) * W;
    const vis = g.ser.filter((x, i) => !this._gOff[g.k + i] && !(this._gOff[g.k + i] === undefined && x.hide));
    g.ser.forEach((x, i) => { if (this._gOff[g.k + i] === undefined && x.hide) this._gOff[g.k + i] = true; });
    const cum = new Map();   // running top of the stacked areas, by time
    const stk = new Map(vis.filter((x) => x.stack).map((x) => [x, x.pts.map(([t, v]) => { const a = cum.get(t) || 0; cum.set(t, a + v); return [t, a, a + v]; })]));
    const vals = vis.filter((x) => !x.pct).flatMap((x) => (x.stack ? stk.get(x).map((p) => p[2]) : x.pts.map((p) => p[1]))).concat((g.lines || []).map((l) => l[0]));
    let lo = g.lo ?? Math.min(...vals), hi = g.hi ?? Math.max(...vals);
    if (g.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    if (!isFinite(lo) || !isFinite(hi)) { lo = 0; hi = 1; }
    if (g.lo == null && g.hi == null) { const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad; }
    const raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw || 1))), step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= raw) || raw;
    if (g.lo == null) lo = Math.floor(lo / step) * step; if (g.hi == null) hi = Math.ceil(hi / step) * step;
    const Y = (v) => H - ((v - lo) / ((hi - lo) || 1)) * H;
    g.geo = { lo, hi, H, t0, t1 };
    const yl = (v) => g.unit === 'W' ? (Math.abs(v) >= 1000 ? `${fmt(v / 1000, Math.abs(v) % 1000 ? 1 : 0)}k` : fmt(v)) : `${fmt(v, step < 1 ? 1 : 0)}${g.unit === '%' ? '' : g.unit === '°' ? '°' : ''}`;
    let grid = '', ylab = '';
    for (let v = lo; v <= hi + step / 2; v += step) { const y = Y(v); grid += `<line class="gg" x1="0" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`; ylab += `<span class="gy" style="top:${(y / H * 100).toFixed(2)}%">${yl(v)}</span>`; }
    if (g.zero && lo < 0) grid += `<line class="gz" x1="0" x2="${W}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}"/>`;
    (g.lines || []).forEach(([v, col]) => { grid += `<line class="gs d" style="--c:${col}" x1="0" x2="${W}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/>`; });
    const bands = (g.band || []).map(([a, b]) => `<rect class="gband" x="${X(a).toFixed(1)}" y="0" width="${Math.max(1, X(b) - X(a)).toFixed(1)}" height="${H}"/>`).join('');
    const path = (pts, step) => pts.map(([t, v], i) => (i ? (step ? `H${X(t).toFixed(1)}V${Y(v).toFixed(1)}` : `L${X(t).toFixed(1)} ${Y(v).toFixed(1)}`) : `M${X(t).toFixed(1)} ${Y(v).toFixed(1)}`)).join('') + (step ? `H${W}` : '');
    const lines = vis.map((x) => {
      if (x.pts.length < 2) return '';
      if (x.stack) { const q = stk.get(x), pt = ([t], y) => `${X(t).toFixed(1)} ${Y(y).toFixed(1)}`;
        return `<path class="gk" style="--c:${x.c}" d="M${q.map((p) => pt(p, p[2])).join('L')}L${q.slice().reverse().map((p) => pt(p, p[1])).join('L')}Z"/>`; }
      if (x.pct) return `<path class="gs d" style="--c:${x.c}" d="M${x.pts.map(([t, v]) => `${X(t).toFixed(1)} ${(H - v / 100 * H).toFixed(1)}`).join('L')}"/>`;
      const d = path(x.pts, g.step), base = Y(Math.max(lo, Math.min(hi, 0)));
      const area = x.area ? `<path class="ga" style="--c:${x.c}" d="${d}V${base.toFixed(1)}H${X(x.pts[0][0]).toFixed(1)}Z"/>` : '';
      return `${area}<path class="gs ${x.dash ? 'd' : ''}" style="--c:${x.c}" d="${d}"/>`;
    }).join('');
    if (vis.some((x) => x.pct)) ylab += [0, 50, 100].map((v) => `<span class="gy r" style="top:${100 - v}%">${v}%</span>`).join('');
    // x labels on the clock, from 00:00; the step grows with the window (early in the morning it is short)
    const span = t1 - t0, stepH = span <= 3 * 36e5 ? 0.5 : span <= 6 * 36e5 ? 1 : span <= 12 * 36e5 ? 2 : 3, st = stepH * 36e5;
    const hm = (t) => { const nd = new Date(t); return `${String(nd.getHours()).padStart(2, '0')}:${String(nd.getMinutes()).padStart(2, '0')}`; };
    let xl = ''; for (let t = t0; t < t1 - st * 0.55; t += st) xl += `<span class="gx" style="left:${(X(t) / W * 100).toFixed(2)}%">${hm(t)}</span>`;
    xl += `<span class="gx e" style="left:100%">${this._gDay === 'y' ? '24:00' : tr('now')}</span>`;
    const leg = g.ser.map((x, i) => `<button class="${this._gOff[g.k + i] ? 'off' : ''}" style="--c:${x.c}" data-gs="${g.k}|${i}"><i></i>${esc(x.n)}</button>`).join('')
      + (g.band && g.band.length ? `<button style="--c:color-mix(in srgb,var(--heat) 35%,transparent)" disabled><i></i>${tr('gHeatOn')}</button>` : '');
    const tl = g.tl && g.tl.length ? `<div class="gtl" data-tl="${g.k}"><p class="tlc" hidden></p><p class="tlt" hidden></p>${g.tl.map((r) => `<div class="${r.th ? 'tz' : ''}"><em>${esc(r.n)}</em>${r.b.map(([a, b]) => `<span style="--c:${r.c};left:${(X(a) / W * 100).toFixed(2)}%;width:${Math.max(0.3, (X(b) - X(a)) / W * 100).toFixed(2)}%"></span>`).join('')}${(r.h || []).map(([a, b]) => `<span class="hz" style="--c:${r.c};left:${(X(a) / W * 100).toFixed(2)}%;width:${Math.max(0.3, (X(b) - X(a)) / W * 100).toFixed(2)}%"></span>`).join('')}</div>`).join('')}</div>` : '';
    return `<div class="gc ${g.wide ? 'wide' : ''}" data-gc="${g.k}"><div class="gh"><b>${esc(g.title)}</b><span class="gl">${leg}</span></div>
      <div class="gb" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${bands}${grid}${lines}</svg>${ylab}${xl}
      <div class="cur" hidden></div><div class="tip" hidden></div><div class="hit" data-hit="${g.k}"></div></div>${tl}</div>`;
  }
  _tip(ev, k, leave) {
    const g = this._gd && this._gd[k], el = ev.target.closest('.gb'); if (!g || !el) return;
    const cur = el.querySelector('.cur'), tip = el.querySelector('.tip');
    if (leave) { cur.hidden = true; tip.hidden = true; return; }
    const r = el.getBoundingClientRect(), f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), t = g.geo.t0 + f * (g.geo.t1 - g.geo.t0);
    const at = (pts) => { let v = NaN; for (const p of pts) { if (p[0] - 6e4 > t) break; v = p[1]; } return v; };
    const fv = (v) => !isNum(v) ? '–' : g.unit === 'W' ? (Math.abs(v) >= 1000 ? `${fmt(v / 1000, 2)} kW` : `${fmt(v)} W`) : g.unit === '%' ? `${fmt(v)} %` : g.unit === 'V' ? `${fmt(v, 1)} V` : `${fmt(v, 1)}°`;
    const rows = g.ser.map((x, i) => this._gOff[g.k + i] ? '' : `<div style="--c:${x.c}"><i></i>${esc(x.n)}<b class="num">${x.pct ? `${fmt(at(x.pts))} %` : fv(at(x.pts))}</b></div>`).join('');
    const tm = new Date(t);
    tip.innerHTML = `<div class="tt">${String(tm.getHours()).padStart(2, '0')}:${String(tm.getMinutes()).padStart(2, '0')}</div>${rows}`;
    cur.hidden = false; tip.hidden = false; cur.style.left = `${f * 100}%`;
    const w = tip.offsetWidth; tip.style.left = `${Math.min(r.width - w, Math.max(0, f * r.width + (f > 0.5 ? -w - 10 : 10)))}px`;
  }
  /* hover on the timeline rows: a cursor line, the time and which rows were on at that moment */
  _tlTip(ev, box, leave) {
    const g = this._gd && this._gd[box.dataset.tl]; if (!g) return;
    const cur = box.querySelector('.tlc'), tip = box.querySelector('.tlt');
    if (leave) { if (!(ev.relatedTarget && box.contains(ev.relatedTarget))) { cur.hidden = true; tip.hidden = true; } return; }
    const r = box.getBoundingClientRect(), f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), t = g.geo.t0 + f * (g.geo.t1 - g.geo.t0);
    const tm = new Date(t), on = g.tl.filter((x) => x.b.some(([a, b]) => t >= a && t < b));
    tip.innerHTML = `<b class="num">${String(tm.getHours()).padStart(2, '0')}:${String(tm.getMinutes()).padStart(2, '0')}</b>`
      + (on.length ? on.map((x) => `<i style="--c:${x.c}">${esc(x.n)}</i>`).join('') : `<i class="no">${tr('tlNone')}</i>`);
    cur.hidden = false; tip.hidden = false; cur.style.left = `${f * 100}%`;
    const w = tip.offsetWidth; tip.style.left = `${Math.min(r.width - w, Math.max(0, f * r.width + (f > 0.5 ? -w - 10 : 10)))}px`;
  }
  /* ---------- weather forecast (daily), pushed by Home Assistant */
  _subFc() {
    const id = this._cfg && this._cfg.weather, conn = this._hass && this._hass.connection;
    if (!id || !conn || !conn.subscribeMessage || this._fcUnsub) return;
    this._fcUnsub = conn.subscribeMessage((ev) => { this._fc = (ev && ev.forecast) || []; this._update(); },
      { type: 'weather/subscribe_forecast', forecast_type: 'daily', entity_id: id });
    this._fcUnsub.catch((e) => { console.warn('Casa: forecast', e); });
  }

  /* ---------- values */
  st(id) { const s = id && this._hass && this._hass.states[id]; return s || null; }
  ok(id) { const s = this.st(id); return s && s.state !== 'unavailable' && s.state !== 'unknown' ? s : null; }
  num(id) { const s = this.ok(id); const v = s ? parseFloat(s.state) : NaN; return isNum(v) ? v : NaN; }
  /* power in W whatever the sensor's unit */
  pw(id) { const v = this.num(id), u = (this.st(id)?.attributes?.unit_of_measurement || '').toLowerCase(); return u === 'kw' ? v * 1000 : u === 'mw' ? v * 1e6 : v; }
  get e() { return this._cfg.energy || {}; }
  /* share of the incoming power that is the house's own: panels and battery against the grid. Not "1 - import / load":
     inverter losses and battery charging made that read 0 % while the panels were producing. */
  own(v) {
    if (!isNum(v.grid)) return NaN;
    const mine = Math.max(0, v.pv || 0) + Math.max(0, -(v.bat || 0)), all = mine + Math.max(0, v.grid);
    return all > 0 ? 100 * mine / all : NaN;
  }
  live() {
    const e = this.e;
    const pv = e.pv ? this.pw(e.pv) : (isNum(this.pw(e.pv1)) || isNum(this.pw(e.pv2)) ? (this.pw(e.pv1) || 0) + (this.pw(e.pv2) || 0) : NaN);
    let bat = this.pw(e.battery); if (e.battery_invert) bat = -bat;     // + charging
    return { pv, pv1: this.pw(e.pv1), pv2: this.pw(e.pv2), load: this.pw(e.load), bat, soc: this.num(e.soc), grid: this.pw(e.grid), gv: this.num(e.grid_v) };
  }
  more(id) { if (id) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true })); }
  $(s) { return this.shadowRoot.querySelector(s); }
  $$(s) { return [...this.shadowRoot.querySelectorAll(s)]; }
  /* write html only when it changed. Compared with the last html written, not with innerHTML: the browser re-serialises
     innerHTML (svg tags, attribute quoting), so that comparison was never equal and the element was rebuilt on every
     state change, which swallowed taps on phones (the button under the finger was replaced before the click). */
  put(el, html) { if (el && el._h !== html) { el._h = html; el.innerHTML = html; } }
  set(id, html) { this.put(this.$('#' + id), html); }

  /* ---------- skeleton (built once; _update only changes values, so the page never jumps) */
  _render() {
    const c = this._cfg, ths = c.thermostats || [], h = c.heating || {}, eq = h.equipment || [];
    this._balDrawn = null;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
      ${c.image ? `<div class="bgw" aria-hidden="true"><div class="bgp"><img src="${esc(c.image)}" alt=""></div></div>` : ''}
      <div class="wrap ${c.image ? 'ph' : ''}">
        <div class="head"><header class="hero">${c.image ? `<img src="${esc(c.image)}" alt="">` : ''}
          <div class="top"><button class="menu" id="menu" aria-label="${tr('menu')}">${ic('menu')}</button>
            <div class="title"><h1>${esc(c.title || tr('home'))}</h1><p id="date"></p></div>
          </div>
        </header>
          ${c.weather ? `<button class="wx" id="wx" aria-haspopup="dialog"></button>` : ''}
        </div>
        ${this._fxHtml()}
        <aside class="als" aria-label="${tr('alTitle')}"><h3>${tr('alTitle')}</h3><div class="alerts" id="alerts"></div><p class="alok">${tr('alNone')}</p><div class="upc" id="upc"></div></aside>
        <div class="grid">
          <div class="mts"><button class="mb now sel" data-mb=""><span class="mh">${tr('navNow')}<i>${ic('home')}</i></span><b class="num" id="nw_v">–</b><small id="nw_s"></small></button>${MNAV.map(([k, i, t]) => `<button class="mb" data-mb="${k}" aria-haspopup="dialog"><span class="mh">${k === 'car' ? esc((c.car && c.car.name) || tr(t)) : k === 'rob' ? esc((c.robot && c.robot.name) || tr(t)) : k === 'acs' && (c.ac || []).length === 1 && c.ac[0].name ? esc(c.ac[0].name) : k === 'dhm' && (c.dehum || []).length === 1 && c.dehum[0].name ? esc(c.dehum[0].name) : k === 'cns' && (c.loads || []).length === 1 && c.loads[0].name && this._cnMeasured().length < 2 ? esc(c.loads[0].name) : k === 'bill' && (c.bills || []).length ? tr('bills') : k === 'flow' && (c.today || {}).pv_today ? tr('tProd') : tr(t)}<i>${ic(i)}</i></span><b id="mv_${k}">–</b><small id="mb_${k}"></small></button>`).join('')}</div>
          <div class="scrim" data-mclose hidden></div>
          <section class="card gr" id="gr"><h2>${ic('chart')} ${tr('charts')} <span class="gday"><button data-gday="t" class="on">${tr('gToday')}</button><button data-gday="y">${tr('gYest')}</button></span></h2><div class="gcs" id="gcs"><p class="empty">${tr('loading')}</p></div></section>
          <section class="card bal" ${(c.prices || {}).imp > 0 ? '' : 'hidden'}><h2>${ic('bill')} ${tr('balance')} <small>${tr('balSub')}</small></h2><div id="balc"><p class="empty">${tr('loading')}</p></div></section>
          <div class="col cl">
          <section class="card flow"><h2>${ic('bolt')} ${tr('energyNow')} <small id="f_state"></small></h2>${this._flowSvg()}
            <div class="legend" id="f_leg"></div><div id="f_today"></div></section>
          <section class="card heat"><h2>${ic('thermo')} ${tr('thermostats')} <small id="h_sum"></small></h2>
            ${ths.length ? `<div class="ths">${ths.map((t, k) => `<button class="th" id="th${k}" data-thm="${k}"></button>`).join('')}</div>`
              : `<p class="empty">${tr('pickThermostats')}</p>`}</section>
          <section class="card hp" id="hpc" ${this._hpOn() ? '' : 'hidden'}><h2>${ic('hp')} ${tr('hpTitle')} <small id="hp_sum"></small></h2><div id="hp_body"></div></section>
          <section class="card prog" id="prog" ${(c.heating || {}).programs && c.heating.programs.length ? '' : 'hidden'}>
            <h2>${ic('clock')} ${tr('programs')} <small id="pg_sum"></small></h2>
            <div class="pl" id="pg_list" role="button" tabindex="0" aria-expanded="false"></div>
            <p class="hint" id="pg_hint">${tr('tapToEdit')}</p>
            <div class="pe" id="pg_edit" hidden></div>
          </section>
          <section class="card lit" id="lit" ${(c.lights || []).length ? '' : 'hidden'}><h2>${ic('bulb')} ${tr('lights')} <small id="l_sum"></small></h2><div id="lits"></div></section>
          <section class="card acs" id="acs" ${(c.ac || []).length ? '' : 'hidden'}><h2>${ic('ac')} ${(c.ac || []).length === 1 && c.ac[0].name ? esc(c.ac[0].name) : tr('acTitle')} <small id="ac_sum"></small></h2><div id="ac_list"></div><p class="cmsg" id="ac_msg"></p></section>
          </div>
          <div class="col cr">
          <section class="card bill"><h2>${ic('bill')} ${(c.bills || []).length ? tr('bills') : tr('bill')} <small id="bill_sum">${(c.bills || []).length ? '' : 'Hidroelectrica'}</small></h2><div id="bill"></div></section>
          <section class="card room"><h2>${ic('flame')} ${tr('boilerRoom')} <small id="r_sum"></small></h2>
            <div class="rm">
              ${h.puffer || h.acm ? `<div class="tanks">${[['t', h.puffer, tr('puffer')], ['a', h.acm, tr('acm')]].filter((x) => x[1]).map(([k, , n]) => `<div class="tank"><span>${n}</span><div class="vs"><div class="lv" id="${k}_lv"></div></div><div><b class="num" id="${k}_v">–</b><br><span id="${k}_s"></span></div></div>`).join('')}</div>` : '<div></div>'}
              <div>
                <div class="meta">
                  ${h.mode ? (/^(input_)?select\./.test(h.mode)
                    ? `<button class="mode" id="m_btn" aria-expanded="false"><span>${tr('heatMode')}</span><b id="m_mode">–</b><small id="m_why"></small></button>`
                    : `<div><span>${tr('heatMode')}</span><b id="m_mode">–</b><small id="m_why"></small></div>`) : ''}
                  ${h.demand ? `<div><span>${tr('heatDemand')}</span><b id="m_dem">–</b></div>` : ''}
                  ${h.mode ? '<div class="opts" id="m_opts" hidden></div>' : ''}
                </div>
                <div class="eq">${eq.map((x, k) => `<div id="eq${k}"></div>${x.mode ? `<div class="opts" id="eqo${k}" hidden></div>` : ''}`).join('') || `<p class="empty">${tr('pickEquipment')}</p>`}</div>
              </div>
            </div></section>
          <section class="card car" id="car" ${c.car && c.car.prefix ? '' : 'hidden'}>
            <h2>${ic('car')} ${esc((c.car && c.car.name) || tr('carDef'))} <small id="car_sum"></small></h2>
            <div class="cg">
              <div class="cb" data-id="${esc(c.car && c.car.prefix ? `sensor.${c.car.prefix}_state_of_charge` : '')}"><div id="car_bat"></div></div>
              <div><div class="pills" id="car_pills"></div><p class="cf" id="car_foot"></p></div>
              <div><div class="tyres" id="car_ty"></div></div>
            </div>
            <div class="cc" id="car_cc" hidden></div>
            <p class="cmsg" id="car_msg"></p>
          </section>
          <section class="card rob" id="rob" ${c.robot && c.robot.prefix ? '' : 'hidden'}><h2>${ic('robot')} ${esc((c.robot && c.robot.name) || tr('rbTitle'))} <small id="rb_sum"></small></h2><div id="rb_body"></div><p class="cmsg" id="rb_msg"></p></section>
          <section class="card dhm" id="dhm" ${(c.dehum || []).length ? '' : 'hidden'}><h2>${ic('drop')} ${(c.dehum || []).length === 1 && c.dehum[0].name ? esc(c.dehum[0].name) : tr('dhTitle')} <small id="dh_sum"></small></h2><div id="dh_list"></div><p class="cmsg" id="dh_msg"></p></section>
          <section class="card cns" id="cns" ${(c.loads || []).length || this._cnMeasured().length > 1 ? '' : 'hidden'}><h2>${ic('dryer')} ${(c.loads || []).length === 1 && c.loads[0].name && this._cnMeasured().length < 2 ? esc(c.loads[0].name) : tr('cnsTitle')} <small id="cn_sum"></small></h2><div id="cn_list"></div></section>
          <section class="card dev"><h2>${ic('dev')} ${tr('devices')} <small id="d_sum"></small></h2><div id="devs"></div></section>
          </div>
        </div>
        <div class="dash" id="dash" hidden></div>
        <footer>${this._langHtml()}<span>Casa ${VERSION}</span></footer>
        <div class="wxm" id="rpm" hidden><div class="wxp ivp" role="dialog" aria-modal="true" aria-label="${tr('rpTitle')}"><button class="wxx" id="rpx" aria-label="${tr('close')}">✕</button><div id="rpc"></div></div></div>
        ${ths.length ? `<div class="wxm" id="thm" hidden><div class="wxp ivp thp" role="dialog" aria-modal="true"><button class="wxx" id="thx" aria-label="${tr('close')}">✕</button><div id="thcn"></div></div></div>` : ''}
        ${this._inv() ? `<div class="wxm" id="ivm" hidden><div class="wxp ivp" role="dialog" aria-modal="true" aria-label="${tr('ivTitle')}"><button class="wxx" id="ivx" aria-label="${tr('close')}">✕</button><div id="ivc"></div></div></div>` : ''}
        ${c.weather ? `<div class="wxm" id="wxm" hidden><div class="wxp" role="dialog" aria-modal="true" aria-label="${tr('weather')}"><button class="wxx" id="wxx" aria-label="${tr('close')}">✕</button><div id="wxc"></div></div></div>` : ''}
      </div>`;
    const hit = (ev, leave) => { const h = ev.target.closest && ev.target.closest('[data-hit]'); if (h) this._tip(ev, h.dataset.hit, leave);
      const tb = ev.target.closest && ev.target.closest('[data-tl]'); if (tb) this._tlTip(ev, tb, leave); };
    this.shadowRoot.addEventListener('pointermove', (ev) => hit(ev));
    this.shadowRoot.addEventListener('pointerdown', (ev) => hit(ev));
    this.shadowRoot.addEventListener('pointerout', (ev) => hit(ev, true));
    let sy = null, sc = null;
    this.shadowRoot.addEventListener('touchstart', (ev) => { const c = !this.hasAttribute('wide') && ev.target.closest('.card.mo'); if (c && (c.scrollTop <= 0 || ev.target.closest('h2'))) { sy = ev.touches[0].clientY; sc = c; } }, { passive: true });
    this.shadowRoot.addEventListener('touchmove', (ev) => { if (sc == null) return; const dy = ev.touches[0].clientY - sy; if (dy > 0 && sc.scrollTop <= 0) sc.style.transform = `translateY(${dy}px)`; }, { passive: true });
    this.shadowRoot.addEventListener('touchend', (ev) => { if (sc == null) return; const dy = (ev.changedTouches[0]?.clientY ?? sy) - sy;
      if (dy > 90 && sc.scrollTop <= 0) { this._mo = ''; this._mnav(); } else sc.style.transform = ''; sy = null; sc = null; }, { passive: true });
    this.shadowRoot.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && this._mo) { this._mo = ''; this._mnav(); } });
    this.shadowRoot.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && this.$('#wxm') && !this.$('#wxm').hidden) this._wxClose(); });
    this.shadowRoot.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && this.$('#ivm') && !this.$('#ivm').hidden) this._ivClose(); });
    this.shadowRoot.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && this.$('#thm') && !this.$('#thm').hidden) this._thClose(); });
    this.shadowRoot.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && this.$('#rpm') && !this.$('#rpm').hidden) this.$('#rpm').hidden = true; });
    this.shadowRoot.addEventListener('click', (ev) => {
      const cb = ev.target.closest('[data-car]'); if (cb) { this._carCmd(cb.dataset.car, cb.dataset.v); return; }
      if (ev.target.closest('#pg_list')) { this._progOpen = true; this._progBuilt = false; this._programs(); return; }
      if (ev.target.closest('#pg_done')) { this._progOpen = false; this._programs(); return; }
      if (ev.target.closest('#pg_edit')) return;                         // the editor's own controls
      const lg = ev.target.closest('[data-lang]');
      if (lg) { L = lg.dataset.lang; try { localStorage.setItem('casa_lang', L); } catch (e) { /* storage off */ } this._render(); return; }
      if (ev.target.closest('#m_btn')) { this._modeOpen = !this._modeOpen; this._modeErr = ''; this._opts(); return; }
      const gd = ev.target.closest('[data-gday]');
      if (gd) { this._gDay = gd.dataset.gday === 'y' ? 'y' : 't'; this._charts(); return; }
      const gs = ev.target.closest('[data-gs]');
      if (gs) { const [k, i] = gs.dataset.gs.split('|'); this._gOff[k + i] = !this._gOff[k + i]; const g = this._gd[k];
        const old = this.$(`[data-gc="${k}"]`); if (g && old) old.outerHTML = this._dd && this._dd[k] ? this._today24(() => this._chartHtml(g)) : this._chartHtml(g); return; }
      const mb = ev.target.closest('[data-mb]');
      if (mb) { this._mo = this._mo === mb.dataset.mb ? '' : mb.dataset.mb; this._mnav();   // a second tap on the same tile closes its card
        // wide screens open the card in the page: when it is scrolled down, bring the start of the card back into view
        if (this.hasAttribute('wide')) { const t = this.$('.head'); if (t && t.getBoundingClientRect().bottom < 0) t.scrollIntoView({ block: 'start' }); }
        return; }
      if (ev.target.closest('[data-mclose]')) { this._mo = ''; this._mnav(); return; }
      const rb = ev.target.closest('[data-rb]'); if (rb) { this._robAct(rb.dataset.rb, rb.dataset.v); return; }
      const dh = ev.target.closest('[data-dh]');
      if (dh) { this._dhAct(+dh.dataset.dh, dh.dataset.act, dh.dataset.v); return; }
      if (ev.target.closest('.dhw')) return;                             // the time fields
      const ab = ev.target.closest('[data-ac]');
      if (ab) { this._acAct(+ab.dataset.ac, ab.dataset.act, ab.dataset.v); return; }
      const lt = ev.target.closest('[data-lt]');
      if (lt) { const id = lt.dataset.lt; this._hass.callService(id.split('.')[0], 'toggle', { entity_id: id }).catch(() => {}); return; }
      const em = ev.target.closest('[data-eqmode]');
      if (em) { const k = +em.dataset.eqmode; this._eqOpen = this._eqOpen === k ? null : k; this._eqErr = ''; this._eqOpts(); return; }
      const eo = ev.target.closest('[data-eqopt]'); if (eo) { this._eqChoose(+eo.dataset.k, eo.dataset.eqopt); return; }
      const o = ev.target.closest('[data-opt]'); if (o) { this._choose(o.dataset.opt); return; }
      if (ev.target.closest('[data-rap]')) { this._rpOpen(); return; }
      if (ev.target.closest('#rpx') || ev.target.id === 'rpm') { this.$('#rpm').hidden = true; return; }
      if (ev.target.closest('#rpm')) return;
      const tho = ev.target.closest('[data-thm]'); if (tho) { this._thOpen(+tho.dataset.thm); return; }
      if (ev.target.closest('#thx') || ev.target.id === 'thm') { this._thClose(); return; }
      const thd = ev.target.closest('[data-thd]'); if (thd) { this._thStep(parseFloat(thd.dataset.thd)); return; }
      const thmd = ev.target.closest('[data-thmode]'); if (thmd) { this._thMode(thmd.dataset.thmode); return; }
      const thmo = ev.target.closest('[data-thmore]'); if (thmo) { const id = thmo.dataset.thmore; this._thClose(); this.more(id); return; }
      if (ev.target.closest('#thm')) return;
      if (ev.target.closest('[data-inv]')) { this._ivOpen(); return; }
      if (ev.target.closest('#ivx') || ev.target.id === 'ivm') { this._ivClose(); return; }
      const ivb = ev.target.closest('[data-ivset]'); if (ivb) { this._ivStage(ivb.dataset.ivset, ivb.dataset.v); this._ivDraw(); return; }
      if (ev.target.closest('#iv_save')) { this._ivSave(); return; }
      if (ev.target.closest('#hp_save')) { this._hpSave(); return; }
      if (ev.target.closest('#hp_undo')) { this._hpS = {}; this._hpCf = false; this._hpMsg = ''; this._hp(true); return; }
      const ivt = ev.target.closest('[data-ivtg]'); if (ivt) { this._ivToggle(ivt.dataset.ivtg, ivt.dataset.f); return; }
      if (ev.target.closest('[data-ivtou]')) { const id = this._ivId('select', 'time_of_use'), s = this.ok(id); if (s) {
        const o = s.attributes.options || [], on = !/^disabled?$/i.test(String(this._ivVal(id)));
        const v = on ? (o.find((x) => /^disabled?$/i.test(x)) || 'Disabled') : (/^disabled?$/i.test(s.state) ? (o.find((x) => /^week$/i.test(x)) || o.find((x) => !/^disabled?$/i.test(x))) : s.state);
        this._ivStage(id, v); this._ivDraw(true); } return; }
      if (ev.target.closest('#iv_undo')) { this._ivS = {}; this._ivCf = false; this._ivMsg = ''; this._ivDraw(true); return; }
      if (ev.target.closest('#ivm')) return;
      if (ev.target.closest('#wxx') || ev.target.id === 'wxm') { this._wxClose(); return; }
      if (ev.target.closest('#wx')) { this._wxOpen(); return; }
      const wd = ev.target.closest('.wxd'); if (wd) { this._wxClose(); this.more(wd.dataset.id); return; }
      if (ev.target.closest('#wxm')) return;                             // clicks inside the weather card stay there
      const b = ev.target.closest('[data-id]'); if (b) this.more(b.dataset.id);
      if (ev.target.closest('#menu')) this.dispatchEvent(new Event('hass-toggle-menu', { bubbles: true, composed: true }));
    });
    this.shadowRoot.addEventListener('change', (ev) => { this._progChange(ev.target); this._dhTime(ev.target); this._ivInput(ev.target); this._hpInput(ev.target); });
    this.shadowRoot.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.id === 'pg_list') { ev.preventDefault(); this._progOpen = true; this._progBuilt = false; this._programs(); } });
    this._progBuilt = false; this._dhBuilt = false;
    this._built = true; this._grDrawn = false; this._time(); this._update();
    // opened from the weekly phone notification (/casa?raport=incalzire): show the summary once, then drop the parameter
    try { const u = new URL(window.location.href); if (u.searchParams.get('raport') === 'incalzire' && !this._rpShown) { this._rpShown = true;
      setTimeout(() => this._rpOpen(), 600); u.searchParams.delete('raport'); window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash); } } catch (e) { /* ignore */ }
    this._charts();                                                    // after a language switch the charts are drawn again from the loaded history
    this._layout(); clearTimeout(this._layT); this._layT = setTimeout(() => this._layout(), 2500);   // again once the data has filled the cards
  }
  /* two columns without empty space: the cards go, in this order, to whichever column is shorter so far.
     Only on desktop (on the phone the cards are stacked by the grid) and only on build/resize, so nothing
     jumps while you use it. */
  _layout() {
    const cl = this.$('.grid .cl'), cr = this.$('.grid .cr');
    if (!cl || !cr || window.innerWidth <= 760 || this._mo) return;   // never move a card while it is open
    const cards = ['flow', 'bill', 'heat', 'room', 'hp', 'prog', 'car', 'rob', 'lit', 'dhm', 'acs', 'cns', 'dev'].map((k) => this.$(`.grid .card.${k}`)).filter(Boolean);
    let a = 0, b = 0;
    const put = cards.map((c) => { const h = c.offsetHeight; if (a <= b) { a += h ? h + 16 : 0; return [c, cl]; } b += h ? h + 16 : 0; return [c, cr]; });
    put.forEach(([c, col]) => col.appendChild(c));
  }
  /* live power flow under the photo: solar and battery on the left, house and grid on the right, the inverter in
     the middle. The wires sit in the middle column; their dots move the way the power goes, faster for more power. */
  _fxHtml() {
    const e = this.e, inv = this._inv();
    const nd = (k, icon, label, col, ent) => `<button class="fxn n-${k}" style="--c:var(--${col})" ${ent ? `data-id="${esc(ent)}"` : ''}><i>${ic(icon)}</i><span>${label}</span><b class="num" id="c_${k}">–</b><small id="c_${k}_s"></small></button>`;
    const wire = (k, d, col) => `<path class="w0" d="${d}"/><path class="w1" id="w_${k}" style="--c:var(--${col})" d="${d}"/>`;
    return `<section class="fx" aria-label="${tr('flow')}">
      ${nd('pv', 'sun', tr('solar'), 'sun', e.pv || e.pv1)}${nd('load', 'home', tr('fHouseT'), 'home', e.load)}
      <div class="fxm"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${wire('pv', 'M0 25C28 25 28 50 50 50', 'sun')}${wire('load', 'M50 50C72 50 72 25 100 25', 'home')}${wire('bat', 'M50 50C28 50 28 75 0 75', 'bat')}${wire('grid', 'M50 50C72 50 72 75 100 75', 'grid')}</svg>
        <button class="fxh" ${inv ? 'data-inv' : 'data-mb="flow"'} aria-haspopup="dialog"><i>${ic('inv')}</i><span id="c_inv_l">${tr('ivTitle')}</span>${inv ? '<b class="num" id="c_inv">–</b>' : ''}</button></div>
      ${nd('bat', 'bat', tr('battery'), 'bat', e.soc)}${nd('grid', 'grid', tr('grid'), 'grid', e.grid)}
    </section>`;
  }
  _fx(v) {
    const nb = (x) => String(x).replace(' ', '\u00a0');   // the unit stays with its number when the line wraps
    const t = this._cfg.today || {}, rest = t.forecast_rest ? this.kwh(t.forecast_rest) : NaN;
    this.set('c_pv', fmtW(v.pv)); this.set('c_pv_s', isNum(rest) && rest >= 0.1 ? tr('fxMore', fmt(rest, 1)) : '');
    const self = this.own(v);
    this.set('c_load', fmtW(v.load)); this.set('c_load_s', isNum(self) ? tr('fxSelf', fmt(self)) : '');
    this.set('c_bat', isNum(v.soc) ? `${fmt(v.soc)} %` : fmtW(v.bat));
    this.set('c_bat_s', !isNum(v.bat) ? '' : Math.abs(v.bat) < 30 ? tr('idleBat') : v.bat > 0 ? tr('fxChg', nb(fmtW(v.bat))) : tr('fxDis', nb(fmtW(-v.bat))));
    this.set('c_grid', isNum(v.grid) ? fmtW(Math.abs(v.grid)) : '–');
    this.set('c_grid_s', !isNum(v.grid) ? '' : Math.abs(v.grid) < 30 ? tr('idleBat') : v.grid > 0 ? tr('import') : tr('export'));
    const w = (k, p, rev) => { const el = this.$('#w_' + k); if (!el) return; const on = isNum(p) && Math.abs(p) >= 30;
      el.classList.toggle('go', on); el.classList.toggle('rev', !!rev); this.$('.n-' + k)?.classList.toggle('on', on);
      const d = `${Math.max(0.45, 2 - Math.log10(Math.max(30, Math.abs(p || 0))) / 2.6).toFixed(1)}s`; if (on && el.style.animationDuration !== d) el.style.animationDuration = d; };
    this.set('nw_v', fmtW(v.load)); this.set('nw_s', isNum(v.soc) ? tr('navBat', fmt(v.soc)) : '');
    w('pv', v.pv); w('load', v.load); w('bat', v.bat, v.bat < 0); w('grid', v.grid, v.grid > 0);   // drawn towards battery / grid; reversed when they give power
  }
  _flowSvg() {
    // a little night scene: ground-mounted solar array, inverter and battery in front, a modern villa and the grid pole;
    // glowing flows run on the floor in front of everything. Ids l_* (flows), v_* (values) and b_seg* (battery bars) are live.
    const O = [470, 250], K = 0.866;
    const P = (x, y, z = 0) => [O[0] + (x - y) * K, O[1] + (x + y) * 0.5 - z];
    const pt = (a) => a.map((q) => P(...q).map((n) => n.toFixed(1)).join(',')).join(' ');
    let html = `<defs>
     <radialGradient id="cs-bg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#16223a"/><stop offset=".6" stop-color="#0b1220"/><stop offset="1" stop-color="#05080e"/></radialGradient>
     <linearGradient id="cs-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132036"/><stop offset="1" stop-color="#070b13"/></linearGradient>
     <linearGradient id="cs-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a6fc4"/><stop offset=".45" stop-color="#16305e"/><stop offset="1" stop-color="#0d1c3a"/></linearGradient>
     <linearGradient id="cs-silver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#b9c1cb"/><stop offset="1" stop-color="#8a939e"/></linearGradient>
     <linearGradient id="cs-silverD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3ae"/><stop offset="1" stop-color="#5f6872"/></linearGradient>
     <linearGradient id="cs-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a8"/><stop offset="1" stop-color="#f2a64a"/></linearGradient>
     <linearGradient id="cs-car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6470"/><stop offset="1" stop-color="#22272e"/></linearGradient>
     <linearGradient id="cs-anth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f47"/><stop offset="1" stop-color="#23272d"/></linearGradient>
     <linearGradient id="cs-anthR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f36"/><stop offset="1" stop-color="#191c21"/></linearGradient>
     <linearGradient id="cs-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="1" stop-color="#d9dee4"/></linearGradient>
     <linearGradient id="cs-whiteR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d9df"/><stop offset="1" stop-color="#b3bbc4"/></linearGradient>
     <linearGradient id="cs-glassW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6b8"/><stop offset=".55" stop-color="#f6b766"/><stop offset="1" stop-color="#c9823e"/></linearGradient>
     <linearGradient id="cs-glassN" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa6d9"/><stop offset="1" stop-color="#2a3f63"/></linearGradient>
     <linearGradient id="cs-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824f"/><stop offset="1" stop-color="#8a5a33"/></linearGradient>
     <radialGradient id="cs-leaf" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#4f9a5a"/><stop offset="1" stop-color="#1f4a2b"/></radialGradient>
     <filter id="cs-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
     <filter id="cs-soft"><feGaussianBlur stdDeviation="10"/></filter>
    </defs>
    <rect width="1000" height="500" fill="url(#cs-bg)"/>`;
    // floor plate with grid
    html += `<polygon points="${pt([[-300,-300],[300,-300],[300,300],[-300,300]])}" fill="url(#cs-floor)" opacity=".95"/>`;
    for (let i = -300; i <= 300; i += 50) html += `<line x1="${P(i,-300)[0]}" y1="${P(i,-300)[1]}" x2="${P(i,300)[0]}" y2="${P(i,300)[1]}" stroke="#2a4d7a" stroke-opacity=".18"/><line x1="${P(-300,i)[0]}" y1="${P(-300,i)[1]}" x2="${P(300,i)[0]}" y2="${P(300,i)[1]}" stroke="#2a4d7a" stroke-opacity=".18"/>`;
    const box = (x, y, z, w, d, h, top, left, right, extra = '') => `<polygon points="${pt([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]])}" fill="${top}" ${extra}/>`
      + `<polygon points="${pt([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]])}" fill="${left}" ${extra}/>`
      + `<polygon points="${pt([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]])}" fill="${right}" ${extra}/>`;
    const shadow = (x, y, w, d) => `<polygon points="${pt([[x-6,y-6],[x+w+10,y-6],[x+w+10,y+d+10],[x-6,y+d+10]])}" fill="#000" opacity=".45" filter="url(#cs-soft)"/>`;
    // energy paths on the floor (neon) – all in front of the house
    const fp = (id, pts, col, w = 3) => { const d = 'M' + pts.map((q) => P(...q).map((n) => n.toFixed(1)).join(' ')).join(' L'); return `<path class="lnw" d="${d}" style="stroke:${col}" stroke-width="${w + 6}"/><path class="fl" id="${id}" d="${d}" style="stroke:${col}" stroke-width="${w}"/>`; };
    // solar array (ground mounted, back-left)
    let pv = '';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const x = -300 + c * 46, y = -150 + r * 70, w = 42, d = 52, z0 = 8, z1 = 34;
      pv += `<polygon points="${pt([[x,y,z1],[x+w,y,z1],[x+w,y+d,z0],[x,y+d,z0]])}" fill="url(#cs-glass)" stroke="#9fc1ff" stroke-opacity=".55" stroke-width="1"/>`;
      for (let k = 1; k < 4; k++) { const t = k / 4, a = P(x,y+d*t,z1-(z1-z0)*t), b = P(x+w,y+d*t,z1-(z1-z0)*t); pv += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#7fa6e8" stroke-opacity=".35"/>`; }
      for (let k = 1; k < 3; k++) { const xx = x + w * k / 3, a = P(xx,y,z1), b = P(xx,y+d,z0); pv += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#7fa6e8" stroke-opacity=".35"/>`; }
      pv += `<polygon points="${pt([[x+3,y+2,z1-1],[x+w*0.45,y+2,z1-1],[x+w*0.2,y+d*0.6,z0+10],[x+3,y+d*0.6,z0+10]])}" fill="#fff" opacity=".08"/>`;
    }
    html += shadow(-305, -155, 140, 130) + `<g id="pnl" class="pnl">${pv}</g>`;
    html += fp('l_pv', [[-230,-12],[-230,22],[-40,22],[-40,44],[-26,44]], '#ffb547');                      // panels -> inverter
    html += fp('l_bat', [[-12,62],[-12,122],[-74,122]], '#3ee39b');                           // battery <-> inverter
    html += fp('l_load', [[24,46],[124,46],[124,-6]], '#e8f1ff');                          // inverter -> house
    html += fp('l_grid', [[334,26],[334,80],[90,80],[90,50],[22,50]], '#5aa2ff', 2.5);                    // inverter <-> grid pole (front)
    // the house: modern villa – anthracite ground floor with glass walls, white cantilevered upper floor, wood cladding, flat roofs
    const fx = (x, y, z) => P(x, y, z);
    const face = (pts4, fill, extra = '') => `<polygon points="${pt(pts4)}" fill="${fill}" ${extra}/>`;
    // light pools on the floor in front of the glass
    const lp1 = P(110, 10), lp2 = P(220, -60);
    html += `<ellipse cx="${lp1[0]}" cy="${lp1[1] + 8}" rx="70" ry="22" fill="#ffb45a" opacity=".22" filter="url(#cs-soft)"/><ellipse cx="${lp2[0] + 18}" cy="${lp2[1] + 10}" rx="44" ry="26" fill="#ffb45a" opacity=".18" filter="url(#cs-soft)"/>`;
    const tr0 = P(26, -128); html += `<line x1="${tr0[0]}" y1="${tr0[1]}" x2="${tr0[0]}" y2="${tr0[1] - 40}" stroke="#4b3626" stroke-width="3"/><circle cx="${tr0[0]}" cy="${tr0[1] - 52}" r="20" fill="url(#cs-leaf)"/><circle cx="${tr0[0] + 10}" cy="${tr0[1] - 40}" r="13" fill="url(#cs-leaf)"/>`;
    html += shadow(54, -112, 176, 118);
    // ground floor: x 60..200, y -100..-10, h 46
    const gx0 = 60, gx1 = 200, gy0 = -100, gy1 = -10, gh = 46;
    html += face([[gx0,gy1,0],[gx1,gy1,0],[gx1,gy1,gh],[gx0,gy1,gh]], 'url(#cs-anth)');
    html += face([[gx1,gy0,0],[gx1,gy1,0],[gx1,gy1,gh],[gx1,gy0,gh]], 'url(#cs-anthR)');
    // glass walls (front: big panes, right: corner glazing)
    for (const [a, b] of [[68, 102], [106, 140], [144, 160]]) html += face([[a,gy1,3],[b,gy1,3],[b,gy1,gh-5],[a,gy1,gh-5]], 'url(#cs-glassW)', 'class="gw"') + face([[a+2,gy1,gh-12],[a+(b-a)*0.55,gy1,gh-5],[a+(b-a)*0.35,gy1,gh-5],[a+2,gy1,gh-20]], '#fff', 'opacity=".10"');
    html += face([[gx1,gy0+8,3],[gx1,gy1-6,3],[gx1,gy1-6,gh-5],[gx1,gy0+8,gh-5]], 'url(#cs-glassW)', 'class="gw" opacity=".9"');
    for (const yy of [gy0 + 30, gy0 + 56]) { const a = P(gx1, yy, 3), b = P(gx1, yy, gh - 5); html += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#20242b" stroke-width="2"/>`; }
    // wood cladding block by the door
    html += face([[164,gy1,0],[198,gy1,0],[198,gy1,gh],[164,gy1,gh]], 'url(#cs-wood)');
    for (let k = 1; k < 9; k++) { const xx = 164 + k * 3.8, a = P(xx, gy1, 1), b = P(xx, gy1, gh - 1); html += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#5a3a22" stroke-opacity=".45" stroke-width="1"/>`; }
    html += face([[176,gy1,0],[190,gy1,0],[190,gy1,32],[176,gy1,32]], '#1c1f24');                                  // door
    // ground floor roof / slab (thin, white, with a soft edge highlight)
    html += box(54, -106, gh, 154, 102, 4, '#eef1f4', '#d6dbe1', '#bcc3cb');
    // upper floor: white box, cantilevered over the front-left, x 50..170, y -96..-4, h 40
    const ux0 = 46, ux1 = 168, uy0 = -96, uy1 = 2, uz = gh + 4, uh = 40;
    html += `<polygon points="${pt([[ux0,uy1,uz],[ux1,uy1,uz],[ux1,uy1+6,uz-8],[ux0,uy1+6,uz-8]])}" fill="#000" opacity=".18" filter="url(#cs-soft)"/>`;
    html += face([[ux0,uy1,uz],[ux1,uy1,uz],[ux1,uy1,uz+uh],[ux0,uy1,uz+uh]], 'url(#cs-white)');
    html += face([[ux1,uy0,uz],[ux1,uy1,uz],[ux1,uy1,uz+uh],[ux1,uy0,uz+uh]], 'url(#cs-whiteR)');
    html += face([[ux0+10,uy1,uz+8],[ux0+76,uy1,uz+8],[ux0+76,uy1,uz+uh-8],[ux0+10,uy1,uz+uh-8]], 'url(#cs-glassW)', 'class="gw"');          // ribbon window
    html += face([[ux0+12,uy1,uz+uh-14],[ux0+40,uy1,uz+uh-8],[ux0+28,uy1,uz+uh-8],[ux0+12,uy1,uz+uh-20]], '#fff', 'opacity=".12"');
    html += face([[ux0+86,uy1,uz+6],[ux0+112,uy1,uz+6],[ux0+112,uy1,uz+uh-6],[ux0+86,uy1,uz+uh-6]], 'url(#cs-wood)');
    html += face([[ux1,uy0+14,uz+8],[ux1,uy0+60,uz+8],[ux1,uy0+60,uz+uh-8],[ux1,uy0+14,uz+uh-8]], 'url(#cs-glassN)');        // side window (cool)
    // roof terrace on the ground-floor slab, right part: glass railing
    html += face([[ux1+2,-104,uz],[ux1+2,-6,uz],[ux1+2,-6,uz+12],[ux1+2,-104,uz+12]], '#bfe1ff', 'opacity=".14"');
    html += face([[ux1+2,-6,uz],[206,-6,uz],[206,-6,uz+12],[ux1+2,-6,uz+12]], '#bfe1ff', 'opacity=".18"');
    html += `<polyline points="${pt([[ux1+2,-104,uz+12],[ux1+2,-6,uz+12],[206,-6,uz+12]])}" fill="none" stroke="#dfeaf5" stroke-opacity=".7" stroke-width="1.2"/>`;
    // upper roof: thin overhanging slab
    html += box(ux0 - 4, uy0 - 4, uz + uh, ux1 - ux0 + 8, uy1 - uy0 + 8, 4, '#f6f8fa', '#dde2e7', '#c3cad2');
    html += `<polyline points="${pt([[ux0-4,uy1+4,uz+uh+4],[ux1+4,uy1+4,uz+uh+4],[ux1+4,uy0-4,uz+uh+4]])}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1"/>`;
    // soft LED line under the upper floor
    html += `<polyline points="${pt([[ux0+2,uy1,uz-1],[ux1-2,uy1,uz-1]])}" stroke="#ffd59a" stroke-width="2" filter="url(#cs-glow)"/>`;
    // a few shrubs and a small tree for scale
    const shrub = (x, y, r = 9) => { const c = P(x, y, r * 0.6); return `<ellipse cx="${c[0]}" cy="${c[1] + r * 0.9}" rx="${r * 1.3}" ry="${r * 0.45}" fill="#000" opacity=".35" filter="url(#cs-soft)"/><circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="url(#cs-leaf)"/>`; };
    html += shrub(56, 4, 8) + shrub(70, 8, 6) + shrub(206, 4, 7);
    // inverter (white wall box) and battery (glossy cabinet) in front
    html += shadow(-24, 38, 46, 22) + box(-24, 38, 4, 46, 20, 54, '#f4f6f8', 'url(#cs-silver)', 'url(#cs-silverD)');
    html += `<polygon points="${pt([[-14,58,38],[12,58,38],[12,58,50],[-14,58,50]])}" fill="#0f2a22" stroke="#3ee39b" stroke-width="1"/>`;
    html += `<circle cx="${P(16,58,24)[0]}" cy="${P(16,58,24)[1]}" r="2.5" fill="#3ee39b" filter="url(#cs-glow)"/>`;
    html += shadow(-136, 100, 62, 44) + box(-136, 100, 0, 62, 44, 60, '#e9edf2', 'url(#cs-silver)', 'url(#cs-silverD)');
    for (let k = 0; k < 5; k++) { const z0 = 8 + k * 10.5, z1 = z0 + 7.5; html += `<polygon class="bs" id="b_seg${k}" points="${pt([[-129,144,z0],[-81,144,z0],[-81,144,z1],[-129,144,z1]])}"/>`; }
    // grid: concrete pole at the front right, wires leaving to the right
    const g = P(340, 20);
    html += `<line x1="${g[0]}" y1="${g[1]}" x2="${g[0]}" y2="${g[1] - 150}" stroke="#a9b2bd" stroke-width="5" stroke-linecap="round"/>
    <line x1="${g[0] - 30}" y1="${g[1] - 136}" x2="${g[0] + 30}" y2="${g[1] - 136}" stroke="#a9b2bd" stroke-width="3"/>
    <line x1="${g[0] - 22}" y1="${g[1] - 118}" x2="${g[0] + 22}" y2="${g[1] - 118}" stroke="#a9b2bd" stroke-width="3"/>
    <g fill="#cde3ff" filter="url(#cs-glow)"><circle cx="${g[0]-30}" cy="${g[1]-140}" r="2.6"/><circle cx="${g[0]+30}" cy="${g[1]-140}" r="2.6"/><circle cx="${g[0]-22}" cy="${g[1]-122}" r="2.6"/><circle cx="${g[0]+22}" cy="${g[1]-122}" r="2.6"/></g>
    <path d="M${g[0]+30} ${g[1]-140} Q${g[0]+90} ${g[1]-118} ${g[0]+150} ${g[1]-150} M${g[0]+22} ${g[1]-122} Q${g[0]+86} ${g[1]-98} ${g[0]+150} ${g[1]-128}" stroke="#6f7c8c" stroke-width="1.3" fill="none"/>`;
    // labels
    const lab = (x, y, cls, name, vid, sid, small, anchor = 'middle') => `<text class="sv ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${name} <tspan id="${vid}">–</tspan></text><text class="ss" x="${x.toFixed(1)}" y="${(y + 22).toFixed(1)}" text-anchor="${anchor}" id="${sid}">${small}</text>`;
    const lp = P(-160, -170, 46); html += lab(lp[0] + 8, lp[1], 'pv', tr('solar'), 'v_pv', 'v_pvs', tr('fSolar'), 'start');
    const hp = P(150, -150, 120); html += lab(hp[0] + 40, hp[1], 'ho', tr('fHouseT'), 'v_load', 'v_loads', tr('fNow'), 'start');
    const bp = P(-105, 144); html += lab(bp[0] - 10, bp[1] + 34, 'bt', tr('battery'), 'v_bat', 'v_batl', tr('fBattery'));
    html += lab(g[0] + 22, g[1] - 4, 'gr', tr('grid'), 'v_grid', 'v_gridl', tr('fGrid'), 'start');
    const ip = P(0, 48, 64); html += `<text class="ss" x="${ip[0].toFixed(1)}" y="${(ip[1] - 10).toFixed(1)}" text-anchor="middle">${tr('fInverter')}</text>`;
    
    return `<svg class="fsvg sc" id="fsc" viewBox="150 0 820 500" role="img" aria-label="${tr('flow')}">${html}</svg>`;
  }
  _spark(id) {
    const pts = this.series(id, (st, a) => parseFloat(a && a.current_temperature));
    if (pts.length < 2) return '';
    const vs = pts.map((p) => p[1]), lo = Math.min(...vs) - 0.3, hi = Math.max(...vs) + 0.3;
    return `<svg class="spark" viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true"><path d="${this.path(pts, 200, 26, lo, hi)}"/></svg>`;
  }
  /* heating mode: tap the tile, then one of its options (the rest of the boiler room is display only) */
  _opts() {
    const box = this.$('#m_opts'), btn = this.$('#m_btn'), id = (this._cfg.heating || {}).mode;
    if (!box) return;
    const s = this.ok(id), list = (s && s.attributes.options) || [];
    box.hidden = !this._modeOpen || !list.length;
    btn?.setAttribute('aria-expanded', String(!box.hidden));
    const html = list.map((x) => `<button data-opt="${esc(x)}" class="${s.state === x ? 'on' : ''}">${esc(x)}</button>`).join('') + (this._modeErr ? `<p>${esc(this._modeErr)}</p>` : '');
    this.put(box, html);
    clearTimeout(this._modeT);
    if (this._modeOpen) this._modeT = setTimeout(() => { this._modeOpen = false; this._opts(); }, 15000);
  }
  /* the mode of one equipment row (e.g. Baxi Auto / Manual): same behaviour as the heating mode tile */
  _eqOpts() {
    const eq = (this._cfg.heating || {}).equipment || [];
    eq.forEach((x, k) => {
      const box = this.$('#eqo' + k); if (!box) return;
      const s = this.ok(x.mode), list = (s && s.attributes.options) || [], open = this._eqOpen === k && list.length > 0;
      box.hidden = !open;
      this.$(`#eq${k} [data-eqmode]`)?.setAttribute('aria-expanded', String(open));
      const html = open ? list.map((o) => `<button data-k="${k}" data-eqopt="${esc(o)}" class="${s.state === o ? 'on' : ''}">${esc(o)}</button>`).join('') + (this._eqErr ? `<p>${esc(this._eqErr)}</p>` : '') : '';
      this.put(box, html);
    });
    clearTimeout(this._eqT);
    if (this._eqOpen != null) this._eqT = setTimeout(() => { this._eqOpen = null; this._eqOpts(); }, 15000);
  }
  async _eqChoose(k, option) {
    const x = ((this._cfg.heating || {}).equipment || [])[k]; if (!x || !x.mode) return;
    try {
      await this._hass.callService(x.mode.split('.')[0], 'select_option', { entity_id: x.mode, option });
      this._eqOpen = null; this._eqErr = '';
    } catch (e) { this._eqErr = tr('modeError', e && e.message ? e.message : e); }
    this._eqOpts();
  }
  async _choose(option) {
    const id = (this._cfg.heating || {}).mode, domain = id.split('.')[0];
    try {
      await this._hass.callService(domain, 'select_option', { entity_id: id, option });
      this._modeOpen = false; this._modeErr = '';
    } catch (e) { this._modeErr = tr('modeError', e && e.message ? e.message : e); }
    this._opts();
  }
  /* ---------- car (OverDrive over MQTT): sensor.<prefix>_..., binary_sensor.<prefix>_..., device_tracker.<prefix>_location */
  carE(kind, key) { const p = (this._cfg.car || {}).prefix; return p ? `${kind}.${p}_${key}` : ''; }
  carInfo() {
    if (!(this._cfg.car || {}).prefix) return null;
    const n = (k) => this.num(this.carE('sensor', k)), b = (k) => { const s = this.ok(this.carE('binary_sensor', k)); return s ? s.state === 'on' : null; };
    const loc = this.st(this.carE('device_tracker', 'location'));
    const tyres = ['fl', 'fr', 'rl', 'rr'].map((k) => ({ k, kpa: n(`tyre_pressure_${k}`), leak: n(`tyre_leak_${k}`) }));
    const pair = { fl: 'fr', fr: 'fl', rl: 'rr', rr: 'rl' };
    tyres.forEach((x) => { const o = tyres.find((y) => y.k === pair[x.k]).kpa; x.low = isNum(x.kpa) && x.kpa < 220; x.diff = isNum(x.kpa) && isNum(o) && o - x.kpa >= 20 ? o - x.kpa : 0; x.leaking = isNum(x.leak) && x.leak !== 0; });
    return { name: this._cfg.car.name || tr('carDef'), soc: n('state_of_charge'), target: n('target_soc'), ev: n('ev_range'), fuel: n('fuel_level'), fr: n('fuel_range'),
      charging: b('charging'), kw: n('charge_power'), unlocked: b('lock'), doorOpen: b('doors'), parked: b('parked'), online: b('connection'),
      home: loc ? loc.state === 'home' : null, zone: loc ? loc.state : '', odo: n('odometer'), cons: n('consumption_50km'), out: n('outside_temperature'), tyres,
      seen: +(loc && loc.attributes && loc.attributes.gps_utc) || Date.parse(this.st(this.carE('sensor', 'state_of_charge'))?.last_updated || '') };
  }
  /* robot vacuum (Dreame Vacuum integration, entities <kind>.<prefix>_<key>): state, battery, station, consumables,
     rooms to clean (select.<prefix>_room_N_name holds the room name, N is the segment) and the map picture */
  _robInfo() {
    const r = this._cfg.robot || {}, p = r.prefix; if (!p) return null;
    const e = (k, key) => `${k}.${p}_${key}`, v = this.ok(`vacuum.${p}`); if (!v) return null;
    const vs = v.state, bat = this.num(e('sensor', 'battery_level')) ?? NaN;
    const er = this.ok(e('sensor', 'error')), errRaw = er ? String(er.state) : '';
    const err = errRaw && !/^(no[ _-]?error|none|ok|0|idle)$/i.test(errRaw) ? this._robTxt(errRaw) : '';
    const room = this.ok(e('sensor', 'current_room')), stS = this.ok(e('sensor', 'status'));
    const sub = vs === 'cleaning' && room ? tr('rbRoom', room.state) : stS ? this._robTxt(stS.state) : '';
    return { name: r.name || tr('rbTitle'), p, e, vs, bat, err, sub, stTxt: (T[L].rbSt || {})[vs] || this._robTxt(vs) };
  }
  _robTxt(x) { const s = String(x || ''); const m = (T[L].rbVal || {})[s.toLowerCase()]; if (m) return m; const t = s.replace(/_/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); }
  _rob() {
    const x = this._robInfo(), box = this.$('#rb_body'); if (!box) return;
    if (!x) { this.set('rb_body', `<p class="empty">${tr('unavailable')}</p>`); this.set('rb_sum', ''); return; }
    const { e } = x, val = (k) => { const s = this.ok(e('sensor', k)); return s ? s.state : null; };
    const n = (k) => this.num(e('sensor', k));
    const busy = x.vs === 'cleaning' || x.vs === 'returning';
    const info = [];
    if (x.vs === 'cleaning') {
      const pr = n('cleaning_progress'), ar = n('cleaned_area'), tm = n('cleaning_time');
      if (isNum(pr)) info.push(`<b class="num">${fmt(pr)} %</b> ${tr('rbDone')}`);
      if (isNum(ar)) info.push(`<b class="num">${fmt(ar)} m²</b>`);
      if (isNum(tm)) info.push(`<b class="num">${fmt(tm)} min</b>`);
    }
    const chg = this.ok(e('binary_sensor', 'charging_state'));
    const head = `<div class="acu ${busy ? 'on' : ''}"><div class="hd"><em>${esc(x.stTxt)}</em>${x.sub ? `<span>${esc(x.sub)}</span>` : ''}</div>
      <div class="acp">${ic('bat')}<b class="num">${isNum(x.bat) ? fmt(x.bat) + ' %' : '–'}</b>${chg && chg.state === 'on' ? ' ' + tr('rbCharging') : ''}${info.length ? ' · ' + info.join(' · ') : ''}</div>
      ${x.err ? `<div class="rbe">${esc(x.err)}</div>` : ''}
      <div class="rbb">
        ${x.vs === 'cleaning' ? `<button data-rb="pause">${tr('rbPause')}</button>` : `<button class="pri" data-rb="start">${x.vs === 'paused' ? tr('rbResume') : tr('rbStart')}</button>`}
        <button data-rb="home" ${x.vs === 'docked' ? 'disabled' : ''}>${tr('rbHome')}</button>
        ${this.st(e('button', 'start_auto_empty')) ? `<button data-rb="empty">${tr('rbEmpty')}</button>` : ''}
      </div></div>`;
    /* rooms */
    const rooms = Object.keys(this._hass.states).map((id) => { const m = id.match(new RegExp(`^select\\.${x.p}_room_(\\d+)_name$`)); return m ? { seg: +m[1], name: this.ok(id)?.state } : null; })
      .filter((r) => r && r.name).sort((a, b) => a.seg - b.seg);
    const cur = val('current_room');
    const roomsH = rooms.length ? `<div class="rbs"><h4>${tr('rbRooms')}</h4><div class="rbr">${rooms.map((r) => `<button data-rb="room" data-v="${r.seg}" class="${this._rbPend === r.seg ? 'pend' : ''} ${x.vs === 'cleaning' && cur === r.name ? 'on' : ''}">${esc(r.name)}${this._rbPend === r.seg ? `<small>${tr('rbSure')}</small>` : ''}</button>`).join('')}</div></div>` : '';
    /* station */
    const stn = [['clean_water_tank_status', 'rbClean'], ['dirty_water_tank_status', 'rbDirty'], ['dust_bag_status', 'rbBag'], ['self_wash_base_status', 'rbBase'], ['low_water_warning', 'rbLow']]
      .map(([k, l]) => { const v = val(k); return v == null ? '' : `<div><span>${tr(l)}</span><b>${esc(this._robTxt(v))}</b></div>`; }).join('');
    /* consumables, % left */
    const cons = [['main_brush_left', 'rbMain'], ['side_brush_left', 'rbSide'], ['filter_left', 'rbFilter'], ['sensor_dirty_left', 'rbSensor'], ['wheel_dirty_left', 'rbWheel'], ['mop_pad_left', 'rbMop']]
      .map(([k, l]) => { const v = n(k); if (!isNum(v)) return ''; const c = v <= 10 ? 'bad' : v <= 25 ? 'warn' : '';
        return `<div class="rbc ${c}"><span>${tr(l)}</span><i><u style="width:${Math.max(0, Math.min(100, v))}%"></u></i><b class="num">${fmt(v)} %</b></div>`; }).join('');
    /* map picture: only replaced when the camera gives a new picture, so it doesn't flicker */
    const cam = this.ok(e('camera', 'map')), pic = cam && cam.attributes.entity_picture;
    const mapH = pic ? `<div class="rbm"><img alt="${tr('rbMap')}" src="${esc(pic)}"></div>` : '';
    this.set('rb_body', `${head}${roomsH}${stn ? `<div class="rbs"><h4>${tr('rbStation')}</h4><div class="rbt">${stn}</div></div>` : ''}${cons ? `<div class="rbs"><h4>${tr('rbCons')}</h4>${cons}</div>` : ''}${mapH}`);
    this.set('rb_sum', isNum(x.bat) ? `${fmt(x.bat)} %` : '');
  }
  async _robAct(act, v) {
    const x = this._robInfo(); if (!x) return;
    const msg = (t, err) => { const m = this.$('#rb_msg'); if (m) { m.textContent = t; m.classList.toggle('err', !!err); } };
    const vac = { entity_id: `vacuum.${x.p}` };
    try {
      if (act === 'start') await this._hass.callService('vacuum', 'start', vac);
      else if (act === 'pause') await this._hass.callService('vacuum', 'pause', vac);
      else if (act === 'home') await this._hass.callService('vacuum', 'return_to_base', vac);
      else if (act === 'empty') await this._hass.callService('button', 'press', { entity_id: x.e('button', 'start_auto_empty') });
      else if (act === 'room') {
        const seg = +v;
        if (this._rbPend !== seg) { this._rbPend = seg; clearTimeout(this._rbT); this._rbT = setTimeout(() => { this._rbPend = null; this._rob(); }, 4000); this._rob(); return; }   // second tap starts
        this._rbPend = null; clearTimeout(this._rbT);
        await this._hass.callService('dreame_vacuum', 'vacuum_clean_segment', { ...vac, segments: [seg] });
      }
      msg(tr('rbSent'));
    } catch (e) { msg(tr('rbFail', (e && e.message) || e), true); }
    this._rob();
  }
  _car() {
    const x = this.carInfo(); if (!x) return;
    const zone = x.home ? tr('atHome') : x.zone === 'not_home' || !x.zone ? tr('away') : (this._hass.states[`zone.${x.zone}`]?.attributes?.friendly_name || x.zone);
    // a parked car sleeps and drops its connection: that is standby. "No connection" only while driving or after 3 silent days
    const sd = isNum(x.seen) ? new Date(x.seen) : null, hm = sd ? sd.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }) : '–';
    const since = sd && sd.toDateString() !== new Date().toDateString() ? `${sd.toLocaleDateString(LOC(), { day: '2-digit', month: '2-digit' })} ${hm}` : hm;
    const asleep = x.parked !== false && sd && Date.now() - x.seen < 2592e5;
    const how = asleep ? tr('stby').toLowerCase() : tr('offline');
    this._carSub = x.online === false ? `${zone} · ${how} · ${since}` : zone;   // the tile has less room than the window
    this.set('car_sum', [zone, x.online === false ? `${how} · ${tr('carSince', since)}` : ''].filter(Boolean).join(' · '));
    const pct = (v) => `${Math.max(0, Math.min(100, v))}%`;
    this.set('car_bat', `<div class="big num ${isNum(x.soc) && x.soc < 30 ? 'low' : ''}">${isNum(x.soc) ? fmt(x.soc) : '–'} %</div>
      <div class="bar"><i style="width:${isNum(x.soc) ? pct(x.soc) : 0}"></i>${isNum(x.target) ? `<b style="left:${pct(x.target)}"></b>` : ''}</div>
      <div class="rg"><span>${tr('ev')} <b class="num">${isNum(x.ev) ? fmt(x.ev) : '–'} km</b></span><span>${isNum(x.target) ? tr('target', fmt(x.target)) : ''}</span></div>
      ${isNum(x.fuel) || isNum(x.fr) ? `<div class="bar fuel"><i style="width:${isNum(x.fuel) ? pct(x.fuel) : 0}"></i></div>
      <div class="rg"><span>${tr('fuel')} <b class="num">${isNum(x.fr) ? fmt(x.fr) : '–'} km</b></span><span class="num">${isNum(x.fuel) ? fmt(x.fuel) + ' %' : ''}</span></div>` : ''}`);
    const pill = (cls, text, id) => `<span class="pill ${cls}" ${id ? `data-id="${esc(id)}"` : ''}><i></i>${text}</span>`;
    this.set('car_pills', [
      x.charging ? pill('chg', tr('chargingKw', fmtW(isNum(x.kw) ? x.kw * 1000 : NaN)), this.carE('binary_sensor', 'charging')) : x.charging === false ? pill('mut', tr('notCharging'), this.carE('binary_sensor', 'charging')) : '',
      x.unlocked === null ? '' : pill(x.unlocked ? 'warn' : '', x.unlocked ? tr('unlocked') : tr('locked'), this.carE('binary_sensor', 'lock')),
      x.doorOpen === null ? '' : pill(x.doorOpen ? 'warn' : '', x.doorOpen ? tr('doorOpen') : tr('doorsShut'), this.carE('binary_sensor', 'doors')),
      x.online ? pill('', tr('online'), this.carE('binary_sensor', 'connection')) : '',
    ].join(''));
    this.set('car_foot', [isNum(x.odo) ? `${tr('odo')} <b class="num">${fmt(x.odo)} km</b>` : '', isNum(x.cons) ? `${tr('cons')} <b class="num">${fmt(x.cons, 1)} kWh/100 km</b>` : '',
      isNum(x.out) ? `${tr('outside')} <b class="num">${fmt(x.out)}°</b>` : ''].filter(Boolean).join(' · '));
    this.set('car_ty', x.tyres.map((y) => `<div class="ty ${y.low || y.leaking ? 'low' : y.diff ? 'dif' : ''}" data-id="${esc(this.carE('sensor', `tyre_pressure_${y.k}`))}"><span>${tr(y.k)}</span><b class="num">${isNum(y.kpa) ? fmt(y.kpa / 100, 2) : '–'}</b> <small>bar</small></div>`).join(''));
  }
  /* car controls: found by domain and words in the entity id, so a renamed control still works */
  /* controls come from the BYD cloud integration (hass-byd-vehicle: lock.<car>_lock, climate.<car>_climate ...),
     which works with the car off; OverDrive keeps the read-only data. Its prefix is the lock entity minus "_lock". */
  ctlPrefix() {
    const c = this._cfg.car || {}; if (c.ctl) return c.ctl;
    const od = c.prefix || '';
    const id = Object.keys(this._hass.states).find((x) => /^lock\..+_lock$/.test(x) && !(od && x.startsWith(`lock.${od}`)));
    return id ? id.slice(5, -5) : '';
  }
  carFind(domain, ...words) {
    const p = this._ctl; if (!p) return '';
    return Object.keys(this._hass.states).find((id) => id.startsWith(`${domain}.${p}`) && words.every((w) => id.includes(w))) || '';
  }
  /* tailgate: OverDrive's `tailgate` key (OPEN / CLOSE / STOP) shows up as a cover; buttons as a fallback */
  carTail() {
    for (const w of ['tailgate', 'trunk', 'boot', 'hayon']) { const id = this.carFind('cover', w); if (id) return { cover: id }; }
    const b = (w) => ['tailgate', 'trunk', 'boot'].map((x) => this.carFind('button', x, w)).find(Boolean) || '';
    const open = b('open'), close = b('close');
    return open || close ? { open, close, stop: b('stop'), sensor: ['tailgate', 'trunk', 'boot'].map((x) => this.carFind('binary_sensor', x)).find(Boolean) || '' } : null;
  }
  carCtl() {
    return { climate: this.carFind('climate', 'climate'), wheel: this.carFind('switch', 'steering_wheel'), lock: this.carFind('lock'), tail: this.carTail(),
      seats: [['drvHeat', 'driver_seat_heating'], ['drvVent', 'driver_seat_ventilation'], ['psgHeat', 'passenger_seat_heating'], ['psgVent', 'passenger_seat_ventilation']]
        .map(([k, w]) => ({ k, id: this.carFind('select', w), vent: w.includes('vent') })).filter((x) => x.id) };
  }
  /* seat level label: off / low / medium / high -> Oprit, 1, 2, 3 (anything else as the car names it) */
  lvLabel(o) { const x = String(o).toLowerCase(); return /^(off|0|none|oprit)$/.test(x) ? tr('lvOff') : /low|^1$/.test(x) ? '1' : /med|mid|^2$/.test(x) ? '2' : /high|^3$/.test(x) ? '3' : o; }
  _carControls() {
    const box = this.$('#car_cc'); if (!box || !(this._cfg.car || {}).prefix) return;
    // no controls through OverDrive: they only work while the car is on and changes made in the car are not
    // reported back. They appear only when the BYD cloud integration is installed.
    this._ctl = CAR_CONTROLS ? this.ctlPrefix() : '';
    if (!this._ctl) { box.hidden = true; return; }
    const c = this.carCtl(); box.hidden = !c.climate && !c.seats.length && !c.wheel && !c.lock && !c.tail; if (box.hidden) return;
    const cl = this.st(c.climate), a = (cl && cl.attributes) || {}, on = !!cl && !['off', 'unavailable', 'unknown'].includes(cl.state);
    if (!isNum(this._carT)) this._carT = isNum(+a.temperature) ? +a.temperature : 22;
    const step = +a.target_temp_step || 1, lo = +a.min_temp || 17, hi = +a.max_temp || 33;
    this._carT = Math.max(lo, Math.min(hi, this._carT));
    const clim = c.climate ? `<div class="clim"><div class="ch"><h3>${tr('climate')}</h3><b>${on ? tr('climOn') : tr('climOff')}</b><span class="num">${[on && isNum(+a.temperature) ? tr('setTo', fmt(+a.temperature)) : '', isNum(+a.current_temperature) ? `${tr('inside')} ${fmt(+a.current_temperature)}°` : ''].filter(Boolean).join(' · ')}</span></div>
        <div class="tt"><button data-car="temp" data-v="${-step}" aria-label="−">−</button><b class="num">${fmt(this._carT, step < 1 ? 1 : 0)}°</b><button data-car="temp" data-v="${step}" aria-label="+">+</button>
          <button class="act ${on ? 'off' : ''}" data-car="clim" data-v="${on ? 'off' : 'on'}">${on ? tr('turnOff') : tr('turnOn')}</button>
          <button class="act pre ${this._preArm ? 'arm' : ''}" data-car="preheat" title="${tr('preheat')}: ${tr('preheatHint')}">${this._preArm ? tr('preheatArm') : tr('preheat')}</button></div></div>` : '';
    // the BYD seats have two levels: OverDrive also offers "Medium", which the car does not have, so it is left out
    const seat = (x) => { const s = this.st(x.id), opts = ((s && s.attributes.options) || []).filter((o) => !/med|mid/i.test(o)); let n = 0;
      const label = (o) => (this.lvLabel(o) === tr('lvOff') ? tr('lvOff') : String(++n));
      return `<div class="seat"><span>${tr(x.k)}</span><div class="lv ${x.vent ? 'vent' : ''}">${opts.map((o) => `<button data-car="sel:${esc(x.id)}" data-v="${esc(o)}" class="${s && s.state === o ? 'on' : ''} ${this.lvLabel(o) === tr('lvOff') ? 'z' : ''}">${esc(label(o))}</button>`).join('')}</div></div>`; };
    const w = this.st(c.wheel), wOn = !!w && w.state === 'on';
    const seats = c.seats.length || c.wheel ? `<div><h3>${tr('seats')}</h3><div class="seats">${c.seats.map(seat).join('')}
        ${c.wheel ? `<div class="seat"><span>${tr('wheel')}</span><div class="lv"><button data-car="wheel" data-v="off" class="${w && !wOn ? 'on' : ''} z">${tr('lvOff')}</button><button data-car="wheel" data-v="on" class="${wOn ? 'on' : ''}">${tr('on')}</button></div></div>` : ''}</div></div>` : '';
    // lock / unlock: only when the car exposes a lock entity; two taps, like pre-heat
    const lk = this.st(c.lock), locked = !!lk && lk.state === 'locked';
    const lock = c.lock ? `<div class="clim"><div class="ch lk"><h3>${tr('lockTitle')}</h3><b>${lk ? (locked ? tr('locked') : tr('unlocked')) : '–'}</b>
        <button class="act ${this._lockArm ? 'arm' : locked ? '' : 'off'}" data-car="lock" data-v="${locked ? 'unlock' : 'lock'}">${this._lockArm ? tr('lkArm') : locked ? tr('doUnlock') : tr('doLock')}</button></div></div>` : '';
    // tailgate: open needs two taps (it can't be undone from afar), close and stop go at once
    let tail = '';
    if (c.tail) {
      const ts = this.st(c.tail.cover || c.tail.sensor), v = ts ? ts.state : '';
      const word = { open: tr('tOpen'), on: tr('tOpen'), closed: tr('tClosed'), off: tr('tClosed'), opening: tr('tOpening'), closing: tr('tClosing') }[v] || '–';
      const moving = v === 'opening' || v === 'closing', canStop = c.tail.cover || c.tail.stop;
      tail = `<div class="clim tail"><div class="ch"><h3>${tr('tailTitle')}</h3><b>${word}</b></div>
        <div class="tb"><button class="act ${this._tailArm ? 'arm' : ''}" data-car="tail" data-v="open">${this._tailArm ? tr('tArm') : tr('tDoOpen')}</button>
        <button class="act off" data-car="tail" data-v="close">${tr('tDoClose')}</button>
        ${canStop ? `<button class="act z ${moving ? '' : 'dim'}" data-car="tail" data-v="stop">${tr('tStop')}</button>` : ''}</div></div>`;
    }
    const left = lock + clim + tail, html = (left ? `<div class="ccl">${left}</div>` : '') + seats; this.put(box, html);
  }
  async _carCmd(kind, v) {
    const c = this.carCtl(), msg = (t, err) => { const m = this.$('#car_msg'); if (m) { m.textContent = t || ''; m.classList.toggle('err', !!err); } };
    const call = (d, s, data) => this._hass.callService(d, s, data);
    // wait for the car to report the new state; a sleeping head unit never does
    const confirm = (id, test) => { clearTimeout(this._carW); const t0 = Date.now();
      const tick = () => { const s = this.st(id); if (s && test(s)) { msg(''); return; } if (Date.now() - t0 > 60000) { msg(tr('noConfirm'), true); return; } this._carW = setTimeout(tick, 1000); }; tick(); };
    try {
      if (kind === 'temp') { this._carT = (+this._carT || 22) + +v; this._carControls(); return; }
      if (kind === 'clim') {
        msg(tr('sent'));
        if (v === 'off') { await call('climate', 'turn_off', { entity_id: c.climate }); confirm(c.climate, (s) => s.state === 'off'); return; }
        await this._climOn(c); confirm(c.climate, (s) => s.state !== 'off'); return;
      }
      if (kind === 'preheat') {      // two taps: the first one arms it for 5 seconds
        if (!this._preArm) { this._preArm = true; this._carControls(); clearTimeout(this._preT); this._preT = setTimeout(() => { this._preArm = false; this._carControls(); }, 5000); return; }
        this._preArm = false; clearTimeout(this._preT); msg(tr('sent'));
        await this._climOn(c);
        const drv = c.seats.find((x) => x.k === 'drvHeat');
        if (drv) { const opts = this.st(drv.id)?.attributes?.options || []; const top = opts.find((o) => /high|^3$/i.test(o)) || opts[opts.length - 1]; if (top) await call('select', 'select_option', { entity_id: drv.id, option: top }); }
        if (c.wheel) await call('switch', 'turn_on', { entity_id: c.wheel });
        this._carControls(); confirm(c.climate, (s) => s.state !== 'off'); return;
      }
      if (kind === 'lock') {
        if (!this._lockArm) { this._lockArm = true; this._carControls(); clearTimeout(this._lockT); this._lockT = setTimeout(() => { this._lockArm = false; this._carControls(); }, 5000); return; }
        this._lockArm = false; clearTimeout(this._lockT); msg(tr('sent'));
        await call('lock', v, { entity_id: c.lock }); this._carControls(); confirm(c.lock, (s) => s.state === (v === 'lock' ? 'locked' : 'unlocked')); return;
      }
      if (kind === 'tail') {
        const t = c.tail; if (!t) return;
        if (v === 'open' && !this._tailArm) { this._tailArm = true; this._carControls(); clearTimeout(this._tailT); this._tailT = setTimeout(() => { this._tailArm = false; this._carControls(); }, 5000); return; }
        this._tailArm = false; clearTimeout(this._tailT); msg(tr('sent'));
        if (t.cover) await call('cover', { open: 'open_cover', close: 'close_cover', stop: 'stop_cover' }[v], { entity_id: t.cover });
        else if (t[v]) await call('button', 'press', { entity_id: t[v] });
        this._carControls();
        const id = t.cover || t.sensor;
        if (id && v !== 'stop') confirm(id, (s) => (v === 'open' ? ['open', 'opening', 'on'] : ['closed', 'closing', 'off']).includes(s.state)); else msg('');
        return;
      }
      if (kind === 'wheel') { msg(tr('sent')); await call('switch', v === 'on' ? 'turn_on' : 'turn_off', { entity_id: c.wheel }); confirm(c.wheel, (s) => s.state === v); return; }
      if (kind.startsWith('sel:')) { const id = kind.slice(4); msg(tr('sent')); await call('select', 'select_option', { entity_id: id, option: v }); confirm(id, (s) => s.state === v); }
    } catch (e) { msg(tr('cmdErr', e && e.message ? e.message : e), true); }
  }
  async _climOn(c) {
    const a = this.st(c.climate)?.attributes || {}, modes = a.hvac_modes || [];
    const mode = ['auto', 'heat_cool', 'heat'].find((m) => modes.includes(m)) || modes.find((m) => m !== 'off');
    // temperature first, then the start: through the cloud each call is a separate command to the car
    await this._hass.callService('climate', 'set_temperature', { entity_id: c.climate, temperature: this._carT });
    if (mode) await this._hass.callService('climate', 'set_hvac_mode', { entity_id: c.climate, hvac_mode: mode });
    else await this._hass.callService('climate', 'turn_on', { entity_id: c.climate });
  }
  /* ---------- fixed programs kept on a Shelly: HHMM numbers (545 = 05:45) and an on/off component */
  hhmm(id) { const v = this.num(id); if (!isNum(v) || v < 0 || v > 2359 || v % 100 > 59) return null; return Math.floor(v / 100) * 60 + (Math.round(v) % 100); }
  clock(min) { return min === null ? '–' : `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`; }
  progState(p, d = new Date()) {
    const en = this.ok(p.enabled), on = !!en && en.state === 'on', s = this.hhmm(p.start), e = this.hhmm(p.stop);
    const now = d.getHours() * 60 + d.getMinutes(), dow = d.getDay(), dayOk = !p.weekdays || (dow >= 1 && dow <= 5);
    const inside = s !== null && e !== null && s !== e && (s < e ? now >= s && now < e : now >= s || now < e);   // same rule as the script
    let run = on && dayOk && inside, skip = '';
    if (run) {   // the Wilo script may skip a program that is not needed (its reason says so)
      const lbl = `${this.clock(s)}-${this.clock(e)}`;
      for (const x of ((this._cfg.heating || {}).equipment || [])) {
        const w = x.reason && this.ok(x.reason); if (!w) continue;
        const m = /^Program\s+(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)\s+(sarit|sărit|oprit mai devreme)/i.exec(w.state);
        if (m && `${m[1]}-${m[2]}` === lbl) { skip = /oprit/i.test(m[3]) ? 'early' : 'skip'; run = false; break; }
      }
    }
    return { on, na: !en, s, e, run, skip };
  }
  _programs() {
    const list = ((this._cfg.heating || {}).programs) || [], box = this.$('#pg_list'); if (!box || !list.length) return;
    const st = list.map((p) => this.progState(p));
    // summary
    this.set('pg_list', list.map((p, k) => { const x = st[k];
      return `<div class="pr ${x.run ? 'run' : x.skip ? 'skp' : x.on ? 'en' : 'off'}"><div><b>${esc(p.name || `Program ${k + 1}`)}</b><span class="num">${p.weekdays ? tr('weekdays') : tr('daily')} · ${this.clock(x.s)}–${this.clock(x.e)}</span></div><em>${x.na ? tr('unavailable') : x.run ? tr('pRunning') : x.skip ? tr(x.skip === 'early' ? 'pEarly' : 'pSkipped') : x.on ? tr('pEnabled') : tr('pDisabled')}</em></div>`; }).join(''));
    const run = list.filter((p, k) => st[k].run);
    this._progRun = run.length;
    this._pgNext = list.reduce((b, p, k) => { if (!st[k].on || st[k].s === null) return b;
      for (let dd = 0; dd < 8; dd++) { const d = new Date(); d.setDate(d.getDate() + dd); d.setHours(Math.floor(st[k].s / 60), st[k].s % 60, 0, 0);
        if (p.weekdays && (d.getDay() === 0 || d.getDay() === 6)) continue; if (d > new Date()) return !b || d < b.d ? { d, n: p.name || `Program ${k + 1}` } : b; } return b; }, null);
    const skp = list.filter((p, k) => st[k].skip);
    let sum = run.length ? tr('runningNow', run.map((p) => esc(p.name)).join(', ')) : skp.length ? tr('skippedNow', skp.map((p) => esc(p.name)).join(', ')) : '';
    if (!sum) {   // the next start among the enabled programs
      let best = null; const now = new Date();
      list.forEach((p, k) => { if (!st[k].on || st[k].s === null) return;
        for (let dd = 0; dd < 8; dd++) { const d = new Date(now); d.setDate(d.getDate() + dd); d.setHours(Math.floor(st[k].s / 60), st[k].s % 60, 0, 0);
          if (p.weekdays && (d.getDay() === 0 || d.getDay() === 6)) continue; if (d > now) { if (!best || d < best.d) best = { d, p }; break; } } });
      sum = best ? tr('nextAt', esc(best.p.name), best.d.toDateString() === now.toDateString() ? tr('todayW') : new Date(now.getTime() + 864e5).toDateString() === best.d.toDateString() ? tr('tomorrowW') : best.d.toLocaleDateString(LOC(), { weekday: 'long' }), this.clock(st[list.indexOf(best.p)].s)) : tr('noneEnabled');
    }
    this.set('pg_sum', sum);
    // editor
    const ed = this.$('#pg_edit'), open = !!this._progOpen;
    ed.hidden = !open; box.hidden = open; this.$('#pg_hint').hidden = open; box.setAttribute('aria-expanded', String(open));
    if (!open) return;
    const writable = (id, kind) => (kind === 'toggle' ? /^(switch|input_boolean)\./ : /^(number|input_number)\./).test(id || '');
    if (!this._progBuilt) {
      ed.innerHTML = list.map((p, k) => `<div class="pe1"><div class="pt"><div><b>${esc(p.name || `Program ${k + 1}`)}</b><br><span>${p.weekdays ? tr('weekdays') : tr('daily')}</span></div>
          <label class="tg" aria-label="${esc(p.name)}"><input type="checkbox" id="pe${k}_on" ${writable(p.enabled, 'toggle') ? '' : 'disabled'}><i></i></label></div>
        <div class="tm"><label><span>${tr('start')}</span><input type="text" inputmode="numeric" maxlength="5" placeholder="hh:mm" autocomplete="off" id="pe${k}_s" ${writable(p.start) ? '' : 'disabled'}></label>
          <label><span>${tr('end')}</span><input type="text" inputmode="numeric" maxlength="5" placeholder="hh:mm" autocomplete="off" id="pe${k}_e" ${writable(p.stop) ? '' : 'disabled'}></label></div>
        <p class="perr" id="pe${k}_err"></p></div>`).join('') + `<button class="done" id="pg_done">${tr('done')}</button>`;
      this._progBuilt = true;
    }
    const focus = this.shadowRoot.activeElement;
    list.forEach((p, k) => {    // fresh values, but never under the user's fingers
      const cb = this.$(`#pe${k}_on`), a = this.$(`#pe${k}_s`), b = this.$(`#pe${k}_e`);
      if (cb && cb !== focus) cb.checked = st[k].on;
      if (a && a !== focus && st[k].s !== null) a.value = this.clock(st[k].s);
      if (b && b !== focus && st[k].e !== null) b.value = this.clock(st[k].e);
    });
  }
  async _progChange(el) {
    const m = /^pe(\d+)_(on|s|e)$/.exec(el && el.id || ''); if (!m) return;
    const k = +m[1], p = (((this._cfg.heating || {}).programs) || [])[k]; if (!p) return;
    const err = (x) => { const e = this.$(`#pe${k}_err`); if (e) e.textContent = x || ''; };
    try {
      if (m[2] === 'on') {
        const dom = p.enabled.split('.')[0];
        await this._hass.callService(dom, el.checked ? 'turn_on' : 'turn_off', { entity_id: p.enabled });
      } else {
        // 24 h text: "05:45", "5:45", "5.45" or "545"
        const t24 = (x) => { const q = /^\s*(\d{1,2})[:.]?(\d{2})\s*$/.exec(String(x || '')); if (!q) return null; const h = +q[1], mi = +q[2]; return h <= 23 && mi <= 59 ? h * 60 + mi : null; };
        const mins = t24(el.value); if (mins === null) { err(tr('badTime')); return; }
        el.value = this.clock(mins);
        const h = Math.floor(mins / 60), mi = mins % 60;
        if (t24(this.$(`#pe${k}_${m[2] === 's' ? 'e' : 's'}`).value) === mins) { err(tr('sameTime')); return; }
        const id = m[2] === 's' ? p.start : p.stop;
        await this._hass.callService(id.split('.')[0], 'set_value', { entity_id: id, value: h * 100 + mi });   // HHMM, as the script reads it
      }
      err('');
    } catch (e) { err(tr('saveErr', e && e.message ? e.message : e)); }
  }
  _time() {
    const d = new Date(); const narrow = (this.offsetWidth || 1000) < 600;   // phones: "Mie, 18 nov." instead of the full date
    const s = d.toLocaleDateString(LOC(), narrow ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' });
    this.set('date', esc(s.charAt(0).toUpperCase() + s.slice(1)) + ' · ' + d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' }));
  }

  /* ---------- values into the skeleton */
  _update() {
    if (!this._built) return;
    const c = this._cfg, v = this.live();
    // weather
    const w = this.ok(c.weather);
    if (w) {
      const lbl = T[L].wx[w.state] || w.state, i = WX[w.state] || 'cloud';
      const day = (d, k) => { if (k === 0 && new Date(d).toDateString() === new Date().toDateString()) return tr('today'); const s = new Date(d).toLocaleDateString(LOC(), { weekday: 'short' }).replace('.', ''); return s.charAt(0).toUpperCase() + s.slice(1); };
      const fc = (this._fc || []).slice(0, 3).map((d, k) => `<div><span>${esc(day(d.datetime, k))}</span>${ic(WX[d.condition] || 'cloud')}<b class="num">${fmt(d.temperature)}°</b><small class="num">${fmt(d.templow)}°</small></div>`).join('');
      this.set('wx', `<span class="wn">${ic(i)}<div><b class="num">${fmt(w.attributes.temperature, 0)}°</b> ${esc(lbl)}</div></span>${fc ? `<div class="fc">${fc}</div>` : ''}`);
    }
    // chips
    this._fx(v);
    if (this._inv()) { const iv = this._ivNow(); this.set('c_inv', iv.v); this.set('c_inv_l', iv.l); if (this.$('#ivm') && !this.$('#ivm').hidden) this._ivDraw(); }
    // flow
    const go = (id, on, rev) => { const p = this.$('#' + id); if (p) { p.classList.toggle('go', !!on); p.classList.toggle('rev', !!rev); } };
    go('l_pv', v.pv > 30, false);
    go('l_load', v.load > 30, false);
    go('l_grid', Math.abs(v.grid) > 30, v.grid < 0);          // import: grid -> hub; export: reverse
    go('l_bat', Math.abs(v.bat) > 30, v.bat < 0);            // charging: hub -> battery; discharging: reverse
    // speed with power (faster dots for more kW), and the scene: panels lit, windows lit, battery bars
    const spd = (id, w) => { const p = this.$('#' + id); if (p) p.style.animationDuration = `${Math.max(0.3, 1.6 - Math.log10(Math.max(30, Math.abs(w || 0))) / 3).toFixed(2)}s`; };
    spd('l_pv', v.pv); spd('l_load', v.load); spd('l_grid', v.grid); spd('l_bat', v.bat);
    this.$('#pnl')?.classList.toggle('on', v.pv > 30); this.$('#sun')?.classList.toggle('on', v.pv > 30);
    this.$('#wins')?.classList.toggle('on', v.load > 250);
    this.$('#fsc')?.classList.toggle('dim', !(v.load > 250));
    { const tk = (this._cfg.today || {}).pv_today, pt = tk ? this.kwh(tk) : NaN; this.set('v_pvs', isNum(pt) ? tr('fToday', fmt(pt, pt >= 100 ? 0 : 1)) : tr('fSolar')); }
    this.set('v_loads', tr('fNow'));
    for (let k = 0; k < 5; k++) { const sg = this.$('#b_seg' + k); if (sg) { const on = isNum(v.soc) && v.soc > k * 20 + 2; sg.classList.toggle('on', on && v.soc > 20); sg.classList.toggle('low', on && v.soc <= 20); } }
    this.set('v_pv', fmtW(v.pv)); this.set('v_load', fmtW(v.load));
    this.set('v_grid', isNum(v.grid) ? fmtW(Math.abs(v.grid)) : '–'); this.set('v_gridl', v.grid > 30 ? tr('import') : v.grid < -30 ? tr('export') : tr('fGrid'));
    this.set('v_bat', isNum(v.soc) ? `${fmt(v.soc)} %` : '–'); this.set('v_batl', v.bat > 30 ? tr('charging', fmtW(v.bat)) : v.bat < -30 ? tr('discharging', fmtW(-v.bat)) : tr('idleBat'));
    const self = this.own(v);
    this.set('f_state', isNum(self) ? tr('selfNow', fmt(self)) : '');
    this.set('f_leg', [
      this.e.pv1 ? `<div><span>MPPT 1</span><b class="num">${fmtW(v.pv1)}</b></div>` : '',
      this.e.pv2 ? `<div><span>MPPT 2</span><b class="num">${fmtW(v.pv2)}</b></div>` : '',
      this.e.grid_v ? `<div><span>${tr('gridV')}</span><b class="num">${fmt(v.gv)} V</b></div>` : '',
      `<div><span>${tr('battery')}</span><b class="num">${this.batTime(v)}</b></div>`,
    ].join(''));
    this._today();
    // thermostats
    let heating = 0;
    (c.thermostats || []).forEach((t, k) => {
      const s = this.ok(t.entity), a = (s && s.attributes) || {};
      const cur = parseFloat(a.current_temperature), tgt = parseFloat(a.temperature);
      // a thermostat that does not report hvac_action can name the entity that shows its heat demand (a relay)
      const hs = t.heat ? this.ok(t.heat) : null;
      const act = s && s.state === 'off' ? 'off' : hs ? (/^(on|true|1|pornit|heating|da|yes)$/i.test(hs.state) ? 'heating' : 'idle') : a.hvac_action;
      const on = act === 'heating'; if (on) heating++;
      const chip = !s ? tr('unavailable') : act ? (T[L].action[act] || act) : (T[L].mode[s.state] || s.state);
      const pos = (x) => `${Math.max(0, Math.min(100, (x - 14) / 14 * 100))}%`;   // scale 14–28 °C
      const el = this.$('#th' + k); if (!el) return;
      el.classList.toggle('on', on); el.classList.toggle('na', !s);
      const html = `<div class="n">${esc(t.name || a.friendly_name || t.entity)}<em>${esc(chip)}</em></div>
        <div class="t num">${isNum(cur) ? fmt(cur, 1) : '–'}<sup>°C</sup></div>
        <div class="scale">${isNum(tgt) ? `<span class="tgt" style="left:${pos(tgt)}"></span>` : ''}${isNum(cur) ? `<span class="cur" style="left:${pos(cur)}"></span>` : ''}</div>
        <div class="s num">${isNum(tgt) ? tr('setTo', fmt(tgt, 1)) : tr('noTarget')}${isNum(parseFloat(a.current_humidity)) ? ` · ${tr('humidity', fmt(parseFloat(a.current_humidity)))}` : ''}</div>`;
      this.put(el, html);
    });
    this._heating = heating;
    if (this.$('#thm') && !this.$('#thm').hidden) this._thDraw();
    this.set('h_sum', (c.thermostats || []).length ? tr('zonesHeating', heating) : '');
    // boiler room
    const h = c.heating || {};
    const pt = this.num(h.puffer), at = this.num(h.acm);
    this.$('.rm')?.classList.toggle('two', !!(h.puffer && h.acm));
    // tanks: level on a 20–80 °C scale; hot water feels hot sooner than the buffer tank
    const tank = (k, v, hot, warm) => {
      const lv = this.$(`#${k}_lv`); if (lv) lv.style.height = isNum(v) ? `${Math.max(4, Math.min(100, (v - 20) / 60 * 100))}%` : '0';
      this.set(`${k}_v`, isNum(v) ? `${fmt(v, 1)}°` : '–');
      this.set(`${k}_s`, !isNum(v) ? tr('unavail') : v >= hot ? tr('hot') : v >= warm ? tr('warm') : tr('cold'));
    };
    if (h.puffer) tank('t', pt, 55, 40);
    if (h.acm) tank('a', at, 50, 40);
    if (h.puffer || h.acm) {   // one chart, one scale, a line for each tank
      const ser = [[h.puffer, '#p_line', '--heat', tr('puffer')], [h.acm, '#a_line', '--sun', tr('acm')]].filter((x) => x[0])
        .map(([id, sel, col, n]) => ({ sel, col, n, pts: this.series(id, (st) => parseFloat(st)) }));
      const all = ser.flatMap((x) => x.pts.map((p) => p[1]));
      if (all.length > 1) {
        const lo = Math.floor(Math.min(...all) - 2), hi = Math.ceil(Math.max(...all) + 2);
        for (const x of ser) this.$(x.sel)?.setAttribute('d', x.pts.length > 1 ? this.path(x.pts, 600, 96, lo, hi) : '');
        const pp = ser.find((x) => x.sel === '#p_line');
        this.$('#p_area')?.setAttribute('d', pp && pp.pts.length > 1 ? this.path(pp.pts, 600, 96, lo, hi, true) : '');
        this.set('p_mm', ser.filter((x) => x.pts.length > 1).map((x) => { const v = x.pts.map((p) => p[1]);
          return `<span class="lg">${ser.length > 1 ? `<i style="background:var(${x.col})"></i>${esc(x.n)} ` : 'min '}<b class="num">${fmt(Math.min(...v), 1)}°</b>${ser.length > 1 ? '–' : ' · max '}<b class="num">${fmt(Math.max(...v), 1)}°</b></span>`; }).join(''));
      } else this.set('p_mm', this._hist ? tr('noHistory') : tr('loading'));
    }
    const txt = (id) => { const s = this.ok(id); if (!s) return '–'; const u = s.attributes.unit_of_measurement; return esc(s.state + (u ? ' ' + u : '')); };
    if (h.mode) {
      this.set('m_mode', txt(h.mode));
      const ms = this.ok(h.mode);
      this.$('#m_btn')?.classList.toggle('man', !!ms && !/^auto/i.test(ms.state));   // a manual mode stands out
      this.set('m_why', h.reason && this.ok(h.reason) ? esc(this.ok(h.reason).state) : '');
      if (this._modeOpen) this._opts();
    }
    if (h.demand) this.set('m_dem', txt(h.demand));
    let running = 0;
    (h.equipment || []).forEach((x, k) => {
      const s = this.st(x.entity), na = !s || s.state === 'unavailable' || s.state === 'unknown', on = !na && s.state === 'on';
      if (on) running++;
      const el = this.$('#eq' + k); if (!el) return;
      el.className = `${on ? 'on' : ''} ${on && x.alert ? 'al' : ''} ${na ? 'na' : ''}`;
      const ms = this.onToday(x.entity);
      // an optional sensor on the row (e.g. the hot water tank temperature), before the runtime
      const vals = (x.values || (x.value ? [{ entity: x.value, label: x.label }] : [])).map((v) => {
        const vs = this.ok(v.entity); if (!vs) return '';
        const vn = parseFloat(vs.state), u = vs.attributes.unit_of_measurement || '';
        const n = isNum(vn) ? fmt(vn, Number.isInteger(vn) || Math.abs(vn) >= 100 ? 0 : 1) : esc(vs.state);
        return `<span class="nw">${v.label ? esc(v.label) + ' ' : ''}<b class="num">${n}${u ? (u.startsWith('°') ? '' : ' ') + esc(u) : ''}</b></span>`;
      }).filter(Boolean);
      // one sensor stays on the runtime line; several get a line of their own
      const val = vals.length === 1 ? vals[0] : '';
      const sub = [val, isNum(ms) ? (ms >= 60000 ? tr('ranToday', dur(ms)) : tr('notToday')) : ''].filter(Boolean).join(' · ');
      const more = vals.length > 1 ? `<small class="eqv">${vals.join(' · ')}</small>` : '';
      const pw = this._acPow(x);
      const why = x.reason && this.ok(x.reason) ? this.ok(x.reason).state : '';
      const md = x.mode ? this.ok(x.mode) : null;
      const html = `<i>${ic(x.icon || 'dev')}</i><span>${esc(x.name || s?.attributes?.friendly_name || x.entity)}${sub ? `<small>${sub}</small>` : ''}${more}${pw ? `<small class="eqp">${pw}</small>` : ''}${why ? `<small class="why">${esc(why)}</small>` : ''}</span>`
        + (md ? `<button class="eqm ${/^auto/i.test(md.state) ? '' : 'man'}" data-eqmode="${k}" aria-expanded="${this._eqOpen === k}">${esc(md.state)}</button>` : '')
        + `<em>${na ? tr('unavailable') : on ? tr('on') : tr('off')}</em>`;
      this.put(el, html);
    });
    if (this._eqOpen != null) this._eqOpts();
    this.set('r_sum', (h.equipment || []).length ? tr('running', running, (h.equipment || []).length) : '');
    this._bill(); this._devices(); this._lights(); this._acs(); this._dhm(); this._cns(); this._car(); this._carControls(); this._rob(); this._hp(); this._alerts(v, pt); this._programs(); this._coming(); this._mnav();
    if (this._wxEl) this._wxEl.hass = this._hass;
    this._balance();
  }
  /* the strip under the photo: only what needs attention, empty (hidden) when all is well */
  /* unpaid bills, the nearest due date first */
  _due() {
    const c = this._cfg;
    return (c.hidro || []).map((x) => [x, this.billInfo(x)]).filter(([, b]) => b && !b.paid)
      .concat((c.bills || []).map((x) => { const b = this.xbill(x); return [{ name: b && b.name }, b && { paid: b.paid, s: lei(b.amt), due: dfmt(b.due), days: b.days, open: 0 }]; }).filter(([, b]) => b && !b.paid))
      .sort((x, y) => (isNum(x[1].days) ? x[1].days : 1e9) - (isNum(y[1].days) ? y[1].days : 1e9));
  }
  /* what comes next: heating program, outdoor lights, the nearest bill, tomorrow's sun. By time; a tap opens the card */
  _coming() {
    if (!this.$('#upc')) return;
    const now = new Date(), day = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }, it = [];
    const hm = (d) => d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit', hour12: false });
    const when = (d) => (d < day(1) ? hm(d) : d < day(2) ? `${tr('upTom')} ${hm(d)}` : d.toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }));
    if (this._pgNext && this._pgNext.d > now) it.push([this._pgNext.d, 'prog', 'clock', this._pgNext.n, when(this._pgNext.d)]);
    if (this._litAt && this._litAt.d > now) it.push([this._litAt.d, 'lit', 'bulb', tr(this._litAt.on ? 'upOn' : 'upOff'), when(this._litAt.d)]);
    const b = this._due().find(([, x]) => isNum(x.days) && x.days >= 0);
    if (b) { const d = day(b[1].days); d.setHours(23, 59); it.push([d, 'bill', 'bill', `${esc(tr('upBill', b[0].name || b[0].id || ''))}<small>${esc(b[1].s || '')}</small>`, b[1].days === 0 ? tr('today').toLowerCase() : b[1].days === 1 ? tr('upTom') : d.toLocaleDateString(LOC(), { day: 'numeric', month: 'short' })]); }
    const f = (this._cfg.today || {}).forecast_tomorrow, k = f ? this.kwh(f) : NaN;
    if (isNum(k)) it.push([day(1), 'flow', 'sun', tr('upSun'), `~${fmt(k, k >= 100 ? 0 : 1)}\u00a0kWh`]);
    it.sort((x, y) => x[0] - y[0]);
    this.set('upc', it.length ? `<h3>${tr('upTitle')}</h3>${it.map(([, m, i, n, w]) => `<button class="up" data-mb="${m}">${ic(i)}<span>${m === 'bill' ? n : esc(n)}</span><b class="num">${esc(w)}</b></button>`).join('')}` : '');
  }
  _alerts(v, pt) {
    const c = this._cfg, lim = c.alerts || {}, out = [], now = Date.now();
    const add = (bad, icon, text, id, info) => out.push(`<${id ? `button data-id="${esc(id)}"` : 'div'} class="al ${bad ? 'bad' : info ? 'info' : ''}">${ic(icon)}<span>${text}</span></${id ? 'button' : 'div'}>`);
    const off = (c.devices || []).filter((d) => { const s = this.st(d.entity); return !s || ((s.state === 'unavailable' || s.state === 'unknown') && now - Date.parse(s.last_changed || 0) > 300000); });
    if (off.length === 1) add(true, 'dev', tr('aDevOff', esc(off[0].name || off[0].entity)), off[0].entity);
    else if (off.length > 1) add(true, 'dev', tr('aDevsOff', off.length, esc(off.map((d) => d.name || d.entity).join(', '))));
    for (const k of c.hidro || []) {
      const x = this.billInfo(k); if (!x || x.paid || !isNum(x.days)) continue;
      const who = esc(k.name || k.id), sum = esc(x.s || x.open || '');
      if (x.days < 0) add(true, 'bill', tr('aOverdue', who, sum));
      else if (x.days <= 3) add(false, 'bill', tr('aDue', who, x.days, sum));
    }
    { const r = this.ok('sensor.rezumat_incalzire'), d = r && pdate(r.state), made = r && (Date.parse(r.attributes.generat || '') || (d ? d.getTime() + 20 * 36e5 : NaN));   // weekly heating summary: offered for 24 h after it is made (its own time stamp: last_changed resets on every HA restart)
      if (d && isNum(made) && (Date.now() - made) < 864e5) out.push(`<button class="al info" data-rap>${ic('chart')}<span>${tr('rpAlert', dfmt(d))}</span></button>`); }
    if (isNum(v.soc) && v.soc < (lim.soc ?? 20) && !(v.bat > 30)) add(v.soc <= (+this.e.battery_reserve || 0) + 2, 'bat', tr('aBattery', fmt(v.soc)), this.e.soc);
    if (isNum(pt) && pt < (lim.puffer ?? 35)) add(false, 'thermo', tr('aPuffer', fmt(pt, 1)));
    for (const x of (c.heating || {}).equipment || []) {
      const s = this.ok(x.entity); if (!x.alert || !s || s.state !== 'on') continue;
      add(false, x.icon || 'flame', tr('aRunning', esc(x.name || s.attributes.friendly_name || x.entity), dur(now - Date.parse(s.last_changed || now))), '', true);
    }
    const rbx = this._robInfo(); if (rbx && rbx.err) add(true, 'robot', `${esc(rbx.name)}: ${esc(rbx.err)}`, rbx.e('sensor', 'error'));
    const car = this.carInfo();
    if (car) {
      for (const y of car.tyres) {
        if (y.leaking) add(true, 'car', tr('aTyreLeak', tr(y.k)), this.carE('sensor', `tyre_pressure_${y.k}`));
        else if (y.low) add(true, 'car', tr('aTyre', tr(y.k), fmt(y.kpa / 100, 2)), this.carE('sensor', `tyre_pressure_${y.k}`));
        else if (y.diff) add(false, 'car', tr('aTyreD', tr(y.k), fmt(y.kpa / 100, 2), fmt(y.diff / 100, 2)), this.carE('sensor', `tyre_pressure_${y.k}`));
      }
      if (car.unlocked && car.parked) add(false, 'car', tr('aUnlocked', esc(car.name)), this.carE('binary_sensor', 'lock'));
      const hr = new Date().getHours();
      if (car.home && car.charging === false && isNum(car.soc) && car.soc < 30 && (hr >= 19 || hr < 7)) add(false, 'car', tr('aCarLow', esc(car.name), fmt(car.soc)), this.carE('sensor', 'state_of_charge'));
    }
    const rank = (x) => (/class="al bad"/.test(x) ? 0 : /class="al info"/.test(x) ? 2 : 1);
    this.set('alerts', out.map((x, i) => [rank(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]).join(''));
  }
  /* attribute by its name, whatever the diacritics, case or separators the integration uses */
  attr(attrs, ...words) {
    const norm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const want = words.map(norm);
    for (const w of want) { const k = Object.keys(attrs || {}).find((x) => norm(x) === w); if (k) return attrs[k]; }
    for (const w of want) { const k = Object.keys(attrs || {}).find((x) => norm(x).includes(w)); if (k) return attrs[k]; }
    return undefined;
  }
  /* one contract's bill: sold, status, last bill, due date, unpaid, days to the due date */
  billInfo(c) {
    const a = (suffix) => this.st(`sensor.hidroelectrica_${c.id}_${suffix}`)?.attributes || {};
    const sold = a('sold_factura'), fr = a('factura_restanta');
    if (!Object.keys(sold).length && !Object.keys(fr).length) return null;
    const s = this.attr(sold, 'sold'), st = this.attr(sold, 'status') || '';
    const due = this.attr(fr, 'scadenta') ?? this.attr(sold, 'data scadentei');
    const open = this.attr(fr, 'total neachitat');
    // "Total neachitat" is only what is past due; whether the bill is paid comes from the balance
    // a negative balance = paid more than owed (credit carried to the next bill): paid, not overdue
    const paid = money(s) <= 0.005 || (!isNum(money(s)) && /achitat/i.test(st) && !/neachitat/i.test(st));
    const m = /(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(String(due || ''));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = m ? Math.round((new Date(+m[3], +m[2] - 1, +m[1]).getTime() - today.getTime()) / 864e5) : NaN;
    return { s, st, due, open, paid, days, last: this.attr(fr, 'ultima factura emisa', 'ultima factura') ?? this.attr(sold, 'suma ultimei facturi'), credit: this.creditInfo(c) };
  }
  /* prosumer credit of a contract (estimated from the "report" bills), from a sensor named after the contract:
     sensor.<name>_credit_prosumator_hidroelectrica or sensor.hidroelectrica_<id>_credit_prosumator */
  creditInfo(c) {
    const slug = String(c.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const s = [slug && `sensor.${slug}_credit_prosumator_hidroelectrica`, `sensor.hidroelectrica_${c.id}_credit_prosumator`].map((id) => id && this.ok(id)).find(Boolean);
    if (!s || !isNum(parseFloat(s.state))) return null;
    const a = s.attributes || {};
    return { v: parseFloat(s.state), n: a.numar_facturi_report, until: a.termen_plata_regularizare };
  }
  /* "plină în 2 h 10 min" / "ține ~14 h" from the capacity, the charge and the battery power */
  batTime(v) {
    if (!isNum(v.bat) || Math.abs(v.bat) < 30) return isNum(v.bat) ? tr('rest') : '–';
    const kwh = +this.e.battery_kwh || 0, res = +this.e.battery_reserve || 0;
    if (!(kwh > 0) || !isNum(v.soc)) return v.bat > 0 ? tr('chargingW') : tr('dischargingW');
    if (v.bat > 0) return v.soc >= 99.5 ? tr('full') : tr('fullIn', dur(kwh * (100 - v.soc) / 100 * 1000 / v.bat * 3600e3));
    return v.soc <= res ? tr('atReserve') : tr('lasts', dur(kwh * (v.soc - res) / 100 * 1000 / -v.bat * 3600e3));
  }
  /* energy of today and the solar forecast, in kWh */
  kwh(id) { const v = this.num(id), u = (this.st(id)?.attributes?.unit_of_measurement || '').toLowerCase(); return u === 'wh' ? v / 1000 : u === 'mwh' ? v * 1000 : v; }
  _today() {
    const t = this._cfg.today || {}, k = (key) => (t[key] ? this.kwh(t[key]) : NaN), f = (x) => `${fmt(x, x >= 100 ? 0 : 1)} kWh`;
    const rows = [[tr('produced'), k('pv_today')], [tr('used'), k('load_today')], [tr('imported'), k('import_today')], [tr('exported'), k('export_today')]].filter(([, x]) => isNum(x));
    const load = k('load_today'), imp = k('import_today');
    if (isNum(load) && load > 0 && isNum(imp)) rows.push([tr('selfToday'), `${fmt(Math.max(0, Math.min(100, (1 - imp / load) * 100)))} %`]);
    const fcRows = [[tr('fcRest'), k('forecast_rest')], [tr('fcTomorrow'), k('forecast_tomorrow')]].filter(([, x]) => isNum(x));
    const cell = ([l, x]) => `<div><span>${l}</span><b class="num">${typeof x === 'string' ? x : f(x)}</b></div>`;
    this.set('f_today', rows.length || fcRows.length ? `<p class="sub">${tr('today')}</p><div class="legend">${rows.concat(fcRows).map(cell).join('')}</div>` : '');
  }
  /* other bills (Utilități România and the like): from an account's "…_de_plata" sensor and the sensors next to it */
  xbill(x) {
    const s = this.ok(x.entity); if (!s) return null;
    // siblings share the prefix and HA's "_2", "_3" … suffix: sensor.x_de_plata_2 -> sensor.x_valoare_ultima_factura_2
    const m = /^(.*)_de_plata(_\d+)?$/.exec(x.entity), base = m ? m[1] : x.entity, n = (m && m[2]) || '';
    const g = (suf) => this.ok(base + suf + n);
    const sa = s.attributes || {}, last = g('_valoare_ultima_factura'), la = (last && last.attributes) || {};
    let amt = parseFloat(s.state);
    // nothing to pay, but a negative balance (paid ahead / prosumer credit) is worth showing
    if (!(amt > 0.005)) { const sold = [g('_sold_factura'), g('_sold_curent')].map((q) => (q ? parseFloat(q.state) : NaN)).find((v) => isNum(v) && v < -0.005); if (isNum(sold)) amt = sold; }
    const paid = !(amt > 0.005);
    let dueS = g('_urmatoarea_scadenta');
    // an account with several numbers (e.g. Orange): the account-level "next due date" can stay empty while the
    // number that carries the invoice has it -> take the latest date among that provider's per-number sensors
    if (!pdate(dueS?.state)) {
      const prov = /^sensor\.(?:[a-z0-9]+_)*?([a-z]+)$/.exec(base); const tok = prov && prov[1];
      if (tok && tok.length > 2 && !/^(cont|account|plata)$/.test(tok)) {
        const re = new RegExp(`^sensor\\.(?:[a-z0-9]+_)*${tok}_(?:[a-z0-9]+_)*urmatoarea_scadenta(?:_\\d+)?$`);
        const c = Object.keys(this._hass.states).filter((id) => re.test(id)).map((id) => this._hass.states[id]).filter((q) => pdate(q.state)).sort((p2, q2) => pdate(q2.state) - pdate(p2.state));
        if (c.length) dueS = c[0];
      }
    }
    const da = (dueS && dueS.attributes) || {};
    const due = pdate(dueS?.state) || pdate(la.due_date) || pdate(sa.due_date);
    const issued = pdate(g('_data_ultima_factura')?.state) || pdate(la.issue_date) || pdate(sa.issue_date) || pdate(da.issue_date);
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    return { name: x.name || sa.friendly_name || x.entity, amt, paid, due, issued, last: last ? parseFloat(last.state) : NaN,
      days: !paid && due ? Math.round((due - d0) / 864e5) : NaN, pdf: la.pdf_url || sa.pdf_url || '' };
  }
  _bill() {
    const list = this._cfg.hidro || [], extra = this._cfg.bills || [];
    if (!list.length && !extra.length) { this.set('bill', `<p class="empty">${tr('pickContracts')}</p>`); return; }
    let total = 0;
    const hid = list.map((c) => {
      const head = `<div class="bh"><b>${esc(c.name || c.id)}</b><span>${esc(c.id)}</span></div>`;
      const x = this.billInfo(c);
      if (!x) return `<div class="b1">${head}<p class="empty">${tr('noBillData')}</p></div>`;
      if (!x.paid && money(x.s) > 0) total += money(x.s);
      return `<div class="b1">${head}<div class="big num ${x.paid ? 'ok' : (isNum(x.days) && x.days < 0) || money(x.open) > 0.005 ? 'over' : 'soon'}">${esc(x.s ?? '–')}</div><div class="note" style="margin-top:2px">${esc(money(x.s) < -0.005 ? `${tr('billAhead')}${x.st ? ' · ' + x.st : ''}` : x.st)}</div>
        <div class="kv"><span>${tr('lastBill')}</span><b>${esc(x.last ?? '–')}</b><span>${tr('due')}</span><b>${esc(x.due ?? '–')}</b><span>${tr('unpaid')}</span><b>${esc(x.open ?? '–')}</b>${x.credit ? `<span>${tr('credit')}</span><b class="pcred">≈ ${fmt(Math.abs(x.credit.v) < 0.005 ? 0 : x.credit.v, 2)} lei</b>` : ''}</div>${x.credit ? `<div class="note">${tr('creditNote', x.credit.n, x.credit.until)}</div>` : ''}</div>`;
    });
    const oth = extra.map((x) => {
      const b = this.xbill(x);
      if (!b) return `<div class="b1"><div class="bh"><b>${esc(x.name || x.entity)}</b></div><p class="empty">${tr('unavailable')}</p></div>`;
      if (!b.paid && isNum(b.amt)) total += b.amt;
      const st = b.amt < -0.005 ? tr('billAhead') : b.paid ? tr('billPaid') : isNum(b.days) && b.days < 0 ? tr('billLate', -b.days) : isNum(b.days) ? tr('billIn', b.days) : tr('billDue');
      return `<div class="b1"><div class="bh"><b>${esc(b.name)}</b></div><div class="big num ${b.paid ? 'ok' : isNum(b.days) && b.days < 0 ? 'over' : 'soon'}">${lei(b.amt < -0.005 ? b.amt : b.paid ? 0 : b.amt)}</div><div class="note" style="margin-top:2px">${esc(st)}</div>
        <div class="kv"><span>${tr('lastBill')}</span><b>${isNum(b.last) ? lei(b.last) + (b.issued ? ` ${tr('billFrom')} ${dfmt(b.issued)}` : '') : '–'}</b><span>${tr('due')}</span><b>${b.due ? dfmt(b.due) : '–'}</b></div>
        ${b.pdf ? `<a class="bpdf" href="${esc(b.pdf)}" target="_blank" rel="noopener">${tr('viewBill')}</a>` : ''}</div>`;
    });
    this.set('bill', `<div class="bills">${hid.concat(oth).join('')}</div>`);
    if (extra.length) this.set('bill_sum', total > 0.005 ? tr('billTotal', lei(total)) : tr('tAll'));
  }
  /* monthly balance: month totals of the daily import/export/production/use counters from HA's long-term
     statistics (no extra sensors), priced with the import and export prices set in Configure. Reloaded hourly. */
  async _balLoad() {
    const t = this._cfg.today || {};
    if (!t.import_today || !t.export_today) { this._bal = { err: tr('balNeed'), at: Date.now() }; return; }
    const now = new Date(), start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const keys = { pv: t.pv_today, load: t.load_today, imp: t.import_today, exp: t.export_today };
    try {
      const r = await this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: now.toISOString(),
        statistic_ids: Object.values(keys).filter(Boolean), period: 'month', types: ['change'] });
      const months = {};
      for (const [k, id] of Object.entries(keys)) {
        if (!id) continue;
        for (const x of (r && r[id]) || []) {
          const d = new Date(typeof x.start === 'number' ? x.start : Date.parse(x.start)), m = d.getFullYear() * 12 + d.getMonth();
          const o = (months[m] = months[m] || { d: new Date(d.getFullYear(), d.getMonth(), 1) });
          if (isNum(+x.change)) o[k] = (o[k] || 0) + +x.change;
        }
      }
      // months typed in by hand win over Home Assistant's own: after a change of sensors HA may hold only a part of a month
      for (const x of (this._cfg.bal_extra || [])) {
        const [y, mo] = String(x.m).split('-').map(Number), key = y * 12 + mo - 1;
        if (!y || !mo) continue;
        months[key] = { d: new Date(y, mo - 1, 1), pv: x.pv, load: x.load, imp: x.imp, exp: x.exp, man: true };
      }
      this._bal = { rows: Object.values(months).filter((o) => isNum(o.imp) || isNum(o.exp)).sort((a, b) => b.d - a.d), at: Date.now() };
    } catch (e) { this._bal = { err: tr('balErr', esc(e && e.message ? e.message : String(e))), at: Date.now() }; }
  }
  _balance() {
    const box = this.$('#balc'), P0 = this._cfg.prices || {}; if (!box || !(P0.imp > 0)) return;
    if ((!this._bal || Date.now() - this._bal.at > 36e5) && !this._balBusy) {
      this._balBusy = true; this._balLoad().finally(() => { this._balBusy = false; this._balance(); this._mnav(); });
    }
    if (!this._bal || this._balDrawn === this._bal) return;
    this._balDrawn = this._bal;
    if (this._bal.err) { box.innerHTML = `<p class="empty">${this._bal.err}</p>`; return; }
    const pi = +P0.imp || 0, pe = +P0.exp || 0;
    const rows = this._balRows = this._bal.rows.map((o) => {
      const imp = o.imp || 0, exp = o.exp || 0;
      const cons = isNum(o.load) ? o.load : isNum(o.pv) ? Math.max(0, o.pv + imp - exp) : null;
      const cost = imp * pi - exp * pe, save = isNum(cons) ? cons * pi - cost : null;
      return { ...o, imp, exp, cons, cost, save, self: cons > 0 ? Math.max(0, Math.min(100, (1 - imp / cons) * 100)) : null };
    });
    if (!rows.length) { box.innerHTML = `<p class="empty">${tr('balNoStats')}</p>`; return; }
    const sum = (k) => rows.reduce((a, r) => a + (isNum(r[k]) ? r[k] : 0), 0), has = (k) => rows.some((r) => isNum(r[k]));
    const cur = rows[0], kwh = (v) => (isNum(v) ? fmt(v) : '–'), lei = (v) => (isNum(v) ? fmt(v) : '–');
    const mon = (d) => d.toLocaleDateString(LOC(), { month: 'short', year: 'numeric' });
    box.innerHTML = `<div class="bsum"><div><div class="big num">${lei(cur.save)} lei</div><span>${tr('balNow')} (${esc(mon(cur.d))})</span></div>
        <span>${tr('balNet')} <b class="num">${lei(cur.cost)} lei</b></span>${isNum(cur.self) ? `<span>${tr('balAuto')} <b class="num">${fmt(cur.self)} %</b></span>` : ''}</div>
      <div class="btw"><table class="btb"><thead><tr><th>${tr('balMonth')}</th>${has('pv') ? `<th class="nx">${tr('balProd')}</th>` : ''}<th class="nx">${tr('balCons')}</th><th>${tr('balImp')}</th><th>${tr('balExp')}</th><th>${tr('balCost')}</th><th>${tr('balSave')}</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr class="${i ? '' : 'cur'}"><td>${esc(mon(r.d))}${r.man ? ' *' : ''}</td>${has('pv') ? `<td class="nx">${kwh(r.pv)}</td>` : ''}<td class="nx">${kwh(r.cons)}</td><td>${kwh(r.imp)}</td><td>${kwh(r.exp)}</td><td>${lei(r.cost)}</td><td class="sv">${lei(r.save)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>${tr('balTotal')}</td>${has('pv') ? `<td class="nx">${kwh(sum('pv'))}</td>` : ''}<td class="nx">${kwh(sum('cons'))}</td><td>${kwh(sum('imp'))}</td><td>${kwh(sum('exp'))}</td><td>${lei(sum('cost'))}</td><td class="sv">${lei(sum('save'))}</td></tr></tfoot></table></div>
      <p class="bnote">kWh · lei. ${tr('balNote', fmt(pi, 2), fmt(pe, 2))}${rows.some((r) => r.man) ? ' ' + tr('balManual') : ''}</p>`;
  }
  /* weather pop-up: Clock Weather Card (HACS) opened from the weather in the top corner. The card is loaded from
     its dashboard resource (or HACS' usual path) if no dashboard has loaded it yet; without it, a hint and the
     standard weather dialog. */
  async _wxLoad() {
    const T = 'clock-weather-card';
    if (customElements.get(T)) return true;
    if (!this._wxImport) {
      this._wxImport = (async () => {
        let url = '/hacsfiles/clock-weather-card/clock-weather-card.js';
        try { const r = await this._hass.callWS({ type: 'lovelace/resources' }); const f = (r || []).find((x) => /clock-weather-card/.test(x.url || '')); if (f) url = f.url; } catch (e) { /* not admin / YAML mode */ }
        if (!customElements.get(T)) { try { await import(url); } catch (e) { /* not installed */ } }
      })();
    }
    await this._wxImport;
    try { await Promise.race([customElements.whenDefined(T), new Promise((_, no) => setTimeout(no, 6000))]); return true; } catch (e) { this._wxImport = null; return false; }
  }
  /* inverter settings (ha-solarman Deye entities, found by their names): time of use with its 6 programs, grid charging,
     battery limits and work mode. Changes are only staged in the dialog and written to the inverter on "Save" (twice:
     the second press confirms), so a stray tap never changes the inverter. Admins only. */
  _inv() {
    if (this._ivBase !== undefined) return this._ivBase;
    const st = (this._hass && this._hass.states) || {};
    if (!Object.keys(st).length) return '';
    const id = Object.keys(st).find((k) => /^select\..*_time_of_use$/.test(k) && st[k.replace(/^select\./, 'time.').replace(/_time_of_use$/, '_program_1_time')]);
    this._ivBase = id ? id.replace(/^select\./, '').replace(/_time_of_use$/, '') : '';
    return this._ivBase;
  }
  _ivId(dom, suf) { return `${dom}.${this._inv()}_${suf}`; }
  _ivVal(id) { const s = this._ivS || {}; return id in s ? s[id] : this.ok(id)?.state; }
  _ivProgs() {
    return [1, 2, 3, 4, 5, 6].map((i) => ({ i, time: this._ivId('time', `program_${i}_time`), power: this._ivId('number', `program_${i}_power`),
      soc: this._ivId('number', `program_${i}_soc`), chg: this._ivId('select', `program_${i}_charging`) }));
  }
  _ivCur() {   // the program running now: the last one whose start time has passed (before the first: the last one)
    const pg = this._ivProgs(), m = new Date(), now = m.getHours() * 60 + m.getMinutes();
    const mins = pg.map((x) => { const t = String(this.ok(x.time)?.state || ''); const q = /^(\d+):(\d+)/.exec(t); return q ? +q[1] * 60 + +q[2] : null; });
    let cur = -1, best = -1;
    mins.forEach((v, k) => { if (v != null && v <= now && v >= best) { best = v; cur = k; } });
    if (cur < 0) { let mx = -1; mins.forEach((v, k) => { if (v != null && v >= mx) { mx = v; cur = k; } }); }
    return cur;
  }
  _ivNow() {
    const tou = this.ok(this._ivId('select', 'time_of_use'));
    if (!tou) return { v: '–', l: tr('ivTitle') };
    const on = !/^(disabled?|off|dezactivat)$/i.test(tou.state);
    if (!on) return { v: tr('ivTouOff'), l: tr('ivTitle') };
    const k = this._ivCur(), x = this._ivProgs()[k], soc = x && this.ok(x.soc)?.state, chg = x && this.ok(x.chg)?.state;
    return { v: k >= 0 ? `P${k + 1} · ${isNum(+soc) ? fmt(+soc) + ' %' : '–'}` : '–', l: `${tr('ivTitle')} · ${chg && !/^(disabled?|none|off)$/i.test(chg) ? tr('ivGridChg') : 'TOU'}` };
  }
  /* ---------- thermostat window: dial with − / +, state, humidity, heat demand today, last 24 h chart */
  _thOpen(k) { const m = this.$('#thm'); if (!m) return; this._thK = k; this._thPend = null; this._thErr = ''; m.hidden = false; this._thDraw(true); this.$('#thx')?.focus(); }
  _thClose() { const m = this.$('#thm'); if (m) m.hidden = true; clearTimeout(this._thTimer); this._thK = null; }
  _thHeatRows(t) {   // [[ms, on]] of the zone's heat demand, oldest first
    const isOn = /^(on|true|1|pornit|heating|da|yes)$/i;
    return t.heat ? this.rows(t.heat).map(([ms, st]) => [ms, isOn.test(st)]) : this.rows(t.entity).map(([ms, st, a]) => [ms, !!a && a.hvac_action === 'heating']);
  }
  _thStep(d) {
    const t = (this._cfg.thermostats || [])[this._thK], s = t && this.ok(t.entity); if (!s) return;
    const a = s.attributes, step = 0.5,   // always half a degree, whatever step the thermostat reports
      lo = isNum(parseFloat(a.min_temp)) ? parseFloat(a.min_temp) : 5, hi = isNum(parseFloat(a.max_temp)) ? parseFloat(a.max_temp) : 35;
    const cur = this._thPend ?? parseFloat(a.temperature); if (!isNum(cur)) return;
    this._thPend = Math.max(lo, Math.min(hi, Math.round((cur + d * step) / step) * step)); this._thErr = ''; this._thDraw();
    clearTimeout(this._thTimer);   // send once the taps stop
    this._thTimer = setTimeout(async () => {
      const v = this._thPend;
      try { await this._hass.callService('climate', 'set_temperature', { entity_id: t.entity, temperature: v }); }
      catch (e) { this._thErr = tr('cmdErr', e && e.message ? e.message : e); this._thPend = null; this._thDraw(); return; }
      const until = Date.now() + 15000, chk = () => { const x = this.st(t.entity); if (x && Math.abs(parseFloat(x.attributes.temperature) - v) < 0.05) { this._thPend = null; this._thDraw(); } else if (Date.now() < until && this._thK !== null) setTimeout(chk, 700); else { this._thPend = null; this._thDraw(); } };
      chk();
    }, 900);
  }
  async _thMode(m) {
    const t = (this._cfg.thermostats || [])[this._thK]; if (!t) return;
    try { await this._hass.callService('climate', 'set_hvac_mode', { entity_id: t.entity, hvac_mode: m }); this._thErr = ''; }
    catch (e) { this._thErr = tr('cmdErr', e && e.message ? e.message : e); }
    this._thDraw();
  }
  _thDraw(first) {
    const box = this.$('#thcn'), t = (this._cfg.thermostats || [])[this._thK]; if (!box || !t) return;
    const s = this.st(t.entity), a = (s && s.attributes) || {}, live = s && s.state !== 'unavailable' && s.state !== 'unknown';
    const name = t.name || a.friendly_name || t.entity;
    const cur = parseFloat(a.current_temperature), tgt = this._thPend ?? parseFloat(a.temperature), hum = parseFloat(a.current_humidity);
    const hr = this._thHeatRows(t), heatNow = hr.length ? hr[hr.length - 1][1] : false;
    const act = !live ? 'na' : s.state === 'off' ? 'off' : heatNow ? 'heating' : (a.hvac_action || 'idle');
    const chip = act === 'na' ? tr('unavailable') : (T[L].action[act] || act);
    // dial: 270° from min to max (clamped to a readable 10–30 °C)
    const lo = Math.max(5, Math.min(isNum(parseFloat(a.min_temp)) ? parseFloat(a.min_temp) : 10, 14)), hi = Math.min(35, Math.max(isNum(parseFloat(a.max_temp)) ? Math.min(parseFloat(a.max_temp), 30) : 30, 26));
    const R = 112, CX = 140, CY = 132, A0 = 135, A1 = 405, ang = (v) => A0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (A1 - A0);
    const pt = (deg) => [CX + R * Math.cos(deg * Math.PI / 180), CY + R * Math.sin(deg * Math.PI / 180)];
    const arc = (d0, d1) => { const [x0, y0] = pt(d0), [x1, y1] = pt(d1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    const dot = (v, cls, r) => { const [x, y] = pt(ang(v)); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="${cls}"/>`; };
    const dial = `<svg viewBox="0 0 280 262" class="thd"><defs><linearGradient id="thg" x1="0" x2="1"><stop offset="0" stop-color="var(--grid)"/><stop offset=".55" stop-color="var(--bat)"/><stop offset="1" stop-color="var(--heat)"/></linearGradient></defs>
      <path d="${arc(A0, A1)}" class="trk"/>${isNum(tgt) && s?.state !== 'off' ? `<path d="${arc(A0, Math.max(A0 + 0.5, ang(tgt)))}" class="val"/>` : ''}${isNum(cur) ? dot(cur, 'cu', 7) : ''}${isNum(tgt) && s?.state !== 'off' ? dot(tgt, 'sp', 11) : ''}</svg>`;
    const diff = isNum(cur) && isNum(tgt) ? cur - tgt : NaN;
    const dTxt = !isNum(diff) ? '–' : Math.abs(diff) < 0.25 ? tr('thOk') : diff > 0 ? tr('thAbove', fmt(diff, 1)) : tr('thBelow', fmt(-diff, 1));
    // heat demand today
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const m0 = d0.getTime(), now = Date.now();
    let ms = 0, starts = 0; hr.forEach(([t1, on], i) => { const b = i + 1 < hr.length ? hr[i + 1][0] : now, x = Math.max(t1, m0); if (on && b > x) ms += b - x; if (on && t1 >= m0 && (i === 0 || !hr[i - 1][1])) starts++; });
    // today's chart: 00:00 → now
    const W = 600, H = 130, T0 = m0, SPAN = Math.max(18e5, now - m0);
    const ser = (pick) => { const r = this.rows(t.entity).map(([ms2, st, x]) => [Math.max(ms2, T0), pick(st, x)]).filter((q) => isNum(q[1]));
      return r.filter((q, i) => i + 1 >= r.length || r[i + 1][0] > T0); };   // keep only the last value before midnight
    const temp = ser((st, x) => parseFloat(x && x.current_temperature)), set = ser((st, x) => (st === 'off' ? NaN : parseFloat(x && x.temperature)));
    const vals = [...temp, ...set].map((q) => q[1]); let cl = vals.length ? Math.floor(Math.min(...vals) - 0.5) : 18, ch = vals.length ? Math.ceil(Math.max(...vals) + 0.5) : 25; if (ch - cl < 3) ch = cl + 3;
    const Y = (v) => (H - (v - cl) / (ch - cl) * H).toFixed(1), X = (ms2) => ((ms2 - T0) / SPAN * W).toFixed(1);
    const stepPath = (pts) => { if (pts.length < 1) return ''; let d = ''; pts.forEach(([x, v], i) => { d += i ? `H${X(x)}V${Y(v)}` : `M${X(x)} ${Y(v)}`; }); return d + `H${W}`; };
    const bands = []; hr.forEach(([t1, on], i) => { const b2 = i + 1 < hr.length ? hr[i + 1][0] : now; if (on && b2 > T0) bands.push([Math.max(t1, T0), b2]); });
    const gl = []; for (let v = Math.ceil(cl); v <= ch; v += (ch - cl > 6 ? 2 : 1)) gl.push(v);
    const hrs = (now - m0) / 36e5, every = hrs > 15 ? 6 : hrs > 7 ? 3 : hrs > 3 ? 2 : 1;
    const tk = []; for (let hh = 0; hh <= 23; hh += every) { const ms2 = m0 + hh * 36e5; if (now - ms2 > SPAN * 0.14) tk.push(hh); }
    const chart = temp.length ? `<div class="thch"><h4>${tr('thTodayCh')} <i style="color:var(--heat)">— ${tr('thRoom')}</i><i>- - ${tr('thSetL')}</i><i class="thb">▮ ${tr('thHeatL')}</i></h4>
      <div class="thsv"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${gl.map((v) => `<line x1="0" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/>`).join('')}
        ${bands.map(([x0, x1]) => `<rect x="${X(x0)}" y="0" width="${Math.max(1, X(x1) - X(x0))}" height="${H}" class="hb"/>`).join('')}
        <path d="${stepPath(temp)}" class="ln"/>${set.length ? `<path d="${stepPath(set)}" class="st"/>` : ''}</svg>
        ${gl.map((v) => `<span class="yl" style="top:${(Y(v) / H * 100).toFixed(1)}%">${v}°</span>`).join('')}</div>
      <div class="thx">${tk.map((hh) => `<span style="left:${(X(m0 + hh * 36e5) / W * 100).toFixed(1)}%" class="${hh ? '' : 'z'}">${String(hh).padStart(2, '0')}:00</span>`).join('')}<span style="left:100%">${tr('acNow')}</span></div></div>` : (this._hist ? '' : `<p class="ivh">${tr('loading')}</p>`);
    const modes = ['heat', 'auto', 'heat_cool', 'off'].filter((m) => (a.hvac_modes || []).includes(m));   // heating first, off last
    const sending = this._thPend !== null && this._thPend !== undefined;
    const html = `<h3>${ic('thermo')} ${esc(name)}</h3>
      <div class="tht"><div class="thdl">${dial}<div class="thm"><span class="ths2 ${act}">${esc(chip)}</span><b class="num">${isNum(cur) ? fmt(cur, 1) : '–'}<sup>°C</sup></b><span>${s?.state === 'off' ? T[L].mode.off : `${tr('thSetL')} <b class="num">${isNum(tgt) ? fmt(tgt, 1) + '°' : '–'}</b>${sending ? ` · ${tr('thSending')}` : ''}`}</span></div>
        <div class="thpm"><button data-thd="-1" ${live && s.state !== 'off' ? '' : 'disabled'} aria-label="−">−</button><button data-thd="1" ${live && s.state !== 'off' ? '' : 'disabled'} aria-label="+">+</button></div></div>
        <div class="thi"><div class="tic"><span>${tr('thDiff')}</span><b class="${isNum(diff) && diff >= 1 ? 'wrn' : isNum(diff) && diff <= -1 ? 'cold' : ''}">${dTxt}</b></div>
          ${isNum(hum) ? `<div class="tic"><span>${tr('thHum')}</span><b class="num">${fmt(hum)} %</b></div>` : ''}
          <div class="tic"><span>${tr('thToday')}</span><b class="num">${this._hist ? dur(ms) : '–'}</b>${this._hist ? ` <small>· ${tr('thStarts', starts)}</small>` : ''}</div>
          ${modes.length > 1 ? `<div class="thmd">${modes.map((m) => `<button data-thmode="${m}" class="${s && s.state === m ? 'sel' : ''}">${esc(T[L].mode[m] || m)}</button>`).join('')}</div>` : ''}
          <button class="thmo" data-thmore="${esc(t.entity)}">${tr('thMore')} ›</button></div></div>
      ${chart}${this._thErr ? `<p class="cmsg err">${esc(this._thErr)}</p>` : ''}`;
    this.put(box, html);
  }
  _ivOpen() { const m = this.$('#ivm'); if (!m) return; this._ivS = {}; this._ivCf = false; this._ivMsg = ''; m.hidden = false; this._ivDraw(true); this.$('#ivx')?.focus(); }
  _ivClose() { const m = this.$('#ivm'); if (m) m.hidden = true; this._ivS = {}; this._ivCf = false; }
  _ivStage(id, v) {
    this._ivS = this._ivS || {};
    if (String(v) === String(this.ok(id)?.state)) delete this._ivS[id]; else this._ivS[id] = v;
    this._ivCf = false; this._ivMsg = '';
  }
  _ivToggle(id, flag) {   // flip Grid or Gen and pick the charging option that has exactly that combination
    const s = this.ok(id); if (!s) return;
    const o = s.attributes.options || [], v = String(this._ivVal(id) || '');
    const G = (x) => /grid|both/i.test(x), N = (x) => /gen|both/i.test(x);   // options: Disabled / Grid / Generator / Both
    let g = G(v), n = N(v); if (flag === 'grid') g = !g; else n = !n;
    const hit = o.find((x) => G(x) === g && N(x) === n);
    if (hit) { this._ivStage(id, hit); this._ivDraw(true); }
  }
  _ivInput(t) {
    const id = t && t.dataset && t.dataset.ivin; if (!id) return;
    let v = t.value;
    if (t.type === 'time') v = v ? (v.length === 5 ? v + ':00' : v) : this.ok(id)?.state;
    if (t.type === 'number') { const a = this.ok(id)?.attributes || {}; let n = parseFloat(v); if (!isNum(n)) n = parseFloat(this.ok(id)?.state);
      if (isNum(a.min)) n = Math.max(a.min, n); if (isNum(a.max)) n = Math.min(a.max, n); v = String(n); }
    this._ivStage(id, v); this._ivDraw(true);
  }
  _ivDraw(force) {
    const box = this.$('#ivc'); if (!box) return;
    const foc = this.shadowRoot.activeElement;
    if (!force && foc && box.contains(foc) && /INPUT|SELECT/.test(foc.tagName)) return;   // don't redraw under the user's fingers
    const sig = Object.keys((this._hass || {}).states || {}).filter((k) => /^(number|select|switch|time)\./.test(k) && k.includes(this._inv() + '_')).map((k) => this._hass.states[k].state).join('|') + this._ivCur();
    if (!force && sig === this._ivSig) return; this._ivSig = sig;
    const adm = !!(this._hass && this._hass.user && this._hass.user.is_admin), dis = adm ? '' : 'disabled';
    const S = this._ivS || {}, n = Object.keys(S).length;
    const chg = (id) => (id in S ? 'chg' : '');
    const unit = (id) => esc(this._hass.states[id]?.attributes?.unit_of_measurement || '');
    const num = (id) => { const s = this.ok(id), s0 = this._hass.states[id];
      if (!s && s0 && s0.state === 'unknown' && isNum(s0.attributes.max)) return `<input type="text" value="> ${fmt(s0.attributes.max)}" disabled title="${esc(tr('ivOver', fmt(s0.attributes.max)))}">`;
      if (!s) return '–'; const a = s.attributes;
      const raw = parseFloat(s.state);   // a negative value the integration reads as unsigned 16-bit (65516 = −20): show it, don't write it
      if (isNum(raw) && raw > 32767 && raw < 65536 && !(isNum(a.max) && a.max > 32767)) return `<input type="number" value="${raw - 65536}" disabled title="${esc(tr('ivSigned'))}">`;
      return `<input type="number" data-ivin="${esc(id)}" class="${chg(id)}" value="${esc(this._ivVal(id))}" ${isNum(a.min) ? `min="${a.min}"` : ''} ${isNum(a.max) ? `max="${a.max}"` : ''} step="${a.step || 1}" inputmode="decimal" ${dis}>`; };
    const sel = (id) => { const s = this.ok(id); if (!s) return '–'; const v = this._ivVal(id);
      return `<select data-ivin="${esc(id)}" class="${chg(id)}" ${dis}>${(s.attributes.options || []).map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`; };
    const btns = (id) => { const s = this.ok(id); if (!s) return '–'; const v = this._ivVal(id);
      return `<div class="ivb">${(s.attributes.options || []).map((o) => `<button class="${o === v ? 'on' : ''} ${o === v && id in S ? 'chg' : ''}" data-ivset="${esc(id)}" data-v="${esc(o)}" ${dis}>${esc(o)}</button>`).join('')}</div>`; };
    const sw = (id) => { const s = this.ok(id); if (!s) return '–'; const v = this._ivVal(id);
      return `<div class="ivb">${['on', 'off'].map((o) => `<button class="${o === v ? 'on' : ''} ${o === v && id in S ? 'chg' : ''}" data-ivset="${esc(id)}" data-v="${o}" ${dis}>${o === 'on' ? tr('ivOn') : tr('ivOff')}</button>`).join('')}</div>`; };
    const row = (lbl, id, ctl, hint) => (this._hass.states[id] ? `<span>${lbl}${unit(id) ? ` (${unit(id)})` : ''}${hint ? `<small>${hint}</small>` : ''}</span>${ctl(id)}` : '');
    const tm = (id) => { const s = this.ok(id); if (!s) return '–'; return `<input type="time" data-ivin="${esc(id)}" class="${chg(id)}" value="${esc(String(this._ivVal(id) || '').slice(0, 5))}" ${dis}>`; };
    const cur = this._ivCur();
    // like Deye Cloud: Grid / Gen toggles per program, mapped onto the integration's charging option (e.g. "Grid & Generator")
    const tg = (id, flag) => { const s = this.ok(id); if (!s) return '–'; const v = String(this._ivVal(id) || ''), f = (x) => (flag === 'grid' ? /grid|both/i : /gen|both/i).test(String(x || '')), on = f(v);
      return `<button class="tgl ${on ? 'on' : ''} ${on !== f(s.state) ? 'chg' : ''}" data-ivtg="${esc(id)}" data-f="${flag}" aria-pressed="${on}" ${dis}><i></i></button>`; };
    const pg = this._ivProgs();
    const progs = pg.map((x, k) => { const nx = pg[(k + 1) % pg.length], end = String(this._ivVal(nx.time) || '').slice(0, 5);
      return `<tr class="${k === cur ? 'now' : ''}"><td><b>${x.i}</b></td><td>${tg(x.chg, 'grid')}</td><td>${tg(x.chg, 'gen')}</td><td>${tm(x.time)}</td><td class="ive">${esc(end || '–')}</td><td>${num(x.power)}</td><td>${num(x.soc)}</td></tr>`; }).join('');
    const touId = this._ivId('select', 'time_of_use'), touS = this.ok(touId), touV = String(this._ivVal(touId) || ''), touOn = touS && !/^disabled?$/i.test(touV);
    const touDays = touOn && !/^(week|enabled)$/i.test(touV) ? ` <small>${esc(touV)}</small>` : '';
    const touCtl = touS ? `<button class="tgl ${touOn ? 'on' : ''} ${touId in S ? 'chg' : ''}" data-ivtou aria-pressed="${touOn}" ${dis}><i></i></button>${touDays}` : '–';
    const I = (d, s2) => this._ivId(d, s2);
    box.innerHTML = `<h3>${ic('inv')} ${tr('ivTitle')}</h3><p class="sub">${tr('ivSub')}</p>
      <div class="ivs"><h4>${tr('ivTou')} ${touCtl}</h4>
        <table class="ivt" style="margin-top:10px"><thead><tr><th>#</th><th>${tr('ivGridS')}</th><th>Gen</th><th>${tr('ivFrom')}</th><th>${tr('ivTo')}</th><th>${tr('ivPow')}</th><th>Batt %</th></tr></thead><tbody>${progs}</tbody></table>
        <p class="ivh">${tr('ivTouHint')}</p></div>
      <div class="ivs"><h4>${tr('ivGrid')}</h4><div class="ivr">
        ${row(tr('ivGridOn'), I('switch', 'battery_grid_charging'), sw)}
        ${row(tr('ivGridA'), I('number', 'battery_grid_charging_current'), num)}
        ${row(tr('ivGridStart'), I('number', 'battery_grid_charging_start'), num, tr('ivGridStartH'))}
      </div></div>
      <div class="ivs"><h4>${tr('ivBat')}</h4><div class="ivr">
        ${row(tr('ivLow'), I('number', 'battery_low_soc'), num, tr('ivLowH'))}
        ${row(tr('ivRestart'), I('number', 'battery_restart_soc'), num)}
        ${row(tr('ivShut'), I('number', 'battery_shutdown_soc'), num)}
        ${row(tr('ivMaxC'), I('number', 'battery_max_charging_current'), num)}
        ${row(tr('ivMaxD'), I('number', 'battery_max_discharging_current'), num)}
      </div></div>
      <div class="ivs"><h4>${tr('ivMode')}</h4><div class="ivr">
        ${row(tr('ivWork'), I('select', 'work_mode'), sel)}
        ${row(tr('ivPattern'), I('select', 'energy_pattern'), sel)}
        ${row(tr('ivSell'), I('switch', 'export_surplus'), sw)}
        ${row(tr('ivMaxSell'), I('number', 'export_surplus_power'), num, tr('ivMaxSellH'))}
        ${row(tr('ivMaxSolar'), I('number', 'pv_power'), num, tr('ivMaxSolarH'))}
        ${row(tr('ivZero'), I('number', 'zero_export_power'), num)}
      </div></div>
      <div class="ivf"><p class="${this._ivErr ? 'err' : ''}">${esc(this._ivMsg || (adm ? (n ? tr('ivPending', n) : tr('ivNoChg')) : tr('ivAdmin')))}</p>
        ${n ? `<button id="iv_undo">${tr('ivUndo')}</button>` : ''}
        ${adm ? `<button id="iv_save" class="go ${this._ivCf ? 'cf' : ''}" ${n && !this._ivBusy ? '' : 'disabled'}>${this._ivBusy ? tr('ivSaving') : this._ivCf ? tr('ivConfirm', n) : tr('ivSave')}</button>` : ''}</div>`;
  }
  async _ivSave() {
    const S = this._ivS || {}, ids = Object.keys(S); if (!ids.length || this._ivBusy) return;
    if (!this._ivCf) { this._ivCf = true; this._ivMsg = tr('ivSure'); this._ivErr = false; this._ivDraw(true); return; }
    this._ivBusy = true; this._ivCf = false; this._ivErr = false; this._ivDraw(true);
    const bad = [];
    for (const id of ids) {
      const d = id.split('.')[0], v = S[id];
      try {
        if (d === 'number') await this._hass.callService('number', 'set_value', { entity_id: id, value: v });
        else if (d === 'select') await this._hass.callService('select', 'select_option', { entity_id: id, option: v });
        else if (d === 'switch') await this._hass.callService('switch', v === 'on' ? 'turn_on' : 'turn_off', { entity_id: id });
        else if (d === 'time') await this._hass.callService('time', 'set_value', { entity_id: id, time: v });
        delete S[id];
      } catch (e) { bad.push(this.ok(id)?.attributes?.friendly_name || id); }
      await new Promise((r) => setTimeout(r, 400));   // one write at a time; the inverter bus is shared with the logger
    }
    this._ivBusy = false; this._ivErr = !!bad.length;
    this._ivMsg = bad.length ? tr('ivFail', bad.join(', ')) : tr('ivDone');
    this._ivDraw(true);
  }
  /* ---------- heat pump over Modbus (sensor.pdc_* / number.pdc_* entities, see README): readings and the few settings that can be written */
  _hpOn() { const st = (this._hass && this._hass.states) || {}; return 'sensor.pdc_tur' in st; }
  _hpInfo() {
    const n = (id) => parseFloat(this.ok(id)?.state); if (!this.ok('sensor.pdc_tur')) return null;
    const hz = n('sensor.pdc_frecventa_compresor'), run = isNum(hz) && hz > 0;
    const t = n('sensor.pdc_tur'), r = n('sensor.pdc_retur');
    // how the pump is controlled now (Auto / Manual …): the mode helper of its row in the boiler room
    const h = this._cfg.heating || {}, q = (h.equipment || []).find((x) => x.mode && (/pdc/i.test(`${x.mode} ${x.name || ''}`) || x.icon === 'hp')), ctl = this.ok((q && q.mode) || h.mode)?.state;
    return { hz, run, ctl, mode: this.ok('sensor.pdc_mod_de_lucru')?.state, sub: [isNum(t) ? `${tr('hpFlow').toLowerCase()} ${fmt(t)}°` : '', isNum(r) ? `${tr('hpRet').toLowerCase()} ${fmt(r)}°` : ''].filter(Boolean).join(' · ') };
  }
  _hpVal(id) { const s = this._hpS || {}; return id in s ? s[id] : this.ok(id)?.state; }
  _hpInput(t) {
    const id = t && t.dataset && t.dataset.hpin; if (!id) return;
    const a = this.ok(id)?.attributes || {}; let v = parseFloat(String(t.value).replace(',', '.'));
    if (!isNum(v)) v = parseFloat(this.ok(id)?.state);
    if (isNum(a.min)) v = Math.max(a.min, v); if (isNum(a.max)) v = Math.min(a.max, v);
    v = Math.round(v * 2) / 2;   // the pump works in half degrees
    this._hpS = this._hpS || {};
    if (Math.abs(v - parseFloat(this.ok(id)?.state)) < 0.01) delete this._hpS[id]; else this._hpS[id] = String(v);
    this._hpCf = false; this._hpMsg = ''; this._hp(true);
  }
  _hp(force) {
    const box = this.$('#hp_body'), card = this.$('#hpc'); if (!box || !card) return;
    const on = this._hpOn(); if (card.hidden === on) card.hidden = !on; if (!on) return;
    const foc = this.shadowRoot.activeElement;
    if (!force && foc && box.contains(foc) && /INPUT|SELECT/.test(foc.tagName)) return;   // not under the user's fingers
    const ids = ['sensor.pdc_tur', 'sensor.pdc_retur', 'sensor.pdc_delta_t', 'sensor.pdc_temperatura_exterioara', 'sensor.pdc_puffer', 'sensor.pdc_frecventa_compresor',
      'sensor.pdc_temperatura_refulare', 'sensor.pdc_temperatura_degivrare', 'sensor.pdc_mod_de_lucru', 'number.pdc_tur_fix', 'number.pdc_curba_tur_maxim', 'number.pdc_curba_tur_minim',
      'number.pdc_curba_exterior_minim', 'number.pdc_curba_exterior_maxim', 'number.pdc_puffer_setat'];
    const sig = ids.map((k) => this._hass.states[k]?.state).join('|') + JSON.stringify(this._hpS || {}) + (this._hpMsg || '') + (this._hpCf ? 1 : 0) + (this._hpBusy ? 1 : 0);
    if (!force && sig === this._hpSig) return; this._hpSig = sig;
    const x = this._hpInfo() || {};
    this.set('hp_sum', x.run ? `${tr('hpComp').toLowerCase()} ${fmt(x.hz)} Hz` : esc(x.mode || ''));
    const adm = !!(this._hass && this._hass.user && this._hass.user.is_admin), dis = adm ? '' : 'disabled';
    const S = this._hpS || {}, n = Object.keys(S).length;
    const v = (id, d) => { const st = this.ok(id); if (!st) return '–'; const q = parseFloat(st.state), u = st.attributes.unit_of_measurement || '';
      return isNum(q) ? `${fmt(q, d ?? (Number.isInteger(q) ? 0 : 1))}${u ? (u.startsWith('°') ? '' : ' ') + esc(u) : ''}` : esc(st.state); };
    const tile = (lbl, id, d) => `<div class="tic"><span>${lbl}</span><b class="num">${v(id, d)}</b></div>`;
    const comp = isNum(x.hz) ? (x.run ? `${fmt(x.hz)} Hz` : tr('hpOffC')) : '–';
    const num = (id) => { const st = this.ok(id); if (!st) return '–'; const a = st.attributes;
      return `<input type="number" data-hpin="${esc(id)}" class="${id in S ? 'chg' : ''}" value="${esc(this._hpVal(id))}" min="${a.min}" max="${a.max}" step="0.5" inputmode="decimal" ${dis}>`; };
    const row = (lbl, id, hint) => (this._hass.states[id] ? `<span>${lbl} (°C)${hint ? `<small>${hint}</small>` : ''}</span>${num(id)}` : '');
    const canWrite = !!this._hass.states['number.pdc_tur_fix'];
    // what the curve would ask for right now (straight line between its two points, flat outside them)
    const f = (id) => parseFloat(this._hpVal(id)), out = parseFloat(this.ok('sensor.pdc_temperatura_exterioara')?.state);
    const tm1 = f('number.pdc_curba_tur_maxim'), tm2 = f('number.pdc_curba_tur_minim'), te1 = f('number.pdc_curba_exterior_minim'), te2 = f('number.pdc_curba_exterior_maxim');
    let cv = NaN; if ([tm1, tm2, te1, te2, out].every(isNum) && te2 > te1) { const k = Math.max(0, Math.min(1, (out - te1) / (te2 - te1))); cv = tm1 + (tm2 - tm1) * k; }
    box.innerHTML = `<p class="sub">${tr('hpSub')}</p>
      <div class="ivs"><h4>${tr('hpRead')}</h4><div class="thi hpg">
        ${tile(tr('hpFlow'), 'sensor.pdc_tur')}${tile(tr('hpRet'), 'sensor.pdc_retur')}${tile(tr('hpDT'), 'sensor.pdc_delta_t', 1)}
        <div class="tic"><span>${tr('hpComp')}</span><b class="num">${comp}</b></div>${tile(tr('hpOut'), 'sensor.pdc_temperatura_exterioara')}${tile(tr('hpBuf'), 'sensor.pdc_puffer', 1)}
        ${tile(tr('hpDis'), 'sensor.pdc_temperatura_refulare')}${tile(tr('hpDef'), 'sensor.pdc_temperatura_degivrare')}<div class="tic"><span>${tr('hpMode')}</span><b>${esc(this.ok('sensor.pdc_mod_de_lucru')?.state || '–')}</b></div>
      </div></div>
      ${canWrite ? `<div class="ivs"><h4>${tr('hpSet')}</h4><div class="ivr">
        ${row(tr('hpFix'), 'number.pdc_tur_fix', tr('hpFixH'))}
        ${row(tr('hpBufSet'), 'number.pdc_puffer_setat', tr('hpBufSetH'))}
      </div></div>
      <div class="ivs"><h4>${tr('hpCurve')}</h4><div class="ivr">
        ${row(tr('hpTm1'), 'number.pdc_curba_tur_maxim', tr('hpTm1H'))}
        ${row(tr('hpTe1'), 'number.pdc_curba_exterior_minim')}
        ${row(tr('hpTm2'), 'number.pdc_curba_tur_minim', tr('hpTm2H'))}
        ${row(tr('hpTe2'), 'number.pdc_curba_exterior_maxim')}
      </div>${isNum(cv) ? `<p class="ivh">${tr('hpNow', `${fmt(out)}°`, `${fmt(Math.round(cv * 2) / 2, 1)}°`)}</p>` : ''}<p class="ivh">${tr('hpCurveH')}</p></div>
      <div class="ivf"><p class="${this._hpErr ? 'err' : ''}">${esc(this._hpMsg || (adm ? (n ? tr('ivPending', n) : tr('ivNoChg')) : tr('ivAdmin')))}</p>
        ${n ? `<button id="hp_undo">${tr('ivUndo')}</button>` : ''}
        ${adm ? `<button id="hp_save" class="go ${this._hpCf ? 'cf' : ''}" ${n && !this._hpBusy ? '' : 'disabled'}>${this._hpBusy ? tr('ivSaving') : this._hpCf ? tr('ivConfirm', n) : tr('hpSave')}</button>` : ''}</div>` : `<p class="ivh">${tr('hpNoWrite')}</p>`}`;
  }
  async _hpSave() {
    const S = this._hpS || {}, ids = Object.keys(S); if (!ids.length || this._hpBusy) return;
    if (!this._hpCf) { this._hpCf = true; this._hpMsg = tr('hpSure'); this._hpErr = false; this._hp(true); return; }
    this._hpBusy = true; this._hpCf = false; this._hpErr = false; this._hp(true);
    const bad = [];
    for (const id of ids) {
      try { await this._hass.callService('number', 'set_value', { entity_id: id, value: S[id] }); delete S[id]; }
      catch (e) { bad.push(this.ok(id)?.attributes?.friendly_name || id); }
      await new Promise((r) => setTimeout(r, 1500));   // one write at a time on the RS485 bus
    }
    this._hpBusy = false; this._hpErr = !!bad.length;
    this._hpMsg = bad.length ? tr('ivFail', bad.join(', ')) : tr('hpDone');
    this._hp(true);
  }
  /* weekly heating summary (sensor.rezumat_incalzire from the istoric_incalzire package): a table of starts and hours */
  _rpOpen() {
    const m = this.$('#rpm'), r = this.ok('sensor.rezumat_incalzire'); if (!m) return;
    const a = (r && r.attributes) || {}, rows = Array.isArray(a.randuri) ? a.randuri : [];
    const body = rows.length ? `<table class="ivt rpt"><thead><tr><th>${tr('rpDev')}</th><th>${tr('rpStarts')}</th><th>${tr('rpHours')}</th><th>${tr('rpAvg')}</th></tr></thead><tbody>${rows.map((x) =>
      `<tr><td>${esc(x.nume)}</td><td class="num">${esc(x.porniri)}</td><td class="num">${fmt(+x.ore, 1)} h</td><td class="num">${esc(x.medie_min)} min</td></tr>`).join('')}</tbody></table>` : `<p class="empty">${tr('rpNone')}</p>`;
    this.set('rpc', `<h3>${ic('chart')} ${tr('rpTitle')}</h3><p class="sub">${a.de_la ? `${dfmt(pdate(a.de_la))} – ${dfmt(pdate(a.pana_la))}` : ''}${isNum(+a.exterior) ? ` · ${tr('rpOut', fmt(+a.exterior, 1))}` : ''}</p>${body}<p class="ivh">${tr('rpHint')}</p>`);
    m.hidden = false; this.$('#rpx')?.focus();
  }
  async _wxOpen() {
    const c = this._cfg, m = this.$('#wxm'), box = this.$('#wxc'); if (!m || !box || !c.weather) return;
    box.innerHTML = `<p class="empty">${tr('loading')}</p>`; m.hidden = false; this._wxEl = null; this.$('#wxx')?.focus();
    if (!(await this._wxLoad())) {
      box.innerHTML = `<p class="empty">${tr('wxMissing')}</p><button class="wxd" data-id="${esc(c.weather)}">${tr('wxDetails')}</button>`;
      return;
    }
    const conf = { type: 'custom:clock-weather-card', entity: c.weather, locale: L === 'ro' ? 'ro' : 'en-GB',
      time_zone: (this._hass.config && this._hass.config.time_zone) || undefined, weather_icon_type: 'fill',
      sections: {
        header: { rows: [
          { font_size: '4rem', alignment: 'center', segments: [{ type: 'time', time_pattern: 'HH:mm' }] },
          { alignment: 'center', segments: [{ type: 'date', date_pattern: 'EEEE, d MMMM' }] },
          { segments: [{ type: 'icon', icon: 'mdi:thermometer' }, { type: 'weather', attribute: 'temperature' }, { type: 'spacer' },
            { type: 'icon', icon: 'mdi:water-percent' }, { type: 'weather', attribute: 'humidity' }, { type: 'spacer' },
            { type: 'icon', icon: 'mdi:weather-windy' }, { type: 'weather', attribute: 'wind_speed' }] }] },
        forecast_strip: { count: 12 },
        forecast_list: { count: 5 } } };
    if (!conf.time_zone) delete conf.time_zone;
    try {
      const el = document.createElement('clock-weather-card'); el.setConfig(conf); el.hass = this._hass;
      box.innerHTML = ''; box.appendChild(el); this._wxEl = el;
    } catch (err) { box.innerHTML = `<p class="empty">${esc(err && err.message ? err.message : String(err))}</p>`; }
    this.$('#wxx')?.focus();
  }
  _wxClose() { const m = this.$('#wxm'); if (m) m.hidden = true; this._wxEl = null; const b = this.$('#wxc'); if (b) b.innerHTML = ''; }
  _langHtml() {
    return `<div class="lang" role="group" aria-label="Limba / Language">${['ro', 'en'].map((x) => `<button data-lang="${x}" class="${L === x ? 'on' : ''}" aria-pressed="${L === x}">${x.toUpperCase()}</button>`).join('')}</div>`;
  }
  /* phone: one tile per card with its key value and a colour for its state; tapping opens the card as a sheet */
  _mtile(k) {
    const c = this._cfg, h = c.heating || {}, v = this.live(), txt = (id) => (this.$('#' + id)?.textContent || '').trim();
    const deg = (x) => isNum(x) ? `${fmt(x, 1)}°` : '–';
    switch (k) {
      case 'flow': {   // today's totals; what flows right now is in the strip above
        const t = c.today || {}, q = (x) => (t[x] ? this.kwh(t[x]) : NaN), n = (x) => fmt(x, x >= 100 ? 0 : 1);
        if (t.pv_today) return [isNum(q('pv_today')) ? `${n(q('pv_today'))} kWh` : '–', tr('tProdSub', n(q('load_today')), n(q('export_today'))), 'good'];
      }
      // falls through
      case 'flow0': return [fmtW(v.load), `${tr('solar').toLowerCase()} ${fmtW(v.pv)} · ${isNum(v.soc) ? fmt(v.soc) + ' %' : '–'}`, v.bat > 30 || v.pv > 300 ? 'good' : ''];
      case 'bill': {
        // red when a bill is past its due date (or something is left unpaid after it), amber close to it
        const due = this._due();
        const late = due.some(([, b]) => (isNum(b.days) && b.days < 0) || money(b.open) > 0);
        // the tile shows the sum of what is to pay (credits / paid-ahead balances are left out) and the nearest due date
        const sum = due.reduce((a, [, b]) => { const v = money(b.s); return a + (isNum(v) && v > 0 ? v : 0); }, 0);
        return due.length ? [lei(sum), isNum(due[0][1].days) ? tr('biDue', due[0][1].days) : '', late ? 'bad' : due.some(([, b]) => isNum(b.days) && b.days <= 3) ? 'soon' : ''] : [tr('tAll'), '', 'good'];
      }
      case 'heat': {
        return [this._heating ? tr('zonesHeating', this._heating).split(' ').slice(0, 2).join(' ') : tr('tIdle'), txt('h_sum'), this._heating ? 'hot' : ''];
      }
      case 'room': {
        const on = (h.equipment || []).some((x) => x.alert && this.ok(x.entity)?.state === 'on');
        return [[h.puffer && deg(this.num(h.puffer)), h.acm && deg(this.num(h.acm))].filter(Boolean).join(' / ') || '–', txt('r_sum'), on ? 'hot' : ''];
      }
      case 'prog': { const pg = h.programs || [], n = pg.filter((x) => this.ok(x.enabled)?.state === 'on').length; return [this._progRun ? tr('tRuns') : `${n}/${pg.length}`, txt('pg_sum'), this._progRun ? 'lit' : ''] ; }
      case 'lit': { const l = c.lights || [], n = l.filter((x) => this.ok(x.entity)?.state === 'on').length; return [`${n} / ${l.length}`, this._litNext || txt('l_sum'), n ? 'lit' : '']; }
      case 'acs': {
        if ((c.ac || []).length > 1) {
          let cls = '';
          const rows = c.ac.map((d) => {
            const s = this.ok(d.entity), n = String(d.name || s?.attributes?.friendly_name || d.entity).replace(/^(ac|aer condi[țt]ionat)\s+/i, '');
            if (!s) return [n, tr('unavailable')];
            if (!d.entity.startsWith('climate.')) { const w = d.power ? this.pw(d.power) : NaN, run = isNum(w) ? w > (d.on_w || 150) : s.state === 'on'; if (run) cls = cls || 'cool'; return [n, run ? tr('tRuns') : tr('stby')]; }
            const t = s.attributes.temperature, on = s.state !== 'off'; if (on) cls = s.state === 'heat' ? 'hot' : cls || 'cool';
            return [n, `${T[L].hv[s.state] || s.state}${on && t != null ? ` ${fmt(t)}°` : ''}`];
          });
          return [rows, '', cls];
        }
        const a = (c.ac || [])[0], s = a && this.ok(a.entity); if (!s) return ['–', tr('unavailable'), 'bad'];
        const m = s.state, on = m !== 'off', t = s.attributes.temperature;
        return [`${T[L].hv[m] || m}${on && t != null ? ' ' + fmt(t) + '°' : ''}`, s.attributes.current_temperature != null ? tr('acRoom', `${fmt(s.attributes.current_temperature)}°`) : '', !on ? '' : m === 'heat' ? 'hot' : 'cool'];
      }
      case 'dhm': {
        const d = (c.dehum || [])[0], s = d && this.ok(d.entity); if (!s) return ['–', tr('unavailable'), 'bad'];
        const h = parseFloat(s.attributes.current_humidity), on = s.state === 'on', md = d.mode && this.ok(d.mode);
        const alarm = (d.alarms || []).some((a) => this.ok(a)?.state === 'on');
        return [isNum(h) ? `${fmt(h, 0)} %` : (on ? tr('dhOn') : tr('dhOff')), alarm ? this._dhAlarms(d).join(', ') : `${on ? tr('dhOn') : tr('dhOff')}${md ? ' · ' + (T[L].dhModes[md.state] || md.state) : ''}`, alarm ? 'bad' : on ? 'cool' : ''];
      }
      case 'cns': {
        const r = (c.loads || []).map((d) => this._cnState(d)), done = r.some((x) => x.cls === 'gata'), run = this._cnRun || 0;
        const one = r.length === 1 && this._cnMeasured().length < 2 ? r[0] : null;
        const all = this._cnMeasured(), sum = all.reduce((a, d) => { const w = d.power ? this.pw(d.power) : NaN; return a + (isNum(w) && w > 0 ? w : 0); }, 0);
        return [one ? one.txt : fmtW(sum), one ? '' : tr('cnTile', this._cnN || all.length, run), done ? 'good' : run ? 'lit' : ''];
      }
      case 'car': { const x = this.carInfo(); return x ? [isNum(x.soc) ? `${fmt(x.soc)} %` : '–', this._carSub || '', isNum(x.soc) && x.soc < 30 ? 'soon' : 'good'] : ['–', '', '']; }
      case 'rob': { const x = this._robInfo(); if (!x) return ['–', tr('unavailable'), 'bad'];
        return [x.stTxt, x.err || [x.sub, isNum(x.bat) ? `${fmt(x.bat)} %` : ''].filter(Boolean).join(' · '), x.err ? 'bad' : x.vs === 'cleaning' || x.vs === 'returning' ? 'lit' : '']; }
      case 'hp': { const x = this._hpInfo(); return x ? [x.run ? `${fmt(x.hz)} Hz` : tr('stby'), x.run || !x.ctl ? x.sub : tr('tMode', x.ctl), x.run ? 'hot' : ''] : ['–', tr('unavailable'), 'bad']; }
      case 'dev': { const d = c.devices || [], down = d.filter((x) => !this.ok(x.entity)).length; return [down ? tr('down', down) : `${d.length}/${d.length}`, txt('d_sum'), down ? 'bad' : '']; }
      case 'bal': { const r = this._balRows && this._balRows[0];
        return r ? [`${fmt(r.save)} lei`, tr('tBalSub', fmt(r.cost)), r.save > 0 ? 'good' : ''] : ['–', '', '']; }
      case 'gr': return [this._gDay === 'y' ? tr('gYest') : tr('gToday'), tr('tChartsSub'), ''];
      default: return ['–', '', ''];
    }
  }
  _mnav() {
    let any = false;
    for (const [k] of MNAV) {
      const b = this.$(`.mb[data-mb="${k}"]`), c = this.$(`.grid section.${k}`); if (!b || !c) continue;
      b.hidden = c.hidden;
      if (!c.hidden && !b.hidden) {
        const [val, sub, cls] = this._mtile(k);
        const mv = this.$('#mv_' + k), ms = this.$('#mb_' + k);
        if (mv && Array.isArray(val)) this.put(mv, val.map(([n, x]) => `<span><i>${esc(n)}:</i> ${esc(x)}</span>`).join(''));
        else if (mv && mv.textContent !== String(val)) { mv.textContent = val; mv._h = null; }
        if (mv) mv.classList.toggle('ml', Array.isArray(val));
        if (ms && ms.textContent !== String(sub)) ms.textContent = sub;
        b.className = `mb${cls ? ' s-' + cls : ''}${this._mo === k ? ' sel' : ''}`;
      }
      const h2 = c.querySelector('h2');
      if (h2 && !h2.querySelector('.mx')) h2.insertAdjacentHTML('beforeend', `<button class="mx" data-mclose aria-label="${tr('close')}">×</button>`);
      const open = this._mo === k && !c.hidden; if (open) any = true;
      c.classList.toggle('mo', open);
      if (open && !this.hasAttribute('wide')) { c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); } else { c.removeAttribute('role'); c.removeAttribute('aria-modal'); c.style.transform = ''; }
    }
    const sc = this.$('.scrim'); if (sc) sc.hidden = !any;
    this.$('.wrap')?.classList.toggle('op', any); this.$('.mb.now')?.classList.toggle('sel', !any);
    if (this._mo === 'gr' && any && !this._grDrawn) { this._grDrawn = true; this._charts(); }
  }
  /* air conditioners (climate entities, e.g. Tuya IR): mode, target temperature and fan. Temperature taps are
     collected for a second and sent as one command, so the IR blaster doesn't beep at every step. */
  _acs() {
    const list = this._cfg.ac || []; if (!list.length) return;
    this._acT = this._acT || {};
    let on = 0;
    const a0 = (x) => x.attributes.friendly_name;
    const html = list.map((d, k) => {
      const s = this.ok(d.entity);
      if (!s) return `<div class="acu"><div class="hd"><b>${esc(d.name || d.entity)}</b><span>${tr('unavailable')}</span></div></div>`;
      if (!d.entity.startsWith('climate.')) {   // only a metering plug for now (no IR control yet): on/off from the power draw
        const p = d.power && this.ok(d.power), w = p ? +p.state : NaN, run = isNum(w) ? w > (d.on_w || 150) : s.state === 'on';
        if (run) on++;
        return `<div class="acu ${run ? 'on' : ''}"><div class="hd"><b>${esc(d.name || a0(s) || d.entity)}</b><em>${run ? tr('tRuns') : s.state === 'off' ? tr('acPlugOff') : tr('tIdle')}</em></div>
          ${d.power || d.energy ? `<div class="acp" id="acp_${k}"></div>` : ''}</div>`;
      }
      const a = s.attributes, mode = s.state, isOn = mode !== 'off'; if (isOn) on++;
      const t = this._acT[k] != null ? this._acT[k] : a.temperature;
      const cur = a.current_temperature != null ? tr('acRoom', `${fmt(a.current_temperature)}°`) : '';
      const modes = (a.hvac_modes || []).slice().sort((x, y) => (x === 'off' ? -1 : y === 'off' ? 1 : 0));
      const fans = a.fan_modes || [];
      const hvn = (m) => (T[L].hv[m] || m), fn = (m) => (T[L].fanM[String(m).toLowerCase()] || m);
      return `<div class="acu ${isOn ? 'on' : ''} ${mode === 'heat' ? 'heat' : ''}">
        <div class="hd">${list.length > 1 ? `<b>${esc(d.name || a.friendly_name || d.entity)}</b>` : ''}<em>${esc(hvn(mode))}${isOn && t != null ? ` · ${fmt(t)}°` : ''}</em><span>${cur}</span></div>
        ${d.power || d.energy ? `<div class="acp" id="acp_${k}"></div>` : ''}
        <div class="tt ${isOn ? '' : 'dim'}"><button data-ac="${k}" data-act="t" data-v="-1" aria-label="−">−</button><strong>${t != null ? fmt(t) + '°' : '–'}</strong><button data-ac="${k}" data-act="t" data-v="1" aria-label="+">+</button></div>
        <div class="row"><small>${tr('acMode')}</small>${modes.map((m) => `<button class="${m === mode ? 'on' : ''} ${m === 'heat' ? 'heat' : ''} ${m === 'off' ? 'off' : ''}" data-ac="${k}" data-act="mode" data-v="${esc(m)}">${esc(hvn(m))}</button>`).join('')}</div>
        ${fans.length ? `<div class="row"><small>${tr('acFan')}</small>${fans.map((m) => `<button class="${m === a.fan_mode ? 'on' : ''}" data-ac="${k}" data-act="fan" data-v="${esc(m)}">${esc(fn(m))}</button>`).join('')}</div>` : ''}
      </div>`;
    }).join('');
    this.set('ac_list', html);
    list.forEach((d, k) => this.set('acp_' + k, this._acPow(d)));   // separate, so power changes don't rebuild the buttons
    this.set('ac_sum', tr('acOn', on));
  }
  /* other consumers on metering plugs (dryer …): text state from a state sensor (Usucă / Gata / Oprit) or, without one,
     running when the power is above the threshold; power now and kWh today. Display only: no switch, so a tap can't stop a cycle. */
  _cnState(d) {
    const p = d.power && this.ok(d.power), w = p ? +p.state : NaN, sw = this.ok(d.entity), st = d.state && this.ok(d.state);
    const wt = isNum(w) ? (w >= 1000 ? fmt(w / 1000, 2) + ' kW' : fmt(w, 0) + ' W') : '';
    if (d.clim) {   /* AC: the climate state decides; standby draw (~45 W) is not running */
      const cl = this.ok(d.clim), pl = d.plug && this.ok(d.plug);
      if (pl && pl.state === 'off') return { txt: tr('acPlugOff'), cls: '', w: wt };
      return cl && cl.state !== 'off' ? { txt: tr('tRuns'), cls: 'on', w: wt } : { txt: tr('tIdle'), cls: '', w: wt };
    }
    if (sw && d.heat) return sw.state === 'on' ? { txt: tr('tRuns'), cls: 'on', w: wt } : { txt: tr('tIdle'), cls: '', w: wt };
    if (sw && (this._cfg.lights || []).some((l) => l.entity === d.entity)) return sw.state === 'on' ? { txt: tr('cnLitOn'), cls: 'on', w: wt } : { txt: tr('tIdle'), cls: '', w: wt };   // outdoor lights: on / idle
    if (sw && sw.state === 'off') return { txt: tr('acPlugOff'), cls: '', w: wt };
    if (st) { const v = String(st.state); const cls = /^(usuc|spăl|spal|rulea|run|dry|wash)/i.test(v) ? 'on' : /^(gata|done|finish)/i.test(v) ? 'gata' : ''; return { txt: v, cls, w: wt }; }
    if (!isNum(w)) return { txt: sw ? tr('tIdle') : tr('unavailable'), cls: '', w: '' };
    return w > (d.on_w || 250) ? { txt: tr('tRuns'), cls: 'on', w: wt } : { txt: tr('tIdle'), cls: '', w: wt };
  }
  _cns() {
    const loads = this._cfg.loads || [], all = this._cnMeasured(); if (!loads.length && all.length < 2) return;
    /* every other measured device (AC, heating equipment) shown as the same card as the appliances, sorted by power now */
    const lk = new Set(loads.map((d) => d.power || d.energy)), pw = (d) => { const p = d.power && this.ok(d.power); return p && isNum(+p.state) ? +p.state : -1; };
    const extra = all.filter((d) => !lk.has(d.power || d.energy)).map((d) => ({ name: d.name, power: d.power, energy: d.energy, entity: /^switch\./.test(d.entity || '') ? d.entity : '', clim: /^climate\./.test(d.entity || '') ? d.entity : '', plug: d.plug, heat: d.heat, on_w: 20 })).sort((a, b) => pw(b) - pw(a));
    const list = loads.concat(extra); this._cnN = list.length;
    let run = 0; this._cnRun = 0;
    const html = list.map((d, k) => {
      const x = this._cnState(d); if (x.cls === 'on') run++;
      this._cnRun = run;
      const st = d.state && this.ok(d.state), a = st ? st.attributes : {};
      let last = '';
      if (a.sfarsit && x.cls !== 'on') {
        const t = new Date(a.sfarsit), hm = isNaN(t) ? '' : t.toLocaleTimeString(L === 'ro' ? 'ro-RO' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
        const dm = +a.durata_min, dur = isNum(dm) && dm > 0 ? `${Math.floor(dm / 60)} h ${String(Math.round(dm % 60)).padStart(2, '0')} min` : '';
        last = [hm && tr('cnLast', hm), dur, isNum(+a.kwh_ciclu) && a.kwh_ciclu !== null && a.kwh_ciclu !== '' ? `${fmt(+a.kwh_ciclu, 2)} kWh` : ''].filter(Boolean).join(' · ');
      } else if (a.inceput && x.cls === 'on') {
        const t = new Date(a.inceput); if (!isNaN(t)) last = tr('cnSince', t.toLocaleTimeString(L === 'ro' ? 'ro-RO' : 'en-GB', { hour: '2-digit', minute: '2-digit' }));
      }
      return `<div class="acu ${x.cls}"><div class="hd">${list.length > 1 ? `<b>${esc(d.name || this.st(d.entity)?.attributes?.friendly_name || d.entity)}</b>` : ''}<em>${esc(x.txt)}</em>${last ? `<span>${esc(last)}</span>` : ''}</div>
        ${d.power || d.energy ? `<div class="acp">${this._acPow(d)}</div>` : ''}</div>`;
    }).join('');
    this.set('cn_list', html + this._cnAll());
    this.set('cn_sum', tr('acOn', run));
  }
  /* every device with its own power meter (appliances, air conditioners, heating equipment), sorted by power now */
  _cnMeasured() {
    const c = this._cfg, seen = new Set(), out = [];
    const add = (name, power, energy, entity, heat, plug) => { const k = power || energy; if (!k || seen.has(k)) return; seen.add(k); out.push({ name, power, energy, entity, heat, plug }); };
    (c.loads || []).forEach((d) => add(d.name, d.power, d.energy, d.entity));
    (c.ac || []).forEach((d) => add(d.name, d.power, d.energy, d.entity, false, d.plug));
    ((c.heating || {}).equipment || []).forEach((d) => add(d.name, d.power, d.energy, d.entity, true));
    return out;
  }
  _cnAll() {
    const all = this._cnMeasured(); if (all.length < 2) return '';
    if (all.some((d) => d.energy) && (!this._acE || Date.now() - this._acE.at > 6e5) && !this._acEBusy) this._acLoadE();
    const rows = all.map((d) => { const p = d.power && this.ok(d.power), w = p ? +p.state : NaN, e = this._acE && d.energy ? this._acE.v[d.energy] : NaN; return { ...d, w, e }; })
      .sort((a, b) => (isNum(b.w) ? b.w : -1) - (isNum(a.w) ? a.w : -1) || (isNum(b.e) ? b.e : -1) - (isNum(a.e) ? a.e : -1));
    const load = this.live().load, sumW = rows.reduce((a, r) => a + (isNum(r.w) && r.w > 0 ? r.w : 0), 0), sumE = rows.reduce((a, r) => a + (isNum(r.e) ? r.e : 0), 0);
        const W = (w) => (!isNum(w) ? '–' : w >= 1000 ? `${fmt(w / 1000, 2)} kW` : `${fmt(w, 0)} W`);
    return `<div class="cna"><div class="cnt"><span>${tr('cnTotal')}</span><b class="num">${W(sumW)}</b> <small>${tr('acNow')}</small> · <b class="num">${fmt(sumE, 2)} kWh</b> <small>${tr('acToday')}</small></div>
      ${isNum(load) && load > 0 && sumW <= load * 1.05 ? `<p class="note">${tr('cnShare', W(sumW), W(load), Math.min(100, Math.round(sumW / load * 100)))}</p>` : ''}</div>`;
  }
  /* dehumidifiers (humidifier entities): state, humidity, target, mode helper and program windows (input_datetime pairs).
     The time fields are built once and only refreshed when not focused, like the program editor. */
  _dhAlarms(d) {
    const dev = (this.st(d.entity)?.attributes.friendly_name || '').trim();
    return (d.alarms || []).filter((a) => this.ok(a)?.state === 'on').map((a) => {
      let n = (this.st(a).attributes.friendly_name || a).trim();
      if (dev && n.toLowerCase().startsWith(dev.toLowerCase())) n = n.slice(dev.length).trim();
      return n || a;
    });
  }
  _dhm() {
    const list = this._cfg.dehum || []; if (!list.length) return;
    this._dhT = this._dhT || {};
    if (!this._dhBuilt) {
      this.set('dh_list', list.map((d, k) => `<div class="acu dh" id="dhu${k}"><div class="hd" id="dhh${k}"></div><div class="acp" id="dhr${k}"></div><div class="dhal" id="dha${k}"></div>
        <div id="dht${k}"></div><div class="row" id="dhm${k}"></div>
        ${(d.windows || []).map((w, i) => `<div class="tm dhw"><label><span>${tr('dhWin', i + 1)} · ${tr('start')}</span><input type="text" inputmode="numeric" maxlength="5" placeholder="hh:mm" autocomplete="off" id="dh${k}_${i}_s"></label>
          <label><span>${tr('end')}</span><input type="text" inputmode="numeric" maxlength="5" placeholder="hh:mm" autocomplete="off" id="dh${k}_${i}_e"></label></div>`).join('')}
        <p class="perr" id="dh${k}_err"></p></div>`).join(''));
      this._dhBuilt = true;
    }
    const focus = this.shadowRoot.activeElement;
    let on = 0;
    list.forEach((d, k) => {
      const s = this.ok(d.entity);
      if (!s) { this.set(`dhh${k}`, `<b>${esc(d.name || d.entity)}</b><span>${tr('unavailable')}</span>`); return; }
      const a = s.attributes, isOn = s.state === 'on'; if (isOn) on++;
      const h = parseFloat(a.current_humidity);
      const tgtS = d.target && this.ok(d.target), tgt = this._dhT[k] != null ? this._dhT[k] : tgtS ? parseFloat(tgtS.state) : parseFloat(a.humidity);
      const md = d.mode && this.ok(d.mode), why = d.reason && this.ok(d.reason);
      this.$(`#dhu${k}`).className = `acu dh ${isOn ? 'on' : ''}`;
      this.set(`dhh${k}`, `${list.length > 1 ? `<b>${esc(d.name || a.friendly_name || d.entity)}</b>` : ''}<em>${isOn ? tr('dhOn') : tr('dhOff')}</em><span>${isNum(h) ? tr('dhNow', fmt(h, 0)) : ''}</span>`);
      this.set(`dhr${k}`, why && why.state ? `${ic('drop')}<span>${esc(why.state)}</span>` : '');
      this.set(`dha${k}`, this._dhAlarms(d).map((x) => `<span>⚠ ${esc(x)}</span>`).join(''));
      this.set(`dht${k}`, `<div class="row"><small>${tr('dhTarget')}</small></div><div class="tt"><button data-dh="${k}" data-act="t" data-v="-1" aria-label="−">−</button><strong>${isNum(tgt) ? fmt(tgt, 0) + ' %' : '–'}</strong><button data-dh="${k}" data-act="t" data-v="1" aria-label="+">+</button></div>`);
      const opts = md ? (md.attributes.options || []) : ['On', 'Off'];
      const cur = md ? md.state : (isOn ? 'On' : 'Off');
      this.set(`dhm${k}`, `<small>${tr('acMode')}</small>${opts.map((o) => `<button class="${o === cur ? 'on' : ''} ${o === 'Off' ? 'off' : ''}" data-dh="${k}" data-act="mode" data-v="${esc(o)}">${esc(T[L].dhModes[o] || o)}</button>`).join('')}`);
      (d.windows || []).forEach((w, i) => [['s', w[0]], ['e', w[1]]].forEach(([x, id]) => {
        const el = this.$(`#dh${k}_${i}_${x}`), v = this.ok(id); if (!el) return;
        el.disabled = !v; if (el !== focus && v) el.value = String(v.state).slice(0, 5);
      }));
    });
    this.set('dh_sum', list.length === 1 ? (on ? tr('dhOn') : tr('dhOff')) : tr('acOn', on));
  }
  async _dhAct(k, act, v) {
    const d = (this._cfg.dehum || [])[k], s = d && this.ok(d.entity); if (!s) return;
    const msg = (x, err) => { const m = this.$('#dh_msg'); if (m) { m.textContent = x; m.classList.toggle('err', !!err); } };
    try {
      if (act === 'mode') {
        if (d.mode) await this._hass.callService(d.mode.split('.')[0], 'select_option', { entity_id: d.mode, option: v });
        else await this._hass.callService('humidifier', v === 'Off' ? 'turn_off' : 'turn_on', { entity_id: d.entity });
        msg(''); return;
      }
      if (act === 't') {
        const ts = d.target && this.st(d.target), a = s.attributes;
        const step = ts ? (+ts.attributes.step || 5) : 5, lo = ts ? (+ts.attributes.min || 30) : (a.min_humidity ?? 30), hi = ts ? (+ts.attributes.max || 80) : (a.max_humidity ?? 80);
        const base = this._dhT[k] != null ? this._dhT[k] : ts ? parseFloat(ts.state) : (a.humidity ?? 50);
        this._dhT[k] = Math.min(hi, Math.max(lo, Math.round((base + step * +v) / step) * step));
        this._dhm();
        clearTimeout(this._dhTimer);
        this._dhTimer = setTimeout(async () => {
          const t = this._dhT[k];
          try {
            if (d.target) await this._hass.callService(d.target.split('.')[0], 'set_value', { entity_id: d.target, value: t });
            if (!d.target || this.ok(d.entity)?.state === 'on') await this._hass.callService('humidifier', 'set_humidity', { entity_id: d.entity, humidity: t });
            msg('');
          } catch (e) { msg(tr('saveErr', e && e.message ? e.message : e), true); }
          delete this._dhT[k]; this._dhm();
        }, 1000);
      }
    } catch (e) { msg(tr('modeError', e && e.message ? e.message : e), true); }
  }
  async _dhTime(el) {
    const m = /^dh(\d+)_(\d+)_(s|e)$/.exec(el && el.id || ''); if (!m) return;
    const k = +m[1], i = +m[2], d = (this._cfg.dehum || [])[k], w = d && (d.windows || [])[i]; if (!w) return;
    const err = (x) => { const e = this.$(`#dh${k}_err`); if (e) e.textContent = x || ''; };
    const q = /^\s*(\d{1,2})[:.]?(\d{2})\s*$/.exec(String(el.value || ''));
    if (!q || +q[1] > 23 || +q[2] > 59) { err(tr('badTime')); return; }
    const hhmm = `${String(+q[1]).padStart(2, '0')}:${q[2]}`; el.value = hhmm;
    const other = this.$(`#dh${k}_${i}_${m[3] === 's' ? 'e' : 's'}`);
    if (other && other.value === hhmm) { err(tr('sameTime')); return; }
    try {
      await this._hass.callService('input_datetime', 'set_datetime', { entity_id: m[3] === 's' ? w[0] : w[1], time: `${hhmm}:00` });
      err('');
    } catch (e) { err(tr('saveErr', e && e.message ? e.message : e)); }
  }
  /* consumption from the AC's plug: power now and energy since midnight (from HA statistics, refreshed every 10 min) */
  _acPow(d) {
    if (!d.power && !d.energy) return '';
    const p = d.power && this.ok(d.power), w = p ? +p.state : NaN;
    if (d.energy && (!this._acE || Date.now() - this._acE.at > 6e5) && !this._acEBusy) this._acLoadE();
    const e = this._acE && this._acE.v[d.energy];
    const parts = [];
    if (isNum(w)) parts.push(`<b class="num">${w >= 1000 ? fmt(w / 1000, 2) + ' kW' : fmt(w, 0) + ' W'}</b> ${tr('acNow')}`);
    if (isNum(e)) parts.push(`<b class="num">${fmt(e, 2)} kWh</b> ${tr('acToday')}`);
    return parts.length ? `${ic('bolt')}${parts.join(' · ')}` : '';
  }
  async _acLoadE() {
    const ids = [...(this._cfg.ac || []), ...(this._cfg.loads || []), ...((this._cfg.heating || {}).equipment || [])].map((d) => d.energy).filter(Boolean); if (!ids.length) return;
    this._acEBusy = true;
    try {
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const q = (list) => this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: d0.toISOString(), statistic_ids: list, period: 'day', types: ['change'] });
      let r;
      try { r = await q(ids); } catch (e) {
        /* one bad id (a new or renamed sensor) must not blank the others: ask one by one */
        r = {}; for (const id of ids) { try { Object.assign(r, await q([id])); } catch (e2) { /* skip this one */ } }
      }
      const v = {}; ids.forEach((id) => { if (r && r[id]) v[id] = r[id].reduce((a, x) => a + (+x.change || 0), 0); else if (!this.ok(id)) return; else v[id] = 0; });
      this._acE = { at: Date.now(), v };
    } catch (e) { this._acE = { at: Date.now() - 5.4e5, v: (this._acE && this._acE.v) || {} }; }   // retry in about a minute, keep the old values
    this._acEBusy = false; this._acs(); this._cns(); this._update();
  }
  async _acAct(k, act, v) {
    const d = (this._cfg.ac || [])[k], s = d && this.ok(d.entity); if (!s) return;
    const a = s.attributes, call = (svc, data) => this._hass.callService('climate', svc, { entity_id: d.entity, ...data });
    const msg = (x, err) => { const m = this.$('#ac_msg'); if (m) { m.textContent = x; m.classList.toggle('err', !!err); } };
    try {
      if (act === 't') {
        const step = a.target_temp_step || 1, lo = a.min_temp ?? 16, hi = a.max_temp ?? 30;
        const base = this._acT[k] != null ? this._acT[k] : (a.temperature ?? 22);
        this._acT[k] = Math.min(hi, Math.max(lo, Math.round((base + step * +v) / step) * step));
        this._acs();
        clearTimeout(this._acTimer);
        this._acTimer = setTimeout(async () => {
          const t = this._acT[k];
          try { await call('set_temperature', { temperature: t }); msg(''); } catch (e) { msg(tr('modeError', e && e.message ? e.message : e), true); }
          delete this._acT[k]; this._acs();
        }, 1000);
        return;
      }
      if (act === 'mode') await call('set_hvac_mode', { hvac_mode: v });
      if (act === 'fan') await call('set_fan_mode', { fan_mode: v });
      msg('');
    } catch (e) { msg(tr('modeError', e && e.message ? e.message : e), true); }
  }
  /* outdoor lights: tap a row to switch it; the automatic row turns the sunset / sunrise automation on or off */
  _lights() {
    const list = this._cfg.lights || []; if (!list.length) return;
    const AUTO = 'input_boolean.lumini_automat', DARK = 'binary_sensor.lumini_exterior_intuneric';
    let on = 0;
    const rows = list.map((d) => {
      const s = this.st(d.entity), na = !s || s.state === 'unavailable' || s.state === 'unknown', o = !na && s.state === 'on';
      if (o) on++;
      return `<button class="${o ? 'on' : ''} ${na ? 'na' : ''}" data-lt="${esc(d.entity)}" aria-pressed="${o}"><i>${ic('bulb')}</i><span>${esc(d.name || s?.attributes?.friendly_name || d.entity)}${na ? `<small>${tr('unavailable')}</small>` : ''}</span><b class="sw"></b></button>`;
    });
    const au = this.ok(AUTO);
    if (au) {
      const a = au.state === 'on', dk = this.ok(DARK), at = (iso) => { const d = new Date(iso); if (isNaN(d)) return '';
        const day = d.toDateString() === new Date().toDateString() ? '' : ` ${tr('lTomorrow')}`;
        return d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit', hour12: false }) + day; };
      const next = dk ? (dk.state === 'on' ? tr('lOffAt', at(dk.attributes.stingere)) : tr('lOnAt', at(dk.attributes.aprindere))) : '';
      this._litNext = a ? next : '';
      { const d = a && dk ? new Date(dk.state === 'on' ? dk.attributes.stingere : dk.attributes.aprindere) : null; this._litAt = d && !isNaN(d) ? { d, on: dk.state !== 'on' } : null; }
      rows.push(`<button class="au ${a ? 'on' : ''}" data-lt="${AUTO}" aria-pressed="${a}"><i>${ic('clock')}</i><span>${a ? tr('lAuto') : tr('lAutoOff')}<small>${a && next ? next : tr('lAutoHint')}</small></span><b class="sw"></b></button>`);
    }
    this.set('lits', `<div class="lts">${rows.join('')}</div>`);
    this.set('l_sum', tr('lOn', on, list.length));
  }
  _devices() {
    const list = this._cfg.devices || [];
    if (!list.length) { this.set('devs', `<p class="empty">${tr('pickDevices')}</p>`); this.set('d_sum', ''); return; }
    let bad = 0;
    const now = Date.now();
    const html = list.map((d) => {
      const s = this.st(d.entity), na = !s || s.state === 'unavailable' || s.state === 'unknown';
      const long = na && (!s || now - Date.parse(s.last_changed || 0) > 300000);   // 5 minutes
      if (na) bad++;
      return `<button class="${na ? (long ? 'bad' : 'wait') : ''}" data-id="${esc(d.entity)}"><i></i>${esc(d.name || s?.attributes?.friendly_name || d.entity)}</button>`;
    }).join('');
    this.set('devs', `<div class="devs">${html}</div>`);
    this.set('d_sum', bad ? tr('devOff', bad) : tr('allOnline', list.length));
  }
}
if (!customElements.get('casa-panel')) customElements.define('casa-panel', CasaPanel);

/* The same panel as a Lovelace card (type: custom:casa-card), so it can live in a dashboard that
   Home Assistant lets you pick as the default one. Its settings come from the Casa integration. */
class CasaCard extends HTMLElement {
  setConfig(config) { this._config = config || {}; }
  set hass(h) {
    if (!this._p) { this._p = document.createElement('casa-panel'); this.appendChild(this._p); }
    const p = h.panels && h.panels[this._config.panel || 'casa'];
    if (p) this._p.panel = p;
    else if (!this._warned) { this._warned = true; this._p.panel = { config: { title: tr('notConfigured') } }; }
    this._p.hass = h;
  }
  getCardSize() { return 30; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }
  static getStubConfig() { return {}; }
}
if (!customElements.get('casa-card')) customElements.define('casa-card', CasaCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'casa-card')) window.customCards.push({ type: 'casa-card', name: 'Casa', description: 'Casa dashboard (energy, heating, bills, devices)' });
})();
