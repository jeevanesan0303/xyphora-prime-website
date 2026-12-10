
/* ==========================================================
   XYPHORA PRIME (PVT) LTD
   WEBSITE CONTACT EMAIL NOTIFICATION

   - Resend transactional email
   - Premium branded HTML template
   - Customer and project information
   - Secure HTML escaping
   - Direct customer reply
   - Plain-text fallback
   - Existing API compatibility
   ========================================================== */

const COMPANY_NAME = 'Xyphora Prime (Pvt) Ltd';

const COMPANY_EMAIL = 'info@xyphoraprime.com';

const COMPANY_WEBSITE = 'https://www.xyphoraprime.com';

const COMPANY_LOGO =
  'https://www.xyphoraprime.com/images/logo2.png';

/* ==========================================================
   HTML SECURITY
   ========================================================== */

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatText(value = '') {
  return escapeHtml(value).replace(/\r?\n/g, '<br>');
}

/* ==========================================================
   EXTRACT PROJECT BRIEF INFORMATION

   Preserves the existing frontend message format.
   No database or contact API changes are required.
   ========================================================== */

function parseProjectBrief(message = '') {
  const result = {
    services: 'Not supplied',
    company: 'Not supplied',
    phone: 'Not supplied',
    timeline: 'Not supplied',
    budget: 'Not supplied',
    consent: 'Not supplied',
    description: '',
  };

  const fields = [
    ['Services', 'services'],
    ['Company', 'company'],
    ['Phone', 'phone'],
    ['Timeline', 'timeline'],
    ['Budget', 'budget'],
    ['Contact permission', 'consent'],
  ];

  const lines = String(message).split(/\r?\n/);

  let index = 0;

  // Parse only the expected metadata at the start
  // of the message, not the customer's description.

  for (const [label, key] of fields) {
    const prefix = `${label}:`;

    if (
      index < lines.length &&
      lines[index].startsWith(prefix)
    ) {
      result[key] =
        lines[index].slice(prefix.length).trim() ||
        'Not supplied';

      index++;
    } else {
      break;
    }
  }

  result.description =
    lines.slice(index).join('\n').trim() ||
    'No additional description supplied.';

  return result;
}

/* ==========================================================
   EMAIL FIELD COMPONENT
   ========================================================== */

function informationField(label, value) {
  return `
    <tr>
      <td style="
        padding:14px 0;
        border-bottom:1px solid #ece9f2;
      ">
        <div style="
          font-size:11px;
          font-weight:700;
          letter-spacing:1px;
          text-transform:uppercase;
          color:#81788f;
          margin-bottom:6px;
        ">
          ${escapeHtml(label)}
        </div>

        <div style="
          font-size:15px;
          line-height:1.7;
          font-weight:600;
          color:#20182f;
          word-break:break-word;
        ">
          ${formatText(value)}
        </div>
      </td>
    </tr>
  `;
}

/* ==========================================================
   PREMIUM HTML EMAIL TEMPLATE
   ========================================================== */

function createContactEmail(body) {
  const project = parseProjectBrief(body.message);

  const replyUrl = escapeHtml(
    `mailto:${encodeURIComponent(body.email)}?subject=${
      encodeURIComponent(
        'Re: Your project enquiry | Xyphora Prime'
      )
    }`
  );

  const submittedAt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  >

  <title>New Project Enquiry</title>
</head>

<body style="
  margin:0;
  padding:0;
  background-color:#f1eef6;
  font-family:Arial,Helvetica,sans-serif;
  color:#20182f;
  -webkit-text-size-adjust:100%;
">

  <!-- EMAIL PREVIEW TEXT -->

  <div style="
    display:none;
    max-height:0;
    overflow:hidden;
    opacity:0;
    font-size:1px;
  ">
    A new project brief has been submitted
    through the Xyphora Prime website.
  </div>

  <!-- OUTER WRAPPER -->

  <table
    role="presentation"
    width="100%"
    cellspacing="0"
    cellpadding="0"
    border="0"
    style="background-color:#f1eef6;"
  >
    <tr>
      <td align="center" style="padding:28px 12px;">

        <!-- MAIN EMAIL CONTAINER -->

        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          border="0"
          style="
            max-width:640px;
            background-color:#ffffff;
            border-radius:18px;
            overflow:hidden;
            border:1px solid #e5dfed;
          "
        >

          <!-- COMPANY HEADER -->

          <tr>
            <td style="
              background-color:#181126;
              padding:30px 28px;
              border-top:5px solid #8754df;
            ">

              <table
                role="presentation"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                <tr>
                  <td style="padding-right:14px;">

                    <table
                      role="presentation"
                      cellspacing="0"
                      cellpadding="0"
                      border="0"
                    >
                      <tr>
                        <td
                          align="center"
                          style="
                            background-color:#ffffff;
                            border-radius:12px;
                            padding:8px;
                          "
                        >
                          <img
                            src="${COMPANY_LOGO}"
                            alt="Xyphora Prime"
                            width="64"
                            style="
                              display:block;
                              width:64px;
                              max-width:64px;
                              height:auto;
                              border:0;
                            "
                          >
                        </td>
                      </tr>
                    </table>

                  </td>

                  <td>
                    <div style="
                      color:#ffffff;
                      font-size:18px;
                      font-weight:700;
                      letter-spacing:1px;
                    ">
                      XYPHORA PRIME
                    </div>

                    <div style="
                      color:#c4b5fd;
                      font-size:10px;
                      letter-spacing:3px;
                      margin-top:5px;
                    ">
                      PRIVATE LIMITED
                    </div>
                  </td>
                </tr>
              </table>

              <div style="
                border-top:1px solid #3b304c;
                margin:25px 0;
              "></div>

              <div style="
                color:#c4b5fd;
                font-size:10px;
                font-weight:700;
                letter-spacing:2px;
                margin-bottom:12px;
              ">
                WEBSITE ENQUIRY NOTIFICATION
              </div>

              <h1 style="
                margin:0 0 12px;
                color:#ffffff;
                font-size:30px;
                line-height:1.25;
                font-weight:700;
              ">
                New Project Enquiry
              </h1>

              <p style="
                margin:0;
                font-size:14px;
                line-height:1.8;
                color:#d8cde8;
              ">
                A potential client has submitted a
                project brief through your official
                company website.
              </p>

            </td>
          </tr>

          <!-- EMAIL CONTENT -->

          <tr>
            <td style="padding:28px;">

              <!-- SUBMISSION STATUS -->

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="
                  background-color:#f5f0ff;
                  border:1px solid #e8dcff;
                  border-radius:10px;
                "
              >
                <tr>
                  <td style="padding:16px;">

                    <div style="
                      font-size:13px;
                      font-weight:700;
                      color:#7041b8;
                    ">
                      New website submission
                    </div>

                    <div style="
                      font-size:12px;
                      color:#756785;
                      margin-top:6px;
                      line-height:1.6;
                    ">
                      ${escapeHtml(submittedAt)}
                      &middot; Sri Lanka Time
                    </div>

                  </td>
                </tr>
              </table>

              <!-- CLIENT INFORMATION -->

              <h2 style="
                margin:30px 0 10px;
                font-size:19px;
                color:#20182f;
              ">
                Client Information
              </h2>

              <div style="
                width:40px;
                height:3px;
                background-color:#8754df;
                margin-bottom:10px;
              "></div>

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                ${informationField(
                  'Full name',
                  body.name
                )}

                ${informationField(
                  'Company / Organisation',
                  project.company
                )}

                ${informationField(
                  'Email address',
                  body.email
                )}

                ${informationField(
                  'Phone number',
                  project.phone
                )}
              </table>

              <!-- PROJECT REQUIREMENTS -->

              <h2 style="
                margin:32px 0 10px;
                font-size:19px;
                color:#20182f;
              ">
                Project Requirements
              </h2>

              <div style="
                width:40px;
                height:3px;
                background-color:#8754df;
                margin-bottom:18px;
              "></div>

              <!-- SELECTED SERVICES -->

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="
                  background-color:#f7f4fc;
                  border-left:4px solid #8754df;
                  border-radius:8px;
                "
              >
                <tr>
                  <td style="padding:18px;">

                    <div style="
                      font-size:11px;
                      color:#81788f;
                      font-weight:700;
                      letter-spacing:1px;
                      margin-bottom:10px;
                    ">
                      REQUESTED SERVICES
                    </div>

                    <div style="
                      font-size:15px;
                      line-height:1.9;
                      font-weight:600;
                      color:#593398;
                    ">
                      ${formatText(project.services)}
                    </div>

                  </td>
                </tr>
              </table>

              <!-- BUDGET AND TIMELINE -->

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                ${informationField(
                  'Estimated budget',
                  project.budget
                )}

                ${informationField(
                  'Expected timeline',
                  project.timeline
                )}
              </table>

              <!-- PROJECT DESCRIPTION -->

              <h2 style="
                margin:32px 0 16px;
                font-size:19px;
                color:#20182f;
              ">
                Project Description
              </h2>

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="
                  background-color:#f8f7fb;
                  border:1px solid #ebe6f2;
                  border-radius:10px;
                "
              >
                <tr>
                  <td style="
                    padding:20px;
                    font-size:14px;
                    line-height:1.9;
                    color:#41374f;
                    word-break:break-word;
                  ">
                    ${formatText(project.description)}
                  </td>
                </tr>
              </table>

              <!-- CONTACT PERMISSION -->

              <p style="
                font-size:12px;
                color:#756785;
                line-height:1.7;
                margin:18px 0 0;
              ">
                Contact permission:
                <strong>
                  ${escapeHtml(project.consent)}
                </strong>
              </p>

              <!-- REPLY BUTTON -->

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="margin-top:28px;"
              >
                <tr>
                  <td
                    align="center"
                    bgcolor="#7041b8"
                    style="
                      background-color:#7041b8;
                      border-radius:9px;
                    "
                  >
                    <a
                      href="${replyUrl}"
                      style="
                        display:block;
                        padding:17px 24px;
                        font-size:15px;
                        font-weight:700;
                        color:#ffffff;
                        text-decoration:none;
                      "
                    >
                      Reply to Client &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="
                text-align:center;
                font-size:12px;
                color:#8a8196;
                line-height:1.7;
                margin:14px 0 0;
              ">
                You can also use your email application's
                Reply option to contact the client directly.
              </p>

            </td>
          </tr>

          <!-- COMPANY FOOTER -->

          <tr>
            <td
              align="center"
              style="
                background-color:#181126;
                padding:30px 20px;
              "
            >

              <div style="
                font-size:16px;
                font-weight:700;
                color:#ffffff;
                margin-bottom:8px;
              ">
                ${COMPANY_NAME}
              </div>

              <div style="
                font-size:12px;
                color:#bfb2d2;
                line-height:1.9;
              ">
                Jaffna, Sri Lanka
              </div>

              <div style="margin-top:12px;">

                <a
                  href="${COMPANY_WEBSITE}"
                  style="
                    color:#c4b5fd;
                    font-size:12px;
                    text-decoration:none;
                  "
                >
                  www.xyphoraprime.com
                </a>

                <span style="
                  color:#756785;
                  padding:0 6px;
                ">
                  |
                </span>

                <a
                  href="mailto:${COMPANY_EMAIL}"
                  style="
                    color:#c4b5fd;
                    font-size:12px;
                    text-decoration:none;
                  "
                >
                  ${COMPANY_EMAIL}
                </a>

              </div>

              <div style="
                border-top:1px solid #3b304c;
                margin:22px 0 16px;
              "></div>

              <div style="
                font-size:11px;
                color:#bfb2d2;
                line-height:1.8;
              ">
                This is an automated notification generated
                by the Xyphora Prime website contact system.
                <br>
                &copy; ${new Date().getFullYear()}
                ${COMPANY_NAME}. All rights reserved.
              </div>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
  `;
}

/* ==========================================================
   SEND CONTACT EMAIL THROUGH RESEND

   Existing function signature and return values preserved.
   ========================================================== */

export async function sendContactMail(
  config,
  body,
  fetcher = fetch
) {
  if (
    !config.RESEND_API_KEY ||
    !config.CONTACT_FROM_EMAIL
  ) {
    return 'not_configured';
  }

  try {
    const response = await fetcher(
      'https://api.resend.com/emails',
      {
        method: 'POST',

        headers: {
          Authorization:
            `Bearer ${config.RESEND_API_KEY}`,

          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          from: config.CONTACT_FROM_EMAIL,

          to: [COMPANY_EMAIL],

          reply_to: body.email,

          subject: 'New website project enquiry',

          html: createContactEmail(body),

          text: [
            'XYPHORA PRIME (PVT) LTD',
            'New Website Project Enquiry',
            '',
            `Name: ${body.name}`,
            `Email: ${body.email}`,
            '',
            body.message,
            '',
            `Website: ${COMPANY_WEBSITE}`,
            `Contact: ${COMPANY_EMAIL}`,
          ].join('\n'),
        }),

        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      console.warn(
        'Resend email request failed:',
        response.status
      );

      return 'failed';
    }

    return 'accepted';

  } catch {
    console.warn(
      'Contact email notification request failed.'
    );

    return 'failed';
  }
}
