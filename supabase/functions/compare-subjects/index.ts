import Anthropic from "npm:@anthropic-ai/sdk@0.32.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { recentContent, oldContent } = await req.json();

    if (!recentContent || !oldContent) {
      return new Response(
        JSON.stringify({ error: "Se requieren ambos contenidos de asignatura." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const anthropic = new Anthropic({
      apiKey: Deno.env.get("ANTHROPIC_API_KEY"),
    });

    const systemPrompt = `Eres un experto en currículos académicos y taxonomía de Bloom. Analizas programas de asignaturas universitarias para determinar su congruencia curricular. Respondes ÚNICAMENTE con JSON válido, sin texto adicional, sin markdown.`;

    const userPrompt = `Analiza estos dos programas de asignatura y determina su congruencia curricular usando la taxonomía de Bloom.

== ASIGNATURA RECIENTE (base de referencia) ==
${recentContent.substring(0, 8000)}

== ASIGNATURA ANTIGUA (a comparar) ==
${oldContent.substring(0, 8000)}

Instrucciones:
1. Extrae la metadata de cada asignatura (sigla, nombre, créditos, horas, semestre, nivel, descripción).
2. Identifica todos los Resultados de Aprendizaje (RA) de la asignatura ANTIGUA.
3. Para cada RA de la asignatura antigua, evalúa su presencia y congruencia en la asignatura reciente, considerando:
   - Alineación de contenidos temáticos (40%)
   - Correspondencia en nivel cognitivo de Bloom (30%)
   - Cobertura de competencias específicas (30%)
4. Asigna nivel_congruencia (0-100) y clasificación:
   - "Alta" si nivel >= 80
   - "Media" si nivel >= 50
   - "Baja" si nivel >= 20
   - "Nula" si nivel < 20
5. Calcula el promedio de congruencia.
6. Determina la decisión de convalidación:
   - "VÁLIDA" si promedio >= 70
   - "OBSERVADA" si promedio >= 50 y < 70
   - "NO VÁLIDA" si promedio < 50

Responde con este JSON exacto:
{
  "recent_code": "string",
  "recent_name": "string",
  "old_code": "string",
  "old_name": "string",
  "summary": {
    "summary": [
      {
        "tipo": "Reciente",
        "sigla": "string",
        "nombre": "string",
        "creditos": number_or_null,
        "horas_totales": number_or_null,
        "horas_teoricas": number_or_null,
        "horas_practicas": number_or_null,
        "semestre": "string_or_null",
        "nivel": "string_or_null",
        "descripcion": "string_or_null",
        "cantidad_ra": number,
        "competencias": ["string"]
      },
      {
        "tipo": "Antigua",
        "sigla": "string",
        "nombre": "string",
        "creditos": number_or_null,
        "horas_totales": number_or_null,
        "horas_teoricas": number_or_null,
        "horas_practicas": number_or_null,
        "semestre": "string_or_null",
        "nivel": "string_or_null",
        "descripcion": "string_or_null",
        "cantidad_ra": number,
        "competencias": ["string"]
      }
    ]
  },
  "congruence": {
    "congruence_details": [
      {
        "resultado_aprendizaje": "Texto completo del RA de la asignatura antigua",
        "nivel_congruencia": 85,
        "clasificacion": "Alta",
        "argumento": "Justificación de la congruencia en 1-2 oraciones"
      }
    ]
  },
  "average_congruence": 75,
  "validation_decision": "VÁLIDA",
  "justificacion": "Justificación general de la decisión en 2-3 oraciones."
}`;

    const message = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 4096,
      messages: [{ role: "user", content: userPrompt }],
      system: systemPrompt,
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Respuesta inesperada del modelo");
    }

    // Extract JSON from response (handle potential markdown code blocks)
    let jsonText = content.text.trim();
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonText = jsonMatch[1].trim();

    const analysisResult = JSON.parse(jsonText);

    // Persist to Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (supabaseUrl && supabaseKey) {
      const insertRes = await fetch(`${supabaseUrl}/rest/v1/comparisons`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Prefer": "return=representation",
        },
        body: JSON.stringify({
          recent_subject_code: analysisResult.recent_code,
          recent_subject_name: analysisResult.recent_name,
          old_subject_code: analysisResult.old_code,
          old_subject_name: analysisResult.old_name,
          summary_data: analysisResult.summary,
          congruence_details: analysisResult.congruence,
          average_congruence: analysisResult.average_congruence,
          validation_decision: analysisResult.validation_decision,
        }),
      });

      if (insertRes.ok) {
        const [saved] = await insertRes.json();
        analysisResult.id = saved?.id;
      }
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    console.error("compare-subjects error:", err);
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Error interno del servidor",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
