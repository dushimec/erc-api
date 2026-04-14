/// <reference path="../types/images.d.ts" />

/**
 * React Certificate Component
 * This component is rendered on the server using react-dom/server renderToStaticMarkup
 * then converted to PDF using Puppeteer
 */

import React from "react";

// Path to church logo image - accessible via file:// protocol for Puppeteer
const CHURCH_LOGO_PATH = `file://${process.cwd()}/src/components/assets/REC.jpg`;

// Certificate Types (duplicated here to avoid import issues in SSR)
export enum CertificateType {
  BAPTISM = "BAPTISM",
  MARRIAGE = "MARRIAGE",
  MEMBERSHIP = "MEMBERSHIP",
  CONFIRMATION = "CONFIRMATION",
  ATTENDANCE = "ATTENDANCE",
}

// Brand Colors
const BRAND_RED = "#B91C1C";
const BRAND_WHITE = "#FFFFFF";

// Styles as a constant to be embedded in the HTML
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Great+Vibes&family=Lato:wght@300;400;700&display=swap');

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Lato', sans-serif;
    background: white;
    color: #1a1a1a;
  }

  .certificate-container {
    width: 794px;
    height: 1123px;
    position: relative;
    background: white;
    padding: 50px;
    display: flex;
    flex-direction: column;
  }

  /* Outer border - deep red */
  .certificate-border {
    position: absolute;
    top: 15px;
    left: 15px;
    right: 15px;
    bottom: 15px;
    border: 4px solid ${BRAND_RED};
    pointer-events: none;
  }

  /* Inner border - white */
  .certificate-border-inner {
    position: absolute;
    top: 23px;
    left: 23px;
    right: 23px;
    bottom: 23px;
    border: 1px solid ${BRAND_WHITE};
    pointer-events: none;
  }

  /* Corner decorations */
  .corner-decoration {
    position: absolute;
    width: 80px;
    height: 80px;
    border: 2px solid ${BRAND_RED};
  }

  .corner-tl { top: 20px; left: 20px; border-right: none; border-bottom: none; }
  .corner-tr { top: 20px; right: 20px; border-left: none; border-bottom: none; }
  .corner-bl { bottom: 20px; left: 20px; border-right: none; border-top: none; }
  .corner-br { bottom: 20px; right: 20px; border-left: none; border-top: none; }

  .header {
    text-align: center;
    padding: 25px 0;
    position: relative;
    z-index: 1;
  }

  .church-emblem {
    width: 90px;
    height: 90px;
    margin: 0 auto 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px solid ${BRAND_RED};
    border-radius: 50%;
    padding: 8px;
    background: white;
  }

  .church-emblem img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .church-name {
    font-family: 'Cinzel', serif;
    font-size: 26px;
    font-weight: 700;
    color: ${BRAND_RED};
    margin-bottom: 5px;
    letter-spacing: 1px;
  }

  .church-tagline {
    font-size: 11px;
    color: #666;
    font-style: italic;
    margin-bottom: 15px;
  }

  .divider {
    width: 250px;
    height: 2px;
    background: linear-gradient(90deg, transparent, ${BRAND_RED}, transparent);
    margin: 10px auto;
  }

  .certificate-title {
    font-family: 'Cinzel', serif;
    font-size: 32px;
    font-weight: 600;
    color: ${BRAND_RED};
    text-transform: uppercase;
    letter-spacing: 4px;
    margin-top: 15px;
  }

  .certificate-subtitle {
    font-family: 'Great Vibes', cursive;
    font-size: 22px;
    color: #4a5568;
    margin-top: 5px;
  }

  .certificate-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 30px 50px;
    position: relative;
    z-index: 1;
  }

  .recipient-label {
    font-size: 12px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 3px;
    margin-bottom: 8px;
  }

  .recipient-name {
    font-family: 'Cinzel', serif;
    font-size: 32px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 25px;
    text-align: center;
    border-bottom: 2px solid ${BRAND_RED};
    padding-bottom: 12px;
    min-width: 350px;
  }

  .certificate-text {
    font-size: 14px;
    color: #333;
    line-height: 1.9;
    text-align: center;
    max-width: 600px;
    margin-bottom: 20px;
  }

  .certificate-details {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 25px;
    margin: 20px 0;
  }

  .detail-item {
    text-align: center;
    min-width: 150px;
  }

  .detail-label {
    font-size: 10px;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }

  .detail-value {
    font-size: 13px;
    color: #1a1a1a;
    font-weight: 600;
    border-bottom: 1px solid #ddd;
    padding-bottom: 3px;
  }

  .certificate-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 25px 50px 35px;
    position: relative;
    z-index: 1;
  }

  .signature-block {
    text-align: center;
    width: 220px;
  }

  .signature-line {
    width: 100%;
    height: 2px;
    background: #1a1a1a;
    margin-bottom: 10px;
  }

  .signature-label {
    font-size: 11px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 2px;
  }

  .signature-name {
    font-family: 'Cinzel', serif;
    font-size: 15px;
    font-weight: 600;
    color: #1a1a1a;
    margin-top: 6px;
  }

  .signature-title {
    font-size: 10px;
    color: #888;
    font-style: italic;
  }

  .signature-image {
    height: 45px;
    margin-bottom: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .signature-image img {
    max-height: 45px;
    max-width: 140px;
  }

  /* Certificate Seal */
  .certificate-seal {
    width: 110px;
    height: 110px;
    position: absolute;
    right: 70px;
    bottom: 50px;
    opacity: 0.8;
  }

  .seal-circle {
    width: 100%;
    height: 100%;
    border: 3px solid ${BRAND_RED};
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(185, 28, 28, 0.05);
  }

  .seal-icon {
    font-size: 28px;
    color: ${BRAND_RED};
    margin-bottom: 2px;
  }

  .seal-text {
    font-family: 'Cinzel', serif;
    font-size: 9px;
    color: ${BRAND_RED};
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .seal-verified {
    position: absolute;
    bottom: 12px;
    font-size: 8px;
    color: #666;
    font-family: monospace;
  }

  /* Certificate Number */
  .certificate-number {
    position: absolute;
    top: 35px;
    right: 35px;
    font-size: 9px;
    color: #888;
    text-align: right;
  }

  .cert-number-label {
    display: block;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 2px;
  }

  .cert-number-value {
    font-family: monospace;
    font-weight: 600;
    color: #333;
  }

  /* Watermark - minimal cross */
  .watermark {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    opacity: 0.04;
    pointer-events: none;
    z-index: 0;
  }

  .watermark svg {
    width: 200px;
    height: 200px;
  }

  /* Baptism specific */
  .baptism-specific {
    text-align: center;
  }

  /* Marriage specific */
  .marriage-couple {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 30px;
    margin: 25px 0;
  }

  .spouse-name {
    font-family: 'Cinzel', serif;
    font-size: 24px;
    font-weight: 600;
    color: #1a1a1a;
  }

  .marriage-ampersand {
    font-family: 'Great Vibes', cursive;
    font-size: 36px;
    color: ${BRAND_RED};
  }

  /* Witnesses section */
  .witnesses-section {
    margin-top: 20px;
    padding-top: 15px;
    border-top: 1px dotted #ccc;
  }

  .witnesses-label {
    font-size: 10px;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 8px;
  }

  .witnesses-names {
    font-size: 12px;
    color: #4a5568;
  }

  @media print {
    .certificate-container {
      width: 100%;
      height: 100%;
    }
  }
`;

// Helper function to format date
const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Church Cross SVG Icon for watermark
const ChurchCrossWatermark: React.FC = () => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="45" fill="none" stroke="${BRAND_RED}" strokeWidth="1.5" />
    <path
      d="M50 20 L50 80 M25 35 L75 35"
      stroke="${BRAND_RED}"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="50" cy="25" r="4" fill="${BRAND_RED}" />
  </svg>
);

// Seal SVG Icon
const CertificateSeal: React.FC = () => (
  <div className="seal-circle">
    <div className="seal-icon">✝</div>
    <div className="seal-text">Official</div>
    <div className="seal-verified">Verified</div>
  </div>
);

// Props for the certificate component
interface CertificateProps {
  type: CertificateType;
  certificateNumber: string;
  churchName: string;
  churchAddress?: string;
  issuedDate: Date;
  recipientName?: string;
  pastorName: string;
  pastorTitle?: string;
  signatureUrl?: string;
  includeSeal?: boolean;
  // Baptism specific
  dateOfBirth?: Date;
  parentsNames?: string;
  godparentsNames?: string;
  baptismDate?: Date;
  officiatingMinister?: string;
  ceremonyLocation?: string;
  // Marriage specific
  groomName?: string;
  brideName?: string;
  marriageDate?: Date;
  marriageLocation?: string;
  witness1Name?: string;
  witness2Name?: string;
  // Membership specific
  membershipDate?: Date;
  membershipType?: string;
  // Approver info
  approverName?: string;
}

export const Certificate: React.FC<CertificateProps> = ({
  type,
  certificateNumber,
  churchName,
  churchAddress,
  issuedDate,
  recipientName,
  pastorName,
  pastorTitle = "Senior Pastor",
  signatureUrl,
  includeSeal = true,
  dateOfBirth,
  parentsNames,
  godparentsNames,
  baptismDate,
  officiatingMinister,
  ceremonyLocation,
  groomName,
  brideName,
  marriageDate,
  marriageLocation,
  witness1Name,
  witness2Name,
  membershipDate,
  membershipType,
  approverName,
}) => {
  const getCertificateTitle = (): string => {
    switch (type) {
      case CertificateType.BAPTISM:
        return "Certificate of Baptism";
      case CertificateType.MARRIAGE:
        return "Certificate of Marriage";
      case CertificateType.MEMBERSHIP:
        return "Certificate of Membership";
      case CertificateType.CONFIRMATION:
        return "Certificate of Confirmation";
      case CertificateType.ATTENDANCE:
        return "Certificate of Attendance";
      default:
        return "Certificate";
    }
  };

  const renderCertificateBody = () => {
    switch (type) {
      case CertificateType.BAPTISM:
        return (
          <div className="baptism-specific">
            <p className="certificate-text">
              This is to certify that the person named below was duly baptized according to the
              rites of the church on the date specified.
            </p>
            <div className="certificate-details">
              <div className="detail-item">
                <div className="detail-label">Date of Birth</div>
                <div className="detail-value">{dateOfBirth ? formatDate(dateOfBirth) : "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Parents</div>
                <div className="detail-value">{parentsNames || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Godparents</div>
                <div className="detail-value">{godparentsNames || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Baptism Date</div>
                <div className="detail-value">{baptismDate ? formatDate(baptismDate) : "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Location</div>
                <div className="detail-value">{ceremonyLocation || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Officiating Minister</div>
                <div className="detail-value">{officiatingMinister || "—"}</div>
              </div>
            </div>
          </div>
        );

      case CertificateType.MARRIAGE:
        return (
          <div>
            <p className="certificate-text">
              This is to certify that the couple named below were lawfully united in marriage
              according to the ordinances of the church.
            </p>
            <div className="marriage-couple">
              <span className="spouse-name">{groomName || "—"}</span>
              <span className="marriage-ampersand">&</span>
              <span className="spouse-name">{brideName || "—"}</span>
            </div>
            <div className="certificate-details">
              <div className="detail-item">
                <div className="detail-label">Marriage Date</div>
                <div className="detail-value">{marriageDate ? formatDate(marriageDate) : "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Location</div>
                <div className="detail-value">{marriageLocation || "—"}</div>
              </div>
            </div>
            {(witness1Name || witness2Name) && (
              <div className="witnesses-section">
                <div className="witnesses-label">Witnesses</div>
                <div className="witnesses-names">
                  {witness1Name && witness2Name
                    ? `${witness1Name} & ${witness2Name}`
                    : witness1Name || witness2Name || "—"}
                </div>
              </div>
            )}
          </div>
        );

      case CertificateType.MEMBERSHIP:
        return (
          <div>
            <p className="certificate-text">
              This is to certify that the person named below is a member in good standing
              of this church.
            </p>
            <div className="certificate-details">
              <div className="detail-item">
                <div className="detail-label">Membership Date</div>
                <div className="detail-value">{membershipDate ? formatDate(membershipDate) : "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Membership Type</div>
                <div className="detail-value">{membershipType || "Full Membership"}</div>
              </div>
            </div>
          </div>
        );

      case CertificateType.CONFIRMATION:
        return (
          <div>
            <p className="certificate-text">
              This is to certify that the person named below was confirmed according to the
              rites of the church.
            </p>
            <div className="certificate-details">
              <div className="detail-item">
                <div className="detail-label">Confirmation Date</div>
                <div className="detail-value">{issuedDate ? formatDate(issuedDate) : "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Location</div>
                <div className="detail-value">{churchAddress || "—"}</div>
              </div>
            </div>
          </div>
        );

      case CertificateType.ATTENDANCE:
        return (
          <div>
            <p className="certificate-text">
              This is to certify that the person named below has attended our church services
              as noted below.
            </p>
            <div className="certificate-details">
              <div className="detail-item">
                <div className="detail-label">Period</div>
                <div className="detail-value">{issuedDate ? formatDate(issuedDate) : "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Status</div>
                <div className="detail-value">Active Attendee</div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <title>{getCertificateTitle()}</title>
        <style dangerouslySetInnerHTML={{ __html: styles }} />
      </head>
      <body>
        <div className="certificate-container">
          {/* Watermark - minimal cross */}
          <div className="watermark">
            <ChurchCrossWatermark />
          </div>

          {/* Borders */}
          <div className="certificate-border"></div>
          <div className="certificate-border-inner"></div>

          {/* Corner decorations */}
          <div className="corner-decoration corner-tl"></div>
          <div className="corner-decoration corner-tr"></div>
          <div className="corner-decoration corner-bl"></div>
          <div className="corner-decoration corner-br"></div>

          {/* Certificate Number */}
          <div className="certificate-number">
            <span className="cert-number-label">Certificate No.</span>
            <span className="cert-number-value">{certificateNumber}</span>
          </div>

          {/* Header */}
          <div className="header">
            <div className="church-emblem">
              <img src={CHURCH_LOGO_PATH} alt="Church Logo" />
            </div>
            <div className="church-name">{churchName}</div>
            {churchAddress && <div className="church-tagline">{churchAddress}</div>}
            <div className="divider"></div>
            <div className="certificate-title">{getCertificateTitle()}</div>
          </div>

          {/* Body */}
          <div className="certificate-body">
            <div className="recipient-label">This is to certify that</div>
            <div className="recipient-name">
              {type === CertificateType.MARRIAGE
                ? `${groomName || ""} & ${brideName || ""}`
                : recipientName || "—"}
            </div>

            {renderCertificateBody()}
          </div>

          {/* Footer */}
          <div className="certificate-footer">
            <div className="signature-block">
              {signatureUrl ? (
                <div className="signature-image">
                  <img src={signatureUrl} alt="Signature" />
                </div>
              ) : null}
              <div className="signature-line"></div>
              <div className="signature-label">Issued by</div>
              <div className="signature-name">{approverName || pastorName}</div>
              <div className="signature-title">{pastorTitle}</div>
            </div>

            <div className="signature-block">
              <div className="signature-label">Date Issued</div>
              <div className="signature-name" style={{ marginTop: "15px" }}>
                {formatDate(issuedDate)}
              </div>
            </div>
          </div>

          {/* Seal */}
          {includeSeal && (
            <div className="certificate-seal">
              <CertificateSeal />
            </div>
          )}
        </div>
      </body>
    </html>
  );
};

export default Certificate;