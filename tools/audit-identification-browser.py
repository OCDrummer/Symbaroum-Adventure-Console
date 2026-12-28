"""Exercise the actual player-card projection in the browser DOM."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
source=Path('scripts/chat-visibility.mjs').read_text().replace('export ','')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
    page=browser.new_page()
    page.add_script_tag(content=source)
    encounter='<div><details data-sym-section="body"><summary><a data-ac-card="encounter">Spring Elves</a></summary><details data-sym-section="art"><summary>Artwork</summary><img src="modules/example/elf.webp"></details><details><summary>Enemy Composition</summary><p>SECRET QUANTITIES</p></details><div data-ac-suggested-scenario="1"><div>Scenario 1</div><div>ENCOUNTER</div><div>Young elves weave garlands.</div><div>ENEMY</div><div>SECRET TACTICS</div></div><div>SECRET ALTERNATE SCENE</div></details></div>'
    out=page.evaluate('(html)=>publicCard(html).content',encounter)
    assert 'Young elves weave garlands.' in out and 'Spring Elves' in out and 'elf.webp' in out
    assert 'SECRET' not in out and 'data-ac-card' not in out
    ruin='<details data-sym-section="body"><summary><a data-ac-card="ruin">Counting House</a></summary><details><summary>Read Aloud</summary><div>Rows of grooves mark the counter.</div></details><div>Maximum finds — GM only: 7</div><details><summary>GM Guidance</summary><p>SECRET EXCAVATION</p></details></details>'
    out=page.evaluate('(html)=>publicCard(html).content',ruin)
    assert 'Rows of grooves' in out and 'Counting House' in out and 'Maximum finds' not in out and 'SECRET' not in out
    # All console families share the same safe public projection and interactive section layout.
    for family in ["Terrain","Ruin","Misfortune","Encounter","Find","Travel Start","Travel End","Search Start","Search End","Orientation","Stationary Discreet","Failed Searches","Condition","Corruption","Stigma","Transformation","Downtime Start","Downtime","Encounter Phase","Encounter Started","Encounter Suspended","Encounter Resumed","Encounter Completed","Encounter Abandoned","Read Aloud","Result"]:
        original='<details data-sym-card="'+family+'" data-sym-section="body"><summary>Example</summary><details data-sym-section="art"><summary>Artwork</summary><img src="modules/example/art.webp"></details><details><summary>Read Aloud</summary><div>Public narration.</div></details><details><summary>GM Guidance</summary><div>SECRET</div></details></details>'
        out=page.evaluate('(html)=>publicCard(html).content',original)
        assert "SECRET" not in out and "Public narration." in out, family
        page.locator("body").evaluate("(body,html)=>body.innerHTML=html",out)
        body=page.locator('details[data-sym-section="body"]')
        art=page.locator('details[data-sym-section="art"]')
        narration=page.locator('details[data-sym-section="Narration"]')
        assert body.count()==art.count()==narration.count()==1, family
        assert body.evaluate("(e)=>e.open") and art.evaluate("(e)=>e.open")
        art.locator("summary").click()
        assert body.evaluate("(e)=>e.open") and not art.evaluate("(e)=>e.open"), family
        body.locator(":scope > summary").click()
        assert not body.evaluate("(e)=>e.open"), family
        body.locator(":scope > summary").click()
        assert body.evaluate("(e)=>e.open") and not art.evaluate("(e)=>e.open"), family
    # Recovery projections retain their original status and title/art disclosure controls unchanged.
    recovery='<details data-sym-section="body"><summary><a data-recovery-title>Ring</a></summary><div>Available</div></details>'
    result=page.evaluate('(html)=>publicCard(html)',recovery)
    assert result["safe"] and result["content"]==recovery
    browser.close()
print('Safe player projections exclude enemy details, maximum finds, GM guidance and private links.')

