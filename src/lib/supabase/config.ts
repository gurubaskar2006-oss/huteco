export function isSupabasePublicConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    isSupabasePublicConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_PROVIDER_API_KEY?.trim() &&
      process.env.HUTECO_NOTIFICATION_EMAIL?.trim() &&
      process.env.EMAIL_FROM_ADDRESS?.trim()
  );
}

export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      process.env.HUTECO_WHATSAPP_RECIPIENT?.trim()
  );
}
