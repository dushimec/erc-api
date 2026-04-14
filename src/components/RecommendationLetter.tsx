/// <reference path="../types/images.d.ts" />

/**
 * React Recommendation Letter Component
 * This component is rendered on the server using react-dom/server renderToStaticMarkup
 * then converted to PDF using Puppeteer
 */

import React from "react";

// Path to church logo image - accessible via file:// protocol for Puppeteer
const CHURCH_LOGO_PATH = `file://${process.cwd()}/src/components/assets/REC.jpg`;

// Recommendation Types
export enum RecommendationType {
  CELL = "CELL",
  CHURCH = "CHURCH",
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

  .letter-container {
    width: 794px;
    height: 1123px;
    position: relative;
    background: white;
    padding: 50px 55px;
    display: flex;
    flex-direction: column;
  }

  /* Outer border - deep red */
  .letter-border {
    position: absolute;
    top: 15px;
    left: 15px;
    right: 15px;
    bottom: 15px;
    border: 3px solid ${BRAND_RED};
    pointer-events: none;
  }

  /* Inner border - white */
  .letter-border-inner {
    position: absolute;
    top: 21px;
    left: 21px;
    right: 21px;
    bottom: 21px;
    border: 1px solid ${BRAND_WHITE};
    pointer-events: none;
  }

  .header {
    text-align: center;
    padding: 20px 0 25px;
    position: relative;
    z-index: 1;
  }

  .church-emblem {
    width: 80px;
    height: 80px;
    margin: 0 auto 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid ${BRAND_RED};
    border-radius: 50%;
    padding: 6px;
    background: white;
  }

  .church-emblem img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .church-name {
    font-family: 'Cinzel', serif;
    font-size: 22px;
    font-weight: 700;
    color: ${BRAND_RED};
    margin-bottom: 4px;
    letter-spacing: 1px;
  }

  .church-address {
    font-family: 'Lato', sans-serif;
    font-size: 11px;
    color: #666;
    margin-bottom: 12px;
  }

  .divider {
    width: 220px;
    height: 2px;
    background: linear-gradient(90deg, transparent, ${BRAND_RED}, transparent);
    margin: 12px auto;
  }

  .document-title {
    font-family: 'Cinzel', serif;
    font-size: 18px;
    font-weight: 600;
    color: ${BRAND_RED};
    margin-top: 12px;
    text-transform: uppercase;
    letter-spacing: 3px;
  }

  .document-number {
    font-size: 10px;
    color: #888;
    margin-top: 8px;
    font-family: 'Lato', sans-serif;
  }

  .letter-body {
    flex: 1;
    padding: 25px 35px;
    position: relative;
    z-index: 1;
  }

  .date-line {
    text-align: right;
    margin-bottom: 25px;
    font-size: 13px;
    color: #333;
  }

  .to-whom {
    font-size: 13px;
    color: #333;
    margin-bottom: 18px;
  }

  .salutation {
    font-size: 13px;
    color: #333;
    margin-bottom: 20px;
  }

  .content {
    font-size: 13px;
    line-height: 1.85;
    color: #333;
    text-align: justify;
    margin-bottom: 18px;
  }

  .content p {
    margin-bottom: 12px;
  }

  /* Member Info Box - styled with brand red accent */
  .member-info {
    background: #fafafa;
    padding: 18px 22px;
    border-left: 4px solid ${BRAND_RED};
    margin: 22px 0;
  }

  .member-info-row {
    display: flex;
    margin-bottom: 8px;
  }

  .member-info-row:last-child {
    margin-bottom: 0;
  }

  .member-info-label {
    font-weight: 600;
    color: ${BRAND_RED};
    width: 110px;
    flex-shrink: 0;
    font-size: 12px;
  }

  .member-info-value {
    color: #1a1a1a;
    font-size: 12px;
  }

  .closing {
    margin-top: 35px;
  }

  .signature-section {
    margin-top: 45px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 0 15px;
  }

  .signature-block {
    text-align: center;
  }

  .signature-line {
    width: 180px;
    border-top: 1.5px solid #1a1a1a;
    margin-bottom: 8px;
  }

  .signature-name {
    font-weight: 600;
    color: ${BRAND_RED};
    font-size: 13px;
    margin-bottom: 3px;
  }

  .signature-title {
    font-size: 11px;
    color: #666;
  }

  /* Official Seal */
  .seal {
    position: absolute;
    bottom: 55px;
    right: 70px;
    width: 90px;
    height: 90px;
    opacity: 0.7;
  }

  .seal svg {
    width: 100%;
    height: 100%;
  }

  /* Minimal cross watermark */
  .watermark {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    opacity: 0.03;
    pointer-events: none;
    white-space: nowrap;
    z-index: 0;
  }

  .watermark svg {
    width: 150px;
    height: 150px;
  }

  .footer {
    text-align: center;
    font-size: 9px;
    color: #999;
    padding: 12px 0;
    position: relative;
    z-index: 1;
  }
`;

// Props interface
interface RecommendationLetterProps {
  type: RecommendationType;
  recommendationNumber: string;
  issuedDate: Date;
  churchName?: string;
  churchAddress?: string;
  pastorName?: string;
  pastorTitle?: string;
  // Member information
  memberName: string;
  memberIdNumber: string;
  memberPhone?: string;
  memberEmail?: string;
  // Cell/Church recommendation details
  district?: string;
  sector?: string;
  churchCellName?: string;
  // Church recommendation specific
  recommendationType?: string; // YOUTH or OLD
  cellRecommendation?: string;
  youthRecommendation?: string;
  // Approver info
  approverName?: string;
}

export const RecommendationLetter: React.FC<RecommendationLetterProps> = ({
  type,
  recommendationNumber,
  issuedDate,
  churchName = "The Redeemed Christian Church of God",
  churchAddress = "Your Church Address",
  pastorName = "Pastor",
  pastorTitle = "Senior Pastor",
  memberName,
  memberIdNumber,
  memberPhone,
  memberEmail,
  district,
  sector,
  churchCellName,
  recommendationType,
  cellRecommendation,
  youthRecommendation,
  approverName,
}) => {
  // Format date
  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  // Get document title based on type
  const getDocumentTitle = (): string => {
    if (type === RecommendationType.CELL) {
      return "Cell Recommendation";
    }
    return recommendationType === "YOUTH" 
      ? "Youth Church Recommendation" 
      : "Church Recommendation";
  };

  // Get content based on type
  const getContent = (): string => {
    if (type === RecommendationType.CELL) {
      return `This is to certify that ${memberName}, bearing ID Number ${memberIdNumber}, is a bona fide member of our church and has been actively participating in our cell group activities. ${churchCellName ? `They currently belong to the ${churchCellName} cell.` : ""} ${district ? `Located in the ${district} district` : ""}${sector ? `, ${sector} sector.` : "."}`;
    }
    // Church recommendation
    if (recommendationType === "YOUTH") {
      return `This is to certify that ${memberName}, bearing ID Number ${memberIdNumber}, is an active member of our youth ministry. They have demonstrated good character and behavior during their time with us. This recommendation is issued at their request for ${youthRecommendation || "youth program"} purposes.`;
    }
    // Old church recommendation
    return `This is to certify that ${memberName}, bearing ID Number ${memberIdNumber}, is a member in good standing of our church. They have been faithful in attendance and active in church activities. This letter is issued at their request for ${cellRecommendation || "transfer"} purposes.`;
  };

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <title>{getDocumentTitle()}</title>
        <style dangerouslySetInnerHTML={{ __html: styles }} />
      </head>
      <body>
        <div className="letter-container">
          {/* Watermark - minimal cross */}
          <div className="watermark">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="45" fill="none" stroke="${BRAND_RED}" strokeWidth="1.5" />
              <path
                d="M50 20 L50 80 M25 35 L75 35"
                stroke="${BRAND_RED}"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="50" cy="25" r="3" fill="${BRAND_RED}" />
            </svg>
          </div>

          {/* Borders */}
          <div className="letter-border"></div>
          <div className="letter-border-inner"></div>

          {/* Header */}
          <div className="header">
            <div className="church-emblem">
              <img src={CHURCH_LOGO_PATH} alt="Church Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div className="church-name">{churchName}</div>
            <div className="church-address">{churchAddress}</div>
            <div className="divider"></div>
            <div className="document-title">{getDocumentTitle()}</div>
            <div className="document-number">Ref: {recommendationNumber}</div>
          </div>

          {/* Body */}
          <div className="letter-body">
            <div className="date-line">
              Date: {formatDate(issuedDate)}
            </div>

            <div className="to-whom">
              To Whom It May Concern,
            </div>

            <div className="salutation">
              Dear Sir/Madam,
            </div>

            <div className="content">
              <p>{getContent()}</p>
            </div>

            {/* Member Info Box */}
            <div className="member-info">
              <div className="member-info-row">
                <span className="member-info-label">Name:</span>
                <span className="member-info-value">{memberName}</span>
              </div>
              <div className="member-info-row">
                <span className="member-info-label">ID Number:</span>
                <span className="member-info-value">{memberIdNumber}</span>
              </div>
              {memberPhone && (
                <div className="member-info-row">
                  <span className="member-info-label">Phone:</span>
                  <span className="member-info-value">{memberPhone}</span>
                </div>
              )}
              {memberEmail && (
                <div className="member-info-row">
                  <span className="member-info-label">Email:</span>
                  <span className="member-info-value">{memberEmail}</span>
                </div>
              )}
              {district && (
                <div className="member-info-row">
                  <span className="member-info-label">District:</span>
                  <span className="member-info-value">{district}</span>
                </div>
              )}
              {sector && (
                <div className="member-info-row">
                  <span className="member-info-label">Sector:</span>
                  <span className="member-info-value">{sector}</span>
                </div>
              )}
              {churchCellName && (
                <div className="member-info-row">
                  <span className="member-info-label">Cell:</span>
                  <span className="member-info-value">{churchCellName}</span>
                </div>
              )}
            </div>

            <div className="content">
              <p>We kindly request your favorable consideration of the above-named individual.</p>
            </div>

            {/* Closing */}
            <div className="closing">
              <p>Thank you for your cooperation.</p>
              <p>Yours faithfully,</p>
            </div>

            {/* Signatures */}
            <div className="signature-section">
              <div className="signature-block">
                <div className="signature-line"></div>
                <div className="signature-name">{approverName || pastorName}</div>
                <div className="signature-title">{pastorTitle}</div>
              </div>
            </div>

            {/* Official Seal */}
            <div className="seal">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="48" stroke="${BRAND_RED}" strokeWidth="2" />
                <circle cx="50" cy="50" r="40" stroke="${BRAND_RED}" strokeWidth="1" />
                <path d="M50 20 L50 80 M30 35 L70 65 M70 35 L30 65" stroke="${BRAND_RED}" strokeWidth="2" />
              </svg>
            </div>

            {/* Footer */}
            <div className="footer">
              This is an official document issued by {churchName}. Please verify authenticity by contacting the church.
            </div>
          </div>
        </div>
      </body>
    </html>
  );
};

export default RecommendationLetter;