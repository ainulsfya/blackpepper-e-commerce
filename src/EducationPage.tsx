type EducationPageProps = {
  onBack: () => void;
  onExploreCatalogue: () => void;
};

const FALLBACK_IMAGE = "/images/black-pepper-spice-transparent.png";

// Put your image file in public/images/education/ and set the path below,
// e.g. "/images/education/raw-material-sourcing.jpg"
const RAW_MATERIAL_IMAGE = "/images/education/raw-material-sourcing.jpg";

export default function EducationPage({
  onBack,
  onExploreCatalogue,
}: EducationPageProps) {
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

        <p className="eyebrow">Botanical Knowledge · Kuala Nerang, Kedah</p>
        <h1
          style={{
            fontFamily: "serif",
            fontSize: "clamp(2rem, 4vw, 3.2rem)",
            lineHeight: 1.15,
            color: "#123524",
            margin: "8px 0 16px",
          }}
        >
          Understanding the Vine, Leaves &amp; <br />
          <em>Black Peppercorns (Piper nigrum)</em>
        </h1>
        <p
          style={{
            maxWidth: "700px",
            fontSize: "15.5px",
            lineHeight: 1.7,
            color: "#4a4236",
          }}
        >
          Every Piperine product starts with careful botanical selection from black pepper cultivated
          in Kuala Nerang, Kedah. Explore major pepper vine varieties, leaf characteristics, and how
          fresh peppercorns transform after drying.
        </p>

        {/* SECTION 1: TYPES OF BLACK PEPPER VINES */}
        <div style={{ marginTop: "48px" }}>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#b87a24",
            }}
          >
            01 · Black Pepper Vine Varieties
          </span>
          <h2
            style={{
              fontFamily: "serif",
              fontSize: "26px",
              color: "#123524",
              margin: "6px 0 20px",
            }}
          >
            Key Pepper Plant Cultivars
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "20px",
            }}
          >
            {[
              {
                title: "Kuching Cultivar (Piper nigrum var. Kuching)",
                tag: "Primary Commercial Vine",
                image:
                  "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80",
                alt: "Aromatic pepper berries and spice harvest",
                desc: "A perennial climbing vine well-suited to tropical conditions in Kedah. Produces dense spikes rich in natural piperine alkaloid and warm aromatic oils.",
              },
              {
                title: "Semonggok Aman Cultivar",
                tag: "High Yield & Vigorous",
                image:
                  "https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=900&q=80",
                alt: "Fresh green botanical leaves and spice berries",
                desc: "Known for uniform, fuller berries with strong volatile oil content, making it well-suited for essential oil extraction and body scrub formulations.",
              },
              {
                title: "Semonggok Emas Cultivar",
                tag: "Uniform Ripening",
                image:
                  "https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=900&q=80",
                alt: "Whole dried black peppercorns close-up",
                desc: "Features abundant lateral fruiting branches (plagiotropic shoots) with consistent berry maturity across spikes for dependable small-batch processing.",
              },
            ].map((tree) => (
              <article
                key={tree.title}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5dccb",
                  borderRadius: "16px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <img
                  src={tree.image}
                  alt={tree.alt}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  style={{
                    width: "100%",
                    height: "190px",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div style={{ padding: "22px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "11px",
                      fontWeight: 700,
                      backgroundColor: "#eef5ed",
                      color: "#2d5a27",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      marginBottom: "10px",
                    }}
                  >
                    {tree.tag}
                  </span>
                  <h3 style={{ fontSize: "17px", color: "#123524", margin: "0 0 10px" }}>
                    {tree.title}
                  </h3>
                  <p style={{ fontSize: "14px", lineHeight: 1.65, color: "#554c3e", margin: 0 }}>
                    {tree.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* SECTION 2: TYPES & CHARACTERISTICS OF PEPPER LEAVES */}
        <div style={{ marginTop: "56px" }}>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#b87a24",
            }}
          >
            02 · Leaf Types &amp; Characteristics
          </span>
          <h2
            style={{
              fontFamily: "serif",
              fontSize: "26px",
              color: "#123524",
              margin: "6px 0 20px",
            }}
          >
            Mature Lateral Leaves vs. Young Shoots
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "20px",
            }}
          >
            <div
              style={{
                backgroundColor: "#123524",
                color: "#f7f3e8",
                borderRadius: "16px",
                overflow: "hidden",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=900&q=80"
                alt="Lush green tropical leaves"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                style={{
                  width: "100%",
                  height: "190px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <div style={{ padding: "24px" }}>
                <h3 style={{ color: "#d49b35", margin: "0 0 10px", fontSize: "19px" }}>
                  Mature Lateral Leaves (Plagiotropic)
                </h3>
                <ul
                  style={{
                    paddingLeft: "18px",
                    lineHeight: 1.75,
                    fontSize: "14px",
                    margin: 0,
                  }}
                >
                  <li>
                    <strong>Shape &amp; Texture:</strong> Ovate to heart-shaped leaves with a
                    smooth, glossy dark-green surface and leathery feel.
                  </li>
                  <li>
                    <strong>Venation:</strong> Typically 5 to 7 prominent veins running along the
                    blade.
                  </li>
                  <li>
                    <strong>Piperine Use:</strong> Selected and dried for <em>Herbal Tea</em> and{" "}
                    <em>Botanical Soft Soap</em> for a clean, calming herbal profile.
                  </li>
                </ul>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e5dccb",
                borderRadius: "16px",
                overflow: "hidden",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80"
                alt="Fresh young green plant shoots"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                style={{
                  width: "100%",
                  height: "190px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <div style={{ padding: "24px" }}>
                <h3 style={{ color: "#2d5a27", margin: "0 0 10px", fontSize: "19px" }}>
                  Young Shoots &amp; Main Stem Leaves (Orthotropic)
                </h3>
                <ul
                  style={{
                    paddingLeft: "18px",
                    lineHeight: 1.75,
                    fontSize: "14px",
                    color: "#4a4236",
                    margin: 0,
                  }}
                >
                  <li>
                    <strong>Shape &amp; Colour:</strong> Lighter yellowish-green, softer in
                    texture, and more tender than mature canopy leaves.
                  </li>
                  <li>
                    <strong>Vine Growth:</strong> Supports vigorous vertical climbing and node
                    development along support posts.
                  </li>
                  <li>
                    <strong>Aroma Character:</strong> Offers a lighter, fresher botanical note when
                    paired with other plant extracts.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: PEPPERCORNS BEFORE VS AFTER DRYING */}
        <div style={{ marginTop: "56px" }}>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#b87a24",
            }}
          >
            03 · Berry Transformation
          </span>
          <h2
            style={{
              fontFamily: "serif",
              fontSize: "26px",
              color: "#123524",
              margin: "6px 0 20px",
            }}
          >
            Peppercorns: Before vs. After Drying
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "24px",
            }}
          >
            {/* BEFORE DRYING */}
            <div
              style={{
                backgroundColor: "#eef5ed",
                border: "1.5px solid #2d5a27",
                borderRadius: "18px",
                overflow: "hidden",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=900&q=80"
                alt="Fresh green peppercorns before drying"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <div style={{ padding: "24px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "12px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#2d5a27",
                      color: "#fff",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "4px 12px",
                      borderRadius: "999px",
                    }}
                  >
                    BEFORE DRYING
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#2d5a27" }}>
                    Fresh Green Berries
                  </span>
                </div>

                <h3 style={{ fontSize: "20px", color: "#123524", margin: "0 0 12px" }}>
                  Fresh Green Peppercorns
                </h3>
                <ul
                  style={{
                    paddingLeft: "18px",
                    lineHeight: 1.75,
                    fontSize: "14px",
                    color: "#2c362a",
                    margin: 0,
                  }}
                >
                  <li>
                    <strong>Appearance:</strong> Bright green, smooth, plump round berries clustered
                    along the vine spike.
                  </li>
                  <li>
                    <strong>Moisture Level:</strong> High moisture content (~65%–75%), requiring
                    prompt post-harvest handling.
                  </li>
                  <li>
                    <strong>Flavour &amp; Aroma:</strong> Crisp, bright, and herbaceous with a
                    milder, juicier warmth.
                  </li>
                </ul>
              </div>
            </div>

            {/* AFTER DRYING */}
            <div
              style={{
                backgroundColor: "#1f241d",
                color: "#f7f3e8",
                border: "1.5px solid #d49b35",
                borderRadius: "18px",
                overflow: "hidden",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=900&q=80"
                alt="Dried black peppercorns after drying"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <div style={{ padding: "24px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "12px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#d49b35",
                      color: "#123524",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "4px 12px",
                      borderRadius: "999px",
                    }}
                  >
                    AFTER DRYING
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#d49b35" }}>
                    Dried Black Peppercorns
                  </span>
                </div>

                <h3 style={{ fontSize: "20px", color: "#ffffff", margin: "0 0 12px" }}>
                  Dried Black Peppercorns
                </h3>
                <ul
                  style={{
                    paddingLeft: "18px",
                    lineHeight: 1.75,
                    fontSize: "14px",
                    color: "#e8e2d5",
                    margin: 0,
                  }}
                >
                  <li>
                    <strong>Appearance:</strong> Wrinkled outer skin that darkens to deep brown or
                    jet black during drying.
                  </li>
                  <li>
                    <strong>Moisture Level:</strong> Low moisture (below ~10%–12%), allowing stable
                    storage without synthetic preservatives.
                  </li>
                  <li>
                    <strong>Concentrated Piperine:</strong> Deeper, sharper warming profile ideal for{" "}
                    <em>Pepper Honey, Essential Oil, Body Scrub</em> &amp; <em>Massage Oil</em>.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: WHERE WE GET OUR RAW MATERIAL */}
        <div style={{ marginTop: "56px" }}>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#b87a24",
            }}
          >
            04 · Raw Material Sourcing
          </span>
          <h2
            style={{
              fontFamily: "serif",
              fontSize: "26px",
              color: "#123524",
              margin: "6px 0 20px",
            }}
          >
            Where We Source Our Raw Materials
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "24px",
              alignItems: "center",
              backgroundColor: "#ffffff",
              border: "1px solid #e5dccb",
              borderRadius: "18px",
              padding: "24px",
            }}
          >
            <div
              style={{
                width: "100%",
                minHeight: "260px",
                borderRadius: "14px",
                backgroundColor: "#ece4d4",
                border: "1px solid #e5dccb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <img
                src={RAW_MATERIAL_IMAGE || FALLBACK_IMAGE}
                alt="Raw black pepper materials sourced in Kuala Nerang, Kedah"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                style={{
                  width: "100%",
                  height: "280px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>

            <div>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "11px",
                  fontWeight: 700,
                  backgroundColor: "#eef5ed",
                  color: "#2d5a27",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  marginBottom: "10px",
                }}
              >
                Kuala Nerang, Kedah
              </span>
              <h3 style={{ fontFamily: "serif", fontSize: "22px", color: "#123524", margin: "0 0 12px" }}>
                Direct Local Harvest &amp; Ingredient Selection
              </h3>
              <p style={{ fontSize: "14.5px", lineHeight: 1.7, color: "#4a4236", margin: "0 0 12px" }}>
                Our raw black pepper berries and leaves are sourced directly from cultivation sites in{" "}
                <strong>Kuala Nerang, Kedah</strong>. Sourcing locally allows us to inspect harvest
                quality closely and select fresh green berries, mature leaves, and dried
                peppercorns tailored to each product family.
              </p>
              <p style={{ fontSize: "13.5px", lineHeight: 1.65, color: "#6d6252", margin: 0 }}>
                Carefully selected harvests ensure consistent aroma, freshness, and botanical
                character across every batch.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div
          style={{
            marginTop: "48px",
            backgroundColor: "#123524",
            color: "#f7f3e8",
            borderRadius: "18px",
            padding: "32px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "20px",
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 6px", fontFamily: "serif", fontSize: "22px" }}>
              Explore Formulations Crafted from Kuala Nerang Pepper
            </h3>
            <p style={{ margin: 0, fontSize: "14px", opacity: 0.85 }}>
              See how pepper leaves and dried peppercorns are used across 10 everyday Piperine
              products.
            </p>
          </div>
          <button type="button" className="primary-btn" onClick={onExploreCatalogue}>
            Explore Catalogue →
          </button>
        </div>
      </div>
    </section>
  );
}