import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text } = await req.json();
    
    if (!text) {
      return new Response(
        JSON.stringify({ error: 'Missing text' }), 
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY not found in environment');
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }), 
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const prompt = `
Devólveme SÓ este JSON estrito:
{
  "concept": "Comunidade|Luz|Gas|Internet|Auga|Seguro|IBI|Hipoteca|Outros",
  "amount_eur": 0.00,
  "month": 1,
  "year": 2025,
  "provider": "",
  "invoice_number": "",
  "date_issue": "YYYY-MM-DD"
}
Regras:
- concept debe ser un deses valores EXACTOS.
- Se non ves mes/ano, dedúceos de date_issue; senón, usa o mes e ano actuais.
Texto:
<<<${text.slice(0, 20000)}>>>
`.trim();

    console.log('Calling OpenAI API for invoice extraction...');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      console.error('OpenAI API error:', response.status, await response.text());
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();

    console.log('OpenAI response content:', content);

    try {
      const parsed = JSON.parse(content);
      
      // Validate and normalize the response
      const allowedConcepts = ['Comunidade','Luz','Gas','Internet','Auga','Seguro','IBI','Hipoteca','Outros'];
      if (!allowedConcepts.includes(parsed.concept)) {
        parsed.concept = 'Outros';
      }
      
      parsed.amount_eur = Number(parsed.amount_eur || 0).toFixed(2);
      parsed.month = Math.min(12, Math.max(1, Number(parsed.month || new Date().getMonth() + 1)));
      parsed.year = Number(parsed.year || new Date().getFullYear());

      console.log('Processed invoice data:', parsed);

      return new Response(
        JSON.stringify(parsed),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );

    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      console.error('Raw content from OpenAI:', content);
      
      return new Response(
        JSON.stringify({ 
          error: 'Non se puido parsear JSON', 
          raw: content 
        }), 
        { 
          status: 422, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

  } catch (error) {
    console.error('Error in invoice-extract function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});