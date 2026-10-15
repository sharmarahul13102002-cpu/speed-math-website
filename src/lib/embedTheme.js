// Restyles the embedded Nullify game to match the site (Quicksand, navy/orange, light dotted bg, no page scroll)
export const EMBED_THEME = `<link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet">
<style>
:root{--teal:#e3642a;--bg:#fff;--border:#e1e4ee;--dim:#5c6383;--panel:#fff;--shadow:#d9dce6}
*{font-family:'Quicksand',ui-sans-serif,sans-serif!important;text-shadow:none!important;letter-spacing:normal!important}
html,body{height:100%;overflow:hidden}
body{background:#fff radial-gradient(#d9dce6 1.2px,transparent 1.2px);background-size:22px 22px;color:#1c2340}
.topbar{display:none!important}
.outer{flex:1;min-height:0;height:100%;grid-template-columns:1fr 290px}
.game-col{min-height:0;border-right:1px solid #e1e4ee}
.hud{background:#fff;border-bottom:1px solid #e1e4ee;padding:10px 20px}
.hud-lbl{font-size:12px;font-weight:700;color:#5c6383;text-transform:uppercase}
.hud-val{font-size:24px;font-weight:700}
.hv-l{color:#e3642a}.hv-m{color:#d99a1e}.hv-s{color:#6c8ff5}
.mode-tabs{background:#fdf3e1;border-bottom:1px solid #e1e4ee;gap:8px;padding:10px 16px}
.mode-tab{font-size:14px;font-weight:700;padding:7px 16px;border-radius:999px;border:2px solid #e1e4ee;background:#fff;color:#1c2340}
.mode-tab:hover{border-color:#e3642a;color:#e3642a}
.mode-tab.active{background:#e3642a;border-color:#e3642a;color:#fff}
#screen-levels{min-height:0}
.levels-title{font-size:20px;font-weight:700;color:#1c2340}
.levels-sub{font-size:15px;color:#5c6383}
.tier-label{font-size:13px;font-weight:700;color:#e3642a}
.levels-grid{grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:8px}
.level-btn{border-radius:14px;border:2px solid #e1e4ee;background:#fff;box-shadow:0 3px 0 #e1e4ee}
.level-btn .ln{font-size:16px;font-weight:700;color:#1c2340}
.level-btn.open:hover{border-color:#e3642a;background:#fff7f2}
.level-btn.open:hover .ln{color:#e3642a}
.level-btn.done{border-color:#3a9a6a;background:#e9f7ef}.level-btn.done .ln{color:#2f8a5c}
.level-btn.locked{opacity:.35}
.info-strip{font-size:14px;background:#fdf3e1;color:#5c6383;border-bottom:1px solid #e1e4ee}
.info-strip b{color:#e3642a!important}
.board-wrap{background:none}
.tile-inner{font-weight:700;text-shadow:none}
.game-bottom{background:#fff;border-top:1px solid #e1e4ee}
.game-msg{font-size:15px;font-weight:700;color:#e3642a}
.btn-sm{font-size:13px;font-weight:700;padding:8px 16px;border-radius:999px;background:#fff}
.b-re{border-color:#efb64a;color:#9a6c12}.b-re:hover{background:#fdf3e1}
.b-lv{border-color:#e3642a;color:#e3642a}.b-lv:hover{background:#fff7f2}
.sidebar{background:#fff;overflow-y:auto;min-height:0}
.sb{border-color:#e1e4ee!important}
.sb:last-child{display:none}
.sb-lbl{font-size:12px;font-weight:700;color:#e3642a}
.sb-title{font-size:20px;font-weight:700;color:#1c2340}
.sb-desc,.leg-txt{font-size:14px;line-height:1.55!important;color:#5c6383}
.leg-sh{color:#fff;font-weight:700}
.overlay{background:rgba(255,255,255,.97);backdrop-filter:none;color:#1c2340}
.ov-title{font-size:34px;font-weight:700;color:#1c2340!important}
.ov-sub{font-size:17px;color:#5c6383;line-height:1.6}
.ov-btn{font-size:15px;font-weight:700;padding:12px 26px;border-radius:999px}
.ob-teal{background:#e3642a;border-color:#e3642a;color:#fff;box-shadow:0 4px 0 #b44e1f}.ob-teal:hover{background:#e3642a}
.ob-green{background:#3a9a6a;border-color:#3a9a6a;color:#fff;box-shadow:0 4px 0 #2a7350}.ob-green:hover{background:#3a9a6a}
.ob-dim{border-color:#e1e4ee;color:#1c2340;background:#fff}.ob-dim:hover{border-color:#1c2340;color:#1c2340}
.fx-zero{color:#e3642a}
</style>`;