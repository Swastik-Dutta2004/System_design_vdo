GOAL:    Explain why a server crash immediately after sending a Razorpay order request creates an uncertain outcome, why blind retries on restart risk duplicate Razorpay orders, and how state-driven PaymentOrder tracking + idempotency + reconciliation prevents duplicate order creation.
OUTPUT:  HyperFrames, 1080 x 1920 (9:16), 30 fps
TIME:    43.0 s x 30 fps = 1290 frames (scene cuts locked to ElevenLabs narration timestamps in assets/voice/words.json)
LOOK:    ground (deep obsidian-indigo architectural stage #0A0F1E -> #0E1525 with 2.5D perspective grid #334155 at 22% opacity and volumetric radial glows);
         ink (#F8FAFC primary text, #CBD5E1 secondary mono text);
         accents: blue/purple (#3B82F6 / #60A5FA / #8B5CF6 / #A78BFA) for system components & glowing data packets, crimson (#EF4444 / #FCA5A5) for crashes & duplicate hazards, emerald (#10B981 / #34D399) for verified success & settled state, amber (#F59E0B / #FDE68A) for uncertain state & reconciliation warnings;
         display face: Archivo Black (900) + Inter (900) for ₹/≠ glyphs at 44-54px;
         mono face: JetBrains Mono (700/800) at 28-32px for state labels and IDs;
         caption face: Inter (800) at 38px with blue/purple highlighted technical terms;
         medium: 2.5D layered SVG/HTML system-design diorama with crisp #070B14 outlines, animated Backend Server character rig, glowing directional conduits, and subtle camera parallax.
SAFEZONES:
  Symmetrical centered 9:16 mobile layout around x = 540px:
  x: 90px to 990px (balanced 90px side margins); titles at y: 210px..350px; main diagrams at y: 384px..1310px;
  centered captions at x: 70px..1010px, y: 1375px..1525px (46px Inter 800, clear gap below diagrams and above bottom player UI).
SHOTS:
  - Scene 1 (0.00-6.30s): Hook — Customer taps Pay ₹500, packet travels Customer -> Backend Server character -> Razorpay, then Backend Server suffers dramatic red crash immediately after sending the request.
  - Scene 2 (6.30-11.35s): Problem — Backend is down/dark while Razorpay holds an uncertain order state. Three uncertainty cards question Razorpay creation, DB persistence, and restart behavior.
  - Scene 3 (11.35-18.60s): Duplicate Order Problem — Backend restarts and blindly retries, causing Razorpay to spin up two distinct orders (order_Rzp01A, order_Rzp02B) tied to one customer payment attempt.
  - Scene 4 (18.60-33.00s): Solution — Idempotency & State-Driven Recovery. PaymentOrder transitions through pending_order_<key> -> creating_order_<key> -> calling_order_<key> before calling Razorpay; crash leaves it uncertain, shield blocks blind retry, reconciliation fetches existing order, and real Razorpay order ID (order_Rzp9xK2m) is saved.
  - Scene 5 (33.00-43.00s): Takeaway — Full synced pipeline Customer -> Backend -> Razorpay -> Database animates cleanly with final takeaway statement held steadily.
BANNED:
  - Static slide decks or bullet-list cards
  - Suggesting blind retries on uncertain Razorpay API outcomes
  - Repeating identical fade+slide-up entrances across scenes
  - Any primary text smaller than 28px or outside the 9:16 safe zone
