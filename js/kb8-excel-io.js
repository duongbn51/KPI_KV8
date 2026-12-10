/**
 * KB8 SMART ACCOUNTANT — Trung tâm Nhập/Xuất Excel OpenXML (.xlsx có công thức chuẩn KBNN)
 * và Chuẩn hóa Tiêu ngữ Hành chính (Nghị định 30/2020/NĐ-CP & QĐ 1253/QĐ-BTC).
 */
(function () {
  'use strict';

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colLet(n) {
    let s = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function colIdxFromRef(letters) {
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return idx;
  }

  function decodeXmlEntities(s) {
    return String(s || '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
  }

  /**
   * Chuẩn hóa phần Tiêu ngữ hành chính Việt Nam cho toàn bộ mẫu in A4
   */
  function officialHeaderHtml(opts) {
    const o = opts || {};
    const formCode = o.formCode || '';
    const parentOrg = o.parentOrg || 'KHO BẠC NHÀ NƯỚC KHU VỰC VIII';
    const unitName = (o.unitName || 'ĐƠN VỊ').toUpperCase();
    const title = o.title || '';
    const subtitle = o.subtitle || '';
    return `
      ${formCode ? `<div class="doc-form-code" style="text-align:right;font-style:italic;font-weight:700;font-size:10.5pt;margin-bottom:4px">${escHtml(formCode)}</div>` : ''}
      <table class="doc-tieu-ngu" style="width:100%;border-collapse:collapse;border:none;margin-bottom:10px">
        <tr>
          <td style="width:43%;border:none;text-align:center;vertical-align:top;padding:0;font-size:11pt;line-height:1.35">
            <div style="text-transform:uppercase">${escHtml(parentOrg)}</div>
            <div style="font-weight:700;text-transform:uppercase">${escHtml(unitName)}</div>
            <div style="width:115px;border-bottom:1px solid #000;margin:3px auto 0"></div>
          </td>
          <td style="width:57%;border:none;text-align:center;vertical-align:top;padding:0;font-size:11pt;line-height:1.35">
            <div style="font-weight:700;text-transform:uppercase;white-space:nowrap">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style="font-weight:700;font-size:11.5pt">Độc lập - Tự do - Hạnh phúc</div>
            <div style="width:165px;border-bottom:1px solid #000;margin:3px auto 0"></div>
          </td>
        </tr>
      </table>
      ${title ? `<h1 style="text-align:center;font-size:13pt;font-weight:700;text-transform:uppercase;margin:8px 0 3px;line-height:1.35">${escHtml(title)}</h1>` : ''}
      ${subtitle ? `<p style="text-align:center;font-style:italic;margin:0 0 10px;font-size:11pt">${escHtml(subtitle)}</p>` : ''}
    `;
  }

  /**
   * Build native OpenXML .xlsx workbook with styles, merges, number formats & live Excel formulas
   */
  async function buildXlsxBlob(spec) {
    if (typeof window.JSZip !== 'function') {
      throw new Error('Thư viện JSZip chưa được tải.');
    }
    const zip = new window.JSZip();
    const sheetName = (spec.sheetName || 'Sheet1').replace(/[\\\/\?\*\[\]\:]/g, '_').slice(0, 31);
    const orientation = spec.orientation || 'landscape';
    const colWidths = spec.colWidths || [];
    const merges = spec.merges || [];
    const rows = spec.rows || [];

    zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`);

    zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);

    zip.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);

    zip.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${escXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`);

    // Styles:
    // 0: default
    // 1: bordered text left | 2: bordered center | 3: bordered number #,##0.## right
    // 4: bordered bold left | 5: bordered bold center | 6: bordered percent 0.00% center
    // 7: table header bold center (#E2E8F0) | 8: title 13pt bold center | 9: subtitle 11pt italic center
    // 10: tieu ngu center regular | 11: tieu ngu center bold | 12: section bar bold left (#F1F5F9)
    // 13: group row bold left (#F8FAFC) | 14: highlight total percent 0.00% bold (#FEF3C7)
    // 15: highlight total bold left (#FEF3C7) | 16: borderless bold left | 17: borderless left
    // 18: bordered bold percent 0.00% (#F1F5F9) | 19: bordered bold number #,##0.## (#F1F5F9)
    // 20: bordered bold number right | 21: borderless italic right (formCode) | 22: bordered bold center #,##0.## (#FEF3C7)
    // 23: bordered number #,##0 right | 24: bordered percent 0% center | 25: highlight total percent 0% bold (#FEF3C7)
    // 26: bordered bold percent 0% (#F1F5F9) | 27: bordered bold number #,##0 (#F1F5F9) | 28: bordered bold center #,##0 (#FEF3C7)
    // 28: bordered bold center #,##0 (#FEF3C7) | 29: tieu ngu center bold underlined
    zip.file('xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="4">
    <numFmt numFmtId="164" formatCode="#,##0"/>
    <numFmt numFmtId="165" formatCode="0%"/>
    <numFmt numFmtId="166" formatCode="#,##0.##"/>
    <numFmt numFmtId="167" formatCode="0.00%"/>
  </numFmts>
  <fonts count="6">
    <font><sz val="11"/><name val="Times New Roman"/><family val="1"/></font>
    <font><b/><sz val="11"/><name val="Times New Roman"/><family val="1"/></font>
    <font><b/><sz val="13"/><name val="Times New Roman"/><family val="1"/></font>
    <font><i/><sz val="11"/><name val="Times New Roman"/><family val="1"/></font>
    <font><b/><i/><sz val="10"/><name val="Times New Roman"/><family val="1"/></font>
    <font><b/><u/><sz val="11"/><name val="Times New Roman"/><family val="1"/></font>
  </fonts>
  <fills count="6">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF000000"/></left>
      <right style="thin"><color rgb="FF000000"/></right>
      <top style="thin"><color rgb="FF000000"/></top>
      <bottom style="thin"><color rgb="FF000000"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="30">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="167" fontId="1" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="167" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="166" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="166" fontId="1" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="166" fontId="1" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="165" fontId="1" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="165" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="164" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="1" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`);

    const colsXml = colWidths.length
      ? '<cols>' + colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>'
      : '';

    let sheetDataXml = '<sheetData>';
    rows.forEach((row, rIdx) => {
      const rNum = rIdx + 1;
      const cells = Array.isArray(row) ? row : (row && row.cells) || [];
      const htAttr = row && row.ht ? ` ht="${row.ht}" customHeight="1"` : '';
      if (!cells.length) {
        sheetDataXml += `<row r="${rNum}"${htAttr}/>`;
        return;
      }
      sheetDataXml += `<row r="${rNum}"${htAttr}>`;
      cells.forEach((cell, cIdx) => {
        if (!cell) return;
        const ref = `${colLet(cIdx + 1)}${rNum}`;
        const s = cell.s || 0;
        if (cell.f) {
          const cached = cell.v != null && Number.isFinite(Number(cell.v)) ? `<v>${cell.v}</v>` : '';
          sheetDataXml += `<c r="${ref}" s="${s}"><f>${escXml(cell.f)}</f>${cached}</c>`;
        } else if (typeof cell.v === 'number' && Number.isFinite(cell.v)) {
          sheetDataXml += `<c r="${ref}" s="${s}"><v>${cell.v}</v></c>`;
        } else if (cell.v !== undefined && cell.v !== null) {
          sheetDataXml += `<c r="${ref}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${escXml(String(cell.v))}</t></is></c>`;
        }
      });
      sheetDataXml += '</row>';
    });
    sheetDataXml += '</sheetData>';

    const mergeXml = merges.length
      ? `<mergeCells count="${merges.length}">` + merges.map(m => `<mergeCell ref="${m}"/>`).join('') + '</mergeCells>'
      : '';

    zip.file('xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="19" defaultColWidth="11"/>
  ${colsXml}
  ${sheetDataXml}
  ${mergeXml}
  <pageMargins left="0.4" right="0.4" top="0.55" bottom="0.55" header="0.25" footer="0.25"/>
  <pageSetup orientation="${orientation}" paperSize="9" fitToWidth="1" fitToHeight="0"/>
</worksheet>`);

    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function triggerDownload(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  function isWholeNum(v) {
    const n = Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;
    return Math.abs(n - Math.round(n)) < 1e-6;
  }

  function isWholePct(r) {
    const p = Math.round(((Number(r) || 0) * 100 + Number.EPSILON) * 100) / 100;
    return Math.abs(p - Math.round(p)) < 1e-6;
  }

  const sNum = (v) => (isWholeNum(v) ? 23 : 3);
  const sBoldNum = (v) => (isWholeNum(v) ? 27 : 19);
  const sCenterBoldNum = (v) => (isWholeNum(v) ? 28 : 22);
  const sPct = (r) => (isWholePct(r) ? 24 : 6);
  const sBoldPct = (r) => (isWholePct(r) ? 26 : 18);
  const sHiPct = (r) => (isWholePct(r) ? 25 : 14);

  function addTieuNguRows(rows, merges, totalCols, opts) {
    const midLeftEnd = Math.floor(totalCols * 0.42);
    const rightStart = midLeftEnd + 1;
    const lastLet = colLet(totalCols);
    const leftEndLet = colLet(midLeftEnd);
    const rightStartLet = colLet(rightStart);

    if (opts.formCode) {
      const r = rows.length + 1;
      const cells = Array(totalCols).fill(null);
      cells[0] = { v: opts.formCode, s: 21 };
      rows.push({ cells, ht: 18 });
      merges.push(`A${r}:${lastLet}${r}`);
    }

    // Line 1: KHO BẠC NHÀ NƯỚC KHU VỰC VIII | CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
    {
      const r = rows.length + 1;
      const cells = Array(totalCols).fill(null);
      cells[0] = { v: opts.parentOrg || 'KHO BẠC NHÀ NƯỚC KHU VỰC VIII', s: 10 };
      cells[rightStart - 1] = { v: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', s: 11 };
      rows.push({ cells, ht: 20 });
      merges.push(`A${r}:${leftEndLet}${r}`);
      merges.push(`${rightStartLet}${r}:${lastLet}${r}`);
    }
    // Line 2: ĐƠN VỊ | Độc lập - Tự do - Hạnh phúc (gạch chân theo chuẩn NĐ 30)
    {
      const r = rows.length + 1;
      const cells = Array(totalCols).fill(null);
      cells[0] = { v: (opts.unitName || 'ĐƠN VỊ').toUpperCase(), s: 29 };
      cells[rightStart - 1] = { v: 'Độc lập - Tự do - Hạnh phúc', s: 29 };
      rows.push({ cells, ht: 20 });
      merges.push(`A${r}:${leftEndLet}${r}`);
      merges.push(`${rightStartLet}${r}:${lastLet}${r}`);
    }
    rows.push({ cells: [], ht: 10 });
    if (opts.title) {
      const r = rows.length + 1;
      const cells = Array(totalCols).fill(null);
      cells[0] = { v: opts.title.toUpperCase(), s: 8 };
      rows.push({ cells, ht: 24 });
      merges.push(`A${r}:${lastLet}${r}`);
    }
    if (opts.subtitle) {
      const r = rows.length + 1;
      const cells = Array(totalCols).fill(null);
      cells[0] = { v: opts.subtitle, s: 9 };
      rows.push({ cells, ht: 18 });
      merges.push(`A${r}:${lastLet}${r}`);
    }
  }

  /**
   * Xuất Biểu 02a / 02b ra file .xlsx chuẩn OpenXML giữ nguyên toàn bộ định dạng & công thức Excel
   */
  async function exportMau02Xlsx(opts) {
    const user = opts.user || {};
    const year = opts.year;
    const quarter = opts.quarter;
    const months = opts.months || [];
    const byMonth = opts.byMonth || {};
    const leader = !!opts.leader;
    const coef = Number(opts.coef) || 1;
    const mau = leader ? '02a' : '02b';
    const totalCols = leader ? 19 : 15;
    const lastLet = colLet(totalCols);

    const rows = [];
    const merges = [];

    addTieuNguRows(rows, merges, totalCols, {
      formCode: leader ? 'Mẫu số 02a: Dành cho công chức giữ chức vụ lãnh đạo' : 'Mẫu số 02b: Dành cho công chức không giữ chức vụ lãnh đạo',
      unitName: user.dept || 'ĐƠN VỊ',
      title: 'BIỂU CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ',
      subtitle: `Quý ${quarter} năm ${year}`,
    });

    // Info lines
    const addInfo = (txt) => {
      const r = rows.length + 1;
      const cells = Array(totalCols).fill(null);
      cells[0] = { v: txt, s: 16 };
      rows.push({ cells, ht: 19 });
      merges.push(`A${r}:${lastLet}${r}`);
    };
    addInfo(`Họ và tên: ${user.name || ''}${user.title ? ' — Chức vụ: ' + user.title : ''}${leader ? ` (Hệ số chức vụ: ×${coef})` : ''}`);
    addInfo(`Đơn vị công tác: ${user.dept || ''}${user.maVTVL ? ' — Mã VTVL: ' + user.maVTVL : ''}`);
    rows.push({ cells: [], ht: 8 });

    const monthSummaryRefs = [];
    const letters = ['A', 'B', 'C'];

    months.forEach((m, mi) => {
      const monthRows = byMonth[m] || [];
      // Section header A/B/C
      const secRow = rows.length + 1;
      const secCells = Array(totalCols).fill(null);
      secCells[0] = { v: `${letters[mi] || String.fromCharCode(65 + mi)}. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG THÁNG ${m}/${year}`, s: 12 };
      for (let k = 1; k < totalCols; k++) secCells[k] = { v: '', s: 12 };
      rows.push({ cells: secCells, ht: 22 });
      merges.push(`A${secRow}:${lastLet}${secRow}`);

      // Table 3-row header matching Mẫu số 02a / 02b
      const h1 = rows.length + 1;
      const h2 = rows.length + 2;
      const h3 = rows.length + 3;
      if (leader) {
        rows.push({
          ht: 34,
          cells: [
            { v: 'STT', s: 7 }, { v: 'Nhiệm vụ', s: 7 }, { v: 'Công việc chi tiết', s: 7 }, { v: 'Sản phẩm đầu ra', s: 7 },
            { v: 'Điểm theo Bộ tiêu chí', s: 7 }, { v: `Điểm × HS LĐ (${coef})`, s: 7 },
            { v: 'Chấm điểm số lượng', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Chấm điểm chất lượng (Trừ 25%/lần)', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Chấm điểm tiến độ (Trừ 25%/lần)', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'KQ thực hiện NV lĩnh vực phụ trách (%)', s: 7 }, { v: 'Khả năng tổ chức triển khai NV (%)', s: 7 }, { v: 'Khả năng quy tụ, đoàn kết (%)', s: 7 }, { v: 'Ghi chú / Giải trình', s: 7 },
          ]
        });
        rows.push({
          ht: 26,
          cells: [
            { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Hoàn thành', s: 7 }, { v: 'KHT', s: 7 }, { v: 'Điểm (%)', s: 7 },
            { v: 'Số lần', s: 7 }, { v: 'Điểm còn', s: 7 }, { v: 'Điểm (%)', s: 7 },
            { v: 'Số lần', s: 7 }, { v: 'Điểm còn', s: 7 }, { v: 'Điểm (%)', s: 7 },
            { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
          ]
        });
        rows.push({
          ht: 18,
          cells: [
            '(1)', '(2)', '(3)', '(4)', '(5)', '(6)',
            '(7)', '(8)=(6)-(7)', '(9)=(7)/(6)',
            '(10)', '(11)', '(12)=(11)/(6)',
            '(13)', '(14)', '(15)=(14)/(6)',
            '(16)', '(17)', '(18)', '(19)'
          ].map(x => ({ v: x, s: 7 }))
        });
        merges.push(`A${h1}:A${h2}`, `B${h1}:B${h2}`, `C${h1}:C${h2}`, `D${h1}:D${h2}`, `E${h1}:E${h2}`, `F${h1}:F${h2}`);
        merges.push(`G${h1}:I${h1}`, `J${h1}:L${h1}`, `M${h1}:O${h1}`);
        merges.push(`P${h1}:P${h2}`, `Q${h1}:Q${h2}`, `R${h1}:R${h2}`, `S${h1}:S${h2}`);
      } else {
        rows.push({
          ht: 28,
          cells: [
            { v: 'STT', s: 7 }, { v: 'Nhiệm vụ', s: 7 }, { v: 'Công việc chi tiết', s: 7 }, { v: 'Sản phẩm đầu ra', s: 7 },
            { v: 'Điểm theo Bộ tiêu chí', s: 7 },
            { v: 'Chấm điểm số lượng', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Chấm điểm chất lượng (Trừ 25%/lần)', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Chấm điểm tiến độ (Trừ 25%/lần)', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Ghi chú / Giải trình', s: 7 },
          ]
        });
        rows.push({
          ht: 26,
          cells: [
            { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
            { v: 'Hoàn thành', s: 7 }, { v: 'KHT', s: 7 }, { v: 'Điểm (%)', s: 7 },
            { v: 'Số lần', s: 7 }, { v: 'Điểm còn', s: 7 }, { v: 'Điểm (%)', s: 7 },
            { v: 'Số lần', s: 7 }, { v: 'Điểm còn', s: 7 }, { v: 'Điểm (%)', s: 7 },
            { v: '', s: 7 },
          ]
        });
        rows.push({
          ht: 18,
          cells: [
            '(1)', '(2)', '(3)', '(4)', '(5)',
            '(6)', '(7)=(5)-(6)', '(8)=(6)/(5)',
            '(9)', '(10)', '(11)=(10)/(5)',
            '(12)', '(13)', '(14)=(13)/(5)', '(15)'
          ].map(x => ({ v: x, s: 7 }))
        });
        merges.push(`A${h1}:A${h2}`, `B${h1}:B${h2}`, `C${h1}:C${h2}`, `D${h1}:D${h2}`, `E${h1}:E${h2}`);
        merges.push(`F${h1}:H${h1}`, `I${h1}:K${h1}`, `L${h1}:N${h1}`, `O${h1}:O${h2}`);
      }

      const firstDataRow = rows.length + 1;
      let lastNv = null;
      let nvIdx = 0;
      let groupStartRow = null;

      // Aggregate month totals for cached formula values
      let sumE = 0, sumBase = 0, sumHT = 0, sumKHT = 0, sumErr = 0, sumCL = 0, sumDel = 0, sumTD = 0;
      let sumLV = 0, sumTC = 0, sumDK = 0;

      monthRows.forEach((s, idx) => {
        const nvName = (s.nhiemVu || '').trim() || 'Nhiệm vụ chuyên môn';
        const showNv = nvName !== lastNv;
        if (showNv) {
          if (groupStartRow != null && rows.length > groupStartRow) {
            merges.push(`A${groupStartRow}:A${rows.length}`, `B${groupStartRow}:B${rows.length}`);
          }
          nvIdx++;
          lastNv = nvName;
          groupStartRow = rows.length + 1;
        }

        const rNum = rows.length + 1;
        const diemGoc = Number(s.diemGoc) || 0;
        const diemSau = leader ? diemGoc * coef : diemGoc;
        const ht = s.hoanThanh !== false;
        const htVal = ht ? diemSau : 0;
        const khtVal = ht ? 0 : diemSau;
        const errN = Number(s.errors) || 0;
        const delN = Number(s.delays) || 0;
        const clRemain = !ht ? 0 : Math.max(0, diemSau - errN * 0.25 * diemSau);
        const tdRemain = !ht ? 0 : Math.max(0, diemSau - delN * 0.25 * diemSau);
        const tyLeSL = diemSau ? htVal / diemSau : 0;
        const tyLeCL = diemSau ? clRemain / diemSau : 0;
        const tyLeTD = diemSau ? tdRemain / diemSau : 0;
        const lv = s.ketQuaLV != null ? Number(s.ketQuaLV) : 1;
        const tc = s.toChuc != null ? Number(s.toChuc) : 1;
        const dk = s.doanKet != null ? Number(s.doanKet) : 1;

        sumE += diemGoc;
        sumBase += diemSau;
        sumHT += htVal;
        sumKHT += khtVal;
        sumErr += errN;
        sumCL += clRemain;
        sumDel += delN;
        sumTD += tdRemain;
        sumLV += lv;
        sumTC += tc;
        sumDK += dk;

        if (leader) {
          rows.push({
            ht: 24,
            cells: [
              { v: showNv ? nvIdx : '', s: 5 },
              { v: showNv ? nvName : '', s: 4 },
              { v: s.congViec || '', s: 1 },
              { v: s.sanPham || '', s: 1 },
              { v: diemGoc, s: sNum(diemGoc) },
              { v: diemSau, f: `E${rNum}*${coef}`, s: sNum(diemSau) },
              { v: htVal, s: sNum(htVal) },
              { v: khtVal, f: `F${rNum}-G${rNum}`, s: sNum(khtVal) },
              { v: tyLeSL, f: `IF(F${rNum}=0,0,G${rNum}/F${rNum})`, s: sPct(tyLeSL) },
              { v: errN, s: 2 },
              { v: clRemain, f: `IF(H${rNum}>0,0,MAX(0,F${rNum}-(J${rNum}*0.25*F${rNum})))`, s: sNum(clRemain) },
              { v: tyLeCL, f: `IF(F${rNum}=0,0,K${rNum}/F${rNum})`, s: sPct(tyLeCL) },
              { v: delN, s: 2 },
              { v: tdRemain, f: `IF(H${rNum}>0,0,MAX(0,F${rNum}-(M${rNum}*0.25*F${rNum})))`, s: sNum(tdRemain) },
              { v: tyLeTD, f: `IF(F${rNum}=0,0,N${rNum}/F${rNum})`, s: sPct(tyLeTD) },
              { v: lv, s: sPct(lv) },
              { v: tc, s: sPct(tc) },
              { v: dk, s: sPct(dk) },
              { v: s.ghiChu || '', s: 1 },
            ]
          });
        } else {
          rows.push({
            ht: 24,
            cells: [
              { v: showNv ? nvIdx : '', s: 5 },
              { v: showNv ? nvName : '', s: 4 },
              { v: s.congViec || '', s: 1 },
              { v: s.sanPham || '', s: 1 },
              { v: diemGoc, s: sNum(diemGoc) },
              { v: htVal, s: sNum(htVal) },
              { v: khtVal, f: `E${rNum}-F${rNum}`, s: sNum(khtVal) },
              { v: tyLeSL, f: `IF(E${rNum}=0,0,F${rNum}/E${rNum})`, s: sPct(tyLeSL) },
              { v: errN, s: 2 },
              { v: clRemain, f: `IF(G${rNum}>0,0,MAX(0,E${rNum}-(I${rNum}*0.25*E${rNum})))`, s: sNum(clRemain) },
              { v: tyLeCL, f: `IF(E${rNum}=0,0,J${rNum}/E${rNum})`, s: sPct(tyLeCL) },
              { v: delN, s: 2 },
              { v: tdRemain, f: `IF(G${rNum}>0,0,MAX(0,E${rNum}-(L${rNum}*0.25*E${rNum})))`, s: sNum(tdRemain) },
              { v: tyLeTD, f: `IF(E${rNum}=0,0,M${rNum}/E${rNum})`, s: sPct(tyLeTD) },
              { v: s.ghiChu || '', s: 1 },
            ]
          });
        }
        if (idx === monthRows.length - 1 && groupStartRow != null && rows.length > groupStartRow) {
          merges.push(`A${groupStartRow}:A${rows.length}`, `B${groupStartRow}:B${rows.length}`);
        }
      });

      const lastDataRow = rows.length;
      if (monthRows.length > 0) {
        const totR = rows.length + 1;
        const pctSL = sumBase ? sumHT / sumBase : 0;
        const pctCL = sumBase ? sumCL / sumBase : 0;
        const pctTD = sumBase ? sumTD / sumBase : 0;
        const avgLV = monthRows.length ? sumLV / monthRows.length : 1;
        const avgTC = monthRows.length ? sumTC / monthRows.length : 1;
        const avgDK = monthRows.length ? sumDK / monthRows.length : 1;
        const monthPct = leader
          ? (pctSL + pctCL + pctTD + avgLV + avgTC + avgDK) / 6
          : (pctSL + pctCL + pctTD) / 3;

        if (leader) {
          rows.push({
            ht: 22,
            cells: [
              { v: `Tổng điểm tháng ${m}`, s: 12 }, { v: '', s: 12 }, { v: '', s: 12 }, { v: '', s: 12 },
              { v: sumE, f: `SUM(E${firstDataRow}:E${lastDataRow})`, s: sBoldNum(sumE) },
              { v: sumBase, f: `SUM(F${firstDataRow}:F${lastDataRow})`, s: sBoldNum(sumBase) },
              { v: sumHT, f: `SUM(G${firstDataRow}:G${lastDataRow})`, s: sBoldNum(sumHT) },
              { v: sumKHT, f: `SUM(H${firstDataRow}:H${lastDataRow})`, s: sBoldNum(sumKHT) },
              { v: pctSL, f: `IF(F${totR}=0,0,G${totR}/F${totR})`, s: sBoldPct(pctSL) },
              { v: sumErr, f: `SUM(J${firstDataRow}:J${lastDataRow})`, s: 27 },
              { v: sumCL, f: `SUM(K${firstDataRow}:K${lastDataRow})`, s: sBoldNum(sumCL) },
              { v: pctCL, f: `IF(F${totR}=0,0,K${totR}/F${totR})`, s: sBoldPct(pctCL) },
              { v: sumDel, f: `SUM(M${firstDataRow}:M${lastDataRow})`, s: 27 },
              { v: sumTD, f: `SUM(N${firstDataRow}:N${lastDataRow})`, s: sBoldNum(sumTD) },
              { v: pctTD, f: `IF(F${totR}=0,0,N${totR}/F${totR})`, s: sBoldPct(pctTD) },
              { v: avgLV, f: `AVERAGE(P${firstDataRow}:P${lastDataRow})`, s: sBoldPct(avgLV) },
              { v: avgTC, f: `AVERAGE(Q${firstDataRow}:Q${lastDataRow})`, s: sBoldPct(avgTC) },
              { v: avgDK, f: `AVERAGE(R${firstDataRow}:R${lastDataRow})`, s: sBoldPct(avgDK) },
              { v: '', s: 12 },
            ]
          });
          merges.push(`A${totR}:D${totR}`);

          const resR = rows.length + 1;
          const resCells = Array(totalCols).fill({ v: '', s: 15 });
          resCells[0] = { v: `Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${m} = (9+12+15+16+17+18)/6`, s: 15 };
          resCells[4] = { v: monthPct, f: `(I${totR}+L${totR}+O${totR}+P${totR}+Q${totR}+R${totR})/6`, s: sHiPct(monthPct) };
          rows.push({ cells: resCells, ht: 23 });
          merges.push(`A${resR}:D${resR}`, `E${resR}:${lastLet}${resR}`);
          monthSummaryRefs.push({ month: m, ref: `E${resR}`, val: monthPct });
        } else {
          rows.push({
            ht: 22,
            cells: [
              { v: `Tổng điểm tháng ${m}`, s: 12 }, { v: '', s: 12 }, { v: '', s: 12 }, { v: '', s: 12 },
              { v: sumE, f: `SUM(E${firstDataRow}:E${lastDataRow})`, s: sBoldNum(sumE) },
              { v: sumHT, f: `SUM(F${firstDataRow}:F${lastDataRow})`, s: sBoldNum(sumHT) },
              { v: sumKHT, f: `SUM(G${firstDataRow}:G${lastDataRow})`, s: sBoldNum(sumKHT) },
              { v: pctSL, f: `IF(E${totR}=0,0,F${totR}/E${totR})`, s: sBoldPct(pctSL) },
              { v: sumErr, f: `SUM(I${firstDataRow}:I${lastDataRow})`, s: 27 },
              { v: sumCL, f: `SUM(J${firstDataRow}:J${lastDataRow})`, s: sBoldNum(sumCL) },
              { v: pctCL, f: `IF(E${totR}=0,0,J${totR}/E${totR})`, s: sBoldPct(pctCL) },
              { v: sumDel, f: `SUM(L${firstDataRow}:L${lastDataRow})`, s: 27 },
              { v: sumTD, f: `SUM(M${firstDataRow}:M${lastDataRow})`, s: sBoldNum(sumTD) },
              { v: pctTD, f: `IF(E${totR}=0,0,M${totR}/E${totR})`, s: sBoldPct(pctTD) },
              { v: '', s: 12 },
            ]
          });
          merges.push(`A${totR}:D${totR}`);

          const resR = rows.length + 1;
          const resCells = Array(totalCols).fill({ v: '', s: 15 });
          resCells[0] = { v: `Điểm tiêu chí kết quả thực hiện nhiệm vụ tháng ${m} = (8+11+14)/3`, s: 15 };
          resCells[4] = { v: monthPct, f: `(H${totR}+K${totR}+N${totR})/3`, s: sHiPct(monthPct) };
          rows.push({ cells: resCells, ht: 23 });
          merges.push(`A${resR}:D${resR}`, `E${resR}:${lastLet}${resR}`);
          monthSummaryRefs.push({ month: m, ref: `E${resR}`, val: monthPct });
        }
      }
      rows.push({ cells: [], ht: 8 });
    });

    if (monthSummaryRefs.length > 0) {
      const dSec = rows.length + 1;
      const dCells = Array(totalCols).fill({ v: '', s: 12 });
      dCells[0] = { v: `D. CHẤM ĐIỂM TIÊU CHÍ KẾT QUẢ THỰC HIỆN NHIỆM VỤ TRONG QUÝ ${quarter}/${year}`, s: 12 };
      rows.push({ cells: dCells, ht: 22 });
      merges.push(`A${dSec}:${lastLet}${dSec}`);

      monthSummaryRefs.forEach(item => {
        const mr = rows.length + 1;
        const mCells = Array(totalCols).fill({ v: '', s: 1 });
        mCells[0] = { v: `Điểm tiêu chí kết quả thực hiện nhiệm vụ Tháng ${item.month}/${year}`, s: 1 };
        mCells[4] = { v: item.val, f: item.ref, s: sPct(item.val) };
        rows.push({ cells: mCells, ht: 20 });
        merges.push(`A${mr}:D${mr}`, `E${mr}:${lastLet}${mr}`);
      });

      const qR = rows.length + 1;
      const qAvgVal = monthSummaryRefs.reduce((a, b) => a + b.val, 0) / monthSummaryRefs.length;
      const qCells = Array(totalCols).fill({ v: '', s: 15 });
      qCells[0] = { v: `Điểm tiêu chí kết quả thực hiện nhiệm vụ Quý ${quarter}/${year} = Điểm trung bình cộng các tháng`, s: 15 };
      qCells[4] = { v: qAvgVal, f: `AVERAGE(${monthSummaryRefs.map(x => x.ref).join(',')})`, s: sHiPct(qAvgVal) };
      rows.push({ cells: qCells, ht: 24 });
      merges.push(`A${qR}:D${qR}`, `E${qR}:${lastLet}${qR}`);
    }

    // Signatures
    rows.push({ cells: [], ht: 14 });
    const sigDateR = rows.length + 1;
    const half = Math.floor(totalCols / 2);
    const sigDateCells = Array(totalCols).fill(null);
    sigDateCells[half] = { v: `……, ngày … tháng … năm ${year}`, s: 9 };
    rows.push({ cells: sigDateCells, ht: 19 });
    merges.push(`${colLet(half + 1)}${sigDateR}:${lastLet}${sigDateR}`);

    const sigRoleR = rows.length + 1;
    const sigRoleCells = Array(totalCols).fill(null);
    sigRoleCells[0] = { v: 'XÁC NHẬN CỦA LÃNH ĐẠO ĐƠN VỊ', s: 11 };
    sigRoleCells[half] = { v: 'CÔNG CHỨC TỰ CHẤM ĐIỂM', s: 11 };
    rows.push({ cells: sigRoleCells, ht: 20 });
    merges.push(`A${sigRoleR}:${colLet(half)}${sigRoleR}`, `${colLet(half + 1)}${sigRoleR}:${lastLet}${sigRoleR}`);

    const sigNoteR = rows.length + 1;
    const sigNoteCells = Array(totalCols).fill(null);
    sigNoteCells[0] = { v: '(Ký, ghi rõ họ tên)', s: 9 };
    sigNoteCells[half] = { v: '(Ký, ghi rõ họ tên)', s: 9 };
    rows.push({ cells: sigNoteCells, ht: 18 });
    merges.push(`A${sigNoteR}:${colLet(half)}${sigNoteR}`, `${colLet(half + 1)}${sigNoteR}:${lastLet}${sigNoteR}`);

    rows.push({ cells: [], ht: 36 });
    const sigNameR = rows.length + 1;
    const sigNameCells = Array(totalCols).fill(null);
    sigNameCells[half] = { v: user.name || '', s: 11 };
    rows.push({ cells: sigNameCells, ht: 20 });
    merges.push(`${colLet(half + 1)}${sigNameR}:${lastLet}${sigNameR}`);

    const colWidths = leader
      ? [6, 26, 36, 22, 10, 10, 10, 10, 10, 9, 10, 10, 9, 10, 10, 10, 10, 10, 20]
      : [6, 28, 38, 22, 10, 10, 10, 10, 9, 10, 10, 9, 10, 10, 22];

    const blob = await buildXlsxBlob({
      sheetName: `Mau_${mau}_Q${quarter}_${year}`,
      orientation: 'landscape',
      colWidths,
      merges,
      rows,
    });
    triggerDownload(blob, `Mau_${mau}_${user.id || 'cbcc'}_Q${quarter}_${year}.xlsx`);
  }

  /**
   * Xuất Mẫu 03 Tổng hợp Quý ra .xlsx chuẩn có công thức & Tiêu ngữ
   */
  async function exportMau03Xlsx(opts) {
    const rowsData = opts.rows || [];
    const months = opts.months || [1, 2, 3];
    const year = opts.year;
    const quarter = opts.quarter;
    const user = opts.user || {};
    const totalCols = 12;
    const rows = [];
    const merges = [];

    addTieuNguRows(rows, merges, totalCols, {
      formCode: 'Mẫu số 03',
      unitName: user.dept || 'KHO BẠC NHÀ NƯỚC KHU VỰC VIII',
      title: `BẢNG TỔNG HỢP KẾT QUẢ THEO DÕI, ĐÁNH GIÁ QUÝ ${quarter} NĂM ${year}`,
      subtitle: 'Kèm kiểm soát điều kiện Trọng tâm / NQ 57-NQ/TW & Trần 20% Xuất sắc (NĐ 335/2025/NĐ-CP)',
    });
    rows.push({ cells: [], ht: 8 });

    const h1 = rows.length + 1;
    const h2 = rows.length + 2;
    rows.push({
      ht: 26,
      cells: [
        { v: 'STT', s: 7 }, { v: 'Họ và tên', s: 7 }, { v: 'Chức vụ / Đơn vị', s: 7 },
        { v: 'Điểm tiêu chí kết quả thực hiện nhiệm vụ (%)', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
        { v: 'Điểm NV (/70)', s: 7 }, { v: 'Điểm TC chung (/30)', s: 7 }, { v: 'Tổng điểm quý', s: 7 },
        { v: 'Xếp loại (NĐ 335)', s: 7 }, { v: 'Ghi chú / Trạng thái', s: 7 },
      ]
    });
    rows.push({
      ht: 22,
      cells: [
        { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
        { v: `Tháng ${months[0]}`, s: 7 }, { v: `Tháng ${months[1]}`, s: 7 }, { v: `Tháng ${months[2]}`, s: 7 }, { v: 'TB quý', s: 7 },
        { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 },
      ]
    });
    merges.push(`A${h1}:A${h2}`, `B${h1}:B${h2}`, `C${h1}:C${h2}`, `D${h1}:G${h1}`, `H${h1}:H${h2}`, `I${h1}:I${h2}`, `J${h1}:J${h2}`, `K${h1}:K${h2}`, `L${h1}:L${h2}`);

    rowsData.forEach((r, i) => {
      const rNum = rows.length + 1;
      const m0 = r.mPct[0] == null ? null : r.mPct[0];
      const m1 = r.mPct[1] == null ? null : r.mPct[1];
      const m2 = r.mPct[2] == null ? null : r.mPct[2];
      const avgVal = r.avg || 0;
      const sc70 = r.score70 || 0;
      const chg = r.chung || 0;
      const totVal = r.total || 0;
      rows.push({
        ht: 22,
        cells: [
          { v: i + 1, s: 2 },
          { v: r.name || '', s: 4 },
          { v: `${r.title || ''}${r.dept ? ' · ' + r.dept : ''}`, s: 1 },
          { v: m0, s: m0 == null ? 2 : sPct(m0) },
          { v: m1, s: m1 == null ? 2 : sPct(m1) },
          { v: m2, s: m2 == null ? 2 : sPct(m2) },
          { v: avgVal, f: `IFERROR(AVERAGE(D${rNum}:F${rNum}),0)`, s: sBoldPct(avgVal) },
          { v: sc70, f: `G${rNum}*70`, s: sNum(sc70) },
          { v: chg, s: sNum(chg) },
          { v: totVal, f: `H${rNum}+I${rNum}`, s: sCenterBoldNum(totVal) },
          { v: r.classification || '', s: 1 },
          { v: r.nd335Note || r.status || '', s: 1 },
        ]
      });
    });

    const blob = await buildXlsxBlob({
      sheetName: `Mau_03_Q${quarter}_${year}`,
      orientation: 'landscape',
      colWidths: [6, 24, 28, 11, 11, 11, 11, 13, 13, 14, 24, 26],
      merges,
      rows,
    });
    triggerDownload(blob, `Mau_03_Q${quarter}_${year}.xlsx`);
  }

  /**
   * Parse an uploaded .xlsx file (PL II catalog OR Mẫu 02a / 02b scoring sheet)
   */
  async function parseXlsxWorkbook(buffer) {
    if (typeof window.JSZip !== 'function') {
      throw new Error('Thư viện JSZip chưa được tải.');
    }
    const zip = await window.JSZip.loadAsync(buffer);
    const sharedStrings = [];
    const ssFile = zip.file('xl/sharedStrings.xml');
    if (ssFile) {
      const ssXml = await ssFile.async('text');
      const parser = new DOMParser();
      const doc = parser.parseFromString(ssXml, 'application/xml');
      const sis = doc.getElementsByTagName('si');
      for (let i = 0; i < sis.length; i++) {
        const ts = sis[i].getElementsByTagName('t');
        let txt = '';
        for (let j = 0; j < ts.length; j++) txt += ts[j].textContent || '';
        sharedStrings.push(txt);
      }
    }

    const wbFile = zip.file('xl/workbook.xml');
    const relsFile = zip.file('xl/_rels/workbook.xml.rels');
    const sheetMeta = [];
    if (wbFile && relsFile) {
      const p = new DOMParser();
      const wbDoc = p.parseFromString(await wbFile.async('text'), 'application/xml');
      const relDoc = p.parseFromString(await relsFile.async('text'), 'application/xml');
      const relMap = {};
      const rels = relDoc.getElementsByTagName('Relationship');
      for (let i = 0; i < rels.length; i++) {
        relMap[rels[i].getAttribute('Id')] = rels[i].getAttribute('Target');
      }
      const shs = wbDoc.getElementsByTagName('sheet');
      for (let i = 0; i < shs.length; i++) {
        const name = shs[i].getAttribute('name') || `Sheet${i + 1}`;
        const rid = shs[i].getAttribute('r:id') || shs[i].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
        let target = (relMap[rid] || '').replace(/^\/+/, '');
        if (!target.startsWith('xl/')) target = 'xl/' + target;
        sheetMeta.push({ name, target });
      }
    }

    const sheets = [];
    for (const sm of sheetMeta) {
      const f = zip.file(sm.target);
      if (!f) continue;
      const xml = await f.async('text');
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      const rowEls = doc.getElementsByTagName('row');
      const rows = [];
      for (let i = 0; i < rowEls.length; i++) {
        const rNum = Number(rowEls[i].getAttribute('r') || (i + 1));
        const cells = {};
        const cEls = rowEls[i].getElementsByTagName('c');
        for (let j = 0; j < cEls.length; j++) {
          const ref = cEls[j].getAttribute('r') || '';
          const mCol = ref.match(/^([A-Z]+)/i);
          const col = mCol ? mCol[1].toUpperCase() : colLet(j + 1);
          const t = cEls[j].getAttribute('t') || '';
          let val = '';
          if (t === 's') {
            const vEl = cEls[j].getElementsByTagName('v')[0];
            if (vEl && vEl.textContent !== '') val = sharedStrings[parseInt(vEl.textContent, 10)] || '';
          } else if (t === 'inlineStr') {
            const ts = cEls[j].getElementsByTagName('t');
            for (let k = 0; k < ts.length; k++) val += ts[k].textContent || '';
          } else {
            const vEl = cEls[j].getElementsByTagName('v')[0];
            if (vEl) val = vEl.textContent || '';
          }
          const clean = decodeXmlEntities(val).trim();
          if (clean !== '') cells[col] = clean;
        }
        if (Object.keys(cells).length) rows.push({ rNum, cells });
      }
      sheets.push({ name: sm.name, rows });
    }
    return sheets;
  }

  function extractPl2FromSheets(sheets) {
    // Prefer sheet named PL II / Phu luc II, else any sheet with "Điểm chấm" & "Công việc chi tiết"
    let targetSheet = sheets.find(s => /pl\s*ii\b/i.test(s.name))
      || sheets.find(s => s.rows.some(r => Object.values(r.cells).some(v => /Công việc chi tiết/i.test(v)) && Object.values(r.cells).some(v => /Hệ số quy đổi/i.test(v))));
    if (!targetSheet) return [];

    const DEPT_HINTS = { 'B.1': 'PTCHC', 'B.2': 'PTVQT', 'B.3': 'PKT', 'B.4': 'PHTGDCNTT', 'B.5': 'PKTNN', 'B.6': 'PNV', 'B.7': 'PGD' };
    const out = [];
    let curGroup = '', curPhan = 'ĐƠN VỊ SẢN PHẨM/CÔNG VIỆC CHUẨN', curDept = '', curMuc = '', curStt = '', curNv = curPhan;

    for (const { rNum, cells } of targetSheet.rows) {
      if (rNum < 8) continue;
      const a = cells.A || '', b = cells.B || '', c = cells.C || '', d = cells.D || '';
      const e = Number((cells.E || '').replace(',', '.')) || 1;
      const f = Number((cells.F || '').replace(',', '.')) || 100;
      const g = Number((cells.G || '').replace(',', '.')) || 0;
      const h = Number((cells.H || '').replace(',', '.')) || g;

      if (/ĐƠN VỊ SẢN PHẨM/i.test(a)) { curPhan = 'ĐƠN VỊ SẢN PHẨM/CÔNG VIỆC CHUẨN'; curNv = curPhan; continue; }
      if (/DANH MỤC SẢN PHẨM/i.test(a)) continue;
      if (/VỊ TRÍ LÃNH ĐẠO/i.test(a)) { curGroup = 'LÃNH ĐẠO'; curMuc = ''; continue; }
      if (/VỊ TRÍ CÔNG CHỨC/i.test(a)) { curGroup = 'CHUYÊN MÔN'; curMuc = ''; continue; }
      if (curGroup === 'LÃNH ĐẠO' && (a === 'A' || a === 'B') && b) {
        curPhan = `LÃNH ĐẠO · ${a}. ${b}`; curDept = a === 'A' ? 'BGD' : ''; curMuc = ''; curStt = ''; continue;
      }
      if (curGroup === 'CHUYÊN MÔN' && (a === 'A' || a === 'B' || a === 'C') && b) {
        curPhan = a === 'B' ? 'B. CÔNG TÁC CHUYÊN MÔN, NGHIỆP VỤ' : `${a}. ${b}`;
        curDept = ''; curMuc = ''; curStt = ''; continue;
      }
      if (/^B\.\d+/.test(a) && b) {
        curPhan = `${a} ${b}`; curDept = DEPT_HINTS[a] || ''; curMuc = ''; curStt = ''; continue;
      }
      if ((a === 'I' || a === 'II' || a === 'III') && b) {
        curMuc = `${a}. ${b}`; curStt = ''; continue;
      }
      if (b && !(/Hệ số/i.test(c) && g === 0)) {
        curStt = a || curStt;
        curNv = b;
      }
      if (c && g > 0 && !/Công việc chi tiết/i.test(c)) {
        out.push({
          id: `IMP-${out.length}`,
          phan: curPhan,
          deptHint: curDept,
          muc: curMuc,
          stt: curStt,
          nhom: curNv,
          nhiemVu: curNv,
          congViec: c,
          sanPham: d,
          phanNhom: Math.round(e),
          khungDiem: f,
          diemCham: g,
          heSo: h,
        });
      }
    }
    return out;
  }

  function parseSingleMau02Sheet(target) {
    const isLeader = target.rows.some(r =>
      Object.values(r.cells).some(v =>
        /KQ lĩnh vực|Đoàn kết|HS LĐ|Hệ số/i.test(v) || /Mẫu số 02a/i.test(v)
      )
    );
    const monthBlocks = [];
    let currentBlock = null;
    let curNv = '';
    let coefDetected = 1;

    for (const { cells } of target.rows) {
      const a = cells.A || '', b = cells.B || '', c = cells.C || '', d = cells.D || '';
      if (/^[ABC]\.\s*CHẤM ĐIỂM/i.test(a)) {
        const mMatch = a.match(/THÁNG\s*(\d{1,2})/i);
        const label = mMatch ? `Tháng ${mMatch[1]}` : `Phần ${a.charAt(0)}`;
        currentBlock = { label, monthNum: mMatch ? Number(mMatch[1]) : null, rows: [] };
        monthBlocks.push(currentBlock);
        curNv = '';
        continue;
      }
      if (/^D\.\s*CHẤM ĐIỂM/i.test(a)) {
        currentBlock = null;
        continue;
      }
      if (!currentBlock) continue;
      if (/Tổng điểm tháng|Điểm tiêu chí kết quả/i.test(b) || /Tổng điểm tháng|Điểm tiêu chí kết quả/i.test(a)) {
        continue;
      }
      if (b && b !== 'Nhiệm vụ' && b !== '(2)' && b !== '…' && b !== '...') {
        curNv = b;
      }
      const diemGoc = Number((cells.E || '').replace(',', '.'));
      if (c && c !== 'Công việc chi tiết' && c !== '(3)' && Number.isFinite(diemGoc) && diemGoc > 0) {
        if (isLeader) {
          const fVal = Number((cells.F || '').replace(',', '.'));
          if (Number.isFinite(fVal) && fVal > diemGoc) {
            coefDetected = Math.round((fVal / diemGoc) * 10) / 10;
          }
          const htVal = Number((cells.G || '').replace(',', '.')) || 0;
          const errN = Number((cells.J || '').replace(',', '.')) || 0;
          const delN = Number((cells.M || '').replace(',', '.')) || 0;
          const lv = cells.P != null ? (Number(cells.P.replace(',', '.')) || 1) : 1;
          const tc = cells.Q != null ? (Number(cells.Q.replace(',', '.')) || 1) : 1;
          const dk = cells.R != null ? (Number(cells.R.replace(',', '.')) || 1) : 1;
          currentBlock.rows.push({
            nhiemVu: curNv || 'Nhiệm vụ chuyên môn',
            congViec: c,
            sanPham: d,
            diemCham: diemGoc,
            diemGoc: diemGoc,
            hoanThanh: htVal > 0,
            errors: errN,
            delays: delN,
            ketQuaLV: lv > 1 ? lv / 100 : lv,
            toChuc: tc > 1 ? tc / 100 : tc,
            doanKet: dk > 1 ? dk / 100 : dk,
            ghiChu: cells.S || '',
          });
        } else {
          const htVal = Number((cells.F || '').replace(',', '.')) || 0;
          const errN = Number((cells.I || '').replace(',', '.')) || 0;
          const delN = Number((cells.L || '').replace(',', '.')) || 0;
          currentBlock.rows.push({
            nhiemVu: curNv || 'Nhiệm vụ chuyên môn',
            congViec: c,
            sanPham: d,
            diemCham: diemGoc,
            diemGoc: diemGoc,
            hoanThanh: htVal > 0,
            errors: errN,
            delays: delN,
            ketQuaLV: 1,
            toChuc: 1,
            doanKet: 1,
            ghiChu: cells.O || '',
          });
        }
      }
    }

    const nonEmpty = monthBlocks.filter(b => b.rows.length > 0);
    if (!nonEmpty.length) return null;
    return {
      sheetName: target.name,
      formType: isLeader ? '02a' : '02b',
      coef: coefDetected,
      months: nonEmpty,
    };
  }

  function extractMau02FromSheets(sheets, opts) {
    const o = opts || {};
    const candidates = sheets.filter(s =>
      s.rows.some(r => Object.values(r.cells).some(v => /Công việc chi tiết/i.test(v)) && Object.values(r.cells).some(v => /Điểm theo Bộ tiêu chí/i.test(v)))
    );
    const parsed = candidates.map(parseSingleMau02Sheet).filter(Boolean);
    if (!parsed.length) return null;

    let chosen = null;
    if (o.fileName && /02b|2b/i.test(o.fileName)) {
      chosen = parsed.find(p => p.formType === '02b') || null;
    } else if (o.fileName && /02a|2a/i.test(o.fileName)) {
      chosen = parsed.find(p => p.formType === '02a') || null;
    }
    if (!chosen && o.preferForm) {
      chosen = parsed.find(p => p.formType === o.preferForm) || null;
    }
    if (!chosen) {
      chosen = parsed.find(p => /2b|2a|biểu chấm/i.test(p.sheetName)) || parsed[0];
    }

    return {
      sheetName: chosen.sheetName,
      formType: chosen.formType,
      coef: chosen.coef,
      months: chosen.months,
      sheets: parsed,
    };
  }

  window.KB8Excel = {
    officialHeaderHtml,
    buildXlsxBlob,
    triggerDownload,
    exportMau02Xlsx,
    exportMau03Xlsx,
    parseXlsxWorkbook,
    extractPl2FromSheets,
    extractMau02FromSheets,
  };
})();
