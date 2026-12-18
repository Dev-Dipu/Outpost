import {
  FLAME_ORANGE_PNG_BASE64,
  FLAME_WHITE_PNG_BASE64,
  INSTAGRAM_PNG_BASE64,
} from '@/lib/emailIcons'

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || ''))
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
  } catch {
    // Ignore invalid URLs
  }
  return ''
}

export function buildSubmissionEmailHtml({
  creator,
  label,
  portfolioUrl,
  social,
  handle,
  hasHeroImage,
  appUrl,
}) {
  const safeCreator = escapeHtml(creator)
  const safeLabel = escapeHtml(label)
  const safeUrlHref = escapeHtml(safeHttpUrl(portfolioUrl) || '#')
  const safeSocial = escapeHtml(social || '')
  const safeHandle = escapeHtml(handle || '@creator')
  const exploreHref = escapeHtml(safeHttpUrl(appUrl) || safeHttpUrl(portfolioUrl) || '#')

  const heroBlock = hasHeroImage
    ? `<img src="cid:portfolio-hero" alt="${safeLabel} hero preview" width="444" style="display:block;width:100%;height:auto;border:0;border-radius:4px;" />`
    : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0D0D0D;border-radius:4px;">
        <tr>
          <td style="padding:36px 24px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="left" valign="middle">
                  <img src="cid:outpost-flame-white" alt="" width="14" height="14" style="display:block;width:14px;height:14px;opacity:0.65;" />
                </td>
                <td align="right" valign="middle">
                  <span style="display:inline-block;border:1px solid #262626;background-color:#141414;border-radius:999px;padding:4px 10px;font-size:10px;font-weight:500;color:#A3A3A3;">Live on Outpost</span>
                </td>
              </tr>
            </table>
            <div style="padding-top:44px;font-size:20px;font-weight:600;letter-spacing:-0.03em;color:#FFFFFF;">${safeLabel}</div>
            <div style="padding-top:4px;font-size:12px;color:#8E8E8E;">by ${safeCreator}</div>
          </td>
        </tr>
      </table>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>Portfolio dropped on Outpost</title>
</head>
<body style="margin:0;padding:0;background-color:#000000;color:#FFFFFF;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#000000;">
    <tr>
      <td align="center" style="padding:36px 16px 44px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background-color:#0A0A0A;border:1px solid #202020;border-radius:14px;overflow:hidden;">
          <!-- Subtle top ember hairline -->
          <tr>
            <td style="height:2px;background:linear-gradient(90deg,#FF4124 0%,#FF4124 38%,#202020 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding:28px 28px 30px;">
              <!-- Header Brand Bar -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <span style="display:inline-block;background-color:#000000;border:1px solid #242424;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:600;letter-spacing:-0.02em;color:#FFFFFF;line-height:1;">
                      <img src="cid:outpost-flame-orange" alt="" width="12" height="12" style="display:inline-block;vertical-align:-2px;margin-right:6px;border:0;" />outpost
                    </span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;border:1px solid #242424;background-color:#111111;border-radius:999px;padding:5px 10px;font-size:10px;font-weight:600;letter-spacing:0.06em;color:#8E8E8E;text-transform:uppercase;">Pass Locked</span>
                  </td>
                </tr>
              </table>

              <!-- Hero Headline -->
              <div style="padding-top:26px;">
                <p style="margin:0;font-size:13px;line-height:1.5;color:#9A9A9A;">
                  Your portfolio is officially dropped on the board.
                </p>
                <h1 style="margin:8px 0 0;font-size:34px;line-height:1.05;font-weight:600;letter-spacing:-0.04em;color:#FFFFFF;">
                  work submitted<span style="color:#FF4124;">.</span>
                </h1>
              </div>

              <!-- Authentic Outpost Canvas Card -->
              <div style="padding-top:26px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:10px;">
                  <tr>
                    <td align="left" valign="middle">
                      <span style="display:inline-block;background-color:#FFFFFF;color:#000000;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:600;letter-spacing:-0.01em;line-height:1;">
                        ${safeLabel}
                      </span>
                      <span style="display:inline-block;background-color:#FF4124;color:#FFFFFF;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:600;letter-spacing:-0.01em;line-height:1;margin-left:5px;">
                        <img src="cid:outpost-flame-white" alt="" width="11" height="11" style="display:inline-block;vertical-align:-2px;margin-right:4px;border:0;" />Live on board
                      </span>
                    </td>
                    <td align="right" valign="middle" style="font-size:11px;color:#737373;">
                      ${safeHandle}
                    </td>
                  </tr>
                </table>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#000000;border:4px solid #000000;outline:1px solid #2A2A2A;border-radius:8px;overflow:hidden;">
                  <tr>
                    <td style="padding:0;line-height:0;">
                      ${heroBlock}
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Structured Submission Summary -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;background-color:#050505;border:1px solid #1E1E1E;border-radius:10px;">
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #181818;font-size:12px;color:#7A7A7A;">Creator</td>
                  <td align="right" style="padding:12px 16px;border-bottom:1px solid #181818;font-size:12px;font-weight:600;color:#FFFFFF;">${safeCreator}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #181818;font-size:12px;color:#7A7A7A;">Portfolio</td>
                  <td align="right" style="padding:12px 16px;border-bottom:1px solid #181818;font-size:12px;font-weight:500;">
                    <a href="${safeUrlHref}" target="_blank" rel="noopener noreferrer" style="color:#FFFFFF;text-decoration:none;">${safeLabel}</a>
                  </td>
                </tr>
                ${
                  safeSocial
                    ? `<tr>
                  <td style="padding:12px 16px;border-bottom:1px solid #181818;font-size:12px;color:#7A7A7A;">Social</td>
                  <td align="right" style="padding:12px 16px;border-bottom:1px solid #181818;font-size:12px;font-weight:500;color:#D4D4D4;">${safeSocial}</td>
                </tr>`
                    : ''
                }
                <tr>
                  <td style="padding:12px 16px;font-size:12px;color:#7A7A7A;">Winner announces</td>
                  <td align="right" style="padding:12px 16px;font-size:12px;font-weight:500;color:#FF4124;">28 Dec · 7:00 PM IST</td>
                </tr>
              </table>

              <!-- Primary Action Pill -->
              <div style="padding-top:22px;">
                <a href="${exploreHref}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#FFFFFF;color:#000000;border-radius:999px;padding:11px 22px;font-size:12px;font-weight:600;letter-spacing:-0.01em;text-decoration:none;">
                  View on Outpost
                </a>
                <span style="display:inline-block;margin-left:12px;font-size:11px;color:#737373;vertical-align:middle;">
                  Keep this pass for winner updates
                </span>
              </div>

              <!-- Minimal Instagram Footer -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;border-top:1px solid #1B1B1B;">
                <tr>
                  <td style="padding-top:18px;" valign="middle">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="left" valign="middle" style="font-size:11px;color:#6E6E6E;">
                          <img src="cid:outpost-ig" alt="Instagram" width="13" height="13" style="display:inline-block;vertical-align:-2px;margin-right:6px;border:0;" />
                          <span>outpost</span>
                        </td>
                        <td align="right" valign="middle" style="font-size:11px;color:#7A7A7A;">
                          <a href="https://instagram.com/developer_dipu_" target="_blank" rel="noopener noreferrer" style="color:#B5B5B5;text-decoration:none;">@developer_dipu_</a>
                          <span style="color:#3A3A3A;margin:0 6px;">&middot;</span>
                          <a href="https://instagram.com/vivekvisualss" target="_blank" rel="noopener noreferrer" style="color:#B5B5B5;text-decoration:none;">@vivekvisualss</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export async function sendSubmissionConfirmationEmail({
  to,
  creator,
  label,
  portfolioUrl,
  social,
  handle,
  mediaBuffer = null,
  mediaContentType = 'image/jpeg',
  appUrl = '',
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey || !to) {
    return { sent: false, skipped: !apiKey ? 'missing_api_key' : 'missing_recipient' }
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Outpost <onboarding@resend.dev>'

  const hasHeroImage = Boolean(mediaBuffer && Buffer.isBuffer(mediaBuffer) && mediaBuffer.length > 0)

  const attachments = [
    {
      filename: 'outpost-flame-orange.png',
      content: FLAME_ORANGE_PNG_BASE64,
      content_id: 'outpost-flame-orange',
    },
    {
      filename: 'outpost-flame-white.png',
      content: FLAME_WHITE_PNG_BASE64,
      content_id: 'outpost-flame-white',
    },
    {
      filename: 'outpost-ig.png',
      content: INSTAGRAM_PNG_BASE64,
      content_id: 'outpost-ig',
    },
  ]

  if (hasHeroImage) {
    const ext = String(mediaContentType).includes('png') ? 'png' : 'jpg'
    attachments.push({
      filename: `portfolio-hero.${ext}`,
      content: mediaBuffer.toString('base64'),
      content_id: 'portfolio-hero',
    })
  }

  const html = buildSubmissionEmailHtml({
    creator,
    label,
    portfolioUrl,
    social,
    handle,
    hasHeroImage,
    appUrl,
  })

  const text = [
    `work submitted. — Outpost`,
    ``,
    `Hey ${creator}, your portfolio (${label}) is live on the Outpost canvas.`,
    `Portfolio: ${portfolioUrl}`,
    social ? `Social: ${social}` : null,
    `Handle: ${handle || '@creator'}`,
    `Winner announces: 28 Dec · 7:00 PM IST`,
    ``,
    `Instagram: @developer_dipu_ · @vivekvisualss`,
  ]
    .filter(Boolean)
    .join('\n')

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `${label} is live on Outpost.`,
        html,
        text,
        attachments,
      }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      console.warn('Resend confirmation email not delivered:', res.status, data?.message || data)
      return { sent: false, status: res.status, error: data?.message || 'Resend error' }
    }

    return { sent: true, id: data?.id || null }
  } catch (err) {
    console.warn('Resend confirmation email error:', err?.message || err)
    return { sent: false, error: err?.message || 'Email request failed' }
  }
}
