// ALTA dark appearance, based on the visual reference supplied by the owner.
// These are presentation colors, not mappings to Alta.Themes resources.
export const css=`
:root{
 color-scheme:dark;
 --alta-bg:#2e3136;
 --alta-panel:#26282c;
 --alta-field:#24262b;
 --alta-border:#454952;
 --alta-text:#f5f5f7;
 --alta-secondary:#b9bdc8;
 --alta-muted:#a1a7b4;
 --alta-accent:#6954b7;
 --alta-focus:#b7a7ff;
}
*{box-sizing:border-box}
body{margin:0;background:var(--alta-bg);color:var(--alta-text);font:12px/1.45 Inter,-apple-system,BlinkMacSystemFont,sans-serif}
button,select{font:inherit}
p{margin:0}
main{height:100vh;display:flex;flex-direction:column;overflow:hidden;background:var(--alta-bg)}
header,.footer,.selection-head{flex-shrink:0}
header{padding:20px;border-bottom:1px solid #76658e;background:#5c4b73}
label{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#eee3f3;margin-bottom:9px}
select{width:100%;appearance:none;-webkit-appearance:none;padding:10px 38px 10px 12px;background-color:var(--alta-field);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M2 4.5 7 9.5 12 4.5' fill='none' stroke='%23b9bdc8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:14px 14px;color:var(--alta-text);border:1px solid #797084;border-radius:6px}
select:hover:not(:disabled){border-color:var(--alta-focus)}
select:disabled{color:var(--alta-secondary)}
option{background:var(--alta-field);color:var(--alta-text)}
button:focus-visible,select:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--alta-focus);outline-offset:3px}
.source-note{margin:9px 0 0;font-size:10px;color:#e3d7ec}
.selection-head{padding:18px 20px 16px;background:var(--alta-panel);border-bottom:1px solid var(--alta-border)}
.selection-title{display:flex;align-items:center;gap:12px;min-height:32px}
h1{font-size:16px;font-weight:600;line-height:1.4;margin:0;overflow-wrap:anywhere}
.selection-title h1{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scan{flex-shrink:0;min-width:78px;min-height:32px;padding:6px 12px;border:1px solid #9580df;background:var(--alta-accent);color:#fff;border-radius:6px;cursor:pointer}
.scan:hover:not(:disabled){background:#7a64c9;border-color:#b8a6ff}
.scan:active:not(:disabled){background:#57429e}
.scan:disabled{background:#383c44;border-color:#50555f;color:#a6adba;cursor:default}
.scan-status{font-size:10px;min-height:15px;margin-top:7px;color:var(--alta-secondary)}
.body{padding:16px 20px 20px;flex:1;min-height:0;overflow-y:auto;scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:#626775 var(--alta-bg)}
.body::-webkit-scrollbar{width:8px}
.body::-webkit-scrollbar-track{background:var(--alta-bg)}
.body::-webkit-scrollbar-thumb{background:#626775;border:2px solid var(--alta-bg);border-radius:6px}
.themes,.pair{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:14px}
.themes{color:var(--alta-secondary);font-size:10px;padding-bottom:12px}
.row{border-top:1px solid var(--alta-border);padding:12px 0}
.label{font-weight:500;margin-bottom:7px;color:var(--alta-text)}
.layer{font-size:10px;color:var(--alta-muted);margin-top:7px;overflow-wrap:anywhere}
.val{min-width:0;font-size:11px}
.name{display:flex;gap:6px;align-items:flex-start;overflow-wrap:anywhere}
.swatch{width:12px;height:12px;border:1px solid #b7b8c080;border-radius:3px;flex-shrink:0;margin-top:2px}
.value{font-size:10px;color:var(--alta-secondary);margin-top:4px;overflow-wrap:anywhere}
.warning{display:inline-block;background:#493820;color:#ffd28a;border:1px solid #946e38;border-radius:4px;padding:2px 5px;font-size:10px;margin-top:6px}
.plain{color:var(--alta-secondary);overflow-wrap:anywhere}
.note{font-size:11px;color:var(--alta-secondary);margin:10px 0;padding:10px;background:var(--alta-panel);border:1px solid var(--alta-border);border-radius:6px}
.empty{text-align:center;padding:80px 12px}
.empty h2{font-size:15px;font-weight:500;margin:0 0 8px;color:var(--alta-text)}
.empty p{color:var(--alta-secondary);font-size:11px}
.footer{border-top:1px solid var(--alta-border);padding:12px 20px;background:var(--alta-panel);color:var(--alta-muted);font-size:10px}
::selection{background:#6752b7;color:#fff}
`;
