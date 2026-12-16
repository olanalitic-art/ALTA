export const styles = String.raw`

    #alphateams-button-preview { width:100%; }
    #alphateams-button-preview .at-stage { display:flex; justify-content:center; padding:24px 0; }
    #alphateams-button-preview .at-plugin {
      --at-bg:light-dark(#ffffff,#2e3136); --at-panel:light-dark(#f7f7f9,#26282c);
      --at-field:light-dark(#f0f0f4,#24262b); --at-text:light-dark(#282c34,#f5f5f7);
      --at-secondary:light-dark(#606571,#b9bdc8); --at-line:light-dark(#dedfe6,#454952);
      --at-accent:light-dark(#6650a9,#b7a7ff); --at-header:light-dark(#eee8f5,#5c4b73);
      box-sizing:border-box; width:100%; max-width:440px; min-height:730px;
      background:var(--at-bg); color:var(--at-text); border:1px solid var(--at-line);
      border-radius:12px; box-shadow:0 12px 40px #00000018; overflow:hidden;
      font:12px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      display:flex; flex-direction:column;
    }
    #alphateams-button-preview .at-plugin * { box-sizing:border-box; }
    #alphateams-button-preview .at-plugin h2, #alphateams-button-preview .at-plugin h3,
    #alphateams-button-preview .at-plugin p { margin:0; }
    #alphateams-button-preview .at-plugin button, #alphateams-button-preview .at-plugin summary { font:inherit; }
    #alphateams-button-preview .at-titlebar { display:flex; align-items:center; gap:9px; padding:14px 20px; border-bottom:1px solid var(--at-line); background:var(--at-panel); }
    #alphateams-button-preview .at-titlebar strong { font-size:12px; font-weight:500; }
    #alphateams-button-preview .at-titlebar .at-version { margin-left:auto; color:var(--at-secondary); font-size:11px; }
    #alphateams-button-preview .at-brand-icon { color:var(--at-accent); display:flex; }
    #alphateams-button-preview .at-brand-icon svg { width:16px; height:16px; }
    #alphateams-button-preview .at-source { padding:16px 20px; background:var(--at-header); }
    #alphateams-button-preview .at-source-label { color:var(--at-secondary); font-size:11px; margin-bottom:5px; }
    #alphateams-button-preview .at-source-row { display:flex; align-items:center; justify-content:space-between; gap:12px; }
    #alphateams-button-preview .at-source-name { font-weight:500; font-size:14px; }
    #alphateams-button-preview .at-source-version { font-size:11px; color:var(--at-secondary); }
    #alphateams-button-preview .at-selection { padding:20px; border-bottom:1px solid var(--at-line); background:var(--at-panel); }
    #alphateams-button-preview .at-selection-type { color:var(--at-secondary); font-size:11px; margin-bottom:6px; }
    #alphateams-button-preview .at-selection-row { display:flex; gap:12px; align-items:center; }
    #alphateams-button-preview .at-selection h2 { font-size:18px; font-weight:500; flex:1; min-width:0; overflow-wrap:anywhere; }
    #alphateams-button-preview .at-scan { flex-shrink:0; padding:6px 15px; border:1px solid var(--at-line); border-radius:6px; background:var(--at-field); color:var(--at-text); }
    #alphateams-button-preview .at-scan:hover { border-color:var(--at-accent); }
    #alphateams-button-preview .at-context { display:flex; flex-wrap:wrap; gap:8px 16px; margin-top:10px; color:var(--at-secondary); font-size:11px; }
    #alphateams-button-preview .at-context b { font-weight:400; color:var(--at-text); }
    #alphateams-button-preview .at-theme-row { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-top:16px; }
    #alphateams-button-preview .at-theme-label { color:var(--at-secondary); font-size:11px; }
    #alphateams-button-preview .at-theme-switch { display:flex; gap:3px; padding:3px; background:var(--at-field); border:1px solid var(--at-line); border-radius:7px; }
    #alphateams-button-preview .at-theme-switch button { display:flex; align-items:center; justify-content:center; gap:6px; min-width:75px; min-height:30px; padding:5px 10px; border:0; border-radius:4px; background:transparent; color:var(--at-secondary); }
    #alphateams-button-preview .at-theme-switch button[aria-pressed="true"] { background:light-dark(#6650a9,#b7a7ff); color:light-dark(#ffffff,#26282c); }
    #alphateams-button-preview .at-theme-switch button:hover:not([aria-pressed="true"]) { color:var(--at-text); }
    #alphateams-button-preview .at-theme-switch svg { width:14px; height:14px; }
    #alphateams-button-preview .at-content {
      --at-bg:light-dark(#ffffff,#2e3136); --at-panel:light-dark(#f7f7f9,#26282c);
      --at-field:light-dark(#f0f0f4,#24262b); --at-text:light-dark(#282c34,#f5f5f7);
      --at-secondary:light-dark(#606571,#b9bdc8); --at-line:light-dark(#dedfe6,#454952);
      --at-accent:light-dark(#6650a9,#b7a7ff);
      padding:20px; flex:1; background:var(--at-bg); color:var(--at-text);
    }
    #alphateams-button-preview .at-section-head { display:flex; align-items:baseline; gap:8px; margin-bottom:2px; }
    #alphateams-button-preview .at-section-head h3 { font-size:12px; font-weight:500; }
    #alphateams-button-preview .at-count { font-size:11px; color:var(--at-secondary); }
    #alphateams-button-preview .at-brush { padding:18px 0; border-bottom:1px solid var(--at-line); }
    #alphateams-button-preview .at-role { display:flex; justify-content:space-between; gap:12px; align-items:baseline; margin-bottom:8px; }
    #alphateams-button-preview .at-role-name { font-weight:500; }
    #alphateams-button-preview .at-property { color:var(--at-secondary); font-size:11px; }
    #alphateams-button-preview .at-key-row { display:flex; align-items:flex-start; gap:10px; }
    #alphateams-button-preview .at-key { flex:1; min-width:0; font:12px/1.6 "SFMono-Regular",Consolas,"Liberation Mono",monospace; overflow-wrap:anywhere; color:var(--at-text); background:none; padding:0; border:none; user-select:all; }
    #alphateams-button-preview .at-copy { flex-shrink:0; width:28px; height:28px; padding:5px; margin-top:-3px; border:1px solid transparent; border-radius:5px; background:transparent; color:var(--at-secondary); display:flex; align-items:center; justify-content:center; }
    #alphateams-button-preview .at-copy:hover { border-color:var(--at-line); background:var(--at-field); color:var(--at-text); }
    #alphateams-button-preview .at-copy svg { width:14px; height:14px; }
    #alphateams-button-preview .at-color { display:flex; align-items:center; flex-wrap:wrap; gap:7px; color:var(--at-secondary); font-size:11px; margin-top:9px; font-variant-numeric:tabular-nums; }
    #alphateams-button-preview .at-swatch { width:13px; height:13px; border:1px solid #88888870; border-radius:3px; flex-shrink:0; }
    #alphateams-button-preview .at-parameters { margin-top:20px; }
    #alphateams-button-preview .at-parameters summary { display:flex; align-items:center; justify-content:space-between; list-style:none; color:var(--at-secondary); padding:2px 0 10px; }
    #alphateams-button-preview .at-parameters summary::-webkit-details-marker { display:none; }
    #alphateams-button-preview .at-parameters summary svg { width:14px; height:14px; transition:transform .15s; }
    #alphateams-button-preview .at-parameters[open] summary svg { transform:rotate(180deg); }
    #alphateams-button-preview .at-parameter-list { margin:0; }
    #alphateams-button-preview .at-parameter { display:flex; justify-content:space-between; gap:16px; padding:7px 0; font-size:11px; }
    #alphateams-button-preview .at-parameter dt { color:var(--at-secondary); }
    #alphateams-button-preview .at-parameter dd { margin:0; text-align:right; font-variant-numeric:tabular-nums; }
    #alphateams-button-preview .at-parameter code { font:11px/1.5 "SFMono-Regular",Consolas,monospace; background:transparent; color:var(--at-text); border:0; padding:0; }
    #alphateams-button-preview .at-footer { border-top:1px solid var(--at-line); padding:13px 20px; background:var(--at-panel); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-size:11px; color:var(--at-secondary); }
    #alphateams-button-preview .at-footer a { color:var(--at-secondary); text-decoration:none; display:flex; align-items:center; gap:5px; }
    #alphateams-button-preview .at-footer a:hover { color:var(--at-accent); }
    #alphateams-button-preview .at-footer svg { width:12px; height:12px; }
    #alphateams-button-preview .at-feedback { min-height:18px; margin-top:10px; color:var(--at-secondary); font-size:11px; }
    #alphateams-button-preview .at-plugin button:focus-visible,
    #alphateams-button-preview .at-plugin summary:focus-visible,
    #alphateams-button-preview .at-plugin a:focus-visible { outline:2px solid var(--at-accent); outline-offset:3px; }
    #alphateams-button-preview .at-color[hidden] { display:none; }
    @media (max-width:480px) {
      #alphateams-button-preview .at-stage { padding:12px 0; }
      #alphateams-button-preview .at-plugin { border-radius:8px; }
      #alphateams-button-preview .at-content, #alphateams-button-preview .at-selection { padding:16px; }
      #alphateams-button-preview .at-titlebar, #alphateams-button-preview .at-source, #alphateams-button-preview .at-footer { padding-left:16px; padding-right:16px; }
    }
    @media (pointer:coarse) { #alphateams-button-preview .at-copy { width:44px; height:44px; } #alphateams-button-preview .at-theme-switch button { min-height:44px; } }
    @media (prefers-reduced-motion:reduce) { #alphateams-button-preview .at-parameters summary svg { transition:none; } }
  
html,body,#root { margin:0; min-height:100%; background:#fff; }
#alphateams-button-preview { color-scheme:light; }
#alphateams-button-preview .at-stage { padding:0; }
#alphateams-button-preview .at-plugin { min-height:100vh; max-width:none; border:0; border-radius:0; box-shadow:none; }
#alphateams-button-preview .at-update { padding:6px 14px; border:1px solid #9b8bbd; border-radius:6px; background:#fff; color:#51417b; cursor:pointer; }
#alphateams-button-preview .at-update:disabled { opacity:.6; cursor:wait; }
#alphateams-button-preview .at-data-status { margin-top:8px; color:var(--at-secondary); font-size:11px; }
#alphateams-button-preview .at-brush-warning { margin:8px 0 0; font-size:12px; color:light-dark(#914500,#FFBE80); }
#alphateams-button-preview .at-source-note { margin-top:10px; font-size:11px; color:var(--at-secondary); }
#alphateams-button-preview .at-font-summary { margin-top:18px; font-size:12px; }
#alphateams-button-preview .at-resource-name { display:block; color:var(--at-secondary); font-size:10px; margin-top:3px; }
#alphateams-button-preview .at-reference-brush { padding:12px 0; border-bottom:1px solid var(--at-line); }
#alphateams-button-preview .at-reference-brush p { margin-top:5px; font-size:11px; color:var(--at-secondary); overflow-wrap:anywhere; }
#alphateams-button-preview .at-alert { margin:0; padding:10px 8px; border-radius:4px; background:#fff0dc; color:#704b13; }
#alphateams-button-preview .at-empty { padding:30px 0; color:var(--at-secondary); }
#alphateams-button-preview .at-theme-value { padding:5px 14px; border:1px solid var(--at-line); border-radius:6px; color:var(--at-secondary); white-space:nowrap; }
#alphateams-button-preview .at-theme-value[aria-current=true] { background:#6650a9; color:#fff; }
#alphateams-button-preview .at-parameters summary { cursor:pointer; }
#alphateams-button-preview .at-theme-badges { display:flex;gap:5px; flex-shrink:0; }
#alphateams-button-preview .at-selection-row { flex-wrap:wrap; }
#alphateams-button-preview .at-selection-heading { flex:1; min-width:150px; }
`;
