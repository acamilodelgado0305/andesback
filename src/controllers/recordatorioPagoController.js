// src/controllers/recordatorioPagoController.js
//
// POST /api/enviar-recordatorio-pago — lo llama el CRM (BACKEND, servicio
// recordatorioPago.js) para quien aprobó el examen y no completó el pago. Aquí
// solo se arma y se manda el correo: a quién y cuándo lo decide el CRM.
//
// Se autentica con el header x-api-key = RECORDATORIOS_API_KEY (la misma variable
// en los dos servicios). Y aunque la clave se filtrara, el botón del correo solo
// puede llevar a un link de pago de Wompi.
import crypto from 'node:crypto';
import { enviarCorreoConAdjuntos } from '../services/mailService.js';
import { asuntoRecordatorioPago, plantillaRecordatorioPago } from '../utils/correoRecordatorioPago.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK_RE = /^https:\/\/checkout\.(nequi\.)?wompi\.co\/l\/[A-Za-z0-9_-]{4,20}$/;

const claveValida = (recibida) => {
    const esperada = process.env.RECORDATORIOS_API_KEY || '';
    const a = Buffer.from(String(recibida || ''));
    const b = Buffer.from(esperada);
    return esperada.length >= 16 && a.length === b.length && crypto.timingSafeEqual(a, b);
};

const texto = (valor, max) => String(valor ?? '').trim().slice(0, max);

export const enviarRecordatorioPagoController = async (req, res) => {
    if (!claveValida(req.headers['x-api-key'])) {
        return res.status(401).json({ error: 'No autorizado' });
    }

    const body = req.body || {};
    const datos = {
        email:           texto(body.email, 150),
        nombre:          texto(body.nombre, 150),
        curso:           texto(body.curso, 120),
        entrega:         texto(body.entrega, 120),
        tipoDocumento:   texto(body.tipoDocumento, 10),
        numeroDocumento: texto(body.numeroDocumento, 30),
        valor:           Number(body.valor),
        link:            texto(body.link, 120),
        estado:          body.estado === 'PROPUESTA' ? 'PROPUESTA' : 'NUEVO',
    };

    if (!EMAIL_RE.test(datos.email)) return res.status(400).json({ error: 'email no es un correo válido' });
    if (!datos.nombre || !datos.curso || !datos.entrega || !datos.numeroDocumento) {
        return res.status(400).json({ error: 'Faltan datos: nombre, curso, entrega y numeroDocumento son obligatorios' });
    }
    if (!(datos.valor > 0)) return res.status(400).json({ error: 'valor debe ser un número mayor que 0' });
    if (!LINK_RE.test(datos.link)) return res.status(400).json({ error: 'link debe ser un link de pago de Wompi' });

    try {
        const info = await enviarCorreoConAdjuntos({
            to: datos.email,
            subject: asuntoRecordatorioPago(datos),
            html: plantillaRecordatorioPago(datos),
        });
        res.json({ ok: true, messageId: info.messageId });
    } catch (err) {
        console.error(`[recordatorio-pago] no se pudo enviar a ${datos.email}:`, err.message);
        res.status(502).json({ error: 'No se pudo enviar el correo', details: err.message });
    }
};

export default enviarRecordatorioPagoController;
