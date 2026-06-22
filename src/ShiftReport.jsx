import { useState, useCallback, useEffect } from "react";

// ─── Storage shim ───────────────────────────────────────────────────────────────
// When hosted as a normal website, the artifact's window.storage API doesn't exist.
// This backs the same API with the browser's localStorage so all data persists on
// this device/browser. Data is per-browser: it is not shared across devices.
if (typeof window !== "undefined" && !window.storage) {
  const LS = window.localStorage;
  window.storage = {
    async get(key) {
      const v = LS.getItem(key);
      return v === null ? null : { key, value: v };
    },
    async set(key, value) {
      LS.setItem(key, value);
      return { key, value };
    },
    async delete(key) {
      LS.removeItem(key);
      return { key, deleted: true };
    },
    async list(prefix = "") {
      const keys = [];
      for (let i = 0; i < LS.length; i++) {
        const k = LS.key(i);
        if (k && k.startsWith(prefix)) keys.push(k);
      }
      return { keys, prefix };
    },
  };
}

// ─── GENLUMA brand ─────────────────────────────────────────────────────────────
const BRAND_BLUE = "#2D74BC";   // LUMA / star / circle
const BRAND_DARK = "#35373C";   // GEN

// Primary accent across the app is the GENLUMA blue.
// (Semantic status colors below are intentionally kept: green = done/positive,
//  red = alert, amber = warning.)
const PURPLE = BRAND_BLUE;      // primary accent (named PURPLE throughout the codebase)
const GREEN = "#1D9E75";
const RED = "#E24B4A";
const AMBER = "#BA7517";

// GENLUMA logo — the exact uploaded image, embedded as a data URI.
const GENLUMA_LOGO_SRC = "data:image/png;base64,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";

// Full logo image is roughly 440x130 (ratio ~3.38). The mark (circle+star)
// occupies the left ~30%% of that width.
const GENLUMA_LOGO_RATIO = 440 / 130;

// `size` = rendered height of the full logo. markOnly crops to just the circle mark.
function GenlumaLogo({ size = 34, markOnly = false }) {
  if (markOnly) {
    // Show only the left portion (the circular star mark) by clipping the image.
    const fullW = size * GENLUMA_LOGO_RATIO;
    return (
      <div style={{ width: size, height: size, overflow: "hidden", flexShrink: 0 }} aria-label="GENLUMA">
        <img src={GENLUMA_LOGO_SRC} alt="GENLUMA" style={{ height: size, width: fullW, objectFit: "cover", objectPosition: "left center", display: "block" }} />
      </div>
    );
  }
  return (
    <img src={GENLUMA_LOGO_SRC} alt="GENLUMA" style={{ height: size, width: "auto", display: "block", flexShrink: 0 }} />
  );
}

const SECTIONS = [
  { id: 1,  label: "Mood on arrival" },
  { id: 2,  label: "Hygiene" },
  { id: 3,  label: "Diet & nutrition" },
  { id: 4,  label: "Housing" },
  { id: 5,  label: "Food safety" },
  { id: 6,  label: "DSM-5 Symptoms" },
  { id: 7,  label: "Physical health" },
  { id: 8,  label: "Medication" },
  { id: 9,  label: "Medical appointments" },
  { id: 10, label: "Support activities" },
  { id: 11, label: "Support worker tasks" },
  { id: 12, label: "Social connection" },
  { id: 13, label: "Baseline & deviations" },
  { id: 14, label: "Shift sign-off" },
];

// ─── Design tokens ────────────────────────────────────────────────────────────
const BG_PAGE   = "#f4f4f8";
const BG_CARD   = "#fff";
const BG_MUTED  = "#fafafa";
const BORDER    = "0.5px solid #e5e5e5";
const BORDER_MED = "0.5px solid #d0d0d0";
const RADIUS_SM = 8;
const RADIUS_MD = 10;
const RADIUS_LG = 12;
const TEXT_PRI  = "#222";
const TEXT_SEC  = "#888";
const TEXT_HINT = "#bbb";

// Shared top bar used across all pages
function TopBar({ title, subtitle, right, backLabel, onBack }) {
  return (
    <div style={{ background: BG_CARD, borderBottom: BORDER, padding: "12px 16px", position: "sticky", top: 0, zIndex: 10 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          {onBack && (
            <button onClick={onBack} style={{ fontSize: 11, color: PURPLE, background: "none", border: "none", cursor: "pointer", padding: 0, marginBottom: 3, fontFamily: "inherit" }}>
              ← {backLabel || "Back"}
            </button>
          )}
          {!onBack && <div style={{ fontSize: 11, color: TEXT_SEC, marginBottom: 2 }}>Shift Report</div>}
          <div style={{ fontSize: 17, fontWeight: 600, color: TEXT_PRI }}>{title}</div>
          {subtitle && <div style={{ fontSize: 12, color: TEXT_SEC, marginTop: 2 }}>{subtitle}</div>}
        </div>
        {right && <div style={{ display: "flex", alignItems: "center", gap: 8 }}>{right}</div>}
      </div>
    </div>
  );
}

// Shared pill badge
function PillBadge({ label, color = PURPLE }) {
  return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: color + "18", color, border: `1px solid ${color}33`, whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

// Shared primary button
function PrimaryBtn({ label, onClick, dark, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ flex: 1, border: "none", borderRadius: RADIUS_MD, padding: 12, fontSize: 14, fontWeight: 600, cursor: disabled ? "default" : "pointer", background: dark ? "#222" : disabled ? "#e0e0e0" : PURPLE, color: disabled ? "#aaa" : "#fff", transition: "all 0.15s" }}>
      {label}
    </button>
  );
}

// Shared secondary button
function SecondaryBtn({ label, onClick }) {
  return (
    <button onClick={onClick}
      style={{ width: 80, border: BORDER_MED, borderRadius: RADIUS_MD, padding: 12, fontSize: 14, fontWeight: 500, cursor: "pointer", background: BG_CARD, color: TEXT_SEC }}>
      {label}
    </button>
  );
}

function RatingField({ id, label, desc, low, high, labels, value, onChange, flagged, onFlag }) {
  return (
    <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "0.5px solid #e5e5e5" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 3, gap: 8 }}>
        <div style={{ fontWeight: 500, fontSize: 15, flex: 1 }}>{label}</div>
        {onFlag && (
          <div onClick={() => onFlag(`flag|${id}`, !flagged)}
            style={{
              display: "flex", alignItems: "center", gap: 5, cursor: "pointer",
              padding: "3px 8px", borderRadius: 6, flexShrink: 0,
              border: `1px solid ${flagged ? RED : "#dde1ea"}`,
              background: flagged ? "#fff0f0" : BG_MUTED,
            }}>
            <div style={{
              width: 13, height: 13, borderRadius: 3, flexShrink: 0,
              border: `1.5px solid ${flagged ? RED : "#ccc"}`,
              background: flagged ? RED : BG_CARD,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {flagged && <span style={{ color: "#fff", fontSize: 9, fontWeight: 900, lineHeight: 1 }}>✓</span>}
            </div>
            <span style={{ fontSize: 10, fontWeight: 600, color: flagged ? RED : TEXT_HINT, whiteSpace: "nowrap" }}>Dr / Medical</span>
          </div>
        )}
      </div>
      <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>{desc}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 5 }}>
        <span style={{ color: GREEN }}>{low}</span>
        <span style={{ color: RED }}>{high}</span>
      </div>
      <div style={{ display: "flex", gap: 5 }}>
        {labels.map((lbl, i) => {
          const val = i + 1;
          const sel = value === val;
          return (
            <button
              key={val}
              onClick={() => onChange(id, val)}
              style={{
                flex: 1, border: sel ? `1.5px solid ${PURPLE}` : "0.5px solid #d0d0d0",
                borderRadius: 8, padding: "8px 2px", fontSize: 13, fontWeight: 500,
                textAlign: "center", cursor: "pointer",
                background: sel ? PURPLE : "#fff",
                color: sel ? "#fff" : "#222", lineHeight: 1.3,
                transition: "all 0.15s",
              }}
            >
              {val}
              <span style={{ display: "block", fontSize: 10, fontWeight: 400, color: sel ? "rgba(255,255,255,0.8)" : "#999" }}>{lbl}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function YNField({ id, label, desc, value, onChange }) {
  const opts = ["Yes", "No", "N/A"];
  const colors = { Yes: GREEN, No: RED, "N/A": "#888" };
  return (
    <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: "0.5px solid #e5e5e5" }}>
      <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>{desc}</div>
      <div style={{ display: "flex", gap: 6 }}>
        {opts.map(opt => {
          const sel = value === opt;
          return (
            <button key={opt} onClick={() => onChange(id, opt)}
              style={{
                flex: 1, border: sel ? `1.5px solid ${colors[opt]}` : "0.5px solid #d0d0d0",
                borderRadius: 8, padding: "9px 4px", fontSize: 13, fontWeight: 500,
                cursor: "pointer", background: sel ? colors[opt] : "#fff",
                color: sel ? "#fff" : "#222", transition: "all 0.15s",
              }}>{opt}</button>
          );
        })}
      </div>
    </div>
  );
}

function TaskField({ id, label, desc, value, onChange }) {
  const opts = ["Independently", "With support", "Not done"];
  const colors = { "Independently": GREEN, "With support": AMBER, "Not done": "#888" };
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ marginBottom: 7 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 11, color: GREEN, marginTop: 2 }}>{desc}</div>
      </div>
      <div style={{ display: "flex", gap: 5 }}>
        {opts.map(opt => {
          const sel = value === opt;
          const col = colors[opt];
          return (
            <button key={opt} onClick={() => onChange(id, opt)}
              style={{
                flex: 1, border: sel ? `1.5px solid ${col}` : "0.5px solid #d0d0d0",
                borderRadius: 8, padding: "8px 6px", fontSize: 12, fontWeight: 500, cursor: "pointer",
                background: sel ? col : "#fff", color: sel ? "#fff" : "#222",
                transition: "all 0.15s",
              }}>{opt}</button>
          );
        })}
      </div>
    </div>
  );
}

function Card({ title, accent, children }) {
  return (
    <div style={{
      background: BG_CARD, borderRadius: RADIUS_LG, border: BORDER,
      borderLeft: accent ? `3px solid ${accent}` : BORDER,
      padding: 16, marginBottom: 12,
    }}>
      {title && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <span style={{ border: `1.5px solid ${PURPLE}`, borderRadius: 3, width: 16, height: 16, display: "inline-flex", flexShrink: 0 }} />
          <span style={{ fontSize: 16, fontWeight: 500, color: PURPLE }}>{title}</span>
        </div>
      )}
      {children}
    </div>
  );
}

function SectionDivider({ label }) {
  return (
    <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: TEXT_HINT, margin: "14px 0 10px", fontWeight: 500 }}>{label}</div>
  );
}

// ─── Section Pages ────────────────────────────────────────────────────────────

function Section1({ data, onChange }) {
  const fields = [
    { id: "mood", label: "Mood", desc: "Client's subjective experience — how they report feeling", low: "1 — Positive / stable", high: "5 — Severe distress", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "behaviour", label: "Behaviour", desc: "Psychomotor activity, cooperation, agitation or slowing", low: "1 — Cooperative, appropriate", high: "5 — Agitated / uncooperative", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "affect", label: "Affect", desc: "Observed emotional expression — range, congruence, reactivity", low: "1 — Full range, congruent", high: "5 — Blunted / flat / incongruent", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "energy", label: "Energy levels", desc: "Observed vitality, fatigue, motivation to engage with the shift", low: "1 — Alert, good energy", high: "5 — Severely fatigued / no energy", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "engagement", label: "Engagement with support", desc: "Willingness to interact, accept help, and participate in the session", low: "1 — Welcoming, open", high: "5 — Refused / actively resistant", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "distress", label: "Observed emotional distress", desc: "Visible signs of distress — tearfulness, trembling, expressions of hopelessness", low: "1 — No distress observed", high: "5 — Acute / severe distress", labels: ["Good","Fair","Moderate","Poor","Severe"] },
  ];
  return (
    <Card title="Mood on arrival">
      {fields.map((f, i) => (
        <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange}
          style={i === fields.length - 1 ? { borderBottom: "none", marginBottom: 0, paddingBottom: 0 } : {}} />
      ))}
    </Card>
  );
}

function Section2({ data, onChange }) {
  const rated = [
    { id: "hyg_app", label: "Overall hygiene appearance", desc: "General presentation — cleanliness and grooming observed when support started", low: "1 — Well-groomed / clean", high: "5 — Severely neglected", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "hyg_shower", label: "Days since last shower", desc: "Client's self-reported or estimated time since last bathing", low: "1 — Today / yesterday", high: "5 — 5+ days / unknown", labels: ["0–1 days","2 days","3 days","4–5 days","5+ / unknown"] },
    { id: "hyg_odour", label: "Body odour", desc: "Presence and intensity of body odour noticed when support started", low: "1 — None observed", high: "5 — Strong / pervasive", labels: ["None","Mild","Moderate","Strong","Severe"] },
  ];
  const noticed = [
    { id: "hyg_hair_b", label: "Hair brushed", desc: "Hair appeared combed or styled — not matted or unkempt on arrival" },
    { id: "hyg_hair_w", label: "Hair washed", desc: "Hair appeared clean — no visible grease, odour, or debris on arrival" },
    { id: "hyg_teeth", label: "Teeth brushed", desc: "Oral hygiene appeared maintained — no notable odour or visible debris on arrival" },
    { id: "hyg_nails", label: "Fingernails clipped", desc: "Nails trimmed to an appropriate length with no visible dirt accumulation on arrival" },
    { id: "hyg_deo", label: "Deodorant applied", desc: "Client appeared to have applied deodorant or antiperspirant before support started" },
    { id: "hyg_clothes", label: "Clean clothes", desc: "Clothing appeared visibly clean — no staining, soiling, or strong odour from garments on arrival" },
  ];
  const tasks = [
    { id: "task_shower", label: "Showering", desc: "Client showered during this support session" },
    { id: "task_hair", label: "Hair washed", desc: "Hair was washed during this support session" },
    { id: "task_teeth", label: "Teeth brushed", desc: "Teeth were brushed during this support session" },
    { id: "task_deo", label: "Deodorant applied", desc: "Deodorant or antiperspirant applied during this support session" },
    { id: "task_clothes", label: "Clean clothes changed", desc: "Client changed into fresh clothing during this support session" },
  ];
  return (
    <>
      <Card title="Hygiene — observations on arrival">
        <SectionDivider label="Rated observations" />
        {rated.map(f => <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange} />)}
        <SectionDivider label="Noticed on arrival" />
        {noticed.map(f => <YNField key={f.id} {...f} value={data[f.id]} onChange={onChange} />)}
      </Card>
      <Card title="Tasks completed during support" accent={GREEN}>
        {tasks.map(f => <TaskField key={f.id} {...f} value={data[f.id]} onChange={onChange} />)}
      </Card>
    </>
  );
}

function Section3({ data, onChange }) {
  const fields = [
    { id: "diet_app", label: "Appetite", desc: "Client's interest in food and willingness to eat", low: "1 — Good appetite", high: "5 — Refused to eat", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "diet_meal", label: "Meal completion", desc: "Proportion of offered meals and snacks consumed", low: "1 — Full meals eaten", high: "5 — Minimal / none", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "diet_fluid", label: "Fluid intake", desc: "Hydration — water, drinks, and fluid-rich foods consumed", low: "1 — Well hydrated", high: "5 — Severely under", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "diet_beh", label: "Dietary behaviour", desc: "Observed behaviours — hoarding, restriction, purging, overeating", low: "1 — No concerns", high: "5 — Acute concern", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "diet_eng", label: "Engagement with meal support", desc: "Willingness to accept prompting, assistance, or dietary guidance", low: "1 — Fully cooperative", high: "5 — Refused support", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "diet_phys", label: "Physical signs of nutritional concern", desc: "Observable indicators — pallor, fatigue, weight change, swelling", low: "1 — None observed", high: "5 — Multiple / severe", labels: ["Good","Fair","Moderate","Poor","Severe"] },
  ];
  return (
    <Card title="Diet & nutrition">
      {fields.map(f => <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange} />)}
    </Card>
  );
}

function Section4({ data, onChange }) {
  const housingFields = [
    { id: "hou_clean", label: "Cleanliness and order of living space", desc: "Observed tidiness, hygiene, and organisation of the home environment", low: "1 — Clean and well-ordered", high: "5 — Severely unclean / hazardous", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "hou_safe", label: "Home environment safety", desc: "Physical safety hazards, access to exits, functional fixtures and security", low: "1 — Safe, no hazards identified", high: "5 — Serious safety concerns", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "hou_ten", label: "Tenancy stability and compliance", desc: "Lease status, landlord relations, tenancy obligations, risk of eviction", low: "1 — Stable, compliant tenancy", high: "5 — At imminent risk of eviction", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "hou_util", label: "Utilities and basic needs met", desc: "Access to running water, electricity, heating, and essential services", low: "1 — All utilities functional", high: "5 — Critical needs unmet", labels: ["Good","Fair","Moderate","Poor","Severe"] },
  ];
  return (
    <Card title="Housing">
      {housingFields.map(f => <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange} />)}
    </Card>
  );
}

function Section5({ data, onChange }) {
  const foodFields = [
    { id: "food_stor", label: "Food storage and handling", desc: "Safe storage of perishables, refrigeration, separation of raw and cooked foods", low: "1 — Appropriate storage observed", high: "5 — Serious storage hazards", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "food_kit", label: "Kitchen and food preparation hygiene", desc: "Cleanliness of cooking surfaces, utensils, and food preparation areas", low: "1 — Clean, hygienic kitchen", high: "5 — Unsafe / unsanitary conditions", labels: ["Good","Fair","Moderate","Poor","Severe"] },
    { id: "food_spoil", label: "Food safety and spoilage", desc: "Presence of expired, spoiled, or unsafe food products in the home", low: "1 — No concerns identified", high: "5 — Significant spoilage / risk", labels: ["Good","Fair","Moderate","Poor","Severe"] },
  ];
  return (
    <Card title="Food safety concerns" accent={RED}>
      {foodFields.map(f => <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange} />)}
      <div style={{ marginTop: 4 }}>
        <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 3 }}>Concerns</div>
        <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>Describe any specific food safety concerns observed during the shift</div>
        <textarea
          value={data.food_concerns || ""}
          onChange={e => onChange("food_concerns", e.target.value)}
          placeholder="Write any concerns here..."
          style={{ width: "100%", border: "0.5px solid #d0d0d0", borderRadius: 8, padding: 10, fontSize: 13, fontFamily: "inherit", resize: "vertical", minHeight: 90, color: "#222", background: "#fff" }}
        />
      </div>
    </Card>
  );
}

// ─── DSM-5 data ───────────────────────────────────────────────────────────────

const EWS_BP1 = [
  { t: "Sleep reduction without fatigue",       d: "Sleeping less than usual but not reporting tiredness — one of the earliest and most reliable manic prodromal signs" },
  { t: "Subtle mood elevation",                 d: "Slightly brighter, more energised, or more optimistic than baseline — not yet meeting manic threshold" },
  { t: "Increased talkativeness",               d: "More sociable or talkative than usual; mild increase in speech rate or volume" },
  { t: "Increased goal-directed plans",         d: "New projects, ideas, or ambitions emerging; talking about future plans more than usual" },
  { t: "Irritability or lowered frustration",   d: "Easily frustrated or short-tempered; more reactive to minor setbacks" },
  { t: "Increased spending or risk appetite",   d: "Reports of purchases, plans, or financial decisions out of character with usual caution" },
  { t: "Reduced concentration on routine",      d: "Attention drifting to new ideas; difficulty settling into ordinary tasks" },
  { t: "Increased sexual interest",             d: "Reported or observed increase in sexual preoccupation or behaviour" },
  { t: "Substance use increase",                d: "Increase in alcohol, cannabis, or other substance use compared to baseline" },
  { t: "Social boundary changes",               d: "More intrusive, over-familiar, or disinhibited in social interactions" },
  { t: "Medication non-adherence signals",      d: "Expressed ambivalence about medication; reports of missed doses or intention to stop" },
  { t: "Depressive withdrawal",                 d: "Subtle social withdrawal, reduced engagement, or early low mood — possible switch toward depressive episode" },
  { t: "Disrupted daily routine",               d: "Changes in eating times, daily structure, or self-care habits" },
  { t: "Racing thoughts (self-reported)",       d: "Client reports thoughts moving quickly, difficulty switching off, or mind feeling busy" },
];

const EWS_BP2 = [
  { t: "Sleep changes",                         d: "Decreased sleep without fatigue (hypomanic warning) or increased sleep and difficulty rising (depressive warning)" },
  { t: "Subtle mood brightening",               d: "Slightly elevated mood, increased energy, or uncharacteristic confidence — possible hypomanic onset" },
  { t: "Early depressive signals",              d: "Increased withdrawal, lowered motivation, or loss of interest preceding a depressive dip" },
  { t: "Appetite or weight changes",            d: "Noticeable increase or decrease in appetite relative to baseline" },
  { t: "Increased or decreased talkativeness",  d: "Either more talkative and socially energised, or quieter and more withdrawn than usual" },
  { t: "Irritability or emotional sensitivity", d: "Lower frustration tolerance, increased emotional reactivity, or heightened sensitivity to perceived criticism" },
  { t: "Rejection sensitivity spike",           d: "Heightened distress in response to perceived social rejection or criticism" },
  { t: "Increased impulsivity",                 d: "Uncharacteristic impulsive decisions in spending, relationships, or daily choices" },
  { t: "Reduced insight / medication ambivalence", d: "Less acknowledgement of mood shift; expressed doubts about medication need" },
  { t: "Disrupted routine or self-care",        d: "Changes in eating, hygiene, exercise, or daily structure compared to usual baseline" },
  { t: "Hopelessness signals",                  d: "Emerging pessimism or negative self-talk preceding a depressive episode" },
  { t: "Substance use increase",                d: "Increase in alcohol or drug use that may indicate self-medication of emerging mood state" },
  { t: "Psychosocial stressors",                d: "Recent interpersonal conflict, loss, or life change that may be triggering a mood episode" },
];

const DSM_DIAGNOSES = [
  { id: "schiz", label: "Schizophrenia", sections: [
    { name: "Positive Symptoms", desc: "Symptoms that add abnormal experiences", low: "Not present", high: "Markedly present", items: [
      { t: "Hallucinations",                         d: "Auditory, visual, tactile, olfactory, or gustatory perception without stimulus" },
      { t: "Delusions",                              d: "Fixed, false beliefs resistant to contradiction (persecutory, grandiose, referential, etc.)" },
      { t: "Disorganised speech",                    d: "Derailment, incoherence, tangentiality, or word salad" },
      { t: "Disorganised or catatonic behaviour",    d: "Unpredictable agitation, catatonic rigidity, posturing, or waxy flexibility" },
      { t: "Grossly disorganised behaviour",         d: "Difficulties performing goal-directed activities; unpredictable or bizarre conduct" },
    ]},
    { name: "Negative Symptoms", desc: "Reduction or absence of normal functions", low: "Not present", high: "Markedly present", items: [
      { t: "Diminished emotional expression",        d: "Reduced facial affect, eye contact, intonation, and expressive gestures" },
      { t: "Alogia",                                 d: "Poverty of speech — brief, empty replies or prolonged latency in responding" },
      { t: "Avolition",                              d: "Lack of motivation to initiate and sustain goal-directed activities" },
      { t: "Anhedonia",                              d: "Inability to experience pleasure from previously enjoyable activities" },
      { t: "Asociality",                             d: "Reduced interest in social interactions and relationships" },
    ]},
    { name: "Cognitive & Functional", desc: "Observed impairments in cognition and daily functioning", low: "Unimpaired", high: "Severely impaired", items: [
      { t: "Impaired working memory",                d: "Difficulty holding and manipulating information during the shift" },
      { t: "Impaired attention/concentration",       d: "Trouble sustaining focus; easily distracted" },
      { t: "Impaired executive function",            d: "Difficulty planning, organising, and completing tasks" },
      { t: "Social cognition deficits",              d: "Difficulty reading social cues and inferring others' mental states" },
      { t: "Global functioning impairment",          d: "Decline from prior level of occupational, social, or self-care functioning" },
    ]},
  ]},
  { id: "bp1", label: "Bipolar Disorder Type I", ews: EWS_BP1, ewsTitle: "Early Warning Signs — Bipolar I", ewsDesc: "Prodromal indicators observed this shift that may signal an emerging episode", sections: [
    { name: "Manic Episode Indicators", desc: "DSM-5 manic episode symptoms (observed this shift)", low: "Not present", high: "Markedly present", items: [
      { t: "Elevated or expansive mood",             d: "Euphoric, grandiose, or abnormally high mood beyond typical baseline" },
      { t: "Irritable mood",                         d: "Easily angered, hostile, or explosive mood during the shift" },
      { t: "Inflated self-esteem / grandiosity",     d: "Exaggerated belief in abilities, importance, or special powers" },
      { t: "Decreased need for sleep",               d: "Reports feeling rested on little or no sleep; resists sleeping" },
      { t: "Pressured speech / more talkative",      d: "Rapid, voluminous, difficult-to-interrupt speech" },
      { t: "Flight of ideas / racing thoughts",      d: "Rapidly shifting topics; thoughts seemingly outpacing speech" },
      { t: "Distractibility",                        d: "Attention easily drawn to irrelevant external stimuli" },
      { t: "Increased goal-directed activity",       d: "Heightened purposeful activity or purposeless restlessness" },
      { t: "Reckless / impulsive behaviour",         d: "Uncharacteristic risk-taking: spending, sexual behaviour, substance use" },
    ]},
    { name: "Depressive Episode Indicators", desc: "DSM-5 depressive episode symptoms (observed this shift)", low: "Not present", high: "Markedly present", items: [
      { t: "Depressed mood",                         d: "Persistent sadness, emptiness, or hopelessness observed or self-reported" },
      { t: "Diminished interest or pleasure",        d: "Markedly reduced interest in most activities (anhedonia)" },
      { t: "Psychomotor retardation",                d: "Observable slowing of movement, speech, or thought" },
      { t: "Fatigue / loss of energy",               d: "Visible exhaustion disproportionate to recent activity" },
      { t: "Feelings of worthlessness or guilt",     d: "Excessive or inappropriate guilt; self-deprecation" },
      { t: "Concentration difficulties",             d: "Difficulty thinking, focusing, or making decisions" },
      { t: "Suicidal ideation",                      d: "Expressed thoughts of death, dying, or self-harm" },
    ]},
    { name: "Mixed Features & Severity", desc: "Cross-cutting severity markers", low: "Not present", high: "Severely present", items: [
      { t: "Mixed affective features",               d: "Coexistence of manic and depressive symptoms within the same episode" },
      { t: "Psychotic features",                     d: "Delusions or hallucinations present during mood episode" },
      { t: "Rapid cycling indicators",               d: "Evidence of frequent, distinct mood episode shifts (4 or more per year history)" },
    ]},
  ]},
  { id: "bp2", label: "Bipolar Disorder Type II", ews: EWS_BP2, ewsTitle: "Early Warning Signs — Bipolar II", ewsDesc: "Prodromal indicators observed this shift that may signal an emerging hypomanic or depressive episode", sections: [
    { name: "Hypomanic Episode Indicators", desc: "DSM-5 hypomanic symptoms — less severe than full mania, no psychosis", low: "Not present", high: "Markedly present", items: [
      { t: "Elevated or expansive mood",             d: "Noticeable but not severely impaired elevated mood — distinct from baseline" },
      { t: "Irritable mood",                         d: "Increased irritability or edginess distinct from normal personality" },
      { t: "Inflated self-esteem",                   d: "Heightened confidence or grandiose thinking without full delusion" },
      { t: "Decreased need for sleep",               d: "Sleeping noticeably less without reported fatigue" },
      { t: "Increased talkativeness",                d: "More talkative or pressured speech compared to usual" },
      { t: "Distractibility",                        d: "Easily diverted attention during the shift" },
      { t: "Increased goal-directed activity",       d: "Noticeably more engaged, productive, or socially active than baseline" },
      { t: "Impulsive behaviour",                    d: "Uncharacteristic impulsivity without full manic recklessness" },
    ]},
    { name: "Major Depressive Episode Indicators", desc: "DSM-5 depressive symptoms (often predominant in BP-II)", low: "Not present", high: "Markedly present", items: [
      { t: "Depressed mood",                         d: "Persistent low mood, sadness, or emptiness" },
      { t: "Anhedonia",                              d: "Markedly reduced pleasure in usual activities" },
      { t: "Neurovegetative changes",                d: "Changes in appetite, sleep (hypersomnia common), or weight" },
      { t: "Psychomotor retardation or agitation",   d: "Observable slowing or restlessness" },
      { t: "Fatigue or loss of energy",              d: "Persistent low energy across the shift" },
      { t: "Cognitive difficulties",                 d: "Poor concentration, indecisiveness" },
      { t: "Hopelessness / suicidal ideation",       d: "Expressions of hopelessness or thoughts of death" },
    ]},
    { name: "Functional Impact", desc: "Observed psychosocial impairment", low: "Unimpaired", high: "Severely impaired", items: [
      { t: "Occupational / social impairment",       d: "Difficulty engaging with structured activities or peers" },
      { t: "Insight into illness",                   d: "Awareness and acknowledgement of mood changes and their impact" },
    ]},
  ]},
  { id: "asd", label: "Autism Spectrum Disorder (ASD)", sections: [
    { name: "Social Communication & Interaction", desc: "DSM-5 Criterion A — persistent deficits across contexts", low: "Typical / unimpaired", high: "Markedly impaired", items: [
      { t: "Social-emotional reciprocity",           d: "Difficulty initiating or responding to social interactions; one-sided conversation" },
      { t: "Nonverbal communicative behaviours",     d: "Reduced or atypical eye contact, facial expression, gestures, or body language" },
      { t: "Developing and maintaining relationships", d: "Difficulty adjusting behaviour to social contexts; lack of interest in peers" },
      { t: "Joint attention",                        d: "Difficulty sharing interest, emotion, or attention with others around objects/events" },
      { t: "Shared enjoyment",                       d: "Limited spontaneous sharing of joy or achievements with others" },
    ]},
    { name: "Restricted / Repetitive Behaviours", desc: "DSM-5 Criterion B — at least two required", low: "Not observed", high: "Severely present", items: [
      { t: "Stereotyped or repetitive motor movements", d: "Hand-flapping, rocking, spinning, object manipulation, echolalia or idiosyncratic phrases" },
      { t: "Insistence on sameness / routines",      d: "Distress over small changes; rigid routines; inflexible thinking" },
      { t: "Highly restricted, fixated interests",   d: "Intense, narrow focus on specific topics or objects" },
      { t: "Hyper- or hypo-reactivity to sensory input", d: "Unusual responses to sounds, textures, lights, pain, temperature, smell, or taste" },
    ]},
    { name: "Adaptive Functioning & Context", desc: "Functional and contextual observations", low: "Unimpaired", high: "Severely impaired", items: [
      { t: "Adaptive communication skills",          d: "Practical use of language and communication in daily tasks" },
      { t: "Distress / emotional regulation",        d: "Frequency and intensity of emotional dysregulation or meltdowns this shift" },
      { t: "Response to transitions",                d: "Difficulty managing transitions between activities" },
      { t: "Safety awareness",                       d: "Observed risk to self from sensory-seeking or limited danger awareness" },
    ]},
  ]},
  { id: "adhd", label: "ADHD", sections: [
    { name: "Inattention Symptoms", desc: "DSM-5 Criterion A1 — observed this shift", low: "Not present", high: "Severely present", items: [
      { t: "Attention to detail / careless errors",  d: "Fails to give close attention; makes careless mistakes in tasks" },
      { t: "Sustaining attention",                   d: "Difficulty maintaining focus on tasks or activities during session" },
      { t: "Listening when spoken to directly",      d: "Appears not to listen when spoken to directly; mind seems elsewhere" },
      { t: "Following through on instructions",      d: "Fails to finish tasks; loses focus mid-task" },
      { t: "Organisation difficulties",              d: "Trouble organising tasks, activities, and time management" },
      { t: "Avoidance of effortful tasks",           d: "Reluctance to engage in tasks requiring sustained mental effort" },
      { t: "Losing necessary items",                 d: "Misplaces items needed for tasks" },
      { t: "Distractibility by extraneous stimuli",  d: "Easily distracted by environmental stimuli or unrelated thoughts" },
      { t: "Forgetfulness in daily activities",      d: "Frequently forgets appointments, obligations, or daily tasks" },
    ]},
    { name: "Hyperactivity / Impulsivity Symptoms", desc: "DSM-5 Criterion A2 — observed this shift", low: "Not present", high: "Severely present", items: [
      { t: "Fidgeting / squirming",                  d: "Fidgets with hands or feet, or squirms in seat" },
      { t: "Leaving seat",                           d: "Gets up when expected to remain seated" },
      { t: "Running or climbing inappropriately",    d: "Runs or climbs in situations where it is inappropriate" },
      { t: "Difficulty with quiet activities",       d: "Cannot engage in leisure activities quietly" },
      { t: "On the go / driven by a motor",          d: "Appears to be driven by a motor; difficulty staying still for extended periods" },
      { t: "Excessive talking",                      d: "Talks excessively beyond social norms" },
      { t: "Blurting out answers",                   d: "Answers before question is completed; finishes others' sentences" },
      { t: "Difficulty waiting turn",                d: "Difficulty waiting in line or for turn in group activities" },
      { t: "Interrupting or intruding",              d: "Butts into conversations, games, or activities without invitation" },
    ]},
    { name: "Emotional Regulation & Functioning", desc: "Cross-cutting observations relevant to ADHD presentation", low: "Unimpaired", high: "Severely impaired", items: [
      { t: "Emotional dysregulation",                d: "Low frustration tolerance, mood swings, or emotional lability observed" },
      { t: "Rejection sensitive dysphoria",          d: "Intense emotional response to perceived criticism, rejection, or failure" },
      { t: "Functional impairment",                  d: "Degree to which ADHD symptoms are impairing engagement with shift activities" },
    ]},
  ]},
  { id: "mdd", label: "Major Depressive Disorder", sections: [
    { name: "Core Depressive Symptoms", desc: "DSM-5 Criterion A — at least five; must include depressed mood or anhedonia", low: "Not present", high: "Severely present", items: [
      { t: "Depressed mood",                         d: "Persistent sadness, emptiness, or hopelessness; may appear tearful" },
      { t: "Anhedonia",                              d: "Markedly diminished interest or pleasure in all or almost all activities" },
      { t: "Weight / appetite disturbance",          d: "Significant change in appetite or weight (increase or decrease)" },
      { t: "Sleep disturbance",                      d: "Insomnia or hypersomnia reported or observed" },
      { t: "Psychomotor agitation",                  d: "Observable restlessness, wringing hands, inability to sit still" },
      { t: "Psychomotor retardation",                d: "Observable slowing of speech, movement, or thought" },
      { t: "Fatigue / loss of energy",               d: "Persistent fatigue or loss of energy nearly every day" },
      { t: "Feelings of worthlessness or excessive guilt", d: "Excessive, inappropriate guilt; self-criticism or self-blame" },
      { t: "Concentration / indecisiveness",         d: "Difficulty thinking, concentrating, or making decisions" },
      { t: "Suicidal ideation",                      d: "Recurrent thoughts of death, suicidal ideation, or expressed plan or intent" },
    ]},
    { name: "Specifiers & Associated Features", desc: "Clinically relevant features and severity indicators", low: "Not present", high: "Markedly present", items: [
      { t: "Anxious distress",                       d: "Feeling keyed up, tense, or fearful; worry about losing control" },
      { t: "Melancholic features",                   d: "Loss of pleasure in all activities; diurnal variation; early morning awakening" },
      { t: "Atypical features",                      d: "Mood reactivity; increased sleep, appetite; leaden paralysis; rejection sensitivity" },
      { t: "Psychotic features",                     d: "Presence of mood-congruent or mood-incongruent delusions or hallucinations" },
      { t: "Social withdrawal",                      d: "Reduction in social interaction or avoidance of group activities" },
      { t: "Hopelessness",                           d: "Pervasive belief that circumstances will not improve" },
    ]},
  ]},
  { id: "anx", label: "Anxiety Disorders", sections: [
    { name: "Generalised Anxiety (GAD)", desc: "DSM-5 GAD symptoms — excessive worry and associated features", low: "Not present", high: "Severely present", items: [
      { t: "Excessive anxiety and worry",            d: "Persistent, difficult-to-control worry about multiple domains" },
      { t: "Restlessness / keyed up",                d: "Feeling on edge, restless, or wound up; observable agitation" },
      { t: "Easily fatigued",                        d: "Fatigue associated with chronic worry and tension" },
      { t: "Concentration difficulties",             d: "Mind going blank; difficulty focusing due to worry" },
      { t: "Irritability",                           d: "Heightened irritability or short-temperedness" },
      { t: "Muscle tension",                         d: "Reported or observable muscle tightness, aches, or tension headaches" },
      { t: "Sleep disturbance",                      d: "Difficulty falling or staying asleep; restless, unsatisfying sleep" },
    ]},
    { name: "Panic / Somatic Anxiety", desc: "Panic disorder and somatic presentations", low: "Not present", high: "Severely present", items: [
      { t: "Panic attacks",                          d: "Discrete episodes of intense fear: palpitations, shortness of breath, chest pain, dizziness" },
      { t: "Anticipatory anxiety",                   d: "Persistent worry about future panic attacks or their implications" },
      { t: "Avoidance behaviour",                    d: "Avoidance of situations, activities, or places associated with anxiety" },
      { t: "Somatic complaints",                     d: "Physical symptoms (nausea, trembling, sweating) linked to anxiety" },
      { t: "Hypervigilance",                         d: "Exaggerated startle response; scanning environment for threats" },
    ]},
    { name: "Social Anxiety Indicators", desc: "Social anxiety disorder features", low: "Not present", high: "Severely present", items: [
      { t: "Fear of social situations",              d: "Marked fear of social or performance situations; fear of negative evaluation" },
      { t: "Avoidance of social interaction",        d: "Avoidance of or distress in social situations during the shift" },
      { t: "Performance anxiety",                    d: "Distress when required to perform or speak in front of others" },
    ]},
  ]},
];

// ─── DSM-5 sub-components ─────────────────────────────────────────────────────

function DsmRatingField({ id, label, desc, low, high, value, onChange, flagged, onFlag }) {
  const labels = ["Good","Fair","Moderate","Poor","Severe"];
  const flagKey = `flag|${id}`;
  return (
    <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: "0.5px solid #ece9f8" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 3, gap: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: TEXT_PRI, flex: 1 }}>{label}</div>
        <div onClick={() => onFlag(flagKey, !flagged)}
          style={{
            display: "flex", alignItems: "center", gap: 5, cursor: "pointer",
            padding: "3px 8px", borderRadius: 6, flexShrink: 0,
            border: `1px solid ${flagged ? RED : "#dde1ea"}`,
            background: flagged ? "#fff0f0" : BG_MUTED,
          }}>
          <div style={{
            width: 13, height: 13, borderRadius: 3, flexShrink: 0,
            border: `1.5px solid ${flagged ? RED : "#ccc"}`,
            background: flagged ? RED : BG_CARD,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {flagged && <span style={{ color: "#fff", fontSize: 9, fontWeight: 900, lineHeight: 1 }}>✓</span>}
          </div>
          <span style={{ fontSize: 10, fontWeight: 600, color: flagged ? RED : TEXT_HINT, whiteSpace: "nowrap" }}>Dr / Medical</span>
        </div>
      </div>
      <div style={{ fontSize: 11, color: PURPLE, marginBottom: 8 }}>{desc}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 5 }}>
        <span style={{ color: GREEN }}>1 — {low}</span>
        <span style={{ color: RED }}>5 — {high}</span>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {labels.map((lbl, i) => {
          const val = i + 1;
          const sel = value === val;
          return (
            <button key={val} onClick={() => onChange(id, sel ? null : val)}
              style={{
                flex: 1, border: sel ? `1.5px solid ${PURPLE}` : "1.5px solid #ddd",
                borderRadius: 10, padding: "8px 2px", textAlign: "center", cursor: "pointer",
                background: sel ? "#eeedfb" : "#fff", transition: "all 0.15s",
              }}>
              <span style={{ display: "block", fontSize: 14, fontWeight: 600, color: sel ? PURPLE : TEXT_PRI }}>{val}</span>
              <span style={{ display: "block", fontSize: 9, color: sel ? PURPLE : TEXT_HINT, marginTop: 2 }}>{lbl}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DiagSection({ diagId, section, data, onChange }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_HINT, textTransform: "uppercase", letterSpacing: "0.05em", padding: "12px 0 4px", borderTop: "0.5px solid #ece9f8" }}>{section.name}</div>
      <div style={{ fontSize: 11, color: TEXT_HINT, marginBottom: 12 }}>{section.desc}</div>
      {section.items.map((item) => {
        const key = `${diagId}|${section.name}|${item.t}`;
        const flagKey = `flag|${key}`;
        return (
          <DsmRatingField
            key={key} id={key} label={item.t} desc={item.d}
            low={section.low} high={section.high}
            value={data[key]}
            onChange={(k, v) => onChange(k, v)}
            flagged={!!data[flagKey]}
            onFlag={(k, v) => onChange(k, v)}
          />
        );
      })}
    </div>
  );
}

function EWSSection({ diagId, ews, ewsTitle, ewsDesc, data, onChange }) {
  return (
    <div style={{ background: "#fff9ed", border: "1px solid #f0d080", borderRadius: 10, padding: "14px 14px 6px", margin: "12px 0 8px" }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#a07000", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
        ⚠ {ewsTitle}
      </div>
      <div style={{ fontSize: 11, color: "#b08820", marginBottom: 12 }}>{ewsDesc}</div>
      {ews.map((item) => {
        const key = `${diagId}|EWS|${item.t}`;
        const flagKey = `flag|${key}`;
        return (
          <DsmRatingField
            key={key} id={key} label={item.t} desc={item.d}
            low="Not observed" high="Clearly present"
            value={data[key]}
            onChange={(k, v) => onChange(k, v)}
            flagged={!!data[flagKey]}
            onFlag={(k, v) => onChange(k, v)}
          />
        );
      })}
    </div>
  );
}

function DiagCard({ diag, data, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: BG_CARD, borderRadius: RADIUS_LG, border: BORDER, marginBottom: 8, overflow: "hidden" }}>
      {/* Header */}
      <div onClick={() => setOpen(o => !o)}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer" }}>
        <span style={{ border: `1.5px solid ${PURPLE}`, borderRadius: 3, width: 16, height: 16, flexShrink: 0 }} />
        <span style={{ flex: 1, fontSize: 16, fontWeight: 500, color: PURPLE }}>{diag.label}</span>
        <span style={{ color: TEXT_HINT, fontSize: 14, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.25s" }}>▾</span>
      </div>

      {/* Body */}
      {open && (
        <div style={{ padding: "0 16px 16px", borderTop: BORDER }}>
          {diag.sections.map(section => (
            <DiagSection key={section.name} diagId={diag.id} section={section} data={data} onChange={onChange} />
          ))}
          {diag.ews && (
            <EWSSection diagId={diag.id} ews={diag.ews} ewsTitle={diag.ewsTitle} ewsDesc={diag.ewsDesc} data={data} onChange={onChange} />
          )}
        </div>
      )}
    </div>
  );
}

function Section6({ data, onChange, clientDiagnoses = [] }) {
  const diagnoses = clientDiagnoses.length > 0
    ? DSM_DIAGNOSES.filter(d => clientDiagnoses.includes(d.label))
    : DSM_DIAGNOSES;

  return (
    <>
      <div style={{ background: BG_CARD, borderRadius: RADIUS_LG, border: BORDER, padding: "12px 16px", marginBottom: 8 }}>
        <div style={{ fontSize: 11, color: PURPLE, fontWeight: 500 }}>DSM-5 Symptom Scales</div>
        <div style={{ fontSize: 12, color: TEXT_SEC, marginTop: 3 }}>
          Tap a diagnosis to expand full symptom scales. Rate only what was observed this shift.
        </div>
      </div>
      {diagnoses.map(diag => (
        <DiagCard key={diag.id} diag={diag} data={data} onChange={onChange} />
      ))}
    </>
  );
}


function Section7({ data, onChange }) {
  const BLUE = "#4f86c6";

  const ratedFields = [
    { id: "phys_mobility", label: "Mobility", desc: "Functional mobility observed; deterioration or improvement noted", low: "1 — Stable / improved", high: "5 — Marked deterioration", labels: ["Stable","Mild","Moderate","Poor","Severe"] },
    { id: "phys_falls", label: "Falls risk", desc: "Any incidents, near-misses, or concerns this shift", low: "1 — No incidents / alarm worn", high: "5 — Fall occurred / alarm not worn", labels: ["None","Low","Moderate","High","Severe"] },
    { id: "phys_fatigue", label: "Fatigue", desc: "Energy levels, tiredness, ability to complete daily tasks", low: "1 — Good energy, no fatigue", high: "5 — Severe fatigue, unable to function", labels: ["Good","Mild","Moderate","Poor","Severe"] },
    { id: "phys_choking", label: "Choking hazard whilst eating", desc: "Observed risk of choking during meals — eating pace, food texture, swallowing difficulties", low: "1 — No concerns observed", high: "5 — High risk / incident occurred", labels: ["None","Low","Moderate","High","Severe"] },
  ];

  // Pain location areas
  const painAreas = [
    { id: "pain_back",         label: "Back",           noSide: true },
    { id: "pain_hip",          label: "Hip",            noSide: false },
    { id: "pain_bladder",      label: "Bladder",        noSide: true },
    { id: "pain_neck",         label: "Neck",           noSide: true },
    { id: "pain_stomach",      label: "Stomach",        noSide: true },
    { id: "pain_knee",         label: "Knee",           noSide: false },
    { id: "pain_feet",         label: "Feet",           noSide: false },
    { id: "pain_head",         label: "Head",           noSide: true },
    { id: "pain_face",         label: "Face",           noSide: true },
    { id: "pain_hand_fingers", label: "Hand / Fingers", noSide: false },
    { id: "pain_elbow",        label: "Elbow",          noSide: false },
    { id: "pain_arm",          label: "Arm",            noSide: false },
  ];

  const togglePainArea = (id) => {
    const current = data[id] || null;
    onChange(id, current ? null : { checked: true, left: false, right: false });
  };
  const toggleSide = (id, side) => {
    const current = data[id] || { checked: true, left: false, right: false };
    if (side === "both") {
      const bothOn = current.left && current.right;
      onChange(id, { ...current, left: !bothOn, right: !bothOn });
    } else {
      onChange(id, { ...current, [side]: !current[side] });
    }
  };

  const SideCheckbox = ({ active, onClick, disabled }) => (
    <div onClick={disabled ? undefined : onClick}
      style={{
        width: 22, height: 22, borderRadius: 5, margin: "0 auto", flexShrink: 0,
        border: `1.5px solid ${active ? RED : disabled ? "#eee" : "#d0d0d0"}`,
        background: active ? RED : disabled ? "#f5f5f5" : "#fff",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: disabled ? "default" : "pointer", transition: "all 0.12s",
      }}>
      {active && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
    </div>
  );

  return (
    <>
      <Card title="Physical health">
        {/* Weight */}
        <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "0.5px solid #e5e5e5" }}>
          <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Weight</div>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>Record client's weight if measured this shift</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="number" step="0.1" min="0"
              value={data.phys_weight || ""}
              onChange={e => onChange("phys_weight", e.target.value)}
              placeholder="e.g. 88.5"
              style={{ width: 110, border: "0.5px solid #d0d0d0", borderRadius: 8, padding: "9px 11px", fontSize: 14, fontFamily: "inherit", color: "#222", background: "#fff" }}
            />
            <span style={{ fontSize: 14, color: "#888" }}>kg</span>
          </div>
        </div>

        {/* Rated fields */}
        {ratedFields.map(f => (
          <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange}
            flagged={!!data[`flag|${f.id}`]}
            onFlag={(k, v) => onChange(k, v)}
          />
        ))}

        {/* Pain location — always shown */}
        <div style={{ marginTop: 4 }}>
            <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Pain location</div>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 12 }}>Tick the area, then indicate left, right, or both sides where applicable</div>

            {/* Column headers */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 52px 52px 52px", gap: 5, marginBottom: 6, paddingLeft: 2 }}>
              <div />
              {["Left","Right","Both"].map(h => (
                <div key={h} style={{ fontSize: 10, fontWeight: 600, color: "#aaa", textAlign: "center", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {painAreas.map(area => {
                const entry = data[area.id] || null;
                const isChecked = !!entry?.checked;
                const hasLeft = !!entry?.left;
                const hasRight = !!entry?.right;
                const bothOn = hasLeft && hasRight;
                return (
                  <div key={area.id}
                    style={{
                      display: "grid", gridTemplateColumns: "1fr 52px 52px 52px", gap: 5, alignItems: "center",
                      padding: "8px 10px", borderRadius: 8,
                      border: `1.5px solid ${isChecked ? RED : "#e5e5e5"}`,
                      background: isChecked ? "#fff5f5" : "#fafafa",
                      transition: "all 0.12s",
                    }}>
                    {/* Area label + checkbox */}
                    <div onClick={() => togglePainArea(area.id)}
                      style={{ display: "flex", alignItems: "center", gap: 9, cursor: "pointer" }}>
                      <div style={{
                        width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                        border: `1.5px solid ${isChecked ? RED : "#d0d0d0"}`,
                        background: isChecked ? RED : "#fff",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.12s",
                      }}>
                        {isChecked && <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>✓</span>}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: isChecked ? 500 : 400, color: isChecked ? "#b03020" : "#555" }}>{area.label}</span>
                    </div>
                    {/* Left / Right / Both — only for sided areas */}
                    {!area.noSide ? (
                      <>
                        <SideCheckbox active={hasLeft} onClick={() => toggleSide(area.id, "left")} disabled={!isChecked} />
                        <SideCheckbox active={hasRight} onClick={() => toggleSide(area.id, "right")} disabled={!isChecked} />
                        <SideCheckbox active={bothOn} onClick={() => toggleSide(area.id, "both")} disabled={!isChecked} />
                      </>
                    ) : (
                      <><div /><div /><div /></>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
      </Card>
    </>
  );
}

function Section8({ data, onChange, clientMeds = [] }) {
  const allDoses = [
    { id: "med_morning",   label: "Morning",   desc: "Morning medications taken as prescribed" },
    { id: "med_lunch",     label: "Lunch",     desc: "Lunchtime medications taken as prescribed" },
    { id: "med_afternoon", label: "Afternoon", desc: "Afternoon medications taken as prescribed" },
    { id: "med_dinner",    label: "Dinner",    desc: "Evening / dinner medications taken as prescribed" },
  ];

  // Map home page labels to dose ids
  const medTimeMap = { Morning: "med_morning", Lunch: "med_lunch", Afternoon: "med_afternoon", Night: "med_dinner" };
  const doses = clientMeds.length > 0
    ? allDoses.filter(d => clientMeds.some(m => medTimeMap[m] === d.id))
    : allDoses;

  const opts = ["Taken", "Refused", "Not due", "Not observed"];
  const optColors = { "Taken": GREEN, "Refused": RED, "Not due": "#888", "Not observed": AMBER };

  const depotDue = data.med_depot_due === true;

  return (
    <Card title="Medication">

      {/* Daily doses */}
      <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: `0.5px solid #e5e5e5` }}>
        <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Daily medication</div>
        <div style={{ fontSize: 12, color: TEXT_SEC, marginBottom: 14 }}>
          {clientMeds.length > 0
            ? `Showing ${doses.length} medication time${doses.length !== 1 ? "s" : ""} assigned to this client`
            : "No medication schedule assigned — go to the home screen to set up this client's medication times"}
        </div>
        {doses.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {doses.map(dose => {
              const val = data[dose.id];
              return (
                <div key={dose.id}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: TEXT_PRI, marginBottom: 3 }}>{dose.label}</div>
                  <div style={{ fontSize: 11, color: TEXT_HINT, marginBottom: 7 }}>{dose.desc}</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {opts.map(opt => {
                      const sel = val === opt;
                      const col = optColors[opt];
                      return (
                        <button key={opt} onClick={() => onChange(dose.id, opt)}
                          style={{
                            flex: 1, border: sel ? `1.5px solid ${col}` : BORDER_MED,
                            borderRadius: RADIUS_SM, padding: "8px 4px", fontSize: 11, fontWeight: 500,
                            cursor: "pointer", background: sel ? col : BG_CARD,
                            color: sel ? "#fff" : TEXT_SEC, transition: "all 0.15s",
                          }}>{opt}</button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: "center", color: TEXT_HINT, fontSize: 12, fontStyle: "italic", padding: "12px 0" }}>
            No medication times to display
          </div>
        )}
      </div>

      {/* Depot injection */}
      <div>
        <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Depot injection</div>
        <div style={{ fontSize: 12, color: TEXT_SEC, marginBottom: 12 }}>Monthly depot injection — record status for this shift</div>

        {/* Due this shift toggle */}
        <div
          onClick={() => onChange("med_depot_due", !depotDue)}
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "11px 14px",
            border: depotDue ? `1.5px solid ${PURPLE}` : BORDER_MED,
            borderRadius: RADIUS_SM, cursor: "pointer", marginBottom: 12,
            background: depotDue ? PURPLE + "0d" : BG_MUTED, transition: "all 0.15s",
          }}>
          <div style={{
            width: 18, height: 18, borderRadius: 4, flexShrink: 0,
            border: depotDue ? `1.5px solid ${PURPLE}` : BORDER_MED,
            background: depotDue ? PURPLE : BG_CARD,
            display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
          }}>
            {depotDue && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: depotDue ? PURPLE : TEXT_PRI }}>Depot injection due this shift</div>
            <div style={{ fontSize: 11, color: TEXT_HINT, marginTop: 2 }}>Tick if the client's monthly depot was scheduled for this visit</div>
          </div>
        </div>

        {/* Outcome — only shown if due */}
        {depotDue && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: TEXT_PRI, marginBottom: 7 }}>Outcome</div>
            <div style={{ display: "flex", gap: 6 }}>
              {["Received", "Refused", "Rescheduled", "Not given — other"].map(opt => {
                const sel = data.med_depot_outcome === opt;
                const col = opt === "Received" ? GREEN : opt === "Refused" ? RED : AMBER;
                return (
                  <button key={opt} onClick={() => onChange("med_depot_outcome", opt)}
                    style={{
                      flex: 1, border: sel ? `1.5px solid ${col}` : BORDER_MED,
                      borderRadius: RADIUS_SM, padding: "8px 4px", fontSize: 11, fontWeight: 500,
                      cursor: "pointer", background: sel ? col : BG_CARD,
                      color: sel ? "#fff" : TEXT_SEC, transition: "all 0.15s",
                    }}>{opt}</button>
                );
              })}
            </div>
            {data.med_depot_outcome && data.med_depot_outcome !== "Received" && (
              <div style={{ marginTop: 10 }}>
                <textarea
                  value={data.med_depot_notes || ""}
                  onChange={e => onChange("med_depot_notes", e.target.value)}
                  placeholder="Note any details — reason for refusal, rescheduled date, or other relevant information..."
                  style={{ width: "100%", border: BORDER_MED, borderRadius: RADIUS_SM, padding: 10, fontSize: 12, fontFamily: "inherit", resize: "vertical", minHeight: 70, color: TEXT_PRI, background: BG_CARD, lineHeight: 1.6, boxSizing: "border-box" }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Medication adherence scale */}
      <div style={{ marginTop: 20, paddingTop: 20, borderTop: "0.5px solid #e5e5e5" }}>
        <RatingField
          id="med_adherence"
          label="Medication adherence"
          desc="Overall compliance with prescribed medications observed during this shift"
          low="1 — Fully compliant"
          high="5 — Refused / non-compliant"
          labels={["Compliant", "Mostly", "Partial", "Poor", "Refused"]}
          value={data.med_adherence}
          onChange={onChange}
        />
      </div>
    </Card>
  );
}

function Section9({ data, onChange }) {
  const notApplicable = data.med_na === true;

  return (
    <Card title="Medical appointments">
      {/* N/A toggle */}
      <div
        onClick={() => onChange("med_na", !notApplicable)}
        style={{
          display: "flex", alignItems: "center", gap: 10, padding: "11px 14px",
          border: notApplicable ? `1.5px solid ${AMBER}` : "0.5px solid #d0d0d0",
          borderRadius: 10, cursor: "pointer", marginBottom: 20,
          background: notApplicable ? "#FFF8EC" : "#fff", transition: "all 0.15s",
        }}
      >
        <div style={{
          width: 18, height: 18, border: notApplicable ? `1.5px solid ${AMBER}` : "0.5px solid #d0d0d0",
          borderRadius: 3, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: notApplicable ? AMBER : "#fff", transition: "all 0.15s",
        }}>
          {notApplicable && <span style={{ color: "#fff", fontSize: 11 }}>✓</span>}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500, color: notApplicable ? AMBER : "#222" }}>No medical appointment this shift</div>
          <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>Tick if there was no appointment during this support session</div>
        </div>
      </div>

      {/* Rest of form — dimmed when N/A */}
      <div style={{ opacity: notApplicable ? 0.35 : 1, pointerEvents: notApplicable ? "none" : "auto", transition: "opacity 0.2s" }}>

        {/* Appointment description */}
        <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "0.5px solid #e5e5e5" }}>
          <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Appointment details</div>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>
            Describe the medical appointment — type, provider, purpose, and any outcomes or follow-up required
          </div>
          <textarea
            value={data.med_description || ""}
            onChange={e => onChange("med_description", e.target.value)}
            placeholder="e.g. GP visit at Westside Medical. Client reviewed medications, blood pressure checked. Follow-up booked in 4 weeks..."
            style={{
              width: "100%", border: "0.5px solid #d0d0d0", borderRadius: 8,
              padding: 10, fontSize: 13, fontFamily: "inherit", resize: "vertical",
              minHeight: 120, color: "#222", background: "#fff", lineHeight: 1.6,
            }}
          />
        </div>

        {/* Coping scale */}
        <RatingField
          id="med_coping"
          label="Client coping during appointment"
          desc="How the client managed emotionally and behaviourally throughout the medical appointment"
          low="1 — Calm and cooperative"
          high="5 — Unable to cope"
          labels={["Calm","Managed","Unsettled","Distressed","Unable"]}
          value={data.med_coping}
          onChange={onChange}
        />

      </div>
    </Card>
  );
}

function Section10({ data, onChange }) {
  const activities = [
    {
      id: "act_walk", label: "Walk",
      expand: {
        dropdown: { key: "act_walk_route", placeholder: "— Select route —", options: ["Tweed River walk", "Coolangatta beach", "Point Danger", "Local streets", "Other"] },
        rating: { id: "act_walk_engagement", label: "Engagement during walk", low: "1 — Fully engaged", high: "5 — Disengaged", labels: ["Good","Fair","Moderate","Poor","Severe"] },
      },
    },
    { id: "act_pay_bill",        label: "Pay bill" },
    { id: "act_depo",            label: "Depo appointment" },
    { id: "act_doctor",          label: "Doctor's appointment" },
    { id: "act_chemist",         label: "Visit to chemist" },
    { id: "act_centrelink",      label: "Centrelink" },
    { id: "act_services_nsw",    label: "Services NSW" },
    {
      id: "act_drive", label: "Drive",
      expand: {
        dropdown: { key: "act_drive_destination", placeholder: "— Select destination —", options: ["Tweed River", "Coolangatta", "Point Danger", "Brunswick Heads", "Mwulanba", "Other"] },
      },
    },
    { id: "act_joint_laundry",   label: "Joint laundry" },
    { id: "act_joint_housework", label: "Joint housework" },
    { id: "act_social",          label: "Social and community interaction" },
    {
      id: "act_restaurant", label: "Lunch at restaurant",
      expand: {
        dropdown: { key: "act_restaurant_name", placeholder: "— Select restaurant —", options: ["Café on the beach", "Coolangatta hotel", "RSL club", "Local café", "Red Rooster", "KFC", "Hungry Jack's", "Sushi", "McDonald's", "Burger King", "Other"] },
        extraDropdowns: [
          { key: "act_restaurant_choking", placeholder: "— Choking hazard —", options: ["No choking concerns", "Eating too quickly", "Large bites observed", "Coughing during meal", "Guidance given on slower eating", "Active choking hazard"] },
          { key: "act_restaurant_eating", placeholder: "— Eating observations —", options: ["No concerns", "Texture concerns noted", "Poor appetite", "Distracted while eating", "Refused certain foods", "Required prompting to eat slowly"] },
        ],
      },
    },
  ];

  return (
    <Card title="Support activities">
      <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Activities</div>
      <div style={{ fontSize: 12, color: PURPLE, marginBottom: 14 }}>Select all activities completed during this shift</div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
        {activities.map(act => {
          const checked = !!data[act.id];
          const hasExpand = !!act.expand;
          return (
            <div key={act.id} style={{
              borderRadius: 10,
              border: checked ? `1.5px solid ${PURPLE}` : "0.5px solid #d0d0d0",
              background: checked ? "#f0effc" : "#fff",
              overflow: "hidden", transition: "all 0.15s",
            }}>
              {/* Row */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", cursor: "pointer" }}
                onClick={() => onChange(act.id, !checked)}>
                <div style={{
                  width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                  border: checked ? `1.5px solid ${PURPLE}` : "0.5px solid #bbb",
                  background: checked ? PURPLE : "#fff",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s",
                }}>
                  {checked && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
                </div>
                <span style={{ flex: 1, fontSize: 14, fontWeight: checked ? 500 : 400, color: checked ? PURPLE : "#333" }}>
                  {act.label}
                </span>
                {/* Inline dropdown for checked items with expand */}
                {checked && hasExpand && act.expand.dropdown && (
                  <select
                    value={data[act.expand.dropdown.key] || ""}
                    onChange={e => { e.stopPropagation(); onChange(act.expand.dropdown.key, e.target.value); }}
                    onClick={e => e.stopPropagation()}
                    style={{
                      border: "0.5px solid #d0d0d0", borderRadius: 8, padding: "6px 10px",
                      fontSize: 13, color: data[act.expand.dropdown.key] ? PURPLE : "#888",
                      background: "#fff", cursor: "pointer", fontFamily: "inherit",
                      maxWidth: 200,
                    }}
                  >
                    <option value="" disabled>{act.expand.dropdown.placeholder}</option>
                    {act.expand.dropdown.options.map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Expanded rating scale */}
              {checked && hasExpand && act.expand.rating && (
                <div style={{ padding: "0 14px 14px" }}>
                  <RatingField
                    id={act.expand.rating.id}
                    label={act.expand.rating.label}
                    desc=""
                    low={act.expand.rating.low}
                    high={act.expand.rating.high}
                    labels={act.expand.rating.labels}
                    value={data[act.expand.rating.id]}
                    onChange={onChange}
                  />
                </div>
              )}

              {/* Extra compact dropdowns (e.g. choking / eating observations) */}
              {checked && hasExpand && act.expand.extraDropdowns && (
                <div style={{ padding: "0 14px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
                  {act.expand.extraDropdowns.map(dd => (
                    <select
                      key={dd.key}
                      value={data[dd.key] || ""}
                      onChange={e => onChange(dd.key, e.target.value)}
                      onClick={e => e.stopPropagation()}
                      style={{
                        width: "100%", border: "0.5px solid #d0d0d0", borderRadius: 8,
                        padding: "8px 10px", fontSize: 12,
                        color: data[dd.key] ? PURPLE : "#888",
                        background: "#fff", cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      <option value="" disabled>{dd.placeholder}</option>
                      {dd.options.map(o => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 3 }}>Activity notes</div>
        <div style={{ fontSize: 12, color: PURPLE, marginBottom: 8 }}>Any observations, incidents, or details from activities this shift</div>
        <textarea
          value={data.act_notes || ""}
          onChange={e => onChange("act_notes", e.target.value)}
          placeholder="Add notes here..."
          style={{
            width: "100%", border: "0.5px solid #d0d0d0", borderRadius: 8,
            padding: 10, fontSize: 13, fontFamily: "inherit", resize: "vertical",
            minHeight: 110, color: "#222", background: "#fff", lineHeight: 1.6,
          }}
        />
      </div>
    </Card>
  );
}

function Section11({ data, onChange }) {
  const tasks = [
    { id: "swt_floors",     label: "Floors vacuumed / mopped",          desc: "Floors swept, vacuumed, or mopped during the shift" },
    { id: "swt_kitchen",    label: "Kitchen cleaned",                    desc: "Benches, sink, and cooking surfaces wiped down" },
    { id: "swt_folded",     label: "Clothes folded",                     desc: "Clean laundry folded and put away" },
    { id: "swt_bins",       label: "Bins emptied / put out",             desc: "Indoor bins emptied and/or wheelie bins put out" },
    { id: "swt_oldfood",    label: "Old food removed",                   desc: "Expired or spoiled food discarded from fridge and pantry" },
    { id: "swt_hazards",    label: "Fall hazards removed",               desc: "Trip hazards identified and cleared from walkways" },
    { id: "swt_continence", label: "Continence aids / socks checked",    desc: "Continence products and compression socks checked and changed as needed" },
    { id: "swt_bills",      label: "Bills / admin assistance",           desc: "Assistance provided with bills, paperwork, or administrative tasks" },
    { id: "swt_toilet",     label: "Toilet cleaned",                     desc: "Toilet bowl, seat, and surrounding area cleaned" },
    { id: "swt_laundry",    label: "Laundry washed",                     desc: "Clothes or linen placed in wash during the shift" },
    { id: "swt_bathroom",   label: "Bathroom cleaned",                   desc: "Shower, basin, and bathroom surfaces cleaned" },
    { id: "swt_food",       label: "Food levels checked",                desc: "Pantry and fridge checked for adequate food supply" },
    { id: "swt_fridge",     label: "Fridge organised",                   desc: "Fridge tidied, wiped, and items arranged safely" },
    { id: "swt_lifeline",   label: "Life line / personal alarm — checked, charged & worn", desc: "Personal alarm device confirmed functional, charged, and being worn by client" },
    { id: "swt_advocacy",   label: "Phone advocacy / coordination",      desc: "Phone calls made on behalf of client for advocacy or service coordination" },
    { id: "swt_weight",     label: "Weight recorded",                    desc: "Client's weight measured and recorded during the shift" },
  ];

  const groups = [
    { label: "Cleaning", ids: ["swt_floors","swt_kitchen","swt_toilet","swt_bathroom"] },
    { label: "Food & safety", ids: ["swt_oldfood","swt_hazards","swt_food","swt_fridge"] },
    { label: "Laundry & clothing", ids: ["swt_laundry","swt_folded"] },
    { label: "Household", ids: ["swt_bins"] },
    { label: "Client care", ids: ["swt_continence","swt_lifeline","swt_weight"] },
    { label: "Admin & coordination", ids: ["swt_bills","swt_advocacy"] },
  ];

  const taskMap = Object.fromEntries(tasks.map(t => [t.id, t]));

  return (
    <Card title="Support worker tasks">
      <div style={{ fontSize: 12, color: "#888", marginBottom: 16 }}>
        Record tasks completed or not completed during this support session
      </div>

      {groups.map((group, gi) => (
        <div key={group.label} style={{ marginBottom: gi < groups.length - 1 ? 20 : 0 }}>
          <SectionDivider label={group.label} />
          {group.ids.map(id => {
            const t = taskMap[id];
            const val = data[id];
            return (
              <div key={id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                marginBottom: 10, paddingBottom: 10,
                borderBottom: "0.5px solid #f0f0f0",
              }}>
                <div style={{ flex: 1, paddingRight: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: "#999", marginTop: 2 }}>{t.desc}</div>
                </div>
                <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                  {["Completed", "Not done"].map(opt => {
                    const sel = val === opt;
                    const col = opt === "Completed" ? GREEN : RED;
                    return (
                      <button key={opt} onClick={() => onChange(id, opt)}
                        style={{
                          border: sel ? `1.5px solid ${col}` : "0.5px solid #d0d0d0",
                          borderRadius: 8, padding: "5px 8px", fontSize: 11, fontWeight: 500,
                          cursor: "pointer", whiteSpace: "nowrap",
                          background: sel ? col : "#fff",
                          color: sel ? "#fff" : "#555",
                          transition: "all 0.15s",
                        }}>{opt}</button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </Card>
  );
}

function Section12({ data, onChange }) {
  const fields = [
    {
      id: "soc_quality",
      label: "Quality of social engagement",
      desc: "Observed quality of the client's interactions — with support worker, others in the home, or by phone/online",
      low: "1 — Warm and connected",
      high: "5 — Withdrawn / disengaged",
      labels: ["Warm", "Friendly", "Neutral", "Guarded", "Withdrawn"],
    },
    {
      id: "soc_isolation",
      label: "Indicators of social isolation",
      desc: "Signs the client has limited or no meaningful social contact outside of support sessions",
      low: "1 — Well connected",
      high: "5 — Severely isolated",
      labels: ["Connected", "Mild", "Moderate", "Notable", "Severe"],
    },
    {
      id: "soc_independent",
      label: "Ability for independent living",
      desc: "Observed capacity to manage daily tasks, make decisions, and live independently with minimal support",
      low: "1 — Highly independent",
      high: "5 — Unable to self-manage",
      labels: ["Independent", "Mostly", "Moderate", "Limited", "Unable"],
    },
  ];

  return (
    <Card title="Social connection">
      {fields.map(f => (
        <RatingField key={f.id} {...f} value={data[f.id]} onChange={onChange} />
      ))}
    </Card>
  );
}

// ─── Baseline data ────────────────────────────────────────────────────────────

const BASELINES = {
  behaviour: [
    { key: "mood",        label: "Mood",                    baseline: 2, section: "Mood on arrival" },
    { key: "behaviour",   label: "Behaviour",               baseline: 2, section: "Mood on arrival" },
    { key: "affect",      label: "Affect",                  baseline: 2, section: "Mood on arrival" },
    { key: "energy",      label: "Energy levels",           baseline: 2, section: "Mood on arrival" },
    { key: "engagement",  label: "Engagement with support", baseline: 2, section: "Mood on arrival" },
    { key: "distress",    label: "Emotional distress",      baseline: 1, section: "Mood on arrival" },
    { key: "soc_quality",    label: "Social engagement",       baseline: 2, section: "Social connection" },
    { key: "soc_isolation",  label: "Social isolation",        baseline: 1, section: "Social connection" },
    { key: "soc_independent",label: "Independent living",      baseline: 2, section: "Social connection" },
  ],
  physical: [
    { key: "phys_mobility", label: "Mobility",        baseline: 2, section: "Physical health" },
    { key: "phys_falls",    label: "Falls risk",      baseline: 1, section: "Physical health" },
    { key: "phys_fatigue",  label: "Fatigue",         baseline: 2, section: "Physical health" },
    { key: "phys_choking",  label: "Choking risk",    baseline: 1, section: "Physical health" },
    { key: "diet_app",      label: "Appetite",        baseline: 2, section: "Diet & nutrition" },
    { key: "diet_fluid",    label: "Fluid intake",    baseline: 2, section: "Diet & nutrition" },
    { key: "diet_beh",      label: "Dietary behaviour",baseline: 1, section: "Diet & nutrition" },
  ],
  dsm: [
    { key: "diag_schiz", label: "Schizophrenia",              severityKey: "sev_schiz", section: "DSM-5 Symptoms" },
    { key: "diag_bp1",   label: "Bipolar Disorder Type I",    severityKey: "sev_bp1",   section: "DSM-5 Symptoms" },
    { key: "diag_bp2",   label: "Bipolar Disorder Type II",   severityKey: "sev_bp2",   section: "DSM-5 Symptoms" },
    { key: "diag_asd",   label: "ASD",                        severityKey: "sev_asd",   section: "DSM-5 Symptoms" },
    { key: "diag_adhd",  label: "ADHD",                       severityKey: "sev_adhd",  section: "DSM-5 Symptoms" },
    { key: "diag_mdd",   label: "Major Depressive Disorder",  severityKey: "sev_mdd",   section: "DSM-5 Symptoms" },
    { key: "diag_anx",   label: "Anxiety Disorders",          severityKey: "sev_anx",   section: "DSM-5 Symptoms" },
  ],
};

const SCALE_LABELS = ["", "Good", "Fair", "Moderate", "Poor", "Severe"];

function DeviationBadge({ current, baseline }) {
  if (!current) return <span style={{ fontSize: 11, color: "#bbb" }}>Not rated</span>;
  const diff = current - baseline;
  const color = diff > 0 ? RED : diff < 0 ? "#4f86c6" : "#888";
  const label = diff > 0 ? "Above baseline" : diff < 0 ? "Below baseline" : "At baseline";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: TEXT_PRI }}>{SCALE_LABELS[current]} ({current}/5)</span>
      <span style={{
        fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20,
        background: color + "22", color, border: `1px solid ${color}55`,
      }}>{label}</span>
    </div>
  );
}

// ─── Storage helpers ───────────────────────────────────────────────────────────
const THREE_WEEKS_MS  = 21  * 24 * 60 * 60 * 1000;
const SIX_MONTHS_MS   = 182 * 24 * 60 * 60 * 1000;
const WARN_BEFORE_MS  =  14 * 24 * 60 * 60 * 1000; // warn 2 weeks before recalc

async function saveShiftRecord(clientId, formData) {
  const key = `history:${clientId}`;
  let history = [];
  try {
    const result = await window.storage.get(key);
    if (result) history = JSON.parse(result.value);
  } catch (_) {}
  history.push({ ts: Date.now(), data: formData });
  // Keep 3 years of records
  const cutoff = Date.now() - 3 * 365 * 24 * 60 * 60 * 1000;
  history = history.filter(r => r.ts >= cutoff);
  try { await window.storage.set(key, JSON.stringify(history)); } catch (_) {}
}

async function loadHistory(clientId) {
  const key = `history:${clientId}`;
  try {
    const result = await window.storage.get(key);
    if (result) return JSON.parse(result.value);
  } catch (_) {}
  return [];
}

// Load or compute the locked baseline record for a client
async function loadBaselineRecord(clientId) {
  const key = `baseline:${clientId}`;
  try {
    const result = await window.storage.get(key);
    if (result) return JSON.parse(result.value);
  } catch (_) {}
  return null;
}

async function saveBaselineRecord(clientId, record) {
  const key = `baseline:${clientId}`;
  try { await window.storage.set(key, JSON.stringify(record)); } catch (_) {}
}

// Compute group average from history for a set of keys over a time window
function computeGroupAvg(history, keys, fromTs, toTs) {
  const window = history.filter(r => r.ts >= fromTs && r.ts <= toTs);
  if (window.length < 3) return null;
  const allVals = [];
  window.forEach(r => {
    keys.forEach(k => { if (r.data[k]) allVals.push(r.data[k]); });
  });
  if (!allVals.length) return null;
  return Math.round(allVals.reduce((a, b) => a + b, 0) / allVals.length * 10) / 10;
}

// Build time-series array for a set of keys (averaged) and period from history
function buildTimeSeries(history, keys, period) {
  const now = Date.now();
  const counts = { weekly: 7, monthly: 30, yearly: 12 };
  const n = counts[period];
  const result = Array(n).fill(null);
  const buckets = period === "yearly" ? 30 * 86400000 : 86400000;
  const total = n * buckets;
  for (let i = 0; i < n; i++) {
    const start = now - (n - 1 - i) * buckets;
    const end = start + buckets;
    const recs = history.filter(r => r.ts >= start && r.ts < end);
    if (!recs.length) continue;
    const vals = [];
    recs.forEach(r => keys.forEach(k => { if (r.data[k]) vals.push(r.data[k]); }));
    if (vals.length) result[i] = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10;
  }
  return result;
}


function periodLabels(period) {
  const now = new Date();
  if (period === "weekly") return ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  if (period === "monthly") {
    return Array.from({ length: 30 }, (_, i) => i % 5 === 0 ? `${i + 1}` : "");
  }
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const start = now.getMonth();
  return Array.from({ length: 12 }, (_, i) => months[(start - 11 + i + 12) % 12]);
}

// Average multiple time series into one — null if all null at a point
function averageTimeSeries(seriesArr, n) {
  return Array.from({ length: n }, (_, i) => {
    const vals = seriesArr.map(s => s[i]).filter(v => v !== null);
    if (!vals.length) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10;
  });
}

function TimeSeriesGraph({ items, data, type, period, history, lockedBaseline, baselineProvisional }) {
  const W = 340;
  const H = 200;
  const PAD_L = 28;
  const PAD_R = 24;
  const PAD_T = 14;
  const PAD_B = 28;
  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;

  const getDataKey = (b) => type === "dsm" ? b.severityKey : b.key;
  const getCurrentVal = (b) => type === "dsm" ? (data[b.severityKey] || null) : (data[b.key] || null);
  const isActive = (b) => type === "dsm" ? !!data[b.key] : true;
  const activeItems = items.filter(b => isActive(b));
  const displayItems = activeItems.length > 0 ? activeItems : items;

  const labels = periodLabels(period);
  const n = labels.length;

  const allSeries = displayItems.map(b => {
    const series = buildTimeSeries(history, [getDataKey(b)], period);
    const cv = getCurrentVal(b);
    if (cv) series[n - 1] = cv;
    return series;
  });
  const avgSeries = averageTimeSeries(allSeries, n);
  const hasAnyData = avgSeries.some(v => v !== null);

  const yToSvg = (val) => PAD_T + chartH - ((val - 1) / 4) * chartH;
  const xToSvg = (idx) => PAD_L + (idx / Math.max(n - 1, 1)) * chartW;

  const validIdxs = avgSeries.map((v, i) => v !== null ? i : null).filter(i => i !== null);
  let pathD = "";
  validIdxs.forEach((idx, i) => {
    const x = xToSvg(idx);
    const y = yToSvg(avgSeries[idx]);
    pathD += i === 0 || validIdxs[i - 1] !== idx - 1 ? `M${x},${y}` : `L${x},${y}`;
  });

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      {[1,2,3,4,5].map(v => {
        const y = yToSvg(v);
        return (
          <g key={v}>
            <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke="#f0f0f0" strokeWidth="1" />
            <text x={PAD_L - 4} y={y + 3.5} fontSize="8" fill="#bbb" textAnchor="end">{v}</text>
          </g>
        );
      })}
      <line x1={PAD_L} y1={PAD_T + chartH} x2={W - PAD_R} y2={PAD_T + chartH} stroke="#e5e5e5" strokeWidth="0.5" />
      <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + chartH} stroke="#e5e5e5" strokeWidth="0.5" />
      <text x={8} y={PAD_T + chartH / 2} fontSize="7.5" fill="#bbb" textAnchor="middle" transform={`rotate(-90,8,${PAD_T + chartH / 2})`}>Severity</text>
      {labels.map((lbl, i) => lbl ? (
        <text key={i} x={xToSvg(i)} y={H - 8} fontSize="7.5" fill="#bbb" textAnchor="middle">{lbl}</text>
      ) : null)}

      {!hasAnyData && (
        <text x={PAD_L + chartW / 2} y={PAD_T + chartH / 2} fontSize="10" fill="#ccc" textAnchor="middle">
          No data recorded yet
        </text>
      )}
      {hasAnyData && pathD && (
        <path d={pathD} fill="none" stroke={PURPLE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" opacity="0.85" />
      )}
      {hasAnyData && avgSeries.map((v, i) => v !== null ? (
        <circle key={i} cx={xToSvg(i)} cy={yToSvg(v)} r={i === n - 1 ? 4 : 2.5}
          fill={PURPLE} stroke={i === n - 1 ? "#fff" : "none"} strokeWidth="1.5" opacity="0.9" />
      ) : null)}

      {/* Baseline — red dashed when locked, amber dashed when provisional (pre-3-weeks rolling avg) */}
      {lockedBaseline !== null && lockedBaseline !== undefined && (() => {
        const y = yToSvg(lockedBaseline);
        const col = baselineProvisional ? AMBER : RED;
        return (
          <g>
            <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y}
              stroke={col} strokeWidth="1.5" strokeDasharray={baselineProvisional ? "3 3" : "5 3"} opacity="0.85" />
            <text x={W - PAD_R + 2} y={y + 3.5} fontSize="7.5" fill={col} fontWeight="600">{lockedBaseline}</text>
          </g>
        );
      })()}
    </svg>
  );
}

function GraphLegend({ hasBaseline, provisional }) {
  const col = provisional ? AMBER : RED;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", padding: "4px 4px 6px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <div style={{ width: 16, height: 2.5, borderRadius: 2, background: PURPLE }} />
        <span style={{ fontSize: 9, color: TEXT_SEC }}>Group average</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <div style={{ width: 16, height: 0, borderTop: `1.5px dashed ${col}` }} />
        <span style={{ fontSize: 9, color: col, fontWeight: 600 }}>
          {!hasBaseline
            ? <>Established baseline<span style={{ color: TEXT_HINT, fontWeight: 400 }}> — pending data</span></>
            : provisional
              ? <>Provisional baseline<span style={{ color: TEXT_HINT, fontWeight: 400 }}> — rolling avg, locks at 3 weeks</span></>
              : "Established baseline"}
        </span>
      </div>
    </div>
  );
}


function Section13({ data, onChange, clientDiagnoses = [], clientId }) {

  const dsmBaselines = clientDiagnoses.length > 0
    ? BASELINES.dsm.filter(b => clientDiagnoses.includes(b.label))
    : BASELINES.dsm;

  const [period, setPeriod] = useState("weekly");
  const [history, setHistory] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  const [baselineRecord, setBaselineRecord] = useState(null); // { value, lockedAt, recalcDue }
  const [provisionalBaseline, setProvisionalBaseline] = useState(null); // rolling avg before 3 weeks
  const [showRecalcPrompt, setShowRecalcPrompt] = useState(false);

  const allBaselineKeys = [
    ...BASELINES.behaviour.map(b => b.key),
    ...BASELINES.physical.map(b => b.key),
    ...BASELINES.dsm.map(b => b.severityKey),
  ];

  // Rolling average across all recorded shifts (used pre-3-weeks as a working baseline)
  function computeRollingAverage(h) {
    const vals = [];
    h.forEach(r => {
      allBaselineKeys.forEach(k => { if (r.data[k]) vals.push(r.data[k]); });
    });
    return vals.length
      ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10
      : null;
  }

  function computeAndLockBaseline(h, now) {
    const fromTs = now - SIX_MONTHS_MS;
    const vals = [];
    h.filter(r => r.ts >= fromTs).forEach(r => {
      allBaselineKeys.forEach(k => { if (r.data[k]) vals.push(r.data[k]); });
    });
    const avg = vals.length
      ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10
      : null;
    return {
      value: avg,
      lockedAt: now,
      recalcDue: now + SIX_MONTHS_MS,
    };
  }

  useEffect(() => {
    if (!clientId) return;
    Promise.all([loadHistory(clientId), loadBaselineRecord(clientId)]).then(([h, bl]) => {
      setHistory(h);
      const now = Date.now();

      // Check if we should compute or recalculate the baseline
      const oldest = h.length ? Math.min(...h.map(r => r.ts)) : null;
      const hasThreeWeeks = oldest && (now - oldest) >= THREE_WEEKS_MS;

      if (!bl && hasThreeWeeks) {
        // First time: compute and lock baseline from all available history
        const newBl = computeAndLockBaseline(h, now);
        saveBaselineRecord(clientId, newBl);
        setBaselineRecord(newBl);
      } else if (!bl && !hasThreeWeeks) {
        // Pre-3-weeks: use a rolling average of every shift so far as a working baseline.
        // Not locked — recomputed each load until the 3-week mark is reached.
        setProvisionalBaseline(computeRollingAverage(h));
      } else if (bl) {
        // Check if 6-month lock period has expired
        const recalcDue = bl.lockedAt + SIX_MONTHS_MS;
        if (now >= recalcDue) {
          // Recalculate from last 6 months
          const newBl = computeAndLockBaseline(h, now);
          saveBaselineRecord(clientId, newBl);
          setBaselineRecord(newBl);
        } else {
          setBaselineRecord(bl);
          // Warn if within 2 weeks of recalculation
          if (now >= recalcDue - WARN_BEFORE_MS) {
            setShowRecalcPrompt(true);
          }
        }
      }
      setStorageReady(true);
    });
  }, [clientId]);

  // Get per-group baseline from locked record (same value for all groups)
  const lockedBaseline = baselineRecord?.value ?? null;
  // Working baseline to draw on graphs: locked value if established, otherwise the rolling average
  const workingBaseline = lockedBaseline ?? provisionalBaseline;
  const baselineIsProvisional = lockedBaseline === null && provisionalBaseline !== null;

  // Days remaining until the baseline locks at the 3-week mark
  const oldestTs = history.length ? Math.min(...history.map(r => r.ts)) : null;
  const daysUntilLock = oldestTs
    ? Math.max(0, Math.ceil((oldestTs + THREE_WEEKS_MS - Date.now()) / 86400000))
    : null;

  const daysUntilRecalc = baselineRecord
    ? Math.max(0, Math.round((baselineRecord.recalcDue - Date.now()) / 86400000))
    : null;

  const behaviourDeviations = BASELINES.behaviour.filter(b => data[b.key] && data[b.key] > b.baseline);
  const physicalDeviations  = BASELINES.physical.filter(b => data[b.key] && data[b.key] > b.baseline);
  const totalDeviations     = behaviourDeviations.length + physicalDeviations.length;

  const PeriodToggle = () => (
    <div style={{ display: "flex", gap: 5, marginBottom: 16 }}>
      {["weekly","monthly","yearly"].map(p => (
        <button key={p} onClick={() => setPeriod(p)}
          style={{
            flex: 1, padding: "7px 4px", borderRadius: 8, fontSize: 12, fontWeight: 500,
            cursor: "pointer", border: period === p ? `1.5px solid ${PURPLE}` : "0.5px solid #d0d0d0",
            background: period === p ? PURPLE : "#fff",
            color: period === p ? "#fff" : "#888", transition: "all 0.15s", fontFamily: "inherit",
            textTransform: "capitalize",
          }}>{p}</button>
      ))}
    </div>
  );

  const SectionGroup = ({ title, items, type }) => (
    <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "0.5px solid #e5e5e5" }}>
      <SectionDivider label={title} />
      <div style={{ background: "#fafafa", borderRadius: 10, padding: "10px 8px 6px", marginBottom: 12, border: "0.5px solid #eee" }}>
        <TimeSeriesGraph items={items} data={data} type={type} period={period} history={history} lockedBaseline={workingBaseline} baselineProvisional={baselineIsProvisional} />
        <GraphLegend hasBaseline={workingBaseline !== null} provisional={baselineIsProvisional} />
      </div>

      {/* Row list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map(b => {
          const current = type === "dsm" ? data[b.severityKey] : data[b.key];
          const isDsm = type === "dsm";
          const isActive = isDsm ? !!data[b.key] : true;
          const diff = !isDsm && current ? current - b.baseline : 0;
          const dsmDiff = isDsm && current ? current - 2 : 0;
          const effectiveDiff = isDsm ? dsmDiff : diff;
          const rowColor = !current || (isDsm && !isActive) ? "#ccc"
            : effectiveDiff > 0 ? RED
            : effectiveDiff < 0 ? "#4f86c6"
            : "#888";

          return (
            <div key={b.key} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "9px 12px", borderRadius: 8,
              border: `1px solid ${(!isActive && isDsm) ? "#e5e5e5" : rowColor === "#ccc" ? "#e5e5e5" : rowColor + "55"}`,
              background: (!isActive && isDsm) ? "#fff" : rowColor === "#ccc" ? "#fff" : rowColor + "11",
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: isActive || !isDsm ? 500 : 400, color: isDsm && !isActive ? "#aaa" : "#222" }}>{b.label}</div>
                <div style={{ fontSize: 11, color: "#bbb", marginTop: 1 }}>{b.section}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                {isDsm ? (
                  isActive
                    ? current
                      ? <span style={{ fontSize: 12, fontWeight: 600, color: rowColor }}>{SCALE_LABELS[current]} ({current}/5)</span>
                      : <span style={{ fontSize: 11, color: AMBER }}>Active — not rated</span>
                    : <span style={{ fontSize: 11, color: "#ccc" }}>Not applicable</span>
                ) : (
                  <DeviationBadge current={current} baseline={b.baseline} />
                )}
              </div>
            </div>
          );
        })}
        {type !== "dsm" && items.filter(b => !data[b.key]).length === items.length && (
          <div style={{ fontSize: 12, color: "#bbb", fontStyle: "italic" }}>No ratings recorded in this area</div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Card title="Baseline & deviations">
        {/* Period toggle */}
        <PeriodToggle />

        {/* Recalculation warning */}
        {showRecalcPrompt && (
          <div style={{ padding: "10px 14px", borderRadius: 10, marginBottom: 14, background: AMBER + "18", border: `1px solid ${AMBER}55` }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: AMBER }}>⚠ Baseline recalculation due in {daysUntilRecalc} day{daysUntilRecalc !== 1 ? "s" : ""}</div>
            <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
              The established baseline will be automatically recalculated using the last 6 months of shift data. The red line on the graphs will update at that time.
            </div>
          </div>
        )}

        {/* Baseline status — no data yet */}
        {storageReady && !lockedBaseline && !baselineIsProvisional && (
          <div style={{ padding: "10px 14px", borderRadius: 10, marginBottom: 14, background: "#f5f5f5", border: "0.5px solid #e5e5e5" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#888" }}>Baseline not yet established</div>
            <div style={{ fontSize: 11, color: "#bbb", marginTop: 4 }}>
              A baseline will be calculated automatically once 3 weeks of shift data has been recorded. It will then remain fixed for 6 months before recalculating.
            </div>
          </div>
        )}

        {/* Baseline status — provisional rolling average (pre-3-weeks) */}
        {storageReady && baselineIsProvisional && (
          <div style={{ padding: "10px 14px", borderRadius: 10, marginBottom: 14, background: AMBER + "14", border: `1px solid ${AMBER}44` }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: AMBER }}>Provisional baseline: {provisionalBaseline}</div>
            <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
              Rolling average of all shifts so far. This updates with each new shift and locks as the established baseline
              {daysUntilLock !== null ? ` in ${daysUntilLock} day${daysUntilLock !== 1 ? "s" : ""}` : " once 3 weeks of data is recorded"}.
            </div>
          </div>
        )}

        {storageReady && lockedBaseline && !showRecalcPrompt && (
          <div style={{ padding: "10px 14px", borderRadius: 10, marginBottom: 14, background: RED + "11", border: `1px solid ${RED}33` }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: RED }}>Established baseline: {lockedBaseline}</div>
            <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
              Locked {new Date(baselineRecord.lockedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })} · Recalculates in {daysUntilRecalc} day{daysUntilRecalc !== 1 ? "s" : ""}
            </div>
          </div>
        )}

        {/* Summary banner */}
        <div style={{
          padding: "12px 14px", borderRadius: 10, marginBottom: 20,
          background: totalDeviations === 0 ? "#e8f8f0" : totalDeviations <= 2 ? "#FFF8EC" : "#fff0f0",
          border: `1px solid ${totalDeviations === 0 ? GREEN : totalDeviations <= 2 ? AMBER : RED}55`,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: totalDeviations === 0 ? GREEN : totalDeviations <= 2 ? AMBER : RED }}>
            {totalDeviations === 0
              ? "✓ All observed ratings within expected baseline"
              : `⚠ ${totalDeviations} deviation${totalDeviations > 1 ? "s" : ""} from baseline detected this shift`}
          </div>
          <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
            Baseline reflects typical presentation. Deviations indicate ratings above expected levels.
          </div>
        </div>

        <SectionGroup title="Behaviour & mood" items={BASELINES.behaviour} type="behaviour" />
        <SectionGroup title="Physical health" items={BASELINES.physical} type="physical" />
        <SectionGroup title="DSM-5 diagnoses — status this shift" items={dsmBaselines} type="dsm" />
      </Card>

      {/* Deviation notes */}
      <Card title="Deviation notes">
        <div style={{ fontSize: 12, color: "#888", marginBottom: 12 }}>
          Record any context, explanations, or actions taken in response to deviations noted above
        </div>
        {totalDeviations > 0 && (
          <div style={{ marginBottom: 14 }}>
            {[...behaviourDeviations, ...physicalDeviations].map(b => (
              <div key={b.key} style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_PRI, marginBottom: 4 }}>{b.label}</div>
                <textarea
                  value={data[`dev_note_${b.key}`] || ""}
                  onChange={e => onChange(`dev_note_${b.key}`, e.target.value)}
                  placeholder={`Note any context or actions taken regarding ${b.label.toLowerCase()}...`}
                  style={{
                    width: "100%", border: "0.5px solid #d0d0d0", borderRadius: 8,
                    padding: 10, fontSize: 12, fontFamily: "inherit", resize: "vertical",
                    minHeight: 60, color: "#222", background: "#fff", lineHeight: 1.6,
                  }}
                />
              </div>
            ))}
          </div>
        )}
        <div>
          <div style={{ fontSize: 12, fontWeight: 500, color: TEXT_PRI, marginBottom: 4 }}>General deviation notes</div>
          <textarea
            value={data.dev_general_notes || ""}
            onChange={e => onChange("dev_general_notes", e.target.value)}
            placeholder="Any additional observations or context for this shift..."
            style={{
              width: "100%", border: "0.5px solid #d0d0d0", borderRadius: 8,
              padding: 10, fontSize: 12, fontFamily: "inherit", resize: "vertical",
              minHeight: 80, color: "#222", background: "#fff", lineHeight: 1.6,
            }}
          />
        </div>
      </Card>
    </>
  );
}

function Section14({ data, onChange }) {
  const items = [
    { id: "so_lifeline",   label: "Life line / personal alarm checked, charged & worn", desc: "Device confirmed functional, charged, and on client at end of shift" },
    { id: "so_falls",      label: "Fall hazards cleared",                                desc: "All trip hazards identified and removed from walkways and living areas" },
    { id: "so_home_safe",  label: "Home environment safe to leave",                     desc: "No unsafe conditions, open flames, or security concerns at departure" },
    { id: "so_client_in",  label: "Client safely inside upon signing off",               desc: "Client confirmed safely inside the home at the end of the shift" },
  ];

  const completedCount = items.filter(item => data[item.id] === true).length;
  const total = items.length;
  const allDone = completedCount === total;
  const pct = Math.round((completedCount / total) * 100);

  return (
    <>
      {/* Summary progress bar */}
      <Card>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 500, color: PURPLE }}>Shift sign-off</div>
            <div style={{ fontSize: 12, color: TEXT_SEC, marginTop: 2 }}>Confirm all safety checks before leaving</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: allDone ? GREEN : PURPLE }}>{completedCount}<span style={{ fontSize: 13, fontWeight: 400, color: TEXT_HINT }}>/{total}</span></div>
            <div style={{ fontSize: 10, color: TEXT_HINT }}>completed</div>
          </div>
        </div>
        <div style={{ height: 6, background: "#eee", borderRadius: 4, overflow: "hidden", marginBottom: 6 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: allDone ? GREEN : PURPLE, borderRadius: 4, transition: "width 0.3s" }} />
        </div>
        <div style={{ fontSize: 11, color: allDone ? GREEN : TEXT_HINT, fontWeight: allDone ? 600 : 400 }}>
          {allDone ? "✓ All checks complete — shift ready to submit" : `${total - completedCount} item${total - completedCount !== 1 ? "s" : ""} remaining`}
        </div>
      </Card>

      {/* Safety checks */}
      <Card>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: RED, marginBottom: 12 }}>Safety checks</div>
        {items.map((item, i) => {
          const checked = data[item.id] === true;
          return (
            <div key={item.id}
              onClick={() => onChange(item.id, !checked)}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "12px 14px", borderRadius: RADIUS_SM,
                border: checked ? `1.5px solid ${RED}` : BORDER,
                background: checked ? RED + "0d" : BG_MUTED,
                cursor: "pointer", marginBottom: i < items.length - 1 ? 8 : 0,
                transition: "all 0.15s",
              }}>
              <div style={{
                width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                border: checked ? `1.5px solid ${RED}` : BORDER_MED,
                background: checked ? RED : BG_CARD,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
              }}>
                {checked && <span style={{ color: "#fff", fontSize: 13, fontWeight: 700, lineHeight: 1 }}>✓</span>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: checked ? 500 : 400, color: TEXT_PRI }}>{item.label}</div>
                <div style={{ fontSize: 11, color: TEXT_HINT, marginTop: 2 }}>{item.desc}</div>
              </div>
            </div>
          );
        })}
      </Card>

    </>
  );
}

const SCALE_LABELS_FULL = ["", "Good (1)", "Fair (2)", "Moderate (3)", "Poor (4)", "Severe (5)"];

// Readable labels for non-DSM flaggable fields (flag key === `flag|<id>`)
const FLAG_FIELD_LABELS = {
  phys_mobility: { section: "Physical health", item: "Mobility" },
  phys_falls:    { section: "Physical health", item: "Falls risk" },
  phys_fatigue:  { section: "Physical health", item: "Fatigue" },
  phys_choking:  { section: "Physical health", item: "Choking hazard whilst eating" },
};

// Readable diagnosis names for DSM flag keys (flag key === `flag|<diagId>|<group>|<item>`)
const FLAG_DIAG_LABELS = {
  schiz: "Schizophrenia",
  bp1:   "Bipolar I",
  bp2:   "Bipolar II",
  asd:   "ASD",
  adhd:  "ADHD",
  mdd:   "Major Depressive Disorder",
  anx:   "Anxiety Disorders",
};

// Build the "flagged for medical / doctor attention" lines from a shift's data.
// Returns an array of strings: "Section — Item: Rating".
function buildFlaggedForMedical(d) {
  const lines = [];
  Object.keys(d).forEach((k) => {
    if (!k.startsWith("flag|") || !d[k]) return;
    const dataKey = k.slice(5); // strip "flag|"
    const ratingVal = d[dataKey];
    const rating = (typeof ratingVal === "number" && ratingVal >= 1 && ratingVal <= 5)
      ? SCALE_LABELS_FULL[ratingVal]
      : "Not rated";

    if (FLAG_FIELD_LABELS[dataKey]) {
      // Simple physical-health field
      const { section, item } = FLAG_FIELD_LABELS[dataKey];
      lines.push(`${section} — ${item}: ${rating}`);
    } else if (dataKey.includes("|")) {
      // DSM / EWS field: "<diagId>|<group>|<item>"
      const [diagId, group, item] = dataKey.split("|");
      const diag = FLAG_DIAG_LABELS[diagId] || diagId;
      const groupLabel = group === "EWS" ? "Early warning sign" : group;
      lines.push(`DSM-5 · ${diag} (${groupLabel}) — ${item}: ${rating}`);
    } else {
      // Fallback for any other flagged key
      lines.push(`${dataKey}: ${rating}`);
    }
  });
  return lines;
}

function generateRawReport(formData, timestamp, clientName) {
  const d = formData;
  const ts = new Date(timestamp).toLocaleString("en-AU", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const val = (k) => d[k] ? SCALE_LABELS_FULL[d[k]] : "Not recorded";
  const yn = (k) => d[k] || "Not recorded";
  const task = (k) => d[k] || "Not recorded";
  const bool = (k) => d[k] ? "Yes" : "No";
  const chk = (k) => d[k] === true ? "Completed" : "Not completed";
  const flaggedLines = buildFlaggedForMedical(d);
  const flaggedBlock = flaggedLines.length
    ? flaggedLines.map((l) => `• ${l}`).join("\n")
    : "None flagged this shift";

  return `GENLUMA — SHIFT REPORT (RAW DATA EXPORT)
Generated: ${ts}
Client: ${clientName || "Unknown client"}
─────────────────────────────────────────────────────────

SECTION 1 — MOOD ON ARRIVAL
Mood:                       ${val("mood")}
Behaviour:                  ${val("behaviour")}
Affect:                     ${val("affect")}
Energy levels:              ${val("energy")}
Engagement with support:    ${val("engagement")}
Observed emotional distress:${val("distress")}

─────────────────────────────────────────────────────────
SECTION 2 — HYGIENE
Overall hygiene appearance: ${val("hyg_app")}
Days since last shower:     ${val("hyg_shower")}
Body odour:                 ${val("hyg_odour")}
Hair brushed:               ${yn("hyg_hair_b")}
Hair washed:                ${yn("hyg_hair_w")}
Teeth brushed:              ${yn("hyg_teeth")}
Fingernails clipped:        ${yn("hyg_nails")}
Deodorant applied:          ${yn("hyg_deo")}
Clean clothes:              ${yn("hyg_clothes")}
Tasks — Showering:          ${task("task_shower")}
Tasks — Hair washed:        ${task("task_hair")}
Tasks — Teeth brushed:      ${task("task_teeth")}
Tasks — Deodorant:          ${task("task_deo")}
Tasks — Clothes changed:    ${task("task_clothes")}

─────────────────────────────────────────────────────────
SECTION 3 — DIET & NUTRITION
Appetite:                   ${val("diet_app")}
Meal completion:            ${val("diet_meal")}
Fluid intake:               ${val("diet_fluid")}
Dietary behaviour:          ${val("diet_beh")}
Engagement with meal support:${val("diet_eng")}
Physical signs of concern:  ${val("diet_phys")}

─────────────────────────────────────────────────────────
SECTION 4 — HOUSING
Cleanliness of living space: ${val("hou_clean")}
Home environment safety:    ${val("hou_safe")}
Tenancy stability:          ${val("hou_ten")}
Utilities & basic needs:    ${val("hou_util")}

─────────────────────────────────────────────────────────
SECTION 5 — FOOD SAFETY
Food storage & handling:    ${val("food_stor")}
Kitchen hygiene:            ${val("food_kit")}
Food safety & spoilage:     ${val("food_spoil")}
Concerns:                   ${d.food_concerns || "None noted"}

─────────────────────────────────────────────────────────
SECTION 6 — DSM-5 SYMPTOMS
Schizophrenia active:       ${bool("diag_schiz")}${d["diag_schiz"] ? `  Severity: ${val("sev_schiz")}` : ""}
Bipolar I active:           ${bool("diag_bp1")}${d["diag_bp1"] ? `  Severity: ${val("sev_bp1")}` : ""}
Bipolar II active:          ${bool("diag_bp2")}${d["diag_bp2"] ? `  Severity: ${val("sev_bp2")}` : ""}
ASD active:                 ${bool("diag_asd")}${d["diag_asd"] ? `  Severity: ${val("sev_asd")}` : ""}
ADHD active:                ${bool("diag_adhd")}${d["diag_adhd"] ? `  Severity: ${val("sev_adhd")}` : ""}
Major Depressive Disorder:  ${bool("diag_mdd")}${d["diag_mdd"] ? `  Severity: ${val("sev_mdd")}` : ""}
Anxiety Disorders:          ${bool("diag_anx")}${d["diag_anx"] ? `  Severity: ${val("sev_anx")}` : ""}

─────────────────────────────────────────────────────────
SECTION 7 — PHYSICAL HEALTH
Weight:                     ${d.phys_weight ? `${d.phys_weight} kg` : "Not recorded"}
Mobility:                   ${val("phys_mobility")}
Falls risk:                 ${val("phys_falls")}
Fatigue:                    ${val("phys_fatigue")}
Choking risk whilst eating: ${val("phys_choking")}
Pain locations:             ${["back","hip","bladder","neck","stomach","knee","feet","head","face","hand_fingers","elbow","arm"].filter(a => d[`pain_${a}`]?.checked).map(a => {
  const e = d[`pain_${a}`]; const sides = [e.left && "left", e.right && "right"].filter(Boolean).join("/");
  return a.replace("_"," ") + (sides ? ` (${sides})` : "");
}).join(", ") || "None indicated"}

─────────────────────────────────────────────────────────
SECTION 8 — MEDICATION
Morning medications:        ${d.med_morning || "Not recorded"}
Lunch medications:          ${d.med_lunch || "Not recorded"}
Afternoon medications:      ${d.med_afternoon || "Not recorded"}
Dinner medications:         ${d.med_dinner || "Not recorded"}
Medication adherence:       ${val("med_adherence")}
Depot injection due:        ${d.med_depot_due ? "Yes" : "No"}
Depot outcome:              ${d.med_depot_due ? (d.med_depot_outcome || "Not recorded") : "N/A"}
Depot notes:                ${d.med_depot_notes || "None"}

─────────────────────────────────────────────────────────
SECTION 9 — MEDICAL APPOINTMENT
Appointment this shift:     ${d.med_na ? "No" : "Yes"}
Details:                    ${!d.med_na ? (d.med_description || "Not recorded") : "N/A"}
Client coping:              ${!d.med_na ? val("med_coping") : "N/A"}

─────────────────────────────────────────────────────────
SECTION 10 — SUPPORT ACTIVITIES
Walk:                       ${bool("act_walk")}${d.act_walk ? "  Route: " + (d.act_walk_route || "Not selected") + "  Engagement: " + val("act_walk_engagement") : ""}
Pay bill:                   ${bool("act_pay_bill")}
Depo appointment:           ${bool("act_depo")}
Doctor's appointment:       ${bool("act_doctor")}
Visit to chemist:           ${bool("act_chemist")}
Centrelink:                 ${bool("act_centrelink")}
Services NSW:               ${bool("act_services_nsw")}
Drive:                      ${bool("act_drive")}${d.act_drive ? "  Destination: " + (d.act_drive_destination || "Not selected") : ""}
Joint laundry:              ${bool("act_joint_laundry")}
Joint housework:            ${bool("act_joint_housework")}
Social & community:         ${bool("act_social")}
Lunch at restaurant:        ${bool("act_restaurant")}${d.act_restaurant ? `  Venue: ${d.act_restaurant_name || "Not selected"}  Choking: ${d.act_restaurant_choking || "Not selected"}  Eating: ${d.act_restaurant_eating || "Not selected"}` : ""}
Activity notes:             ${d.act_notes || "None"}

─────────────────────────────────────────────────────────
SECTION 11 — SUPPORT WORKER TASKS
Floors vacuumed/mopped:     ${task("swt_floors")}
Kitchen cleaned:            ${task("swt_kitchen")}
Clothes folded:             ${task("swt_folded")}
Bins emptied/put out:       ${task("swt_bins")}
Old food removed:           ${task("swt_oldfood")}
Fall hazards removed:       ${task("swt_hazards")}
Continence aids checked:    ${task("swt_continence")}
Bills/admin assistance:     ${task("swt_bills")}
Toilet cleaned:             ${task("swt_toilet")}
Laundry washed:             ${task("swt_laundry")}
Bathroom cleaned:           ${task("swt_bathroom")}
Food levels checked:        ${task("swt_food")}
Fridge organised:           ${task("swt_fridge")}
Life line alarm:            ${task("swt_lifeline")}
Phone advocacy:             ${task("swt_advocacy")}
Weight recorded:            ${task("swt_weight")}

─────────────────────────────────────────────────────────
SECTION 12 — SOCIAL CONNECTION
Quality of social engagement:   ${val("soc_quality")}
Indicators of social isolation: ${val("soc_isolation")}
Ability for independent living: ${val("soc_independent")}

─────────────────────────────────────────────────────────
SECTION 14 — SHIFT SIGN-OFF (SAFETY CHECKS)
Life line / personal alarm checked, charged & worn: ${chk("so_lifeline")}
Fall hazards cleared:                                ${chk("so_falls")}
Home environment safe to leave:                      ${chk("so_home_safe")}
Client safely inside upon signing off:               ${chk("so_client_in")}

─────────────────────────────────────────────────────────
DEVIATION NOTES
${Object.entries(d).filter(([k]) => k.startsWith("dev_note_") && d[k]).map(([k, v]) => `${k.replace("dev_note_", "").replace(/_/g, " ")}: ${v}`).join("\n") || "None recorded"}
General notes: ${d.dev_general_notes || "None"}

─────────────────────────────────────────────────────────
⚠ FLAGGED FOR MEDICAL / DOCTOR ATTENTION
${flaggedBlock}

─────────────────────────────────────────────────────────
END OF RAW DATA EXPORT — GENLUMA
Copy and paste this into Claude for interpretation and shift report generation.
─────────────────────────────────────────────────────────`;
}

async function saveReport(clientId, formData, clientName) {
  const key = `reports:${clientId}`;
  let reports = [];
  try {
    const result = await window.storage.get(key);
    if (result) reports = JSON.parse(result.value);
  } catch (_) {}
  const newReport = { id: Date.now(), ts: Date.now(), raw: generateRawReport(formData, Date.now(), clientName) };
  reports.unshift(newReport);
  reports = reports.slice(0, 50); // keep last 50
  try { await window.storage.set(key, JSON.stringify(reports)); } catch (_) {}
  return newReport;
}

async function loadReports(clientId) {
  const key = `reports:${clientId}`;
  try {
    const result = await window.storage.get(key);
    if (result) return JSON.parse(result.value);
  } catch (_) {}
  return [];
}

function ReportHistoryPage({ clientId, clientName, otherClients = [], onSwitchClient, onBack, onHome }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    loadReports(clientId).then(r => { setReports(r); setLoading(false); });
  }, [clientId]);

  const copy = (report) => {
    navigator.clipboard.writeText(report.raw).then(() => {
      setCopied(report.id);
      setTimeout(() => setCopied(null), 2500);
    });
  };

  return (
    <div style={{ minHeight: "100vh", background: BG_PAGE, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <TopBar
        title="Report history"
        subtitle={`${clientName || "Client"} · ${reports.length} report${reports.length !== 1 ? "s" : ""}`}
        onBack={onBack}
        backLabel="Back to report"
        right={
          <button onClick={onHome}
            style={{ fontSize: 11, color: TEXT_SEC, background: "none", border: BORDER_MED, borderRadius: 16, padding: "4px 12px", cursor: "pointer", fontFamily: "inherit" }}>
            All clients
          </button>
        }
      />

      <div style={{ background: BG_CARD, borderBottom: BORDER, padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <GenlumaLogo size={22} />
        <span style={{ fontSize: 10, color: TEXT_HINT, letterSpacing: "0.06em", textTransform: "uppercase" }}>Shift reporting</span>
      </div>

      {otherClients.length > 0 && onSwitchClient && (
        <div style={{ background: BG_CARD, borderBottom: BORDER, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 11, color: TEXT_SEC, flexShrink: 0 }}>Viewing:</span>
          <button disabled
            style={{ fontSize: 12, fontWeight: 600, color: "#fff", background: PURPLE, border: "none", borderRadius: 16, padding: "5px 12px", fontFamily: "inherit" }}>
            {clientName}
          </button>
          {otherClients.map(oc => (
            <button key={oc.id} onClick={() => onSwitchClient(oc.id)}
              style={{ fontSize: 12, fontWeight: 500, color: PURPLE, background: "none", border: `1px solid ${PURPLE}55`, borderRadius: 16, padding: "5px 12px", cursor: "pointer", fontFamily: "inherit" }}>
              {oc.name}
            </button>
          ))}
        </div>
      )}

      <div style={{ padding: 14 }}>
        {loading && (
          <div style={{ textAlign: "center", color: TEXT_HINT, padding: 40, fontSize: 13 }}>Loading reports...</div>
        )}

        {!loading && reports.length === 0 && (
          <div style={{ background: BG_CARD, borderRadius: RADIUS_LG, border: BORDER, padding: 28, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
            <div style={{ fontSize: 15, fontWeight: 500, color: TEXT_PRI, marginBottom: 6 }}>No reports yet</div>
            <div style={{ fontSize: 13, color: TEXT_SEC }}>Complete and submit a shift report to generate your first entry.</div>
          </div>
        )}

        {!loading && reports.map((report, i) => {
          const isExp = expanded === report.id;
          const isCopied = copied === report.id;
          const date = new Date(report.ts);
          const dateStr = date.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
          const timeStr = date.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit" });

          return (
            <div key={report.id} style={{ background: BG_CARD, borderRadius: RADIUS_LG, border: isExp ? `1.5px solid ${PURPLE}55` : BORDER, marginBottom: 10, overflow: "hidden", transition: "border 0.15s" }}>
              {/* Header row */}
              <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div onClick={() => setExpanded(isExp ? null : report.id)} style={{ flex: 1, cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    {i === 0 && <PillBadge label="Latest" />}
                    <span style={{ fontSize: 14, fontWeight: 500, color: TEXT_PRI }}>{dateStr}</span>
                  </div>
                  <div style={{ fontSize: 12, color: TEXT_HINT }}>{timeStr} · {isExp ? "Tap to collapse" : "Tap to expand"}</div>
                </div>
                <button onClick={() => copy(report)}
                  style={{
                    padding: "8px 16px", borderRadius: RADIUS_SM, border: "none",
                    fontSize: 12, fontWeight: 600, cursor: "pointer",
                    background: isCopied ? GREEN : PURPLE, color: "#fff",
                    transition: "background 0.2s", flexShrink: 0,
                  }}>
                  {isCopied ? "✓ Copied" : "Copy"}
                </button>
              </div>

              {/* Expanded raw data */}
              {isExp && (
                <div style={{ borderTop: BORDER }}>
                  <div style={{ padding: "8px 16px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", background: BG_MUTED }}>
                    <div style={{ fontSize: 11, color: TEXT_SEC }}>Raw data export — paste into Claude for a written report</div>
                    <button onClick={() => copy(report)}
                      style={{ padding: "5px 12px", borderRadius: RADIUS_SM, border: "none", fontSize: 11, fontWeight: 600, cursor: "pointer", background: isCopied ? GREEN : "#333", color: "#fff", transition: "background 0.2s" }}>
                      {isCopied ? "✓ Copied" : "Copy all"}
                    </button>
                  </div>
                  <pre style={{
                    margin: 0, padding: "12px 16px 16px",
                    fontSize: 11, lineHeight: 1.75, color: TEXT_PRI,
                    fontFamily: "Menlo, Consolas, monospace",
                    whiteSpace: "pre-wrap", wordBreak: "break-word",
                    background: "#f9f9fb",
                    maxHeight: 420, overflowY: "auto",
                  }}>{report.raw}</pre>
                </div>
              )}
            </div>
          );
        })}

        {/* Claude prompt tip */}
        {!loading && reports.length > 0 && (
          <div style={{ background: PURPLE + "0d", border: `1px solid ${PURPLE}33`, borderRadius: RADIUS_LG, padding: "14px 16px", marginTop: 4 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: PURPLE, marginBottom: 6 }}>How to generate a shift report</div>
            <div style={{ fontSize: 12, color: TEXT_SEC, lineHeight: 1.7 }}>
              1. Tap <strong style={{ color: TEXT_PRI }}>Copy</strong> on any report above<br />
              2. Open a new Claude conversation<br />
              3. Paste and prompt: <em>"Please write a professional shift report based on this raw data"</em>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Clients & home screen ────────────────────────────────────────────────────

const DSM_ALL_LABELS = [
  "Schizophrenia",
  "Bipolar Disorder Type I",
  "Bipolar Disorder Type II",
  "Autism Spectrum Disorder (ASD)",
  "ADHD",
  "Major Depressive Disorder",
  "Anxiety Disorders",
];

const CLIENTS = [
  { id: "adam_morrison",         name: "Adam Morrison",         initials: "AM" },
  { id: "kathleen_parker",       name: "Kathleen Parker",       initials: "KP" },
  { id: "christopher_alexander", name: "Christopher Alexander", initials: "CA" },
  { id: "morris_hogan",          name: "Morris Hogan",          initials: "MH" },
  { id: "thomas_hogan",          name: "Thomas Hogan",          initials: "TH" },
  { id: "billy_meyer",           name: "Billy Meyer",           initials: "BM" },
  { id: "brian_herman",          name: "Brian Herman",          initials: "BH" },
];

const MED_TIMES = ["Morning", "Lunch", "Afternoon", "Night"];

// All keys used across the three baseline groups
const ALL_BASELINE_KEYS = [
  ...BASELINES.behaviour.map(b => b.key),
  ...BASELINES.physical.map(b => b.key),
  ...BASELINES.dsm.map(b => b.severityKey),
];

function ClientSparkline({ history, lockedBaseline, provisionalBaseline }) {
  const baseVal = lockedBaseline ?? provisionalBaseline ?? null;
  const baseIsProvisional = !lockedBaseline && provisionalBaseline != null;
  const baseCol = baseIsProvisional ? AMBER : RED;

  const now = Date.now();
  const WEEK = 7 * 86400000;

  // Determine how many weeks to show: from the client's first record up to now
  // (minimum 6 weeks so a new client still shows a sensible axis).
  const oldest = history.length ? Math.min(...history.map(r => r.ts)) : now;
  const weeksSpan = Math.max(6, Math.ceil((now - oldest) / WEEK) + 1);

  // Build one averaged point per week, oldest → newest.
  const points = Array.from({ length: weeksSpan }, (_, i) => {
    const weekEnd = now - (weeksSpan - 1 - i) * WEEK;
    const weekStart = weekEnd - WEEK;
    const recs = history.filter(r => r.ts > weekStart && r.ts <= weekEnd);
    if (!recs.length) return null;
    const vals = [];
    recs.forEach(r => ALL_BASELINE_KEYS.forEach(k => { if (r.data[k]) vals.push(r.data[k]); }));
    if (!vals.length) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10;
  });

  // Week labels (e.g. "W1", "W2" … relative; show date of week-ending every few)
  const weekLabel = (i) => {
    const d = new Date(now - (weeksSpan - 1 - i) * WEEK);
    return `${d.getDate()}/${d.getMonth() + 1}`;
  };

  const hasData = points.some(p => p !== null);

  // Layout: fixed per-week spacing so the chart GROWS in width as weeks accumulate.
  const PER_WEEK = 46;        // horizontal px per week column
  const PAD_L = 30;
  const PAD_R = 14;
  const PAD_T = 10;
  const PAD_B = 22;
  const H = 130;
  const chartH = H - PAD_T - PAD_B;
  const W = PAD_L + PAD_R + Math.max(1, weeksSpan - 1) * PER_WEEK;

  const yToSvg = (v) => PAD_T + chartH - ((v - 1) / 4) * chartH;
  const xToSvg = (i) => PAD_L + i * PER_WEEK;

  const validIdxs = points.map((p, i) => p !== null ? i : null).filter(i => i !== null);
  let pathD = "";
  validIdxs.forEach((idx, i) => {
    const x = xToSvg(idx);
    const y = yToSvg(points[idx]);
    pathD += i === 0 || validIdxs[i - 1] !== idx - 1 ? `M${x},${y}` : `L${x},${y}`;
  });

  return (
    // Horizontal scroll container so the chart can extend along the page week by week.
    <div style={{ width: "100%", overflowX: "auto", paddingBottom: 2 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        {/* Y-axis gridlines + labels 1–5 */}
        {[1, 2, 3, 4, 5].map(v => (
          <g key={v}>
            <line x1={PAD_L} y1={yToSvg(v)} x2={W - PAD_R} y2={yToSvg(v)} stroke="#f0f0f0" strokeWidth="1" />
            <text x={PAD_L - 6} y={yToSvg(v) + 3} fontSize="9" fill="#bbb" textAnchor="end">{v}</text>
          </g>
        ))}

        {/* Week labels along the bottom (every other week to avoid crowding) */}
        {points.map((_, i) => (i % 2 === 0 || i === weeksSpan - 1) ? (
          <text key={i} x={xToSvg(i)} y={H - 7} fontSize="8" fill="#bbb" textAnchor="middle">{weekLabel(i)}</text>
        ) : null)}

        {!hasData && (
          <text x={(PAD_L + W - PAD_R) / 2} y={PAD_T + chartH / 2} fontSize="10" fill="#ccc" textAnchor="middle">No data yet</text>
        )}

        {/* Baseline — red dashed when locked, amber dashed when provisional */}
        {baseVal && (
          <g>
            <line x1={PAD_L} y1={yToSvg(baseVal)} x2={W - PAD_R} y2={yToSvg(baseVal)}
              stroke={baseCol} strokeWidth="1.4" strokeDasharray={baseIsProvisional ? "3 3" : "5 3"} opacity="0.85" />
            <text x={W - PAD_R + 2} y={yToSvg(baseVal) + 3} fontSize="8" fill={baseCol} fontWeight="600">{baseVal}</text>
          </g>
        )}

        {/* Weekly average trend line */}
        {pathD && (
          <path d={pathD} fill="none" stroke={PURPLE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" opacity="0.9" />
        )}

        {/* Dots — newest emphasized */}
        {points.map((p, i) => p !== null ? (
          <circle key={i} cx={xToSvg(i)} cy={yToSvg(p)} r={i === weeksSpan - 1 ? 4 : 3}
            fill={PURPLE} stroke={i === weeksSpan - 1 ? "#fff" : "none"} strokeWidth="1.5" opacity="0.95" />
        ) : null)}
      </svg>
    </div>
  );
}

function HomeScreen({ onSelect, clientDiagnoses, onDiagnosisChange, clientMeds, onMedChange }) {
  const [selected, setSelected] = useState([]); // up to 2 client ids (double support)
  const MAX_SELECT = 2;

  const toggleSelect = (id) => {
    setSelected(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= MAX_SELECT) return prev; // cap at 2
      return [...prev, id];
    });
  };
  const [openDsm, setOpenDsm] = useState(null);
  const [openMed, setOpenMed] = useState(null);
  const [clientHistories, setClientHistories] = useState({});
  const [clientBaselines, setClientBaselines] = useState({});
  const [clientProvisional, setClientProvisional] = useState({});

  // Load history and baselines for all clients on mount
  useEffect(() => {
    Promise.all(CLIENTS.map(async client => {
      const [h, bl] = await Promise.all([
        loadHistory(client.id).catch(() => []),
        loadBaselineRecord(client.id).catch(() => null),
      ]);
      return { id: client.id, history: h, baseline: bl };
    })).then(results => {
      const histories = {};
      const baselines = {};
      const provisional = {};
      results.forEach(r => {
        histories[r.id] = r.history;
        baselines[r.id] = r.baseline;
        // If no locked baseline yet, compute a rolling average of all shifts so far
        if (!r.baseline) {
          const vals = [];
          r.history.forEach(rec => ALL_BASELINE_KEYS.forEach(k => { if (rec.data[k]) vals.push(rec.data[k]); }));
          provisional[r.id] = vals.length
            ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10
            : null;
        }
      });
      setClientHistories(histories);
      setClientBaselines(baselines);
      setClientProvisional(provisional);
    });
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: BG_PAGE, fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>
      <div style={{ background: BG_CARD, borderBottom: BORDER, padding: "24px 16px 20px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <GenlumaLogo size={144} />
      </div>

      <div style={{ padding: 14, flex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: TEXT_HINT, marginBottom: 12 }}>Clients</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {CLIENTS.map(client => {
            const selIndex = selected.indexOf(client.id);
            const isSel = selIndex !== -1;
            const atCap = selected.length >= MAX_SELECT && !isSel;
            const isDsmOpen = openDsm === client.id;
            const isMedOpen = openMed === client.id;
            const diagnoses = clientDiagnoses[client.id] || [];
            const meds = clientMeds[client.id] || [];
            const history = clientHistories[client.id] || [];
            const baseline = clientBaselines[client.id] || null;
            const provisional = clientProvisional[client.id] ?? null;
            const baseDisplay = baseline?.value ?? provisional;
            const baseIsProvisional = !baseline?.value && provisional != null;

            return (
              <div key={client.id} style={{ borderRadius: RADIUS_LG, border: isSel ? `1.5px solid ${PURPLE}` : BORDER, background: isSel ? PURPLE + "0d" : BG_CARD, overflow: "hidden", transition: "all 0.15s", opacity: atCap ? 0.5 : 1 }}>
                {/* Main row */}
                <div onClick={() => toggleSelect(client.id)}
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", cursor: atCap ? "default" : "pointer" }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: "50%", flexShrink: 0,
                    background: isSel ? PURPLE : "#e8e8f0",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700, color: isSel ? "#fff" : TEXT_HINT,
                    transition: "all 0.15s",
                  }}>{client.initials}</div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 500, color: isSel ? PURPLE : TEXT_PRI }}>{client.name}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 5 }}>
                      {diagnoses.length > 0
                        ? diagnoses.map(d => <PillBadge key={d} label={d} />)
                        : <span style={{ fontSize: 11, color: TEXT_HINT }}>No diagnoses assigned</span>}
                    </div>
                    {meds.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
                        {meds.map(m => <PillBadge key={m} label={m} color={GREEN} />)}
                      </div>
                    )}
                  </div>

                  {isSel && (
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: PURPLE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>{selIndex + 1}</span>
                    </div>
                  )}
                </div>

                {/* Weekly progress chart — full width, scrolls along as weeks accumulate */}
                <div style={{ padding: "0 16px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: TEXT_HINT }}>Weekly trend</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <div style={{ width: 12, height: 2, background: PURPLE, borderRadius: 1 }} />
                        <span style={{ fontSize: 8.5, color: TEXT_HINT }}>weekly avg</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <div style={{ width: 12, height: 0, borderTop: `1.5px dashed ${baseIsProvisional ? AMBER : RED}` }} />
                        <span style={{ fontSize: 8.5, color: baseDisplay ? (baseIsProvisional ? AMBER : RED) : TEXT_HINT }}>
                          {baseDisplay ? `${baseIsProvisional ? "prov" : "base"} ${baseDisplay}` : "base pending"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div style={{ background: BG_MUTED, border: BORDER, borderRadius: RADIUS_MD, padding: "6px 4px" }}>
                    <ClientSparkline history={history} lockedBaseline={baseline?.value} provisionalBaseline={provisional} />
                  </div>
                </div>
                <div onClick={e => { e.stopPropagation(); setOpenDsm(isDsmOpen ? null : client.id); setOpenMed(null); }}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", borderTop: BORDER, cursor: "pointer", background: isDsmOpen ? BG_MUTED : "transparent" }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: PURPLE }}>DSM-5 diagnoses</span>
                  <span style={{ fontSize: 11, color: TEXT_HINT, display: "inline-block", transform: isDsmOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▾</span>
                </div>
                {isDsmOpen && (
                  <div style={{ padding: "8px 16px 12px", borderTop: BORDER, background: BG_MUTED }}>
                    {DSM_ALL_LABELS.map(dx => {
                      const checked = diagnoses.includes(dx);
                      return (
                        <div key={dx} onClick={e => { e.stopPropagation(); onDiagnosisChange(client.id, dx, !checked); }}
                          style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", cursor: "pointer", borderBottom: BORDER }}>
                          <div style={{ width: 16, height: 16, borderRadius: 4, flexShrink: 0, border: checked ? `1.5px solid ${PURPLE}` : BORDER_MED, background: checked ? PURPLE : BG_CARD, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.12s" }}>
                            {checked && <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>✓</span>}
                          </div>
                          <span style={{ fontSize: 12, color: checked ? PURPLE : TEXT_PRI, fontWeight: checked ? 500 : 400 }}>{dx}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Medication schedule toggle */}
                <div onClick={e => { e.stopPropagation(); setOpenMed(isMedOpen ? null : client.id); setOpenDsm(null); }}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", borderTop: BORDER, cursor: "pointer", background: isMedOpen ? BG_MUTED : "transparent" }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: GREEN }}>Medication schedule</span>
                  <span style={{ fontSize: 11, color: TEXT_HINT, display: "inline-block", transform: isMedOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▾</span>
                </div>
                {isMedOpen && (
                  <div style={{ padding: "10px 16px 14px", borderTop: BORDER, background: BG_MUTED }}>
                    <div style={{ fontSize: 11, color: TEXT_HINT, marginBottom: 10 }}>Tick all medication times that apply to this client</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {MED_TIMES.map(time => {
                        const checked = meds.includes(time);
                        const col = checked ? GREEN : "#ccc";
                        return (
                          <div key={time} onClick={e => { e.stopPropagation(); onMedChange(client.id, time, !checked); }}
                            style={{
                              display: "flex", alignItems: "center", gap: 7, padding: "8px 14px",
                              borderRadius: RADIUS_SM, cursor: "pointer",
                              border: `1.5px solid ${checked ? GREEN : BORDER_MED.replace("0.5px solid ", "")}`,
                              background: checked ? GREEN + "0d" : BG_CARD,
                              transition: "all 0.15s",
                            }}>
                            <div style={{ width: 15, height: 15, borderRadius: 4, flexShrink: 0, border: `1.5px solid ${col}`, background: checked ? GREEN : BG_CARD, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.12s" }}>
                              {checked && <span style={{ color: "#fff", fontSize: 9, fontWeight: 700 }}>✓</span>}
                            </div>
                            <span style={{ fontSize: 13, fontWeight: checked ? 500 : 400, color: checked ? GREEN : TEXT_PRI }}>{time}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ padding: "12px 14px", background: BG_CARD, borderTop: BORDER }}>
        {selected.length > 0 && (
          <div style={{ fontSize: 11, color: TEXT_SEC, textAlign: "center", marginBottom: 8 }}>
            {selected.length === 2
              ? `Double support — ${selected.map(id => CLIENTS.find(c => c.id === id)?.name).join(" + ")}`
              : "Single support — tap another client to add a second (double support)"}
          </div>
        )}
        <PrimaryBtn
          label={
            selected.length === 0
              ? "Select a client to continue"
              : selected.length === 1
                ? `Start report — ${CLIENTS.find(c => c.id === selected[0])?.name}`
                : "Start double-support report →"
          }
          disabled={selected.length === 0}
          onClick={() => selected.length > 0 && onSelect(selected)}
        />
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function ShiftReport() {
  const [activeClients, setActiveClients] = useState([]); // 1 or 2 client ids for this shift
  const [activeTab, setActiveTab] = useState(0);          // which selected client is showing
  const [current, setCurrent] = useState(0);
  const [allClientData, setAllClientData] = useState({});
  const [clientDiagnoses, setClientDiagnoses] = useState({});
  const [clientMeds, setClientMeds] = useState({});
  const [showHistory, setShowHistory] = useState(false);
  const [historyClient, setHistoryClient] = useState(null); // which client's history to show
  const [diagLoaded, setDiagLoaded] = useState(false);

  // Load persisted diagnoses and meds on mount
  useEffect(() => {
    Promise.all([
      window.storage.get("client_diagnoses").catch(() => null),
      window.storage.get("client_meds").catch(() => null),
    ]).then(([diagResult, medResult]) => {
      if (diagResult) { try { setClientDiagnoses(JSON.parse(diagResult.value)); } catch (_) {} }
      if (medResult)  { try { setClientMeds(JSON.parse(medResult.value)); } catch (_) {} }
      setDiagLoaded(true);
    });
  }, []);

  const activeClient = activeClients[activeTab] || null; // the client currently being edited
  const formData = activeClient ? (allClientData[activeClient] || {}) : {};

  const handleChange = useCallback((key, val) => {
    setAllClientData(prev => ({
      ...prev,
      [activeClient]: { ...(prev[activeClient] || {}), [key]: val },
    }));
  }, [activeClient]);

  const handleDiagnosisChange = useCallback((clientId, dx, checked) => {
    setClientDiagnoses(prev => {
      const current = prev[clientId] || [];
      const updated = { ...prev, [clientId]: checked ? [...current, dx] : current.filter(d => d !== dx) };
      window.storage.set("client_diagnoses", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const handleMedChange = useCallback((clientId, time, checked) => {
    setClientMeds(prev => {
      const current = prev[clientId] || [];
      const updated = { ...prev, [clientId]: checked ? [...current, time] : current.filter(t => t !== time) };
      window.storage.set("client_meds", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const handleSelectClients = (clientIds) => {
    setActiveClients(clientIds);
    setActiveTab(0);
    setCurrent(0);
    setShowHistory(false);
  };
  const handleHome = () => {
    setActiveClients([]);
    setActiveTab(0);
    setCurrent(0);
    setShowHistory(false);
    setHistoryClient(null);
  };

  const handleSubmit = async () => {
    // Save a separate shift record + report for each client on this shift
    for (const id of activeClients) {
      const data = allClientData[id] || {};
      await saveShiftRecord(id, data);
      await saveReport(id, data, CLIENTS.find(c => c.id === id)?.name);
    }
    // Clear this shift's data for all involved clients
    setAllClientData(prev => {
      const next = { ...prev };
      activeClients.forEach(id => { next[id] = {}; });
      return next;
    });
    setCurrent(0);
    setHistoryClient(activeClients[0]);
    setShowHistory(true);
  };

  if (!diagLoaded) return (
    <div style={{ minHeight: "100vh", background: BG_PAGE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ fontSize: 13, color: TEXT_HINT }}>Loading...</div>
    </div>
  );

  if (activeClients.length === 0) return (
    <HomeScreen
      onSelect={handleSelectClients}
      clientDiagnoses={clientDiagnoses}
      onDiagnosisChange={handleDiagnosisChange}
      clientMeds={clientMeds}
      onMedChange={handleMedChange}
    />
  );

  if (showHistory) {
    const histId = historyClient || activeClients[0];
    return (
      <ReportHistoryPage
        clientId={histId}
        clientName={CLIENTS.find(c => c.id === histId)?.name}
        otherClients={activeClients.filter(id => id !== histId).map(id => ({ id, name: CLIENTS.find(c => c.id === id)?.name }))}
        onSwitchClient={setHistoryClient}
        onBack={() => setShowHistory(false)}
        onHome={handleHome}
      />
    );
  }

  const client = CLIENTS.find(c => c.id === activeClient);
  const activeDiagnoses = clientDiagnoses[activeClient] || [];
  const isLast = current === SECTIONS.length - 1;
  const isDouble = activeClients.length > 1;

  const sectionComponents = [
    <Section1 data={formData} onChange={handleChange} />,
    <Section2 data={formData} onChange={handleChange} />,
    <Section3 data={formData} onChange={handleChange} />,
    <Section4 data={formData} onChange={handleChange} />,
    <Section5 data={formData} onChange={handleChange} />,
    <Section6 data={formData} onChange={handleChange} clientDiagnoses={activeDiagnoses} />,
    <Section7 data={formData} onChange={handleChange} />,
    <Section8 data={formData} onChange={handleChange} clientMeds={clientMeds[activeClient] || []} />,
    <Section9 data={formData} onChange={handleChange} />,
    <Section10 data={formData} onChange={handleChange} />,
    <Section11 data={formData} onChange={handleChange} />,
    <Section12 data={formData} onChange={handleChange} />,
    <Section13 data={formData} onChange={handleChange} clientDiagnoses={activeDiagnoses} clientId={activeClient} />,
    <Section14 data={formData} onChange={handleChange} />,
  ];

  return (
    <div style={{ minHeight: "100vh", background: BG_PAGE, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <TopBar
        title={client.name}
        subtitle={isDouble ? `Double support · Section ${SECTIONS[current].id} of 14` : `Section ${SECTIONS[current].id} of 14`}
        onBack={handleHome}
        backLabel="All clients"
        right={
          <>
            <button onClick={() => { setHistoryClient(activeClient); setShowHistory(true); }}
              style={{ fontSize: 11, color: PURPLE, background: "none", border: `1px solid ${PURPLE}55`, borderRadius: 16, padding: "4px 12px", cursor: "pointer", fontFamily: "inherit", fontWeight: 500 }}>
              Reports
            </button>
            <PillBadge label={`☐ ${SECTIONS[current].label}`} />
          </>
        }
      />

      {/* Client tabs (double support) */}
      {isDouble && (
        <div style={{ display: "flex", gap: 6, padding: "10px 14px", background: BG_CARD, borderBottom: BORDER }}>
          {activeClients.map((id, i) => {
            const c = CLIENTS.find(cl => cl.id === id);
            const on = i === activeTab;
            return (
              <button key={id} onClick={() => setActiveTab(i)}
                style={{
                  flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  padding: "9px 10px", borderRadius: RADIUS_MD, cursor: "pointer", fontFamily: "inherit",
                  border: on ? `1.5px solid ${PURPLE}` : BORDER_MED,
                  background: on ? PURPLE : "#fff", transition: "all 0.15s",
                }}>
                <span style={{
                  width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 700,
                  background: on ? "rgba(255,255,255,0.25)" : "#e8e8f0",
                  color: on ? "#fff" : TEXT_HINT,
                }}>{c?.initials}</span>
                <span style={{ fontSize: 13, fontWeight: on ? 600 : 500, color: on ? "#fff" : TEXT_PRI }}>{c?.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Progress dots */}
      <div style={{ display: "flex", gap: 5, padding: "10px 14px", background: BG_CARD, borderBottom: BORDER, overflowX: "auto" }}>
        {Array.from({ length: 14 }, (_, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <button key={i} onClick={() => i < SECTIONS.length && setCurrent(i)}
              style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                border: active ? "none" : BORDER_MED,
                background: active ? PURPLE : done ? "#eee" : BG_CARD,
                color: active ? "#fff" : TEXT_HINT, fontSize: 11, fontWeight: active ? 600 : 400,
                cursor: i < SECTIONS.length ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>{i + 1}</button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ padding: 14 }}>
        {sectionComponents[current]}
      </div>

      {/* Footer nav */}
      <div style={{ padding: "12px 16px", background: BG_CARD, borderTop: BORDER, display: "flex", gap: 10, position: "sticky", bottom: 0 }}>
        <SecondaryBtn label="← Back" onClick={() => setCurrent(c => Math.max(0, c - 1))} />
        <PrimaryBtn
          label={isLast ? "Generate report →" : "Next →"}
          dark={isLast}
          onClick={() => isLast ? handleSubmit() : setCurrent(c => Math.min(SECTIONS.length - 1, c + 1))}
        />
      </div>
    </div>
  );
}
