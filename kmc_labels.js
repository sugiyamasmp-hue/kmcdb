// KMC 宛名ラベル印刷（エーワン F12A4-1 等：A4・12面・2列×6段・1片 86.4×42.3mm）
// 一覧（一括）と個別フォーム（1件）の両方から使う。
// 印刷位置がずれる場合は SHEET の数値（mm）だけ直せばよい。
(function () {
  const SHEET = {
    cols: 2, rows: 6,
    labelW: 86.4, labelH: 42.3,   // ラベル1片
    left: 18.6, top: 21.6,        // 用紙端から左上ラベルまで
    gapX: 0, gapY: 0,             // ラベル同士の間隔
  };

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 会員データ {name, postal_code, prefecture, city, address, building} → ラベル1片の中身
  function labelInner(r) {
    const lines = [
      r.postal_code ? '〒' + r.postal_code : '',
      (r.prefecture || '') + (r.city || '') + (r.address || ''),
      r.building || '',
    ].filter(Boolean).map(esc).join('<br>') || '（住所未登録）';
    return '<div class="laddr">' + lines + '</div><div class="lname">' + esc(r.name || '—') + ' 様</div>';
  }

  // groups: [{title, records}]  各グループは新しいシートから始める
  // opts.title: ウィンドウのタイトル / opts.summary: 上部に出す説明
  function open(groups, opts) {
    opts = opts || {};
    const data = groups.map(g => ({ title: g.title || '', items: g.records.map(labelInner) }));
    const per = SHEET.cols * SHEET.rows;
    const posOptions = Array.from({ length: per }, (_, i) => {
      const r = Math.floor(i / SHEET.cols) + 1, c = i % SHEET.cols + 1;
      return '<option value="' + i + '">' + (i + 1) + '枚目（' + r + '段目・' + (c === 1 ? '左' : '右') + '）</option>';
    }).join('');

    const css =
      '@page{size:A4 portrait;margin:0}' +
      '*{box-sizing:border-box;margin:0;padding:0}' +
      'body{font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;background:#ddd;color:#000}' +
      '.info-bar{position:sticky;top:0;z-index:10;background:#f0f0f0;border-bottom:1px solid #ccc;padding:8px 12px;font-size:12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}' +
      '.info-bar button,.info-bar select{padding:5px 12px;font-size:12px;cursor:pointer}' +
      '.note{color:#a00;font-size:11px}' +
      '.sheet{position:relative;width:210mm;height:297mm;background:#fff;margin:6mm auto;overflow:hidden;page-break-after:always;break-after:page}' +
      '.sheet:last-child{page-break-after:auto;break-after:auto}' +
      '.sheet-title{position:absolute;top:6mm;left:' + SHEET.left + 'mm;font-size:8pt;color:#999}' +
      '.label{position:absolute;width:' + SHEET.labelW + 'mm;height:' + SHEET.labelH + 'mm;padding:4mm 5mm;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;outline:1px dashed #bbb;outline-offset:-0.5px}' +
      '.label.empty{background:repeating-linear-gradient(45deg,#fafafa,#fafafa 6px,#f0f0f0 6px,#f0f0f0 12px)}' +
      '.laddr{font-size:10pt;line-height:1.7;word-break:break-all}' +
      '.lname{font-size:13pt;font-weight:700;text-align:right}' +
      '@media print{body{background:#fff}.info-bar,.sheet-title{display:none}.sheet{margin:0}.label{outline:none}.label.empty{background:none}}';

    const script =
      'const S=' + JSON.stringify(SHEET) + ';const G=' + JSON.stringify(data) + ';' +
      'function render(){const start=+document.getElementById("pos").value;const per=S.cols*S.rows;let html="";' +
      'G.forEach((g,gi)=>{if(!g.items.length)return;const cells=(gi===0?Array(start).fill(null):[]).concat(g.items);' +
      'for(let p=0;p<cells.length;p+=per){html+=\'<div class="sheet">\'+(g.title?\'<div class="sheet-title">\'+g.title+(p?"（続き）":"")+"</div>":"");' +
      'cells.slice(p,p+per).forEach((it,i)=>{const r=Math.floor(i/S.cols),c=i%S.cols;' +
      'const x=S.left+c*(S.labelW+S.gapX),y=S.top+r*(S.labelH+S.gapY);' +
      'html+=\'<div class="label\'+(it?"":" empty")+\'" style="left:\'+x+"mm;top:"+y+\'mm">\'+(it||"")+"</div>";});' +
      'html+="</div>";}});document.getElementById("sheets").innerHTML=html;}' +
      'render();';

    const html = '<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>' + esc(opts.title || 'KMC 宛名ラベル') + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">' +
      '<style>' + css + '</style></head><body>' +
      '<div class="info-bar"><strong>' + (opts.summary || '') + '</strong>' +
      '<label>印刷開始位置 <select id="pos" onchange="render()">' + posOptions + '</select></label>' +
      '<button onclick="window.print()">🖨 印刷</button>' +
      '<button onclick="window.close()">✕ 閉じる</button>' +
      '<span class="note">用紙 F12A4-1（A4・12面）／印刷時は「倍率100%（実際のサイズ）」「余白なし」「ヘッダーとフッター オフ」</span></div>' +
      '<div id="sheets"></div><script>' + script + '<\/script></body></html>';

    const win = window.open('', '_blank', 'width=900,height=900');
    if (!win) return false;
    win.document.write(html);
    win.document.close();
    return true;
  }

  window.KMCLabels = { open: open, SHEET: SHEET };
})();
