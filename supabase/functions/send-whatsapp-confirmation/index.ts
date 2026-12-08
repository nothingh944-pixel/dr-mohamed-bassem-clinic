// Supabase Edge Function: Automated WhatsApp Booking Confirmation
// Deploy via: supabase functions deploy send-whatsapp-confirmation
// Required Secrets:
//   WHATSAPP_CLOUD_TOKEN      (Meta WhatsApp Business Cloud API Permanent Token)
//   WHATSAPP_PHONE_NUMBER_ID  (Meta WhatsApp Business Phone Number ID)

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const token = Deno.env.get('WHATSAPP_CLOUD_TOKEN');
    const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');

    if (!token || !phoneNumberId) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'WHATSAPP_API_NOT_CONFIGURED',
          message: 'WHATSAPP_CLOUD_TOKEN or WHATSAPP_PHONE_NUMBER_ID is missing in Supabase Secrets.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { phone, patientName, serviceTitle, date, time } = await req.json();
    if (!phone || !patientName || !date || !time) {
      return new Response(
        JSON.stringify({ ok: false, error: 'MISSING_FIELDS' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const rawDigits = String(phone).replace(/[^\d]/g, '');
    const toPhone = rawDigits.startsWith('01') ? `2${rawDigits}` : rawDigits;

    const bodyText = `مرحبًا ${patientName}، تم تأكيد حجز موعدك في عيادة د. محمد باسم.\nالخدمة: ${serviceTitle || 'استشارة أسنان'}\nالتاريخ: ${date}\nالوقت: ${time}\nنسعد بخدمتكم!`;

    const waRes = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: toPhone,
          type: 'text',
          text: { body: bodyText },
        }),
      }
    );

    const waData = await waRes.json();
    if (!waRes.ok) {
      return new Response(
        JSON.stringify({ ok: false, error: waData?.error?.message || 'WHATSAPP_API_ERROR', details: waData }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, messageId: waData?.messages?.[0]?.id ?? null }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
