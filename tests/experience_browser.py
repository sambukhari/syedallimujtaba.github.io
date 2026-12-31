"Browser checks for the first-hand client experience directory."
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from functools import partial
import tempfile, os
ROOT=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        exe=os.environ.get("PORTFOLIO_CHROMIUM")
        browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'])
        for width,height in [(320,568),(390,844),(768,900),(1440,900)]:
            page=browser.new_page(viewport={"width":width,"height":height})
            # No external connections in local verification, except mock Google fonts with empty reply.
            page.route("**/*",lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith("data:") else route.abort())
            page.goto(base+"/")
            page.get_by_role("link",name="Read client case studies ↗").click()
            page.wait_for_url("**/experience/")
            assert page.locator("article.experience-card").count()==11
            assert page.locator("h1").count()==1
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"),width
            page.locator(".experience-index a[href='#spa']").click()
            assert page.locator("#spa").is_visible()
            assert page.evaluate("location.hash")=="#spa"
            page.locator(".experience-index a[href='#droplets']").click()
            assert page.evaluate("location.hash")=="#droplets"
            assert page.locator("#droplets").is_visible()
            assert page.locator("#droplets a").get_attribute("href")=="https://droplets.charity/"
            assert page.get_by_text("The subsequent production rollout is not verified.",exact=False).count()==1
            page.goto(base+"/projects/")
            page.get_by_role("link",name="Client case studies ↗",exact=True).click()
            page.wait_for_url("**/experience/")
            assert page.locator("article.experience-card").count()==11
            if width in (390,1440):
                page.screenshot(path=f"/tmp/portfolio-experience-{width}.png",full_page=False)
            print(f"PASS {width}×{height} home → experience, eleven cases, no horizontal overflow, directory link")
            page.close()
        browser.close()
finally:
    server.shutdown()
