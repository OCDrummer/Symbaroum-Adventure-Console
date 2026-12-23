# Actor Link Audit

[GM Tools](GM-Tools) · [Adventure](Adventure) · [Chat Examples](Chat-Examples)

## Overview

The Actor Link Audit is a standalone GM maintenance window. Use it after installing or renaming creatures, or if an enemy printed in an encounter card is not a clickable, draggable Actor link. It compares the world Actor directory with the named references in the module's Enemy / Exp. / Vet. composition tables, including managed encounter journal pages. It does not search arbitrary prose or import Actors from compendia.

The console automatically links unique exact matches (and its explicit built-in spelling aliases). The audit suggests additional matches but never silently chooses a fuzzy match. A confirmed mapping is stored in the current Foundry world. It changes subsequent card link generation, not the printed names, existing messages, journals, Actor sheets or token prototypes.

![Launch the separate maintenance window under Party Roster.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.25/assets/guide/V42_Actor_Audit_Launcher.png)

## 1. Scan and review

1. Open **GM Tools → Actor Link Audit → Open Actor Link Audit**. Keep the Adventure Console open if useful.
2. Click **Scan Actor Links**. It scans on demand, not each time the day is resolved. The section header reflects the last scan in this session.
3. Use the search field and status filter. Select an unresolved reference to see its proposed Actor and the number of encounter references; expand **View References** and click a journal title to inspect its underlying page.

| Status | Meaning | GM action |
|---|---|---|
| Linked | Unique exact/built-in alias match or confirmed valid UUID | No action needed |
| Possible Match | Similar spelling, punctuation or singular/plural name | Verify before linking |
| Ambiguous | Duplicate exact names or multiple plausible candidates | Select the specific Actor using name and UUID |
| Missing | No suitable Actor found | Import/create the correct Actor separately, rescan, then link |
| Broken | Previously confirmed Actor UUID no longer exists | Choose a replacement or remove the mapping |
| Ignored | GM marked an unresolved reference as intentionally unlinked | Remove Link / Ignore to revisit |

![Audit examples from the actual window renderer in a test world.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.25/assets/guide/V42_Actor_Audit_Window.png)

## 2. Example: Skullbiter Hatchlings

The composition table reads **Skullbiter Hatchlings**, but the world Actor is named **Skullbiter, Hatchling**.

1. Search for Skullbiter in the audit.
2. Select the reference; review the suggested Actor (its UUID distinguishes it from another actor with the same name).
3. Choose **Open Actor** to verify the creature and prototype token if needed.
4. Click **Link Actor**. This saves the world-level association. The status changes to Linked and the unresolved count falls.
5. Return to Adventure and generate an encounter using that reference. The printed name remains Skullbiter Hatchlings, now linked to your chosen Actor. Click to open its sheet or drag the link onto the scene canvas; standard Foundry permissions and token configuration still apply.

![Confirming the mapping links the original printed spelling to the chosen Actor.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.25/assets/guide/V42_Actor_Audit_Linked.png)

## 3. Maintain your mappings

- **Ignore**: hide an intentionally unresolved entry from the unresolved filter; it does not create an Actor.
- **Remove Link / Ignore**: return to ordinary exact and built-in alias resolution. If there is no match, the text remains unchanged.
- **Export Report**: download a JSON report of the scanned references, statuses, candidates, UUIDs and reference locations. It is not an import or backup of Actor documents.
- If a confirmed Actor is renamed, the UUID link remains valid. If deleted, the next scan reports Broken; it is not silently replaced with a different Actor.
- Mappings persist when the console closes, the world reloads and the GM returns to the same world. Different worlds have independent mappings.
- Already-posted chat messages retain their original content. Regenerate a card to obtain new links. The scan itself does not roll dice, advance expedition time or change the expedition history.

## Troubleshooting

If a link is still absent, check that the exact reference appears in a composition table rather than only in prose. Verify the Actor exists in the world rather than only in a compendium. Rescan after importing or deleting Actors. If two copies have the same name, confirm the correct UUID. If clicking works but canvas dropping does not, verify your Foundry scene permissions and Actor prototype token.

Return to [GM Tools](GM-Tools) to manage roster and options or [Adventure](Adventure) to generate encounter cards.
