/**
 * Cole este código em: Google Sheets > Extensões > Apps Script
 * Depois altere SEGREDO_DO_WEBHOOK para o mesmo valor usado na Vercel.
 */

const NOME_DA_ABA = "Leads";
const SEGREDO_DO_WEBHOOK = "TROQUE_POR_UM_SEGREDO_FORTE";

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);

    const dados = JSON.parse(e.postData.contents || "{}");
    if (dados.secret !== SEGREDO_DO_WEBHOOK) {
      return resposta({ success: false, message: "Não autorizado." });
    }

    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    let aba = planilha.getSheetByName(NOME_DA_ABA);

    if (!aba) {
      aba = planilha.insertSheet(NOME_DA_ABA);
    }

    if (aba.getLastRow() === 0) {
      aba.appendRow([
        "Data",
        "Nome",
        "Email",
        "WhatsApp",
        "Origem",
        "Página",
        "UTM Source",
        "UTM Medium",
        "UTM Campaign",
        "UTM Content",
        "UTM Term",
        "Referrer",
        "Consentimento"
      ]);
      aba.setFrozenRows(1);
      aba.getRange(1, 1, 1, 13).setFontWeight("bold");
    }

    if (!dados.nome || !dados.email || !dados.whatsapp || dados.consentimento !== true) {
      return resposta({ success: false, message: "Campos obrigatórios ausentes." });
    }

    aba.appendRow([
      new Date(),
      seguro(dados.nome),
      seguro(dados.email).toLowerCase(),
      seguro(dados.whatsapp),
      seguro(dados.origem),
      seguro(dados.pagina),
      seguro(dados.utm_source),
      seguro(dados.utm_medium),
      seguro(dados.utm_campaign),
      seguro(dados.utm_content),
      seguro(dados.utm_term),
      seguro(dados.referrer),
      "Sim"
    ]);

    return resposta({ success: true });
  } catch (erro) {
    console.error(erro);
    return resposta({ success: false, message: erro.message });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function seguro(valor) {
  const texto = String(valor || "").trim();
  // Impede que o Sheets interprete entradas como fórmulas.
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function resposta(objeto) {
  return ContentService
    .createTextOutput(JSON.stringify(objeto))
    .setMimeType(ContentService.MimeType.JSON);
}
