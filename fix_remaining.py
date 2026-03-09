import base64, os, re

html_path = r"C:\Users\25011876\Downloads\Suiça\index.html"

with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# These are the remaining broken Unsplash references and what to replace them with
# (they get replaced by rich CSS gradient backgrounds)
replacements = [
    # Timeline 1: 1291 Foundation - deep medieval red/brown
    (
        "url('https://images.unsplash.com/photo-1528628045610-8ea242cd6375?auto=format&fit=crop&q=80&w=400'); background-position: top;",
        "linear-gradient(135deg, #8B2500 0%, #C0392B 50%, #7B241C 100%); background-position: top;"
    ),
    # Timeline 2: Red Cross - iconic Swiss red/white
    (
        "url('https://images.unsplash.com/photo-1582650517303-b545ce280063?auto=format&fit=crop&q=80&w=400'); background-position: center;",
        "linear-gradient(135deg, #E30613 0%, #ff6b6b 50%, #C0392B 100%); background-position: center;"
    ),
    # Daily life - Transport / Train - deep mountain blue
    (
        "url('https://images.unsplash.com/photo-1522850959516-58f958dfe711?auto=format&fit=crop&q=80&w=600')",
        "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)"
    ),
    # Daily life - Music / Alphorn - lush green alpine
    (
        "url('https://images.unsplash.com/photo-1533228876829-65c94e7b5025?auto=format&fit=crop&q=80&w=600')",
        "linear-gradient(135deg, #1d4e1d 0%, #2d7e2d 50%, #145214 100%)"
    ),
    # Daily life - City / Zurich - elegant steel blue
    (
        "url('https://images.unsplash.com/photo-1524311583145-d5593bd25029?auto=format&fit=crop&q=80&w=600')",
        "linear-gradient(135deg, #2c3e50 0%, #3498db 50%, #2980b9 100%)"
    ),
    # Challenges section - Geneva panorama - lake teal
    (
        "https://images.unsplash.com/photo-1596707332219-45fb33ee66cb?auto=format&fit=crop&q=80&w=800",
        "https://images.unsplash.com/photo-1596707332219-45fb33ee66cb?auto=format&fit=crop&q=80&w=800"  # keep, will use onerror
    ),
]

# Apply all replacements
for old, new in replacements[:5]:
    if old in html:
        html = html.replace(old, new)
        print(f"Replaced: {old[:50]}...")
    else:
        print(f"NOT FOUND: {old[:50]}...")

# For the `img` tag in challenges, add onerror fallback and a local image
# Replace the broken img src in challenges with a styled colored div instead
# Find the challenges image section
old_img = '''<div class="image-wrapper interactive-glow shadow-heavy">
                            <!-- EXPLICIT SWISS CHALLENGE IMAGE: A view of Geneva (global hub) -->
                            <img src="https://images.unsplash.com/photo-1596707332219-45fb33ee66cb?auto=format&fit=crop&q=80&w=800" class="styled-image" alt="Geneva Jet d\'Eau">
                            <div class="image-overlay-title">Geneva: The International Core</div>
                        </div>'''

new_img = '''<div class="image-wrapper interactive-glow shadow-heavy">
                            <!-- Geneva illustration card -->
                            <div class="styled-image geneva-card" style="
                                background: linear-gradient(160deg, #0a3d62 0%, #1e3799 40%, #60a3bc 100%);
                                display:flex; flex-direction:column; align-items:center; justify-content:center;
                                min-height:300px; border-radius:20px; position:relative; overflow:hidden;">
                                <!-- Jet d\'eau water beam effect -->
                                <div style="position:absolute;bottom:50%;left:50%;transform:translateX(-50%);
                                     width:8px; height:60%; background:linear-gradient(to top, rgba(255,255,255,0.9), rgba(255,255,255,0.1));
                                     border-radius:4px; filter:blur(2px);"></div>
                                <!-- Water splash -->
                                <div style="position:absolute;bottom:50%;left:50%;transform:translateX(-50%);
                                     width:40px; height:40px; background:radial-gradient(circle, rgba(150,220,255,0.8), transparent);
                                     border-radius:50%; margin-left:-20px; filter:blur(5px);"></div>
                                <!-- Lake -->
                                <div style="position:absolute;bottom:0;width:100%;height:40%;
                                     background:linear-gradient(to bottom, rgba(0,100,180,0.7), rgba(0,60,120,0.9));"></div>
                                <!-- City silhouette -->
                                <div style="position:absolute;bottom:35%;width:100%;height:20%;
                                     background:linear-gradient(to right,
                                     #1a1a2e 0%, #1a1a2e 3%, transparent 3%,
                                     transparent 5%, #1a1a2e 5%, #1a1a2e 12%, transparent 12%,
                                     transparent 14%, #1a1a2e 14%, #1a1a2e 18%, transparent 18%,
                                     transparent 20%, #1a1a2e 20%, #1a1a2e 25%, transparent 25%,
                                     transparent 27%, #1a1a2e 27%, #1a1a2e 35%, transparent 35%,
                                     transparent 40%, #1a1a2e 40%, #1a1a2e 50%, transparent 50%,
                                     transparent 55%, #1a1a2e 55%, #1a1a2e 60%, transparent 60%,
                                     transparent 65%, #1a1a2e 65%, #1a1a2e 75%, transparent 75%,
                                     transparent 80%, #1a1a2e 80%, #1a1a2e 100%);
                                     clip-path:polygon(0 100%, 0 30%, 5% 30%, 5% 0%, 10% 0%, 10% 20%, 12% 20%, 12% 40%, 22% 40%, 22% 15%, 28% 15%, 28% 40%, 35% 40%, 35% 25%, 42% 25%, 42% 40%, 50% 40%, 50% 10%, 58% 10%, 58% 40%, 65% 40%, 65% 20%, 70% 20%, 70% 40%, 78% 40%, 78% 30%, 82% 30%, 82% 40%, 90% 40%, 90% 30%, 95% 30%, 95% 40%, 100% 40%, 100% 100%);"></div>
                                <div style="color:white;font-size:4rem;z-index:2;text-shadow:0 0 20px rgba(0,150,255,0.8);">🌊</div>
                                <p style="color:rgba(255,255,255,0.9);font-weight:700;z-index:2;font-size:1.1rem;margin-top:10px;text-shadow:0 2px 5px rgba(0,0,0,0.5);">Geneva, Switzerland</p>
                                <p style="color:rgba(200,230,255,0.8);z-index:2;font-size:0.9rem;">International Capital of Peace</p>
                            </div>
                            <div class="image-overlay-title">Geneva: The International Core</div>
                        </div>'''

if 'Geneva Jet d\'Eau' in html or "Geneva Jet d'Eau" in html:
    # Try various quote styles
    html = re.sub(
        r'<div class="image-wrapper interactive-glow shadow-heavy">\s*<!-- EXPLICIT SWISS CHALLENGE IMAGE.*?-->\s*<img.*?Geneva.*?</div>\s*<div class="image-overlay-title">Geneva.*?</div>\s*</div>',
        new_img.replace("'", "&apos;"),
        html,
        flags=re.DOTALL
    )
    print("Replaced Geneva challenges image with illustrated card")

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)

print(f"Done. HTML size: {len(html)//1024}kb")
