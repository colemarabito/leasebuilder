import { LeaseData } from './types';
import { OHIO_STATUTORY_CLAUSES } from './ohio-clauses';

function formatDate(dateStr: string): string {
  if (!dateStr) return '_______________';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br>');
}

export function generateLeaseHTML(lease: LeaseData): string {
  const l = lease.landlord;
  const p = lease.property;
  const t = lease.tenant;
  const tm = lease.terms;
  const r = lease.rules;
  const u = lease.utilities;
  const o = lease.ohioDisclosures;
  const a = lease.additional;

  const tenantNames = t.tenants.filter(tn => tn.name.trim()).map(tn => tn.name.trim());
  const tenantNamesStr = tenantNames.length > 0 ? tenantNames.join(', ') : '_______________';
  const allOccupants = [
    ...tenantNames,
    ...t.occupants.filter(oc => oc.name.trim()).map(oc => oc.name.trim()),
  ];

  const propertyAddress = [
    p.address,
    p.unitNumber ? `Unit ${p.unitNumber}` : '',
    p.city,
    `${p.state} ${p.zip}`,
  ].filter(Boolean).join(', ');

  const landlordAddress = [l.address, l.city, `${l.state} ${l.zip}`].filter(Boolean).join(', ');

  const includedUtilities: string[] = [];
  const tenantUtilities: string[] = [];
  const utilityLabels: Record<string, string> = {
    electric: 'Electric',
    gas: 'Gas',
    waterSewer: 'Water/Sewer',
    trash: 'Trash',
    internet: 'Internet',
    cable: 'Cable',
  };
  for (const [key, label] of Object.entries(utilityLabels)) {
    if (u[key as keyof typeof u] === 'landlord') {
      includedUtilities.push(label);
    } else {
      tenantUtilities.push(label);
    }
  }

  let sectionNumber = 1;
  function sn(): number {
    return sectionNumber++;
  }

  const sections: string[] = [];

  // Header
  sections.push(`
    <div style="text-align:center;margin-bottom:30px;">
      <h1 style="font-size:24px;font-weight:bold;margin-bottom:4px;text-transform:uppercase;letter-spacing:2px;">
        Residential Lease Agreement
      </h1>
      <h2 style="font-size:16px;font-weight:normal;color:#555;margin-top:0;">
        State of Ohio
      </h2>
      <hr style="border:none;border-top:2px solid #333;margin:20px auto;width:80%;">
    </div>
  `);

  // Parties
  const partiesNum = sn();
  sections.push(`
    <div class="section">
      <h3>${partiesNum}. PARTIES</h3>
      <p>This Residential Lease Agreement ("Lease") is entered into on <strong>${formatDate(tm.startDate)}</strong>, by and between:</p>
      <p><strong>LANDLORD:</strong> ${escapeHtml(l.name)}<br>
      Address: ${escapeHtml(landlordAddress)}<br>
      Phone: ${escapeHtml(l.phone)}<br>
      Email: ${escapeHtml(l.email)}</p>
      <p><strong>TENANT(S):</strong> ${escapeHtml(tenantNamesStr)}</p>
      ${allOccupants.length > tenantNames.length ? `<p><strong>ADDITIONAL OCCUPANTS:</strong> ${escapeHtml(t.occupants.filter(oc => oc.name.trim()).map(oc => oc.name.trim()).join(', '))}</p>` : ''}
      <p>All tenants named above are jointly and severally liable for all obligations under this Lease.</p>
    </div>
  `);

  // Property
  const propNum = sn();
  sections.push(`
    <div class="section">
      <h3>${propNum}. PREMISES</h3>
      <p>The Landlord hereby leases to the Tenant(s) the following described premises ("Premises"):</p>
      <p><strong>Address:</strong> ${escapeHtml(propertyAddress)}<br>
      <strong>Type:</strong> ${p.propertyType.charAt(0).toUpperCase() + p.propertyType.slice(1)}<br>
      <strong>Bedrooms:</strong> ${p.bedrooms} | <strong>Bathrooms:</strong> ${p.bathrooms}</p>
      ${p.appliances.length > 0 ? `<p><strong>Included Appliances:</strong> ${p.appliances.join(', ')}</p>` : ''}
      ${p.parkingIncluded ? `<p><strong>Parking:</strong> ${p.parkingSpots} designated parking spot(s) included.</p>` : '<p><strong>Parking:</strong> Not included.</p>'}
      ${p.storageIncluded ? '<p><strong>Storage:</strong> Storage space is included.</p>' : ''}
    </div>
  `);

  // Lease Term
  const termNum = sn();
  let termText = '';
  if (tm.leaseType === 'fixed') {
    termText = `This Lease is for a <strong>fixed term</strong> beginning on <strong>${formatDate(tm.startDate)}</strong> and ending on <strong>${formatDate(tm.endDate)}</strong>. Upon expiration, this Lease shall terminate unless renewed in writing by both parties. If the Tenant remains in possession after the expiration of the term without a new agreement, the tenancy shall become a month-to-month tenancy under the same terms and conditions, terminable by either party with thirty (30) days' written notice.`;
  } else {
    termText = `This Lease is a <strong>month-to-month tenancy</strong> beginning on <strong>${formatDate(tm.startDate)}</strong>. Either party may terminate this Lease by providing at least thirty (30) days' written notice prior to the next rental due date, in accordance with Ohio Rev. Code &sect; 5321.17.`;
  }
  sections.push(`
    <div class="section">
      <h3>${termNum}. LEASE TERM</h3>
      <p>${termText}</p>
    </div>
  `);

  // Rent
  const rentNum = sn();
  sections.push(`
    <div class="section">
      <h3>${rentNum}. RENT</h3>
      <p>The Tenant agrees to pay the Landlord <strong>${formatCurrency(tm.monthlyRent)}</strong> per month as rent for the Premises.</p>
      <p>Rent is due on the <strong>${ordinal(tm.rentDueDay)}</strong> day of each month. A grace period of <strong>${tm.gracePeriodDays} day(s)</strong> is provided. If rent is not received by the end of the grace period, a late fee of <strong>${formatCurrency(tm.lateFeeAmount)}</strong> shall be assessed.</p>
      <p><strong>Accepted Payment Methods:</strong> ${tm.paymentMethods.length > 0 ? tm.paymentMethods.join(', ') : 'As agreed upon by both parties.'}</p>
      <p>Rent shall be payable to: <strong>${escapeHtml(l.name)}</strong></p>
    </div>
  `);

  // Security Deposit
  const depositNum = sn();
  sections.push(`
    <div class="section">
      <h3>${depositNum}. SECURITY DEPOSIT</h3>
      <p>Upon execution of this Lease, the Tenant shall pay a security deposit of <strong>${formatCurrency(tm.securityDeposit)}</strong>.</p>
      <p><strong>Deposit held at:</strong> ${escapeHtml(tm.depositLocation || 'To be disclosed by Landlord')}</p>
      <p>In accordance with Ohio Rev. Code &sect; 5321.16, the security deposit, less any lawful deductions, shall be returned to the Tenant within thirty (30) days after termination of the rental agreement and delivery of possession, provided the Tenant has furnished the Landlord with a forwarding address. The Landlord shall provide an itemized list of any deductions.</p>
      <p>If the security deposit exceeds Fifty Dollars ($50.00) or one month's rent, whichever is greater, and the tenancy is for six months or more, the excess shall bear interest at the rate of five percent (5%) per annum. Such interest shall accrue from the date the deposit is made and shall be paid to the Tenant annually and upon termination of the tenancy.</p>
    </div>
  `);

  // Utilities
  const utilNum = sn();
  sections.push(`
    <div class="section">
      <h3>${utilNum}. UTILITIES</h3>
      ${includedUtilities.length > 0 ? `<p><strong>Landlord pays (included in rent):</strong> ${includedUtilities.join(', ')}</p>` : ''}
      ${tenantUtilities.length > 0 ? `<p><strong>Tenant pays:</strong> ${tenantUtilities.join(', ')}</p>` : ''}
      <p>The Tenant shall be responsible for establishing accounts in the Tenant's name for all utilities designated as the Tenant's responsibility, and for the timely payment thereof.</p>
    </div>
  `);

  // Rules and Policies
  const rulesNum = sn();
  let petSection = '';
  if (r.petsAllowed) {
    petSection = `<p><strong>Pet Policy:</strong> Pets are permitted subject to the following conditions: a non-refundable pet deposit of <strong>${formatCurrency(r.petDeposit)}</strong>${r.monthlyPetRent > 0 ? ` and monthly pet rent of <strong>${formatCurrency(r.monthlyPetRent)}</strong>` : ''} is required.${r.petRestrictions ? ` Restrictions: ${escapeHtml(r.petRestrictions)}` : ''}</p>`;
  } else {
    petSection = '<p><strong>Pet Policy:</strong> No pets are permitted on the Premises without the prior written consent of the Landlord. This restriction does not apply to service animals or emotional support animals as required under federal and state fair housing laws.</p>';
  }

  sections.push(`
    <div class="section">
      <h3>${rulesNum}. RULES AND POLICIES</h3>
      ${petSection}
      <p><strong>Smoking:</strong> ${r.smokingAllowed ? 'Smoking is permitted in designated areas only.' : escapeHtml(r.smokingDetails || 'Smoking is prohibited on the Premises.')}</p>
      <p><strong>Guest Policy:</strong> ${escapeHtml(r.guestPolicy)}</p>
      <p><strong>Quiet Hours:</strong> Quiet hours are from ${r.quietHoursStart} to ${r.quietHoursEnd}. During quiet hours, Tenant and guests shall keep noise at a level that does not disturb other residents.</p>
      <p><strong>Maintenance:</strong> ${escapeHtml(r.maintenanceResponsibility)}</p>
      <p><strong>Lawn Care:</strong> ${r.lawnCare === 'landlord' ? 'Landlord' : 'Tenant'} is responsible for lawn maintenance.</p>
      <p><strong>Snow Removal:</strong> ${r.snowRemoval === 'landlord' ? 'Landlord' : 'Tenant'} is responsible for snow and ice removal from walkways and driveways.</p>
      <p><strong>Subletting:</strong> ${r.sublettingAllowed ? 'Subletting is permitted with prior written consent from the Landlord.' : 'Subletting or assignment of this Lease is not permitted without the prior written consent of the Landlord.'}</p>
    </div>
  `);

  // Ohio Statutory Clauses
  for (const clause of OHIO_STATUTORY_CLAUSES) {
    const num = sn();
    sections.push(`
      <div class="section">
        <h3>${num}. ${clause.title.toUpperCase()} (${clause.statute})</h3>
        <p>${escapeHtml(clause.text)}</p>
      </div>
    `);
  }

  // Lead Paint Disclosure
  const leadNum = sn();
  if (o.buildingPreYear1978) {
    sections.push(`
      <div class="section">
        <h3>${leadNum}. LEAD-BASED PAINT DISCLOSURE</h3>
        <p><strong>Housing was built before 1978.</strong> Federal law requires disclosure of known lead-based paint and/or lead-based paint hazards.</p>
        <p><strong>Landlord's Disclosure:</strong></p>
        ${o.leadPaintKnown
          ? `<p>(a) Landlord has knowledge of lead-based paint and/or lead-based paint hazards in the housing: ${escapeHtml(o.leadPaintDisclosure || 'See attached records.')}</p>`
          : '<p>(a) Landlord has no knowledge of lead-based paint and/or lead-based paint hazards in the housing.</p>'
        }
        <p>(b) Landlord has provided the Tenant with the EPA pamphlet "Protect Your Family From Lead in Your Home."</p>
        <p><strong>Tenant's Acknowledgment:</strong></p>
        <p>(c) Tenant has received the above disclosure and the EPA pamphlet.</p>
        <p>(d) Tenant has received a 10-day opportunity (or mutually agreed upon period) to conduct a risk assessment or inspection for the presence of lead-based paint and/or lead-based paint hazards.</p>
      </div>
    `);
  } else {
    sections.push(`
      <div class="section">
        <h3>${leadNum}. LEAD-BASED PAINT DISCLOSURE</h3>
        <p>The Premises were built in or after 1978. Lead-based paint disclosure is not required by federal law for this property.</p>
      </div>
    `);
  }

  // Carbon Monoxide
  const coNum = sn();
  sections.push(`
    <div class="section">
      <h3>${coNum}. CARBON MONOXIDE DETECTOR NOTICE</h3>
      <p>The Premises ${o.carbonMonoxideDetectors ? 'are' : 'are not'} equipped with carbon monoxide detector(s) in compliance with Ohio law. The Tenant shall not remove, disable, or tamper with any installed carbon monoxide detector. The Tenant shall promptly notify the Landlord if any detector is malfunctioning.</p>
    </div>
  `);

  // Mold Disclosure
  if (o.moldDisclosure) {
    const moldNum = sn();
    sections.push(`
      <div class="section">
        <h3>${moldNum}. MOLD DISCLOSURE</h3>
        <p>${escapeHtml(o.moldDisclosure)}</p>
        <p>Tenant shall promptly notify the Landlord of any water leaks, moisture accumulation, or mold growth in or about the Premises. Tenant agrees to maintain adequate ventilation and to take reasonable precautions to prevent mold growth.</p>
      </div>
    `);
  }

  // Emergency Contact
  const emergNum = sn();
  sections.push(`
    <div class="section">
      <h3>${emergNum}. EMERGENCY CONTACTS</h3>
      <p><strong>Landlord Emergency Contact:</strong> ${escapeHtml(l.emergencyContact || l.name)} &mdash; ${escapeHtml(l.emergencyPhone || l.phone)}</p>
      ${t.emergencyContact ? `<p><strong>Tenant Emergency Contact:</strong> ${escapeHtml(t.emergencyContact)} &mdash; ${escapeHtml(t.emergencyPhone)}</p>` : ''}
    </div>
  `);

  // Additional Terms
  if (a.customClauses.trim()) {
    const addNum = sn();
    sections.push(`
      <div class="section">
        <h3>${addNum}. ADDITIONAL TERMS AND CONDITIONS</h3>
        <p>${escapeHtml(a.customClauses)}</p>
      </div>
    `);
  }

  // Key Details
  if (a.keyDetails.trim()) {
    const keyNum = sn();
    sections.push(`
      <div class="section">
        <h3>${keyNum}. KEYS AND ACCESS</h3>
        <p>${escapeHtml(a.keyDetails)}</p>
      </div>
    `);
  }

  // Entire Agreement
  const entireNum = sn();
  sections.push(`
    <div class="section">
      <h3>${entireNum}. ENTIRE AGREEMENT</h3>
      <p>This Lease, together with any attached addenda, constitutes the entire agreement between the parties. No oral agreements or representations shall be binding unless incorporated into this Lease in writing. Any modifications to this Lease must be in writing and signed by both the Landlord and the Tenant(s).</p>
    </div>
  `);

  // Governing Law
  const govNum = sn();
  sections.push(`
    <div class="section">
      <h3>${govNum}. GOVERNING LAW</h3>
      <p>This Lease shall be governed by and construed in accordance with the laws of the State of Ohio, including the Ohio Landlord-Tenant Act (Ohio Rev. Code Chapter 5321).</p>
    </div>
  `);

  // Signatures
  const signatureLines = tenantNames.map(name => `
    <div style="margin-bottom:40px;">
      <p>___________________________________________&nbsp;&nbsp;&nbsp;&nbsp;_______________</p>
      <p><strong>${escapeHtml(name)}</strong>, Tenant&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Date</p>
    </div>
  `).join('');

  sections.push(`
    <div class="section" style="margin-top:50px;">
      <h3>SIGNATURES</h3>
      <p>IN WITNESS WHEREOF, the parties have executed this Lease as of the date first written above.</p>

      <div style="margin-top:40px;">
        <p>___________________________________________&nbsp;&nbsp;&nbsp;&nbsp;_______________</p>
        <p><strong>${escapeHtml(l.name || 'Landlord')}</strong>, Landlord&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Date</p>
      </div>

      <div style="margin-top:30px;">
        ${signatureLines || `
          <div style="margin-bottom:40px;">
            <p>___________________________________________&nbsp;&nbsp;&nbsp;&nbsp;_______________</p>
            <p>Tenant&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Date</p>
          </div>
        `}
      </div>
    </div>
  `);

  // Move-in Inspection Addendum
  if (a.moveInInspection) {
    sections.push(`
      <div class="section" style="page-break-before:always;margin-top:50px;">
        <div style="text-align:center;margin-bottom:20px;">
          <h2 style="font-size:20px;font-weight:bold;text-transform:uppercase;">Move-In / Move-Out Inspection Checklist</h2>
          <p>Property: ${escapeHtml(propertyAddress)}</p>
          <p>Tenant(s): ${escapeHtml(tenantNamesStr)}</p>
        </div>

        <table style="width:100%;border-collapse:collapse;margin:20px 0;">
          <thead>
            <tr>
              <th style="border:1px solid #333;padding:8px;text-align:left;background:#f0f0f0;width:25%;">Area / Item</th>
              <th style="border:1px solid #333;padding:8px;text-align:left;background:#f0f0f0;width:25%;">Move-In Condition</th>
              <th style="border:1px solid #333;padding:8px;text-align:left;background:#f0f0f0;width:25%;">Move-Out Condition</th>
              <th style="border:1px solid #333;padding:8px;text-align:left;background:#f0f0f0;width:25%;">Estimated Cost</th>
            </tr>
          </thead>
          <tbody>
            ${[
              'Living Room - Walls', 'Living Room - Flooring', 'Living Room - Windows',
              'Kitchen - Counters', 'Kitchen - Appliances', 'Kitchen - Cabinets', 'Kitchen - Sink/Faucet',
              'Bathroom - Toilet', 'Bathroom - Tub/Shower', 'Bathroom - Sink/Vanity', 'Bathroom - Mirror',
              'Bedroom 1 - Walls', 'Bedroom 1 - Flooring', 'Bedroom 1 - Closet',
              'Bedroom 2 - Walls', 'Bedroom 2 - Flooring', 'Bedroom 2 - Closet',
              'Doors - Interior', 'Doors - Exterior/Locks',
              'HVAC System', 'Water Heater', 'Smoke Detectors', 'CO Detectors',
              'Garage / Parking', 'Yard / Exterior',
              'Other', 'Other',
            ].map(item => `
              <tr>
                <td style="border:1px solid #333;padding:6px;">${item}</td>
                <td style="border:1px solid #333;padding:6px;">&nbsp;</td>
                <td style="border:1px solid #333;padding:6px;">&nbsp;</td>
                <td style="border:1px solid #333;padding:6px;">&nbsp;</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="margin-top:30px;">
          <p><strong>Move-In Date:</strong> _______________&nbsp;&nbsp;&nbsp;&nbsp;<strong>Move-Out Date:</strong> _______________</p>
        </div>

        <div style="margin-top:30px;">
          <p>___________________________________________&nbsp;&nbsp;&nbsp;&nbsp;_______________</p>
          <p>Landlord Signature&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Date</p>
        </div>

        <div style="margin-top:20px;">
          <p>___________________________________________&nbsp;&nbsp;&nbsp;&nbsp;_______________</p>
          <p>Tenant Signature&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Date</p>
        </div>
      </div>
    `);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Residential Lease Agreement - ${escapeHtml(propertyAddress)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      font-size: 12px;
      line-height: 1.6;
      color: #222;
      background: #fff;
      padding: 40px 60px;
      max-width: 850px;
      margin: 0 auto;
    }
    h3 {
      font-size: 13px;
      font-weight: bold;
      margin-bottom: 8px;
      margin-top: 0;
      text-transform: uppercase;
      border-bottom: 1px solid #ccc;
      padding-bottom: 4px;
    }
    .section {
      margin-bottom: 20px;
      page-break-inside: avoid;
    }
    .section p {
      margin-bottom: 8px;
    }
    table {
      font-size: 11px;
    }
    @media print {
      body {
        padding: 20px 40px;
        font-size: 11px;
      }
      .no-print { display: none !important; }
    }
    .print-button {
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4f46e5;
      color: white;
      border: none;
      padding: 12px 24px;
      font-size: 14px;
      border-radius: 8px;
      cursor: pointer;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    .print-button:hover { background: #4338ca; }
  </style>
</head>
<body>
  <button class="print-button no-print" onclick="window.print()">Print / Save as PDF</button>
  ${sections.join('\n')}
</body>
</html>`;
}
