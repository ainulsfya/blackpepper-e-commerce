type CompanyProfilePageProps = {
  onBack: () => void;
  onExploreCatalogue: () => void;
  onContact: () => void;
};

type TeamMemberSlot = {
  name: string;
  role: string;
  photo: string; // Replace "" with your image path, e.g. "/images/team/member-1.jpg"
};

// Add your team member names, roles, and image paths here
const teamMembers: TeamMemberSlot[] = [
  { name: "Ainul Sofiya", role: "=Project Manager", photo: "images/ainul-formal.jpeg" },
  { name: "Alya Yasmien", role: "Marketing Manager", photo: "images/alya-formal.jpeg" },
  { name: "Fatin Sahira", role: "HR Manager", photo: "images/formal-fatin.jpeg" },
  { name: "Nor Hidayah", role: "IT Manager", photo: "images/formal-dayah.jpg" },
];

export default function CompanyProfilePage({
  onBack,
  onExploreCatalogue,
  onContact,
}: CompanyProfilePageProps) {
  return (
    <section
      style={{
        backgroundColor: "#f8f4ec",
        color: "#1f241d",
        padding: "110px 24px 72px",
        minHeight: "100vh",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: "transparent",
            border: "1px solid #2d5a27",
            color: "#2d5a27",
            padding: "8px 16px",
            borderRadius: "999px",
            fontWeight: 600,
            fontSize: "13px",
            cursor: "pointer",
            marginBottom: "24px",
          }}
        >
          ← Back to Home
        </button>

        {/* Corporate Header Banner */}
        <div
          style={{
            backgroundColor: "#123524",
            color: "#f7f3e8",
            borderRadius: "20px",
            padding: "40px 32px",
            border: "1px solid rgba(212, 155, 53, 0.35)",
          }}
        >
          <p
            style={{
              fontSize: "12px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#d49b35",
              margin: "0 0 10px",
            }}
          >
            Company Profile · CO Profile
          </p>
          <h1
            style={{
              fontFamily: "serif",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              margin: "0 0 14px",
              lineHeight: 1.15,
            }}
          >
            PIPERINE BOTANICAL WELLNESS
          </h1>
          <p
            style={{
              fontSize: "15px",
              maxWidth: "720px",
              lineHeight: 1.7,
              opacity: 0.92,
              margin: 0,
            }}
          >
            <strong>Tagline:</strong> Precision Healing Through Piperine.
            <br />
            Based in <strong>Kuala Nerang, Kedah, Malaysia</strong>, Piperine creates value-added
            products from local black pepper for everyday nourishment, personal care, wellness, and
            personal safety.
          </p>
        </div>

        {/* Team / Member Photo Layout */}
        <div style={{ marginTop: "32px" }}>
          <h2
            style={{
              fontFamily: "serif",
              fontSize: "24px",
              color: "#123524",
              margin: "0 0 16px",
            }}
          >
            Our Team
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "20px",
            }}
          >
            {teamMembers.map((member, idx) => (
              <div
                key={`${member.name}-${idx}`}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5dccb",
                  borderRadius: "16px",
                  overflow: "hidden",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "230px",
                    backgroundColor: "#ece4d4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#6d6252",
                        padding: "0 12px",
                      }}
                    >
                      Add Member Photo ({idx + 1})
                    </span>
                  )}
                </div>

                <div style={{ padding: "16px" }}>
                  <strong style={{ display: "block", fontSize: "15px", color: "#123524" }}>
                    {member.name}
                  </strong>
                  <span style={{ fontSize: "13px", color: "#6d6252" }}>{member.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vision & Mission */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
            marginTop: "28px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e5dccb",
              borderRadius: "16px",
              padding: "26px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#b87a24" }}>OUR VISION</span>
            <h2
              style={{
                fontFamily: "serif",
                fontSize: "22px",
                color: "#123524",
                margin: "6px 0 10px",
              }}
            >
              Botanical Black Pepper Innovation from Malaysia
            </h2>
            <p style={{ fontSize: "14px", lineHeight: 1.7, color: "#4a4236", margin: 0 }}>
              To position Kuala Nerang black pepper as a trusted botanical ingredient across daily
              wellness and lifestyle essentials.
            </p>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e5dccb",
              borderRadius: "16px",
              padding: "26px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 700, color: "#b87a24" }}>OUR MISSION</span>
            <h2
              style={{
                fontFamily: "serif",
                fontSize: "22px",
                color: "#123524",
                margin: "6px 0 10px",
              }}
            >
              Small-Batch Quality &amp; Local Sourcing
            </h2>
            <p style={{ fontSize: "14px", lineHeight: 1.7, color: "#4a4236", margin: 0 }}>
              To craft thoughtful products in controlled batches while supporting local black pepper
              sourcing in Kedah.
            </p>
          </div>
        </div>

        {/* Corporate Details */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5dccb",
            borderRadius: "16px",
            padding: "28px",
            marginTop: "28px",
          }}
        >
          <h2
            style={{
              fontFamily: "serif",
              fontSize: "24px",
              color: "#123524",
              margin: "0 0 18px",
            }}
          >
            Corporate Overview
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "18px",
              fontSize: "14px",
            }}
          >
            <div>
              <span style={{ color: "#7a7060", display: "block", fontSize: "12px" }}>
                Brand Name
              </span>
              <strong>Piperine (Piperine World)</strong>
            </div>
            <div>
              <span style={{ color: "#7a7060", display: "block", fontSize: "12px" }}>
                Origin &amp; Operations
              </span>
              <strong>Kuala Nerang, 06300 Kedah, Malaysia</strong>
            </div>
            <div>
              <span style={{ color: "#7a7060", display: "block", fontSize: "12px" }}>
                Product Divisions
              </span>
              <strong>F&amp;B, Personal Care, Healthcare &amp; Safety</strong>
            </div>
            <div>
              <span style={{ color: "#7a7060", display: "block", fontSize: "12px" }}>
                Contact
              </span>
              <strong>hellopiperine@gmail.com · +60 11-2742 6615</strong>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div style={{ marginTop: "36px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button type="button" className="primary-btn" onClick={onExploreCatalogue}>
            View Product Catalogue →
          </button>
          <button
            type="button"
            onClick={onContact}
            style={{
              padding: "12px 22px",
              borderRadius: "999px",
              border: "1.5px solid #123524",
              backgroundColor: "transparent",
              color: "#123524",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Contact Us
          </button>
        </div>
      </div>
    </section>
  );
}