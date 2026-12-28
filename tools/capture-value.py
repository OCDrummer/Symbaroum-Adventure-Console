"""Capture a two-card example from the actual valuation helper, not a Foundry live sheet."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, subprocess, os, html
root=Path(__file__).resolve().parents[1]
script='''import {variableTemplate,realizedSystem} from "./scripts/value-rolls.mjs";const base=variableTemplate({cost:"1d20",number:1,description:"<p>A heavy iron skillet with a darkened cooking surface and a short sturdy handle. Faint circular markings are visible through soot.</p>"});console.log(JSON.stringify([base,realizedSystem(base,17)]));'''
base,owned=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=root))
def item(title,s):
 return f'<article><small>{title}</small><h2>Ancient Cook’s Skillet</h2><h3>Description</h3><div class="row"><b>Cost</b><span>{html.escape(str(s["cost"])) or "&nbsp;"}</span></div><div class="row"><b>Number</b><span>{s["number"]}</span></div><div class="description">{s["description"]}</div></article>'
markup='''<style>body{font:15px Arial,sans-serif;margin:0;background:#e5e3d6;color:#282a20}main{display:flex;gap:14px;padding:14px;width:810px;box-sizing:border-box;align-items:stretch}article{flex:1;min-width:0;background:#f0eddf;border:1px solid #817d68;border-radius:6px;padding:12px}small{font-size:11px;text-transform:uppercase;color:#38543c;font-weight:700}h2{font-size:19px;margin:12px 0}h3{background:#405240;color:white;padding:7px;text-align:center;font-size:14px}.row{display:flex;align-items:center;gap:10px;margin:6px 0}.row b{width:45%}.row span{flex:1;border:1px solid #a6a08e;background:#fbf6e5;padding:5px;text-align:center;min-height:18px}.description{border:1px solid #a6a08e;padding:10px;margin-top:9px;background:#fbf6e5;line-height:1.45}.description p{margin:0 0 8px}</style><main>'''+item('Items Directory — source',base)+item('Brackish — acquired copy',owned)+'</main>'
out=root/('assets/guide' if (root/'data/catalog.json').exists() else 'docs/wiki/images')/'Variable_Value_Example.png'
with sync_playwright() as p:
 browser=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROMIUM_PATH'))
 page=browser.new_page(viewport={'width':840,'height':450},device_scale_factor=1)
 page.set_content(markup);page.locator('main').screenshot(path=str(out));browser.close()
