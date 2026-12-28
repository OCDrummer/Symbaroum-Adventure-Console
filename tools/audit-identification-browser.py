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
    assert 'Young elves weave garlands.' in out and 'Scene Description' in out and 'elf.webp' in out
    assert 'Spring Elves' not in out, 'Do not reveal the private encounter title in a narration card'
    assert 'SECRET' not in out and 'data-ac-card' not in out
    ruin='<details data-sym-section="body"><summary><a data-ac-card="ruin">Counting House</a></summary><details><summary>Read Aloud</summary><div>Rows of grooves mark the counter.</div></details><div>Maximum finds — GM only: 7</div><details><summary>GM Guidance</summary><p>SECRET EXCAVATION</p></details></details>'
    out=page.evaluate('(html)=>publicCard(html).content',ruin)
    assert 'Rows of grooves' in out and 'Scene Description' in out and 'Maximum finds' not in out and 'SECRET' not in out
    assert 'Counting House' not in out, 'Narration uses the agreed player-facing title'
    browser.close()
print('Safe player projections exclude enemy details, maximum finds, GM guidance and private links.')
