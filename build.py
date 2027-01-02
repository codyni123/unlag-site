#!/usr/bin/env python3
"""Writes the site's HTML from one place, so the nav, footer and questions are never out of step.

    SUPPORT_EMAIL=... python3 build.py            (publish.sh runs this)

parts/privacy.md is a copy of the app's own policy (store/privacy-policy.md in the app repo): change that
one first, then copy it here. The address is only ever a link behind "Email support", never text on a page.
"""
import hashlib, html, json, os, pathlib, re, sys

if "@" not in os.environ.get("SUPPORT_EMAIL", ""): sys.exit(__doc__)
HERE = pathlib.Path(__file__).resolve().parent
MAIL = "mailto:" + html.escape(os.environ["SUPPORT_EMAIL"].strip())
URL = "https://codyni123.github.io/unlag-site/"
TERMS = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
# None until release, when the page says "Coming soon". On release day set it to
# "https://apps.apple.com/app/id6851608450" and rebuild: the App Store badge takes over.
APP_STORE = None
UPDATED = "2027-01-01"  # the day the pages last changed, for sitemap.xml
STYLE = "style.css?v=" + hashlib.sha256((HERE / "style.css").read_bytes()).hexdigest()[:8]  # a new name whenever it changes
G = json.loads((HERE / "parts/glyphs.json").read_text())

# About these pages, not the app. Keep it true if analytics are ever added here.
WEBSITE = """<h2>This website</h2>
    <p>These pages set no cookies and have no analytics. GitHub hosts them and may log details such as your IP address to keep its service secure.</p>"""

FAQ = [
    ("How does Unlag decide what I should do?", "It starts from your usual sleep hours and works out where your body clock is each day of the trip. Light, sleep, coffee and optional melatonin are then timed around that. The timing follows published studies of how light and melatonin shift the human body clock, including <a href=\"https://pubmed.ncbi.nlm.nih.gov/12717008/\">Khalsa et al., 2003</a> and <a href=\"https://pubmed.ncbi.nlm.nih.gov/20410229/\">Burgess et al., 2010</a>."),
    ("When should I add my trip?", "Three days or more before you fly, if you can. The plan can then start moving your sleep at home. If you’re leaving tonight it still works, and more of the shift happens after you land."),
    ("What if I’m only there for two days?", "Tell Unlag when you fly home. On a short stay it can suggest staying on home time, so you don’t shift twice."),
    ("Do I have to take melatonin?", "No. It’s optional, and you can turn it off. The plan changes to match and tells you if it will take longer. Ask a doctor before taking it, especially if you’re pregnant, take other medicine or have a health condition."),
    ("What happens if my flight moves?", "Edit the trip and the plan is worked out again. That’s free for any plan you already have."),
    ("Does it work without internet?", "Yes. Plans are made on your device, so they work in airplane mode. There’s no account to create."),
    ("What does it run on?", "iPhone, iPad and iPhone Duo with iOS 26 or later."),
    ("Is this medical advice?", "No. Unlag is a planning tool. It doesn’t diagnose or treat any condition."),
]

SUPPORT = [
    ("Your plan", [
        ("The times look wrong.", "Check the date and time of each flight first. Each one is in the local time of the airport it belongs to, as on your ticket. Then check your usual bedtime and wake time in Settings, since the whole plan is built from them."),
        ("Which clock are the times in?", "The clock where you are. That’s home until take-off, and your destination from then on. The green times beside a day are your body’s time."),
        ("I can’t do one of the steps.", "Tap the step, then “I can’t do this”. Unlag plans the rest again and shows what it costs. You can put the step back from the Plan tab."),
        ("How do I add a connection or a meeting?", "Tap the plus, or edit the trip. “Add a connection” is under your flight. For a meeting or a wedding, use “Be awake for” further down."),
        ("How do I plan the way home?", "Open the Plan tab and tap “Plan the way home”. It’s included with the trip."),
    ]),
    ("Reminders and widgets", [
        ("I didn’t get a reminder.", "Open Settings in Unlag and look at Reminders. If it says they’re off, tap it and turn on notifications for Unlag."),
        ("How do I add the widget?", "Press and hold your Home Screen or Lock Screen, tap Edit or Customize, and look for Unlag."),
        ("Can I put the plan in my calendar?", "Yes. Open the Plan tab and tap the share button at the top. The calendar doesn’t update by itself, so share it again if the plan changes."),
    ]),
    ("Purchases", [
        ("What’s free?", "Your first plan, from start to finish, with changes and the way home. After that, one trip is $4.99, or unlimited trips are $19.99 a year. Prices are in US dollars and vary by country."),
        ("I paid and it isn’t showing.", "Open Settings in Unlag and tap Restore purchases, using the same Apple Account you paid with. Single trips come back too. If one is still missing, write to us."),
        ("How do I cancel the yearly plan?", "Open your device’s Settings, tap your name, then Subscriptions, and choose Unlag. Cancel at least a day before it renews."),
        ("Can I get a refund?", "Apple handles refunds. Ask at <a href=\"https://reportaproblem.apple.com\">reportaproblem.apple.com</a>."),
    ]),
    ("Your data", [
        ("I got a new phone. Where are my trips?", "Open Unlag on the new phone while it’s online and signed in to the same Apple Account, with iCloud on. Your trips appear by themselves."),
        ("Where are my trips kept?", "On your device and, if you use iCloud, in your own iCloud account. We never see them. Deleting a trip removes it from both."),
    ]),
]


def head(title, about, path, up):
    store = '<meta name="apple-itunes-app" content="app-id=6851608450">\n' if APP_STORE else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{about}">
<link rel="canonical" href="{URL}{path}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0c0e" media="(prefers-color-scheme: dark)">
{store}<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="{up}img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="{up}img/touch-icon.png">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{about}">
<meta property="og:type" content="website">
<meta property="og:url" content="{URL}{path}">
<meta property="og:image" content="{URL}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image:alt" content="Jet lag, planned hour by hour. A week of sleep, light and dark for a flight from New York to London.">
<link rel="stylesheet" href="{up}{STYLE}">
"""


# The icon's four bars, in the color of the text beside them.
MARK = '<svg viewBox="0 0 700 636" aria-hidden="true"><rect width="400" height="132" rx="44"/><rect x="100" y="168" width="400" height="132" rx="44"/><rect x="200" y="336" width="400" height="132" rx="44"/><rect x="300" y="504" width="400" height="132" rx="44"/></svg>'


def brand(up):
    return f'<a class="brand" href="{up or "./"}" aria-label="Unlag home">{MARK}Unlag</a>'


def nav(up, support=False):
    here = ' aria-current="page"' if support else ""
    return f"""<a class="skip" href="#main">Skip to content</a>
<nav class="nav" aria-label="Main"><div class="shell">
    {brand(up)}
    <div class="links"><a class="wide" href="{up}#day">The plan</a><a class="wide" href="{up}#science">The science</a><a href="{up}#price">Price</a><a class="wide" href="{up}#questions">Questions</a><a href="{up}support/"{here}>Support</a></div>
  </div></nav>
"""


def footer(up, script=""):
    store = f'<a href="{APP_STORE}">App Store</a>' if APP_STORE else ""
    return f"""<footer>
  <div class="shell">
    {brand(up)}
    <nav aria-label="Footer"><a href="{up}support/">Support</a><a href="{up}privacy/">Privacy</a><a href="{TERMS}">Terms of use</a>{store}</nav>
  </div>
</footer>
{script}</body>
</html>
"""


def faq(items):
    rows = "\n".join(f"      <details><summary>{q}</summary><p>{a}</p></details>" for q, a in items)
    return f'<div class="faq">\n{rows}\n    </div>'


def faq_data(items, path):
    """The same questions for search engines, word for word."""
    return {"@type": "FAQPage", "@id": URL + path + "#faq", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in items]}


def ld(*graph):
    return f'<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@graph": list(graph)}, ensure_ascii=False)}</script>\n'


def policy():
    updated, parts = "", []
    for line in filter(None, (HERE / "parts/privacy.md").read_text().splitlines()):
        if line.startswith("# "): continue
        if line.startswith("Last updated"): updated = line; continue
        title, body = re.fullmatch(r"\*\*(.+?)\.\*\* (.+)", line).groups()
        body = html.escape(body, quote=False).replace("'", "’").replace("{{contact}}", f'<a href="{MAIL}?subject=Unlag%20privacy">email us</a>')
        parts.append(f"<h2>{title}</h2>\n    <p>{body}</p>")
        if title == "Deleting your data": parts.append(WEBSITE)
    return updated, "\n    ".join(f'<section class="clause sides">{x}</section>' for x in parts)


def write(path, text):
    assert "{{" not in text and "[NEED" not in text, path
    file = HERE / path; file.parent.mkdir(exist_ok=True); file.write_text(text)


cta = (f'<div class="store"><a class="appstore" href="{APP_STORE}" aria-label="Download Unlag on the App Store"><img src="img/appstore-badge.svg" alt="Download on the App Store" width="168" height="56"></a><p class="note">Your first plan is free. iOS 26 or later.</p></div>'
       if APP_STORE else '<div class="soon"><img src="img/app-icon-512.png" alt="" width="52" height="52"><p><b>Coming soon to the App Store</b><span>Your first plan is free.</span></p></div>')
app = {"@type": "MobileApplication", "@id": URL + "#app", "name": "Unlag: Jet Lag Planner", "alternateName": "Unlag",
       "operatingSystem": "iOS 26 or later", "applicationCategory": "TravelApplication", "url": URL,
       "description": "A jet lag planner for iPhone and iPad. It times light, darkness, sleep and caffeine around your flights.",
       "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "image": URL + "img/app-icon-512.png"}
site = {"@type": "WebSite", "@id": URL + "#website", "url": URL, "name": "Unlag", "inLanguage": "en"}

part = lambda name: (HERE / "parts" / name).read_text().strip()
trip = part("trip.js").replace("/*PLANS*/", part("plans.json")).replace("/*GLYPHS*/", json.dumps(G))
home = part("home.html").replace("{{nav}}", nav("")).replace("{{cta}}", cta).replace("{{faq}}", faq(FAQ)).replace("{{trip}}", f"<script>\n{trip}\n</script>") + "\n"
for name, path in G.items(): home = home.replace("{{g_%s}}" % name, path)
# The page opens on bright light, or on a dark hour when the device is in dark mode. Set before anything is drawn.
opens = """<script>(function (d) { d.classList.add('js'); if (matchMedia('(prefers-color-scheme: dark)').matches) { d.dataset.now = 'shade'; d.dataset.under = 'free'; } })(document.documentElement)</script>
"""
write("index.html", head("Unlag: jet lag, planned hour by hour", "Enter your flight and get an hour-by-hour jet lag plan: when to get "
      "light, when to avoid it and when to sleep. For iPhone and iPad. Your first plan is free.", "", "")
      .replace('<html lang="en">', '<html lang="en" data-now="sun" data-under="sun">').replace('content="#ffffff"', 'content="#ffcc00"').replace('content="#0b0c0e"', 'content="#1c1c1e"')
      + opens + ld(site, app, faq_data(FAQ, "")) + "</head>\n<body>\n" + home + footer("", f"<script>\n{part('page.js')}\n</script>\n"))

sections = "\n".join(f'    <section class="group sides"><h2>{h}</h2>{faq(items)}</section>' for h, items in SUPPORT)
write("support/index.html", head("Support · Unlag", "Help with Unlag: plans, reminders, widgets and purchases, and how to reach "
      "us.", "support/", "../") + ld(faq_data([x for _, items in SUPPORT for x in items], "support/")) + "</head>\n<body>\n" + nav("../", True) + f"""<main class="shell prose" id="main">
    <div class="page-head"><h1>Support</h1><p class="intro">Most answers are below. If yours isn’t, write to us.</p></div>
    <div class="panel">
      <p><b>Get in touch</b>Tell us your flights and what looked wrong. For a bug, add your device and iOS version. A screenshot helps.</p>
      <a class="button" href="{MAIL}?subject=Unlag%20support">Email support</a>
    </div>
{sections}
</main>
""" + footer("../"))

updated, text = policy()
write("privacy/index.html", head("Privacy policy · Unlag", "Where Unlag keeps your trips, and what it never collects.", "privacy/", "../")
      + "</head>\n<body>\n" + nav("../") + f"""<main class="shell prose" id="main">
    <div class="page-head"><h1>Privacy policy</h1><p class="updated">{updated}</p></div>
    {text}
</main>
""" + footer("../"))

root = "/unlag-site/"
write("404.html", head("Page not found · Unlag", "That page doesn’t exist.", "404.html", root)
      .replace("index, follow, max-image-preview:large", "noindex") + "</head>\n<body>\n" + nav(root)
      + f"""<main class="shell nf" id="main"><div class="page-head"><h1>Wrong gate.</h1>
<p class="intro">That page doesn’t exist.</p></div>
<div class="board"><p class="hd"><i>Gate</i><i>To</i><i>Status</i></p><p class="off"><i>404</i><i>This page</i><i>Closed</i></p><a href="{root}"><i>1</i><i>Home</i><i>Boarding</i></a><a href="{root}support/"><i>2</i><i>Support</i><i>Open</i></a></div></main>
""" + footer(root))
urls = "".join(f"  <url><loc>{URL}{p}</loc><lastmod>{UPDATED}</lastmod></url>\n" for p in ("", "support/", "privacy/"))
write("sitemap.xml", f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
write("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n")

# For assistants that read a site's summary before its pages.
status = f"on the App Store: {APP_STORE}" if APP_STORE else "coming soon to the App Store"
write("llms.txt", f"""# Unlag

> Unlag is a jet lag planner for iPhone, iPad and iPhone Duo (iOS 26 or later). Enter a flight and it gives an hour-by-hour plan: when to get light, when to avoid it, when to sleep, when coffee is fine, and optional melatonin timing. The plan starts a few nights before departure and runs until the body clock is on local time.

- Status: {status}
- Price: the first plan is free. One more trip is $4.99. Unlimited trips are $19.99 a year. US prices.
- It plans around connections (up to three stops), short stays, and events such as a meeting or a wedding. The way home is included with a trip.
- If a step can't be done, Unlag plans the rest again and says what it costs.
- Plans are made on the device and work in airplane mode. There is no account to create. Trips are kept on the device and in the traveler's own iCloud, and Unlag's makers can't see them.
- The timing follows published studies of how light and melatonin shift the body clock, including Khalsa et al., 2003 and Burgess et al., 2010. Unlag itself hasn't been tested in a study.
- Unlag is a planning tool, not medical advice.

## Pages

- [Home]({URL}): what it does, a sample plan to move through, price and questions
- [Support]({URL}support/): help and contact
- [Privacy]({URL}privacy/): privacy policy
""")
