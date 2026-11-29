// src/utils/correoRecordatorioPago.js
//
// Correo corto para quien aprobó el examen en certitecol.com, registró sus datos
// y no completó el pago. Lo pide el CRM (BACKEND/src/services/recordatorioPago.js)
// unos 30 minutos después, una sola vez por persona, con el link de pago de Wompi
// del curso: el cliente retoma sin repetir el examen ni los datos.
//
// Misma cabecera que el correo de entrega de documentos (correoDocumentos.js) para
// que los dos se reconozcan como del mismo remitente.

const esc = (valor) =>
    String(valor ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const primerNombre = (nombre) => String(nombre || '').trim().split(/\s+/)[0] || '';

// "25000" -> "25.000" (sin depender de la configuración regional del servidor)
const formatoPesos = (valor) => String(Math.round(Number(valor) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const WHATSAPP = 'https://wa.me/573107941580?text=' +
    encodeURIComponent('Hola, tengo una pregunta sobre el pago de mi certificado.');

const filaDetalle = (label, valor, esUltima) => {
    const borde = esUltima ? '' : 'border-bottom:1px solid #e2e8f0;';
    return `
                    <tr>
                      <td style="padding:12px 16px;${borde}font-size:13px;color:#64748b;width:38%;">${label}</td>
                      <td style="padding:12px 16px;${borde}font-size:13px;color:#1e293b;font-weight:600;">${valor}</td>
                    </tr>`;
};

/** Asunto: "Laura, ya aprobaste: completa tu pago de Manipulación de Alimentos" */
export const asuntoRecordatorioPago = ({ nombre, curso }) => {
    const n = primerNombre(nombre);
    return `${n ? `${n}, ya` : 'Ya'} aprobaste: completa tu pago de ${curso}`;
};

/**
 * @param {Object} opts
 * @param {string} opts.nombre           - Nombre completo, tal cual saldrá en el documento.
 * @param {string} opts.curso            - "Manipulación de Alimentos"
 * @param {string} opts.entrega          - "tu certificado y tu carné"
 * @param {string} [opts.tipoDocumento]  - "CC"
 * @param {string} opts.numeroDocumento
 * @param {number} opts.valor            - 25000
 * @param {string} opts.link             - Link de pago de Wompi del curso.
 * @param {string} [opts.estado]         - 'PROPUESTA' si ya había abierto el pago; si no, 'NUEVO'.
 */
export const plantillaRecordatorioPago = ({ nombre, curso, entrega, tipoDocumento, numeroDocumento, valor, link, estado }) => {
    const documento = `${tipoDocumento ? `${esc(tipoDocumento)} ` : ''}${esc(numeroDocumento)}`;
    const intro = estado === 'PROPUESTA'
        ? `Aprobaste el examen de <strong>${esc(curso)}</strong> y empezaste el pago, pero no se completó.`
        : `Aprobaste el examen de <strong>${esc(curso)}</strong> y tus datos quedaron registrados, pero falta el pago.`;

    return `
    <div style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:28px 12px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
              <tr>
                <td style="background-color:#155153;padding:26px 28px;text-align:center;border-bottom:4px solid #c5a059;">
                  <h1 style="margin:0;color:#ffffff;font-size:21px;font-weight:700;line-height:1.25;">${esc(curso)}</h1>
                  <p style="margin:6px 0 0;color:#cbd5e1;font-size:12px;letter-spacing:0.5px;text-transform:uppercase;">Tu pago quedó pendiente</p>
                </td>
              </tr>
              <tr>
                <td style="padding:30px 28px 26px;">
                  <h2 style="margin:0 0 14px;color:#1e293b;font-size:18px;font-weight:700;">Hola ${esc(primerNombre(nombre))},</h2>
                  <p style="margin:0 0 20px;color:#334155;font-size:15px;line-height:1.6;">
                    ${intro} No tienes que repetir nada: paga y te enviamos <strong>${esc(entrega)}</strong>.
                  </p>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;border:1px solid #e2e8f0;border-radius:8px;background-color:#f8fafc;">${
                    filaDetalle('A nombre de', esc(nombre), false)}${
                    filaDetalle('Documento', documento, false)}${
                    filaDetalle('Valor', `${formatoPesos(valor)} COP`, true)}
                  </table>

                  <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 12px;">
                    <tr>
                      <td style="border-radius:999px;background-color:#16a34a;">
                        <a href="${esc(link)}" target="_blank" style="display:inline-block;padding:15px 36px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px;">Completar mi pago</a>
                      </td>
                    </tr>
                  </table>
                  <p style="margin:0 0 22px;text-align:center;color:#64748b;font-size:12.5px;line-height:1.5;">
                    Nequi, PSE, Bancolombia o tarjeta, en la página segura de Wompi.
                  </p>

                  <p style="margin:0 0 10px;color:#334155;font-size:14px;line-height:1.6;">
                    Al pagar, en el campo del documento escribe <strong>${esc(numeroDocumento)}</strong>.
                    Apenas se apruebe el pago te llega ${esc(entrega)} en PDF a este correo, en minutos y con tus datos tal cual aparecen arriba.
                  </p>
                  <p style="margin:0;color:#334155;font-size:14px;line-height:1.6;">
                    ¿Algún dato está mal o tienes dudas? <a href="${WHATSAPP}" target="_blank" style="color:#0158AD;font-weight:600;">Escríbenos por WhatsApp</a>.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color:#f8fafc;padding:18px 28px;border-top:1px solid #e2e8f0;text-align:center;">
                  <p style="margin:0;color:#94a3b8;font-size:11px;line-height:1.5;">
                    Recibes este correo porque registraste tus datos en certitecol.com para emitir tu certificado.
                    Si ya pagaste, ignóralo.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>`;
};

export default plantillaRecordatorioPago;
