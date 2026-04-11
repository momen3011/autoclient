import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request) {
  const { client_name, client_email, date, time } = await request.json()

  const formattedDate = new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  try {
    await resend.emails.send({
      from: 'AutoClient <onboarding@resend.dev>',
      to: client_email,
      subject: 'Confirmation de votre rendez-vous',
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
          <h1 style="color: #0f172a; font-size: 22px;">Votre RDV est confirmé ✅</h1>
          <p style="color: #64748b;">Bonjour ${client_name},</p>
          <p style="color: #64748b;">Votre rendez-vous a bien été enregistré.</p>
          <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin: 24px 0;">
            <p style="margin: 0; color: #0f172a;"><strong>Date :</strong> ${formattedDate}</p>
            <p style="margin: 8px 0 0; color: #0f172a;"><strong>Heure :</strong> ${time.slice(0, 5)}</p>
          </div>
          <p style="color: #64748b;">À bientôt !</p>
        </div>
      `
    })

    return Response.json({ success: true })
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }
}POST