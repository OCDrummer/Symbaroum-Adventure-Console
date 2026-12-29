"""Validate real recovery markup and render-time sizing against a mock Foundry theme."""
import json, os, subprocess
from playwright.sync_api import sync_playwright

fixture = json.loads(subprocess.check_output(["node","--input-type=module","-e", '''
import {recoveryHTML,compactRecoveryLayout} from "./scripts/recovery.mjs";
console.log(JSON.stringify({html:recoveryHTML({title:"Fine Sand Hourglass",context:"Curiosity",quantity:1,remaining:1,value:"1d10+10",discoverer:"Orlan Chaderson [Jason1]",description:"A delicate hourglass."}),layout:compactRecoveryLayout.toString()}));
'''],text=True))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox"])
    page = browser.new_page()
    for width in (280, 200):
        page.set_content(f'<style>.chat button{{display:block!important;width:100%!important;min-width:28px!important;min-height:32px!important;margin:4px!important;padding:6px!important;color:black!important}} .chat button i{{font-size:19px!important;margin:5px!important}} .chat{{width:{width}px;font:12px Arial}}</style><div class="chat">'+fixture["html"]+'</div>')
        page.evaluate('''(layout)=>{
          const root=document.querySelector(".chat"),card=root.querySelector("[data-recovery-root]"),
            title=card.querySelector("[data-recovery-title-controls]"),
            footer=card.querySelector("[data-recovery-controls]");
          // Simulate old persisted HTML with the original inline header.
          title.style.display="inline";title.parentElement.style.display="block";
          title.innerHTML='<button title="Open Item Journal"><i class="fa-book-open"></i></button>';
          footer.innerHTML='<button title="Assign Item"><i class="fa-user-plus"></i></button><button title="Reveal Item to Players"><i class="fa-share-nodes"></i></button><button title="Manage Distribution"><i class="fa-gear"></i></button>';
          const row=document.createElement("div");row.dataset.recoveryIdentityRow="1";
          row.innerHTML='<span data-recovery-identity-label>Xtala’s Hourglass · Artifact</span><button title="Open True Identity Journal"><i class="fa-book-open"></i></button><button title="Reveal True Identity"><i class="fa-eye"></i></button>';
          footer.before(row);(new Function("return ("+layout+")"))()(root);
          // Very long titles wrap without pushing the right-hand icons away.
          if(root.clientWidth===200)card.querySelector("[data-recovery-title]").textContent="An Extremely Long Name of an Ancient Recovered Hourglass";
        }''',fixture["layout"])
        result=page.evaluate('''()=>{
          const rect=x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}};
          const title=document.querySelector("[data-recovery-title]"),header=[...document.querySelectorAll("[data-recovery-title-controls] button")];
          const row=document.querySelector("[data-recovery-identity-row]"),footer=document.querySelector("[data-recovery-controls]");
          return {title:rect(title),header:header.map(rect),headerColors:header.map(b=>getComputedStyle(b).color),identity:rect(row.querySelector("button")),identityRow:rect(row),footer:rect(footer),buttons:[...footer.querySelectorAll("button")].map(rect)};
        }''')
        a,=result["header"]
        assert a["w"]==18 and a["h"]==18,result
        assert a["x"]>=result["title"]["right"] and result["headerColors"]==["rgb(255, 255, 255)"],result
        assert result["identity"]["w"]==18 and result["identity"]["right"]<=result["identityRow"]["right"],result
        assert all(x["h"]==18 for x in result["buttons"]),result
        assert abs(result["buttons"][0]["x"]-result["footer"]["x"])<1,result
        assert all(abs(b["x"]-a["right"]-4)<1 for a,b in zip(result["buttons"],result["buttons"][1:])),result
        assert page.evaluate("""()=>{const footer=document.querySelector("[data-recovery-controls]"),details=footer.closest("details");details.open=false;return footer.parentElement.tagName==="SUMMARY"&&footer.getBoundingClientRect().height>0}""")
        page.evaluate("""(layout)=>{
          const root=document.querySelector(".chat"),footer=root.querySelector("[data-recovery-controls]");
          for(const b of footer.querySelectorAll("button:not([title='Manage Distribution'])"))b.remove();
          (new Function("return ("+layout+")"))()(root);
        }""",fixture["layout"])
        assert page.evaluate("""()=>{
          const footer=document.querySelector("[data-recovery-controls]"),gear=footer.querySelector("button");
          return Math.abs(gear.getBoundingClientRect().left-footer.getBoundingClientRect().left)<1;
        }""")
    browser.close()
print("Compact journal, reveal and distribution icons pass at 280px and 200px.")
