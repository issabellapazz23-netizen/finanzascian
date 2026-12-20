const MODEL = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';

const PROMPT =
  'Analiza este recibo o factura de compra y extrae la información clave. Devuelve SOLO JSON válido con: comercio (nombre de la tienda o concepto corto), total (número entero o decimal sin símbolos de moneda ni separadores de miles ambiguos), fecha (en formato YYYY-MM-DD si es visible, de lo contrario cadena vacía).';

async function isValidFirebaseToken(idToken) {
  const key = process.env.VITE_FIREBASE_API_KEY;
  if (!key) return false;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  return response.ok;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token || !(await isValidFirebaseToken(token))) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta GEMINI_API_KEY en el servidor' });
  }

  const { image, mimeType } = req.body || {};
  if (!image) {
    return res.status(400).json({ error: 'Falta la imagen' });
  }

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: PROMPT },
          { inlineData: { mimeType: mimeType || 'image/jpeg', data: image } },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          comercio: { type: 'STRING' },
          total: { type: 'NUMBER' },
          fecha: { type: 'STRING' },
        },
        required: ['comercio', 'total'],
      },
    },
  };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(payload),
      }
    );
    if (!response.ok) {
      return res.status(502).json({ error: `Gemini respondió ${response.status}` });
    }
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(502).json({ error: 'Respuesta vacía de Gemini' });
    }
    return res.status(200).json(JSON.parse(text));
  } catch (err) {
    return res.status(500).json({ error: 'No se pudo analizar el recibo' });
  }
}
