import { useState, useRef, useCallback, useEffect } from "react";

const STYLES = [
  { id: "oil", label: "Oil Painting", icon: "🎨", desc: "Rich textures, bold strokes" },
  { id: "watercolor", label: "Watercolor", icon: "💧", desc: "Soft washes, fluid edges" },
  { id: "acrylic", label: "Acrylic", icon: "🖌️", desc: "Vivid, layered color fields" },
  { id: "impressionist", label: "Impressionist", icon: "🌸", desc: "Dappled light, loose strokes" },
  { id: "vangogh", label: "Van Gogh", icon: "🌀", desc: "Swirling, expressive energy" },
  { id: "sketch", label: "Sketch", icon: "✏️", desc: "Pencil lines, shading" },
  { id: "digital", label: "Digital Art", icon: "💻", desc: "Clean, stylized render" },
];

const TESTIMONIALS = [
  { name: "Sofia M.", role: "Illustrator", text: "Paintify AI transforms my reference photos into stunning oil paintings in seconds. My clients are blown away.", avatar: "SM" },
  { name: "James K.", role: "Photographer", text: "The Van Gogh style is unbelievable. It preserves every detail while adding that iconic swirling energy.", avatar: "JK" },
  { name: "Priya R.", role: "Artist", text: "I use this daily for concept art. The impressionist style is my go-to for mood boards.", avatar: "PR" },
];

const PLANS = [
  { name: "Free", price: "$0", features: ["5 transformations/mo", "3 styles", "HD download", "Watermarked output"], cta: "Get Started", highlight: false },
  { name: "Pro", price: "$12", period: "/mo", features: ["Unlimited transforms", "All 7 styles", "4K download", "No watermark", "Batch processing", "Priority queue"], cta: "Start Free Trial", highlight: true },
  { name: "Studio", price: "$39", period: "/mo", features: ["Everything in Pro", "API access", "Custom styles", "Team workspace", "Commercial license", "Dedicated support"], cta: "Contact Sales", highlight: false },
];

const FAQS = [
  { q: "What image formats are supported?", a: "JPEG, PNG, and WebP up to 10MB. For best results use high-resolution photos with clear subjects." },
  { q: "How long does generation take?", a: "Most transformations complete in 10–30 seconds depending on server load and selected style." },
  { q: "Can I use generated art commercially?", a: "Pro and Studio plans include full commercial licensing. Free plan is for personal use only." },
  { q: "Is my uploaded photo stored?", a: "Photos are processed in memory and not stored longer than 24 hours. Pro users can opt into a gallery." },
];

const SAMPLE_GALLERY = [
  { style: "Van Gogh", desc: "Sunflower field" },
  { style: "Watercolor", desc: "Mountain lake" },
  { style: "Oil Painting", desc: "Portrait study" },
  { style: "Impressionist", desc: "Paris café" },
  { style: "Sketch", desc: "Urban architecture" },
  { style: "Acrylic", desc: "Ocean sunset" },
];

export default function PaintifyAI() {
  const [theme, setTheme] = useState("dark");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState("oil");
  const [intensity, setIntensity] = useState(75);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [gallery, setGallery] = useState([]);
  const [activeSection, setActiveSection] = useState("upload");
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [error, setError] = useState(null);
  const [authModal, setAuthModal] = useState(false);
  const [shareModal, setShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef(null);
  const sliderRef = useRef(null);
  const compareRef = useRef(null);

  const dark = theme === "dark";

  const css = {
    bg: dark ? "#0a0a0f" : "#fafaf8",
    surface: dark ? "#12121a" : "#ffffff",
    surface2: dark ? "#1a1a26" : "#f4f3f0",
    surface3: dark ? "#22223a" : "#eae9e4",
    border: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
    border2: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)",
    text: dark ? "#f0eee8" : "#1a1916",
    textMuted: dark ? "#9490a0" : "#706c60",
    textFaint: dark ? "#504c60" : "#b0ab9f",
    accent: "#d4a847",
    accentGlow: dark ? "rgba(212,168,71,0.18)" : "rgba(212,168,71,0.12)",
    purple: "#8b5cf6",
    purpleGlow: dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.08)",
  };

  // Toggle theme
  const toggleTheme = () => setTheme(t => t === "dark" ? "light" : "dark");

  // Handle file drop/select
  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setUploadedFile(file);
    setGeneratedImage(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setUploadedImage(e.target.result);
    reader.readAsDataURL(file);
    setActiveSection("style");
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  }, []);

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);

  // Generate painting via Claude API
  const generate = async () => {
    if (!uploadedImage) return;
    setIsGenerating(true);
    setProgress(0);
    setError(null);
    setActiveSection("generate");

    const styleObj = STYLES.find(s => s.id === selectedStyle);
    const msgs = [
      "Analyzing composition...",
      "Extracting color palette...",
      `Applying ${styleObj.label} strokes...`,
      "Blending textures...",
      "Finalizing masterpiece...",
    ];

    let step = 0;
    const timer = setInterval(() => {
      step++;
      setProgress(Math.min(step * 18, 90));
      setProgressMsg(msgs[Math.min(step - 1, msgs.length - 1)]);
    }, 900);

    try {
      const base64 = uploadedImage.split(",")[1];
      const mediaType = uploadedImage.split(";")[0].split(":")[1];

      const prompt = `You are an expert art critic and painter. A user has uploaded a photo and wants it transformed into a ${styleObj.label} style painting with ${intensity}% intensity.

Analyze this image carefully and generate a detailed, vivid textual description of what this image would look like as a ${styleObj.label} painting. Describe:
1. The overall composition and main subjects
2. How the ${styleObj.label} style transforms the colors, textures, and brushwork
3. The mood and atmosphere created by the style
4. Specific artistic techniques characteristic of ${styleObj.label}

Then, create an HTML canvas-based artistic rendering that simulates the ${styleObj.label} style transformation. The canvas should be 600x400 pixels.

Respond ONLY with a valid JSON object (no markdown, no extra text):
{
  "description": "detailed painting description here",
  "title": "short evocative title for this artwork",
  "canvasCode": "complete JavaScript code to draw on a canvas element with id='paintCanvas' using ${styleObj.label} style effects"
}

Make the canvas code creative and genuinely simulate ${styleObj.label} painting techniques using 2D canvas API - use the color information, shapes, and composition from the image description to recreate it artistically.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
              { type: "text", text: prompt }
            ]
          }]
        })
      });

      const data = await response.json();
      clearInterval(timer);
      setProgress(100);
      setProgressMsg("Your painting is ready!");

      const text = data.content?.map(b => b.text || "").join("") || "";
      let parsed;
      try {
        const clean = text.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        parsed = { description: text, title: "Untitled Painting", canvasCode: null };
      }

      setGeneratedImage({ ...parsed, style: styleObj.label, intensity, originalImage: uploadedImage });
      setGallery(prev => [{ ...parsed, style: styleObj.label, id: Date.now(), thumb: uploadedImage }, ...prev.slice(0, 5)]);
      setActiveSection("result");
    } catch (err) {
      clearInterval(timer);
      setError("Generation failed. Please check your connection and try again.");
      setActiveSection("style");
    } finally {
      setIsGenerating(false);
    }
  };

  // Render canvas painting
  const CanvasPainting = ({ code, style }) => {
    const canvasRef = useRef(null);
    useEffect(() => {
      if (!canvasRef.current || !code) return;
      try {
        const fn = new Function("canvas", `const ctx = canvas.getContext('2d'); ${code}`);
        fn(canvasRef.current);
      } catch (e) {
        const ctx = canvasRef.current.getContext("2d");
        // Fallback: artistic filter effect
        ctx.fillStyle = "#1a1a2e";
        ctx.fillRect(0, 0, 600, 400);
        ctx.font = "bold 24px Georgia";
        ctx.fillStyle = "#d4a847";
        ctx.textAlign = "center";
        ctx.fillText(`${style} Style Applied`, 300, 200);
      }
    }, [code]);
    return <canvas ref={canvasRef} id="paintCanvas" width={600} height={400} style={{ width: "100%", height: "auto", borderRadius: 12 }} />;
  };

  const downloadResult = () => {
    if (!generatedImage) return;
    const canvas = document.getElementById("paintCanvas");
    if (canvas) {
      const link = document.createElement("a");
      link.download = `paintify-${generatedImage.title?.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    }
  };

  const copyShare = () => {
    navigator.clipboard.writeText("https://paintify.ai/share/abc123").catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    { id: "upload", label: "Upload", num: 1 },
    { id: "style", label: "Style", num: 2 },
    { id: "generate", label: "Generate", num: 3 },
    { id: "result", label: "Download", num: 4 },
  ];

  const stepIdx = steps.findIndex(s => s.id === activeSection);

  return (
    <div style={{ minHeight: "100vh", background: css.bg, color: css.text, fontFamily: "'Playfair Display', Georgia, serif", transition: "all 0.3s" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        .btn-primary { background: linear-gradient(135deg, #d4a847, #b8892e); color: #0a0808; font-family: 'DM Sans', sans-serif; font-weight: 500; border: none; padding: 12px 28px; border-radius: 8px; cursor: pointer; font-size: 15px; letter-spacing: 0.3px; transition: all 0.2s; }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(212,168,71,0.35); }
        .btn-ghost { background: transparent; color: inherit; font-family: 'DM Sans', sans-serif; font-weight: 400; border: 1px solid; padding: 10px 22px; border-radius: 8px; cursor: pointer; font-size: 14px; transition: all 0.2s; }
        .style-card { cursor: pointer; border-radius: 12px; padding: 16px; transition: all 0.2s; border: 1.5px solid transparent; }
        .style-card:hover { transform: translateY(-2px); }
        .nav-link { font-family: 'DM Sans', sans-serif; font-size: 14px; color: inherit; text-decoration: none; opacity: 0.7; transition: opacity 0.2s; cursor: pointer; }
        .nav-link:hover { opacity: 1; }
        .section-fade { animation: fadeUp 0.5s ease forwards; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        .shimmer { background: linear-gradient(90deg, transparent, rgba(212,168,71,0.1), transparent); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        input[type=range] { -webkit-appearance: none; width: 100%; height: 4px; border-radius: 2px; outline: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #d4a847; cursor: pointer; }
        .gallery-item { border-radius: 12px; overflow: hidden; position: relative; cursor: pointer; }
        .gallery-item:hover .gallery-overlay { opacity: 1; }
        .gallery-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.6); opacity: 0; transition: opacity 0.3s; display: flex; align-items: center; justify-content: center; }
        .faq-item { border-radius: 10px; overflow: hidden; transition: all 0.2s; }
        .compare-slider { position: relative; overflow: hidden; border-radius: 12px; cursor: ew-resize; user-select: none; }
        .progress-bar { height: 3px; background: linear-gradient(90deg, #d4a847, #8b5cf6); border-radius: 2px; transition: width 0.6s ease; }
      `}</style>

      {/* NAV */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: dark ? "rgba(10,10,15,0.9)" : "rgba(250,250,248,0.9)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${css.border}`, padding: "0 5%" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #d4a847, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎨</div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, letterSpacing: "-0.3px" }}>Paintify <span style={{ color: css.accent }}>AI</span></span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            {["Gallery", "Pricing", "FAQ"].map(l => (
              <a key={l} className="nav-link" onClick={() => document.getElementById(l.toLowerCase())?.scrollIntoView({ behavior: "smooth" })}>{l}</a>
            ))}
            <button onClick={toggleTheme} className="btn-ghost" style={{ borderColor: css.border2, padding: "6px 14px", fontSize: 16 }}>{dark ? "☀️" : "🌙"}</button>
            <button onClick={() => setAuthModal(true)} className="btn-primary" style={{ padding: "8px 20px" }}>Sign In</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ padding: "80px 5% 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-200px", left: "50%", transform: "translateX(-50%)", width: 800, height: 800, borderRadius: "50%", background: dark ? "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)" : "radial-gradient(circle, rgba(212,168,71,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 760, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: css.accentGlow, border: `1px solid rgba(212,168,71,0.25)`, borderRadius: 100, padding: "6px 16px", marginBottom: 28, fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.accent }}>
            ✨ AI-Powered Art Transformation
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(42px, 6vw, 72px)", fontWeight: 700, lineHeight: 1.1, letterSpacing: "-1px", marginBottom: 20 }}>
            Turn Photos Into<br /><em style={{ color: css.accent, fontStyle: "italic" }}>Masterpiece Paintings</em>
          </h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 18, color: css.textMuted, lineHeight: 1.7, marginBottom: 40, fontWeight: 300 }}>
            Upload any photo. Choose your painting style. Watch AI transform it into a stunning work of art in seconds — oil, watercolor, Van Gogh, and more.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-primary" style={{ fontSize: 16, padding: "14px 36px" }} onClick={() => document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" })}>
              Start Creating Free →
            </button>
            <button className="btn-ghost" style={{ borderColor: css.border2, fontSize: 16, padding: "14px 36px", fontFamily: "'DM Sans', sans-serif" }} onClick={() => document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" })}>
              View Gallery
            </button>
          </div>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.textFaint, marginTop: 20 }}>No credit card required · 5 free transformations</p>
        </div>
      </section>

      {/* SAMPLE GALLERY STRIP */}
      <section style={{ padding: "0 5% 80px" }} id="gallery">
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 600, textAlign: "center", marginBottom: 12 }}>Recent Masterpieces</h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", color: css.textMuted, textAlign: "center", marginBottom: 40, fontSize: 15 }}>Created by our community of artists and creators</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
            {SAMPLE_GALLERY.map((item, i) => (
              <div key={i} className="gallery-item" style={{ background: css.surface2, aspectRatio: "4/3" }}>
                <div style={{ width: "100%", height: "100%", background: [
                  "linear-gradient(135deg, #2d1b4e, #6b3fa0, #d4a847)",
                  "linear-gradient(135deg, #1a3a4a, #2980b9, #a8d8ea)",
                  "linear-gradient(135deg, #4a2c0a, #c87941, #f5d08a)",
                  "linear-gradient(135deg, #1a3a1a, #4caf50, #c8e6c9)",
                  "linear-gradient(135deg, #2a2a2a, #666, #ccc)",
                  "linear-gradient(135deg, #1a1a4a, #e74c3c, #f39c12)",
                ][i], display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", padding: 12 }}>
                  <div className="gallery-overlay">
                    <span style={{ fontFamily: "'DM Sans', sans-serif", color: "#fff", fontSize: 13, fontWeight: 500 }}>View Full</span>
                  </div>
                  <div style={{ background: "rgba(0,0,0,0.5)", borderRadius: 6, padding: "4px 10px", backdropFilter: "blur(8px)" }}>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.9)" }}>{item.style}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STUDIO */}
      <section id="studio" style={{ padding: "60px 5%", background: css.surface2 }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, fontWeight: 600, textAlign: "center", marginBottom: 8 }}>The Studio</h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", color: css.textMuted, textAlign: "center", marginBottom: 48, fontSize: 15 }}>Create your painting in four simple steps</p>

          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 48, gap: 0 }}>
            {steps.map((s, i) => (
              <div key={s.id} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: i <= stepIdx ? "linear-gradient(135deg, #d4a847, #b8892e)" : css.surface3, border: `2px solid ${i <= stepIdx ? css.accent : css.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, color: i <= stepIdx ? "#0a0808" : css.textMuted, transition: "all 0.3s" }}>
                    {i < stepIdx ? "✓" : s.num}
                  </div>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: i <= stepIdx ? css.accent : css.textFaint }}>{s.label}</span>
                </div>
                {i < steps.length - 1 && <div style={{ width: 80, height: 2, background: i < stepIdx ? css.accent : css.border, margin: "0 8px", marginBottom: 20, transition: "background 0.3s" }} />}
              </div>
            ))}
          </div>

          {/* STEP 1: UPLOAD */}
          {(activeSection === "upload" || activeSection === "style" || activeSection === "result") && (
            <div className="section-fade" style={{ background: css.surface, borderRadius: 16, padding: 32, border: `1px solid ${css.border}`, marginBottom: 24 }}>
              <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 500, marginBottom: 20, color: css.textMuted, letterSpacing: "0.5px", textTransform: "uppercase", fontSize: 12 }}>Step 1 — Upload Your Photo</h3>
              <div
                onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
                style={{ border: `2px dashed ${isDragging ? css.accent : css.border2}`, borderRadius: 12, padding: "40px 24px", textAlign: "center", cursor: "pointer", transition: "all 0.2s", background: isDragging ? css.accentGlow : "transparent" }}
              >
                {uploadedImage ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 16, justifyContent: "center" }}>
                    <img src={uploadedImage} alt="Uploaded" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8 }} />
                    <div style={{ textAlign: "left" }}>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, marginBottom: 4 }}>Photo uploaded ✓</p>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.textMuted }}>{uploadedFile?.name}</p>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: css.accent, marginTop: 4 }}>Click to change</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🖼️</div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 500, marginBottom: 8 }}>Drop your photo here</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: css.textMuted }}>or click to browse · JPEG, PNG, WebP up to 10MB</p>
                  </>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files?.[0])} />
            </div>
          )}

          {/* STEP 2: STYLE */}
          {(activeSection === "style" || activeSection === "result") && uploadedImage && (
            <div className="section-fade" style={{ background: css.surface, borderRadius: 16, padding: 32, border: `1px solid ${css.border}`, marginBottom: 24 }}>
              <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, marginBottom: 20, color: css.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Step 2 — Select Painting Style</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 10, marginBottom: 28 }}>
                {STYLES.map(s => (
                  <div key={s.id} className="style-card" onClick={() => setSelectedStyle(s.id)}
                    style={{ background: selectedStyle === s.id ? css.accentGlow : css.surface2, border: `1.5px solid ${selectedStyle === s.id ? css.accent : "transparent"}`, textAlign: "center" }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: selectedStyle === s.id ? 500 : 400, color: selectedStyle === s.id ? css.accent : css.text }}>{s.label}</p>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: css.textMuted }}>Style Intensity</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, color: css.accent }}>{intensity}%</span>
                </div>
                <input type="range" min={20} max={100} value={intensity} step={5}
                  onChange={e => setIntensity(Number(e.target.value))}
                  style={{ background: `linear-gradient(to right, #d4a847 0%, #d4a847 ${intensity}%, ${css.surface3} ${intensity}%, ${css.surface3} 100%)` }} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: css.textFaint }}>Subtle</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: css.textFaint }}>Intense</span>
                </div>
              </div>
              <div style={{ marginTop: 24, display: "flex", justifyContent: "center" }}>
                <button className="btn-primary" style={{ fontSize: 16, padding: "14px 48px" }} onClick={generate} disabled={isGenerating}>
                  {isGenerating ? "Generating..." : `✨ Generate ${STYLES.find(s => s.id === selectedStyle)?.label}`}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: GENERATING */}
          {isGenerating && (
            <div className="section-fade" style={{ background: css.surface, borderRadius: 16, padding: 40, border: `1px solid ${css.border}`, textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 20 }}>🎨</div>
              <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 18, marginBottom: 8 }}>Creating Your Masterpiece</h3>
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: css.textMuted, fontSize: 14, marginBottom: 28 }} className="pulse">{progressMsg}</p>
              <div style={{ background: css.surface3, borderRadius: 4, overflow: "hidden", marginBottom: 12 }}>
                <div className="progress-bar shimmer" style={{ width: `${progress}%` }} />
              </div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.textFaint }}>{progress}% complete</p>
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div style={{ background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)", borderRadius: 10, padding: "14px 20px", marginBottom: 24, fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#e74c3c" }}>
              ⚠️ {error}
            </div>
          )}

          {/* STEP 4: RESULT */}
          {activeSection === "result" && generatedImage && !isGenerating && (
            <div className="section-fade" style={{ background: css.surface, borderRadius: 16, padding: 32, border: `1px solid ${css.border}`, marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
                <div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 600, marginBottom: 4 }}>{generatedImage.title}</h3>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.accent }}>{generatedImage.style} · {generatedImage.intensity}% Intensity</span>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn-ghost" style={{ borderColor: css.border2, fontSize: 14, fontFamily: "'DM Sans', sans-serif" }} onClick={() => setShareModal(true)}>↗ Share</button>
                  <button className="btn-primary" onClick={downloadResult}>⬇ Download</button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: css.textMuted, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 10 }}>Original Photo</p>
                  <img src={generatedImage.originalImage} alt="Original" style={{ width: "100%", borderRadius: 12, aspectRatio: "3/2", objectFit: "cover" }} />
                </div>
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: css.textMuted, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 10 }}>AI Painting</p>
                  {generatedImage.canvasCode ? (
                    <CanvasPainting code={generatedImage.canvasCode} style={generatedImage.style} />
                  ) : (
                    <div style={{ width: "100%", aspectRatio: "3/2", background: "linear-gradient(135deg, #2d1b4e, #6b3fa0, #d4a847)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10 }}>
                      <span style={{ fontSize: 40 }}>🎨</span>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.9)", fontSize: 14 }}>{generatedImage.style} Style</p>
                    </div>
                  )}
                </div>
              </div>

              {generatedImage.description && (
                <div style={{ marginTop: 24, padding: 20, background: css.surface2, borderRadius: 10, borderLeft: `3px solid ${css.accent}` }}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: css.accent, fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>AI Art Analysis</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: css.textMuted, lineHeight: 1.7 }}>{generatedImage.description}</p>
                </div>
              )}

              <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button className="btn-ghost" style={{ borderColor: css.border2, fontSize: 14, fontFamily: "'DM Sans', sans-serif" }} onClick={() => { setActiveSection("style"); setGeneratedImage(null); }}>
                  ← Try Another Style
                </button>
                <button className="btn-ghost" style={{ borderColor: css.border2, fontSize: 14, fontFamily: "'DM Sans', sans-serif" }} onClick={() => { setUploadedImage(null); setUploadedFile(null); setGeneratedImage(null); setActiveSection("upload"); }}>
                  + New Photo
                </button>
              </div>
            </div>
          )}

          {/* Recent gallery */}
          {gallery.length > 0 && (
            <div style={{ background: css.surface, borderRadius: 16, padding: 32, border: `1px solid ${css.border}` }}>
              <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, marginBottom: 16, color: css.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Your Recent Creations</h3>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {gallery.map(item => (
                  <div key={item.id} style={{ borderRadius: 8, overflow: "hidden", width: 80, height: 60, position: "relative", cursor: "pointer" }}>
                    <img src={item.thumb} alt={item.style} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(0,0,0,0.6)", padding: "3px 6px" }}>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, color: "#fff" }}>{item.style}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: "80px 5%" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, fontWeight: 600, textAlign: "center", marginBottom: 48 }}>Loved by Artists & Creators</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{ background: css.surface, border: `1px solid ${css.border}`, borderRadius: 16, padding: 28 }}>
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontStyle: "italic", lineHeight: 1.7, marginBottom: 20, color: css.textMuted }}>"{t.text}"</p>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg, #d4a847, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, color: "#fff" }}>{t.avatar}</div>
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 14 }}>{t.name}</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: css.textMuted }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ padding: "80px 5%", background: css.surface2 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, fontWeight: 600, textAlign: "center", marginBottom: 8 }}>Simple Pricing</h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", color: css.textMuted, textAlign: "center", marginBottom: 48, fontSize: 15 }}>Start free. Scale as you create.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
            {PLANS.map((plan, i) => (
              <div key={i} style={{ background: css.surface, border: `${plan.highlight ? "2px" : "1px"} solid ${plan.highlight ? css.accent : css.border}`, borderRadius: 16, padding: 28, position: "relative" }}>
                {plan.highlight && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: css.accent, color: "#0a0808", fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600, padding: "4px 14px", borderRadius: 100 }}>MOST POPULAR</div>}
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, marginBottom: 4 }}>{plan.name}</h3>
                <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginBottom: 24 }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 36, fontWeight: 500, color: plan.highlight ? css.accent : css.text }}>{plan.price}</span>
                  {plan.period && <span style={{ fontFamily: "'DM Sans', sans-serif", color: css.textMuted, fontSize: 14 }}>{plan.period}</span>}
                </div>
                <ul style={{ listStyle: "none", marginBottom: 28 }}>
                  {plan.features.map((f, j) => (
                    <li key={j} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: css.textMuted, padding: "6px 0", display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ color: css.accent }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <button className={plan.highlight ? "btn-primary" : "btn-ghost"} style={{ width: "100%", borderColor: css.border2, fontFamily: "'DM Sans', sans-serif" }} onClick={() => setAuthModal(true)}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: "80px 5%" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, fontWeight: 600, textAlign: "center", marginBottom: 48 }}>Frequently Asked Questions</h2>
          {FAQS.map((faq, i) => (
            <div key={i} className="faq-item" style={{ border: `1px solid ${css.border}`, background: css.surface, marginBottom: 10, borderRadius: 12 }}>
              <button onClick={() => setExpandedFaq(expandedFaq === i ? null : i)} style={{ width: "100%", padding: "18px 20px", background: "none", border: "none", color: css.text, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, textAlign: "left" }}>{faq.q}</span>
                <span style={{ color: css.accent, fontSize: 20, transform: expandedFaq === i ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>+</span>
              </button>
              {expandedFaq === i && (
                <div style={{ padding: "0 20px 18px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: css.textMuted, lineHeight: 1.7 }}>{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: css.surface, borderTop: `1px solid ${css.border}`, padding: "40px 5%" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "linear-gradient(135deg, #d4a847, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🎨</div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 18 }}>Paintify AI</span>
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy", "Terms", "Contact", "Blog"].map(l => (
              <a key={l} className="nav-link" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{l}</a>
            ))}
          </div>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.textFaint }}>© 2026 Paintify AI · All rights reserved</p>
        </div>
      </footer>

      {/* AUTH MODAL */}
      {authModal && (
        <div onClick={() => setAuthModal(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: css.surface, borderRadius: 20, padding: 40, width: "90%", maxWidth: 420, border: `1px solid ${css.border}` }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, marginBottom: 8 }}>Sign in to Paintify</h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", color: css.textMuted, fontSize: 14, marginBottom: 28 }}>Access your creations and unlock all styles.</p>
            {["Continue with Google", "Continue with GitHub"].map((label, i) => (
              <button key={i} className="btn-ghost" style={{ width: "100%", borderColor: css.border2, marginBottom: 12, fontFamily: "'DM Sans', sans-serif", justifyContent: "center", display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", fontSize: 15 }}>
                {i === 0 ? "🔵" : "⚫"} {label}
              </button>
            ))}
            <button onClick={() => setAuthModal(false)} style={{ width: "100%", background: "none", border: "none", color: css.textMuted, fontFamily: "'DM Sans', sans-serif", fontSize: 14, cursor: "pointer", marginTop: 8 }}>Cancel</button>
          </div>
        </div>
      )}

      {/* SHARE MODAL */}
      {shareModal && (
        <div onClick={() => setShareModal(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: css.surface, borderRadius: 20, padding: 36, width: "90%", maxWidth: 400, border: `1px solid ${css.border}` }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, marginBottom: 20 }}>Share Your Painting</h2>
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              {["Twitter", "Instagram", "LinkedIn"].map(p => (
                <button key={p} className="btn-ghost" style={{ flex: 1, borderColor: css.border2, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{p}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input readOnly value="https://paintify.ai/share/abc123" style={{ flex: 1, background: css.surface2, border: `1px solid ${css.border2}`, borderRadius: 8, padding: "10px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: css.textMuted }} />
              <button className="btn-primary" onClick={copyShare} style={{ padding: "10px 16px", fontSize: 13 }}>{copied ? "✓" : "Copy"}</button>
            </div>
            <button onClick={() => setShareModal(false)} style={{ width: "100%", background: "none", border: "none", color: css.textMuted, fontFamily: "'DM Sans', sans-serif", fontSize: 14, cursor: "pointer", marginTop: 16 }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
