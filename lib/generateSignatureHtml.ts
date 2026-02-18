export interface Employee {
  id?: string;
  name: string;
  position: string;
  photo_url?: string;
  signature_url?: string;
  linkedin_url?: string;
  contact_block?: string;
  links?: { label: string; url: string }[];
  motto?: string;
  template?: 'A' | 'B';
  photo_shape?: 'circle' | 'original';
}

export function generateSignatureHtml(employee: Employee | null | undefined): string {
  if (!employee) return '';

  const {
    name = 'Dr. Christian Fillinger',
    position = 'CEO CAPPTOO GROUP',
    photo_url = '',
    signature_url = '',
    linkedin_url = '',
    contact_block = '+41 44 911 50 00\nChurerstrasse 92i, CH - 8808 Pfäffikon\nSwitzerland🇨🇭',
    links = [],
    motto = 'Screver AI Informs Decisions.\nCapptoo Drives Actions.',
    template = 'A',
    photo_shape = 'circle',
  } = employee;

  // Common Data Processing
  const contactLines = contact_block.split('\n').map(line => line.trim()).filter(Boolean);

  const linkedinButtonHtml = linkedin_url ? `
    <table cellpadding="0" cellspacing="0" border="0" style="margin-top: 8px; margin-bottom: 8px;">
        <tr>
            <td style="background-color: #516DFF; border-radius: 2px; padding: 2px 6px;">
                <a href="${linkedin_url}" style="color: #ffffff; text-decoration: none !important; font-weight: bold; font-family: Arial, sans-serif; font-size: 11px; display: block; line-height: 16px;">
                    LinkedIn
                </a>
            </td>
        </tr>
    </table>
  ` : '';

  const signatureHtml = signature_url ? `
    <div style="margin-top: 10px; margin-bottom: 10px;">
        <img src="${signature_url}" alt="Signature" width="100" style="width: 100px; display: block; max-width: 100px; height: auto;">
    </div>
  ` : '';

  // Helper to minify HTML
  const minify = (html: string) => html.replace(/>\s+</g, '><').trim();

  // --- TEMPLATE A (Single Column) ---
  if (template === 'A') {
    const linksHtml = links
      .map(
        (link) =>
          `<a href="${link.url}" style="color: #516dff; text-decoration: none !important; font-family: Arial, sans-serif;">${link.label}</a>`
      )
      .join(
        '<span style="color: #1e1e1e; margin: 0 4px; font-family: Arial, sans-serif;">&#9656;</span>'
      );

    return minify(`
    <table cellpadding="0" cellspacing="0" border="0" style="font-family: Arial, sans-serif; font-size: 11px; color: #212936; line-height: 1.45;">
      <tr>
        <td style="vertical-align: top;">
          
          <!-- Photo -->
          <div style="margin-bottom: 12px;">
          ${photo_url
        ? (photo_shape === 'circle'
          ? `<img src="${photo_url}" alt="${name}" width="70" height="70" style="width: 70px; height: 70px; display: block; max-width: 70px; border-radius: 50%; object-fit: cover;">`
          : `<img src="${photo_url}" alt="${name}" width="70" style="width: 70px; display: block; max-width: 70px; height: auto;">`)
        : `<div style="width: 70px; height: 70px; background-color: #eee; border-radius: ${photo_shape === 'circle' ? '50%' : '0'};"></div>`
      }
          </div>

          <!-- Name -->
          <div style="font-family: Arial, sans-serif; font-weight: bold; font-size: 16px; color: #212936; line-height: 1.2; margin-bottom: 2px;">
            ${name}
          </div>
          
          <!-- Position -->
          <div style="font-family: Arial, sans-serif; font-weight: bold; font-size: 8px; color: #3b43ca; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 12px;">
            ${position}
          </div>

          <!-- Contact Info -->
          <div style="font-family: Arial, sans-serif; font-size: 11px; color: #5b6573; margin-bottom: 10px; line-height: 1.45;">
            ${contactLines.map(line => `<div>${line}</div>`).join('')}
          </div>

          <!-- LinkedIn Button -->
          ${linkedinButtonHtml}

          <!-- Signature Image -->
          ${signatureHtml}

          <!-- Links -->
          ${linksHtml
        ? `<div style="font-family: Arial, sans-serif; font-size: 11px; margin-bottom: 10px; line-height: 1.45;">
                  ${linksHtml}
                </div>`
        : ''
      }
          
          <!-- Motto -->
          ${motto
        ? `<div style="font-family: Arial, sans-serif; font-weight: bold; font-size: 11px; color: #000000; margin-top: 10px;">
                  ${motto.replace(/\n/g, '<br>')}
                </div>`
        : ''
      }

        </td>
      </tr>
    </table>`);
  }

  // --- TEMPLATE B (Figma Design) ---
  if (template === 'B') {
    const linksHtml = links
      .map(
        (link) =>
          `<td style="padding-right: 5px;">
               <table cellpadding="0" cellspacing="0" border="0" style="background-color: #dfedff; border-radius: 4px;">
                 <tr>
                   <td style="padding: 2px 6px;">
                     <a href="${link.url}" style="color: #516dff; text-decoration: none; font-family: Arial, sans-serif; font-size: 11px;">${link.label}</a>
                   </td>
                 </tr>
               </table>
             </td>`
      )
      .join('');

    return minify(`
    <table cellpadding="0" cellspacing="0" border="0" style="font-family: Arial, sans-serif; font-size: 11px; color: #212936; line-height: 1.45;">
      <!-- Row 1: Photo and Header -->
      <tr>
        <td style="vertical-align: middle; padding-right: 20px; width: 70px;">
           ${photo_url
        ? (photo_shape === 'circle'
          ? `<img src="${photo_url}" alt="${name}" width="70" height="70" style="width: 70px; height: 70px; display: block; max-width: 70px; border-radius: 50%; object-fit: cover;">`
          : `<img src="${photo_url}" alt="${name}" width="70" style="width: 70px; display: block; max-width: 70px; height: auto;">`)
        : `<div style="width: 70px; height: 70px; background-color: #eee; border-radius: ${photo_shape === 'circle' ? '50%' : '0'};"></div>`
      }
        </td>
        <td style="vertical-align: middle;">
           <!-- Name -->
           <div style="font-family: Arial, sans-serif; font-weight: bold; font-size: 16px; color: #212936; line-height: 1.2; margin-bottom: 2px;">
             ${name}
           </div>
           <!-- Position -->
           <div style="font-family: Arial, sans-serif; font-weight: bold; font-size: 8px; color: #3b43ca; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 8px;">
             ${position}
           </div>
           <!-- LinkedIn -->
           ${linkedinButtonHtml}
        </td>
      </tr>
      
      <!-- Row 2: Contact Info -->
      <tr>
        <td colspan="2" style="padding-top: 15px;">
           <div style="font-family: Arial, sans-serif; font-size: 11px; color: #5b6573; line-height: 1.45;">
            ${contactLines.map(line => `<div>${line}</div>`).join('')}
           </div>
        </td>
      </tr>

      <!-- Row 3: Signature -->
       <tr>
        <td colspan="2">
           ${signatureHtml}
        </td>
      </tr>

      <!-- Row 4: Links -->
       <tr>
        <td colspan="2" style="padding-top: 10px;">
           <table cellpadding="0" cellspacing="0" border="0">
             <tr>
               ${linksHtml}
             </tr>
           </table>
        </td>
      </tr>

      <!-- Row 5: Motto -->
       <tr>
        <td colspan="2" style="padding-top: 15px;">
           ${motto
        ? `<div style="font-family: Arial, sans-serif; font-weight: bold; font-size: 11px; color: #000000;">
                  ${motto.replace(/\n/g, '<br>')}
                </div>`
        : ''
      }
        </td>
      </tr>
    </table>`);
  }

  return '';
}
