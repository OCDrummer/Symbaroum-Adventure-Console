# Actor Link Audit

[Home](Home.md) / Actor Link Audit


[GM Tools](GM-Tools) · [Understanding Chat Cards](Chat-Examples)

## From a scan to a token

1. Open **GM Tools → Options → Actor Link Audit → Open Actor Link Audit** as GM. Click **Scan Actor Links** after installing creatures or changing your Actor directory. A scan examines enemy composition tables in module cards and their managed journal pages. Import any needed compendium Actors into the world first.
2. Read the counts. **Linked** and **Auto-Linked** are ready. You can close the window here. The results of the last scan stay in memory for this session. Saved choices belong to the world.
3. Generate a fresh encounter. Hover over the portrait to see **Open Character Sheet: [Name]**. Click to inspect its sheet. Drag the linked enemy to the canvas once for each token you want. If the card calls for four cultists, make four drops. An old chat message keeps its original links.

![Audit inside Options](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Actor_Audit_Launcher.png)

## Which rows need attention?

| Status | Worked example | What to do |
|---|---|---|
| Linked | One Baiagorn matches, or you previously chose a specific Actor. | Use the link. A saved UUID continues to identify that Actor after a rename. |
| Auto-Linked | Three Actors are named Necromage. The first UUID in sorted order wins. | Check the sheet. Choose the campaign version from the list and confirm if needed. Adding a fourth copy leaves the saved selection intact. |
| Possible Match | Skullbiter Hatchlings has a near match called Skullbiter, Hatchling. | Inspect the suggested sheet before linking. A similar spelling alone cannot authorize a link. |
| Ambiguous | Two similar names are available without an exact match. | Compare the sheets and UUIDs. Choose one or skip it. |
| Missing | Death Lord is absent from the world. | Import it and scan again, or choose an existing Actor with a different name. |
| Broken | You deleted the linked Actor and imported another with the same name. | The old UUID is invalid. Choose the replacement and save it explicitly. |
| Ignored | You use a narrative encounter without tokens. | Ignore keeps the reference as plain text on future cards. Clear the decision to restore matching. |

![A suggested match and its source references](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.28/assets/guide/V45_Actor_Audit_Window.png)

## Review at your own pace

**Begin Guided Review** steps through unresolved entries and auto-linked duplicates. **Previous** goes back. **Skip / Next** leaves the current choice intact. Use **View References** to open a source journal page. **Open Actor** previews the selection. Choosing a different Actor in the list and pressing **Confirm Link** saves immediately and advances. **Finish Review** returns to the full list. Starting again rebuilds the queue from remaining decisions.

For a single correction, choose **All references** or a status filter and search for the encounter name or an Actor name. Select a row, choose an Actor and press **Link Actor**. Searching or selecting a row exits guided navigation. **Confirm All Auto-Linked Actors** accepts every valid automatic duplicate selection across the world, including hidden rows. Review the count in the confirmation dialog first.

![A saved choice](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Actor_Audit_Linked.png)

## Fix a wrong link

**Remove Link** clears a saved mapping. **Stop Ignoring** clears an ignored decision; it is shown instead of Remove Link for ignored references. **Confirm All Auto-Linked Actors** asks for confirmation in a native Foundry dialog before saving all duplicate choices. A unique exact match or supported built-in alias may immediately link again. A duplicate can be selected automatically on the next scan. Choose **Ignore** to suppress matching. Existing decisions survive rescans, including broken links.

A UUID is a document identifier such as `Actor.Example123`. The dropdown shows it next to each name so you can distinguish identical names. **Export Report** downloads JSON with the world, export time, references, status, selected UUIDs and candidates. Compare reports after an import to find changed references. The report is for diagnosis and cannot restore mappings.

If a name is still plain text, check the filter, ignored entries and world Actor directory, then generate a fresh card. Descriptive prose and compendium-only creatures are outside the composition scan. A profile named in a danger can link directly to a unique matching world Actor.

