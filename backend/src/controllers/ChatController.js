// src/controllers/ChatController.js
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';

export class ChatController {
  async chat(req, res) {
    try {
      const { mensaje } = req.body;
      if (!mensaje) return ResponseUtils.error(res, 'Mensaje requerido', 400);

      // Guardar mensaje del usuario en la BD
      await db.query(
        'INSERT INTO chat_ia (id_usuario, rol, contenido) VALUES (?,?,?)',
        [req.user.id, 'user', mensaje]
      );

      // Llamar a la API de OpenRouter
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3-8b-instruct',
          messages: [
            {
              role: 'system',
              content: 'Sos un asistente experto en fitness, gimnasio y suplementos. Recomendás rutinas, hábitos saludables y productos como proteína o creatina según el objetivo del usuario. Respondé en español, de forma clara y motivadora.'
            },
            { role: 'user', content: mensaje }
          ]
        })
      });

      const data = await response.json();
      const respuesta = data.choices?.[0]?.message?.content || '⚠️ No hubo respuesta';

      // Guardar respuesta del bot en la BD
      await db.query(
        'INSERT INTO chat_ia (id_usuario, rol, contenido) VALUES (?,?,?)',
        [req.user.id, 'assistant', respuesta]
      );

      return ResponseUtils.success(res, { respuesta });
    } catch (e) {
      return ResponseUtils.error(res, 'Error en la IA: ' + e.message);
    }
  }

  async historial(req, res) {
    try {
      const rows = await db.query(
        'SELECT rol, contenido, fecha FROM chat_ia WHERE id_usuario=? ORDER BY fecha ASC LIMIT 100',
        [req.user.id]
      );
      return ResponseUtils.success(res, rows);
    } catch (e) { 
      return ResponseUtils.error(res, e.message); 
    }
  }

  async limpiarHistorial(req, res) {
    try {
      await db.query('DELETE FROM chat_ia WHERE id_usuario=?', [req.user.id]);
      return ResponseUtils.success(res, null, 'Historial eliminado');
    } catch (e) { 
      return ResponseUtils.error(res, e.message); 
    }
  }
}