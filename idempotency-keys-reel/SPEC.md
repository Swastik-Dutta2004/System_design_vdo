GOAL:    The viewer viscerally understands why clicking "Pay" twice could double-charge them, and remembers that a client-generated Idempotency Key lets the server recognize retries and return the stored result instead of charging again.
OUTPUT:  HyperFrames, 1080 x 1920 (9:16), 30 fps
TIME:    ~38.0 s x 30 fps = 1140 frames (exact scene boundaries locked to ElevenLabs narration timestamps once generated)
LOOK:    ground (Scene 1 evening room #1A1423 with warm #FFB36B 28% radial lamp light; Scenes 2-5 deep slate-indigo architectural sanctum #0E1525 with 2.5D perspective floor grid at 14% opacity #334155);
         ink (#F8FAFC primary text, #CBD5E1 secondary mono text);
         accents: burnished gold #F59E0B (Idempotency-Key & safe conduit — rationed to key sigil, active key text, and final shield), crimson #EF4444 (timeout & duplicate charge hazard), emerald #10B981 (Pay CTA & verified single payment);
         display face: Archivo Black (900) at 68-78 px, tracking -0.02em;
         mono face: JetBrains Mono (700) at 30-34 px;
         caption/body face: Inter (700/800) at 44-48 px;
         medium: 2.5D illustrated architectural diorama with crisp #090D16 3px vector outlines, layered parallax planes, volumetric light beams (18-24% opacity), and physicalised UI/server monoliths;
         light and depth: upper-left key light, contact shadows offset 0px 14px blur 28px rgba(0,0,0,0.55), subtle 8% radial vignette at edges, filmic grain overlay 3%.
OBJECTS:
  1. Aarav (Customer character rig): consistent 2D illustrated character — dark wavy hair (#1E293B), warm skin (#D99B72), terracotta hoodie (#E07A5F) with collar seam, expressive eyebrows & blinking eyes, articulated right thumb/hand holding the smartphone. States: focused -> anxious/sweat-drop (timeout) -> relieved smile (conclusion).
  2. Smartphone Checkout Device: matte obsidian bezel (#1E293B) with 3px rim highlight (#475569), realistic ₹500 order summary ("Order #4821 · ₹500.00"), emerald "Pay ₹500" button with real press-depression state and spinner freeze.
  3. Request Courier Packets (Req #1 & Req #2): winged/arrowed 2.5D data capsules carrying a glowing ₹500 coin emblem and attached header tag (crimson hazard in Scene 2; golden `txn_abc123` key badge in Scenes 3-5).
  4. Payment Server Monolith ("Gateway Sentinel"): towering 2.5D isometric server column with illuminated intake gate, articulated sentinel scanner beam, status visor, and processing core.
  5. Idempotency Ledger ("The Vault"): stone-and-brass 2.5D database cylinder/slab storing indexed rows (`key: txn_abc123 | status: PAID | amount: ₹500 | resp: 200 OK`).
  6. Bank Settlement Core: downstream ₹500 vault chamber that opens only once on initial execution and stays sealed when the Sentinel intercepts duplicates.
SAFEZONES:
  All text, hero characters, interactive buttons, and diagrams sit inside the 9:16 cross-platform safe box:
  x: 120px to 888px (narrowing to 780px below y=840px); y: 288px to 1248px.
  Synchronized captions sit at y=1110px to 1235px (bottom edge >= 685px above frame bottom, safely clear of TikTok/Reels/Shorts UI).
MOTION:  camera moves: power2.inOut (dolly/zoom/pan);
         arrivals/entrances: power4.out / expo.out (0.35-0.55s);
         packet travel: power2.inOut along SVG/cubic paths (0.7-1.1s);
         character squash & button press: spring-like back.out(1.4) on scale/position only (never opacity);
         exits: power3.in (0.18-0.25s, ~45% shorter than entrances);
         title holds: >= 0.5s + 0.3s/word, dead still once landed.
SHOTS:
  - Scene 1 (0.0-5.2s, f0-f156): Hook — Close-up on Aarav & smartphone. Frame 0 already shows Aarav holding the glowing ₹500 checkout screen + hook title. Thumb presses Pay ₹500 (click + depression), spinner freezes with crimson timeout pulse, thumb panics and taps Pay again -> match-zoom into the phone button to enter the digital realm.
  - Scene 2 (5.2-12.5s, f156-f375): Problem — Inside the digital payment conduit. Two twin crimson request arrows burst out of the mobile node down toward an unguarded payment server & bank core. Danger meter flashes ₹500 -> ₹1,000 warning as both packets hit the core; title "Duplicate Requests = Duplicate Payments?" holds clearly.
  - Scene 3 (12.5-20.5s, f375-f615): Introducing Idempotency — Camera whips laterally to a clean golden conduit. A physicalized API request card builds line-by-line (`POST /payments`, `Amount: 50000`, highlighted `Idempotency-Key: txn_abc123`). A golden key detaches from the header and locks onto the Request Packet as it launches toward the Sentinel.
  - Scene 4 (20.5-30.5s, f615-f915): How the Server Handles It — Gateway Sentinel receives Request #1 (`txn_abc123`), checks the Idempotency Ledger (miss), executes ₹500 payment once, writes `txn_abc123 -> 200 OK` into the Ledger slab. Request #2 arrives with the same `txn_abc123`; Sentinel scanner flashes amber-emerald "KEY FOUND", blocks the bank path with an energy barrier, retrieves the stored `200 OK` response, and sends it back cleanly.
  - Scene 5 (30.5-38.0s, f915-f1140): Conclusion — Three retry packets (`txn_abc123`) stream in and cleanly bounce off to the cached response while only ONE ₹500 coin settles in the vault. Headline "Same Key -> Same Result" and "Safe Retries. No Duplicate Charges." land cleanly; camera pulls out to reveal the full unified architecture with Aarav smiling beside his settled ₹500 receipt.
BANNED:
  - Plain dark navy void with floating ungrounded rectangles
  - Generic pulsing/breathing loops on UI text or titles
  - Repeating the exact same fade+slide-up entrance across scenes
  - Corner HUD brackets, decorative frame borders, or docked watermarks
  - Claiming different idempotency keys map to the same operation
  - Any text smaller than 28px or outside the 9:16 cross-platform safe zone
QA:      Verify frame 0 (non-empty hook), midpoint of all 5 scenes, every transition seam (-0.2s/+0.2s), phone-width (360px) legibility, safe-zone compliance via `hyperframes check --json` + `snapshot --review`, and `ffprobe` + `hyperframes audio` loudness/sync check on rendered MP4.
