"""Join stable worksheet keys to immutable source cards; concealed templates never enter curiosity pools."""
import csv,json,re,html
from pathlib import Path
root=Path('data')
catalog=json.loads((root/'catalog.json').read_text()); specs=json.loads((root/'item-catalog.json').read_text())['items']
old=json.loads((root/'hidden-identities.json').read_text())['entries']
base='modules/symbaroum-adventure-console/'
out=Path('docs/Item_Identity_Associations.csv')
names={}
# Explicit physical labels for the standard published treasure and artifact lists.
treasure="Purple Ceramic Vase|Pale Shell Mask|Decorated Folding Fan|Inscribed Bronze Bell|Pearl-Bound Notebook|Flaking White Canister|Gray Stone Pendant|Leather Incense Case|Sapphire Wedding Band|Wooden Lens Case|Animal-Headed Bola|Carved Briar Pipe|Red-Glass Lamp|Mail Glove|Plain Gold Ring|Dark Silver Key|Smoky Crystal Rod|Small Copper Pot|Red-Handled Knife|Fractured Red Gem|Thin Stone Mask|Small Glass Vial|Plain Iron Circlet|Square Mirror Shield|Stoppered Ceramic Jar|Carved Bone Necklace|Dusty Powder Pouch|Gilded Prism Box|Black Stone Skull|Blue Antlered Figurine|Skin Drum|Inscribed Wooden Cylinder|Serpent Medallion|Bronze Bear Buckle|Pearl-Eye Circlet|Gold Owl Pendant|Cast-Iron Pot|Velvet Acorn Pouch|Scribe’s Quill|Canvas-Wrapped Candles|Folded Map|Silver Daemon Ring|Reading Spectacles|Embroidered Satchel|Old Broom|Braided Hair|Small Metal Bell|Green-Black Cup|Black Plate Gauntlet|Dark Mourning Veil|Metal Locket|Bronze Urn|Embroidered Carpet|Green Stone Elephant|Glass Ink Vial|Illustrated Bestiary|Red Thread Spindle|Blue Wax Tin|Copper Coin|Shallow Pewter Cup|Bone Needle and Thread|Basalt Pebble|Embroidered Felt Insoles|Glass Hourglass|Gray Memorial Slab|Chalk in Leather Case|Engraved Copper Seal|Long Iron Nail|Paired River Stones|Coarse Mantle|Copper Hand Brooch|Wooden Half-Mask|Stone Flask|Gray Silk Wrap|Bronze Hammer|Five Wooden Rings|Pale Green Glass Shard|Bronze-Mounted Stone|Paired Gray Slates|Moss-Lined Pouch|Brass Beetle Figurine|Packet of Red Salt|Brass Lantern|Dark Whetstone|Cracked Bronze Rivet|Engraved Buckle|Horn of Gray Powder|Bronze Lip Clasp|Brass Hook and Cord|Pumice Sphere|Clay Plaque|Short Gray Candle|Drilled Predator Tooth|Folding Reed Balance|Pierced Milky Stone|Knot of Gray Root|Green Stone Wedge|Brass Service Bell|Copper Shoe Stud|Silver-Leaf Mirror"
artifact="Paired Narrow Daggers|Funerary Mask|Legionary Amulet|Polished Crystal|Circular Steel Weapon|Heavy Metal Chain|Framed Mirror Shield|Serpent Necklace|Carved Forest Statuette|Large War Horn|Broad Dark Blade|Fine Sand Hourglass|Weathered Map|Twenty-Faced Object|Ceremonial Banner|Large Flute|Ceremonial Lamp|Shaggy Hide Coat|Feathered Cloak|Spotted Fur Gown|Dark Wooden Bow|Weathered Cloak|Bronze Gong|Massive Hammer|Eye-Shaped Stone|Ornate Mirror|Sealed Vessel|Ornate Lantern|Small Liquid Flask|Serpent-Shaped Staff|Hammer and Anvil|Four Ornamented Rings|Preserved Skin Garment|Pot of Small Spheres|Tapering Whip|Serpent-Shaped Implement|Delicate Amulet|Black-Edged Dagger|Aged Metal Bell|Ornamented Ring|Small Flask|Iron Fist and Forearm|Dark Battle Axe|Polished Stone|Ceremonial Battle Axe|Dark Blindfold|Angular Weapon|Long Spear|Dark Cowl|Ceremonial Urn|Broad Axe|War Banner|Sun-Shaped Steel Device|Metal Compass|Leather Food Pouch|Heavy Mineral-Like Cloak|Long Sword|Fine Bracelet|Tick-Shaped Ornament|Preserved Flower|Heavy Fur Garment|Thorn-Carved Throne|Vessel of Murky Liquid|Carved Chest|Dark Ornamented Axe|Throwing Axe|Preserved Reptilian Hide|Heavy Cross|Decorated Skull|Sturdy Warhammer|Delicate Bracelet|Ornate Brazier|Dark Metal Chain|Bronze Spear|Four Stones and Codex|Blue-Edged Blade|Dark Necklace|Animal-Face Mask|Bark Mask|Funerary Fabric|Rigid Funerary Mask|Spider Figurine|Dark Iron Crown|Worn Coin|Subdued Cape|Marked Stone|Translucent Prism|Inscribed Implement|Order Medallion|Face Covering|Written Codex|Inscribed Focus|Marked Seal|Heavy Signet Ring|Rune-Carved Staff|Polished Gem|Stone with Inclusions|Marked Seal|Inscribed Scroll|Staff Fitting|Ornamental Staff Cap|Sun-Face Mask|Toad Figurine|Ornate Weapon|Braided Hair"
for sheet,labels in [('Mystical Treasures',treasure),('Artifacts',artifact)]:
 for n,label in enumerate(labels.split('|'),2):names[f'{sheet}:{n}']=label
names['Mystical Treasures:125']='Worn Steel Ring'
# For later expanded entries use a physical noun from the appearance, never the true title.
nouns=r'gauntlet|bracelet|pendant|necklace|medallion|amulet|ring|brooch|pin|buckle|cloak|robe|coat|mask|veil|crown|circlet|shield|armor|sword|dagger|knife|spear|axe|hammer|bow|staff|scepter|vial|flask|bottle|jar|urn|vase|cup|mug|chalice|bowl|pot|lantern|lamp|bell|coin|token|stone|crystal|gem|prism|mirror|book|tome|codex|scroll|parchment|tablet|map|box|case|chest|pouch|bag|cloth|silk|cord|thread|needle|quill|figurine|statuette|instrument|tools|fittings|feather|bone|tooth|horn|key|candle|comb|lens|glove|boots|sandals|belt|shard|powder|ink|wood|leaf|root|nail|disc|plate|rod|drum|flute|pipe|seal'
def label(k,c):
 if k in names:return names[k]
 p=c.get('findAppearance',{}).get('text','')
 match=re.search(r'\b('+nouns+r')\b',p,re.I) or re.search(r'\b('+nouns+r')\b',c['title'],re.I)
 return 'Weathered '+(match.group(1).title() if match else 'Decorative Object')
def desc(label,c):
 if label=='Worn Steel Ring':return 'A scratched steel band with a shield-shaped engraving and a worn ridge along the face.'
 # Appearance of the mundane item is intentionally limited to observable physical details.
 first=c.get('findAppearance',{}).get('text','').split('. ')[0].strip().rstrip('.')
 if first and not re.search(r'\b(unusual|mystic|magical|enchanted|impossible|living|glowing|luminous|seems?|shadow|daemonic|soul|spirit|never|unknown|uncanny|artifact|magic|power|unsettling|strange|extraordinary|supernatural|radiance|warm|vitality|whirlwind|invisible)\b',first,re.I) and len(first)<150 and not any(t.lower() in first.lower() for t in [c['title']]):
  return first+'. It shows traces of age and handling.'
 return 'A '+label.lower().removeprefix('a ')+'. The exposed surfaces show wear accumulated through years of handling.'
def modest(s):
 if s['type']=='weapon':return '5'
 if s['type']=='armor':return '10'
 return '1d10+10'
fields=['association_id','card_id','category','ordinary_name','ordinary_description','apparent_value','mundane_art','revealed_art','true_name','true_value','native_type','weight_note']
rows=[]
if out.exists():
 with out.open() as f: previous={x['association_id']:x for x in csv.DictReader(f)}
else:previous={}
for k,s in specs.items():
 c=catalog['cards'][k]
 if c['sheet'] not in ('Artifacts','Mystical Treasures'):continue
 n=label(k,c)
 rows.append(previous.get(k,dict(zip(fields,[k,k,c['sheet'],n,desc(n,c),modest(s),c.get('bundledImage') or c['img'],c.get('bundledImage') or c['img'],c['title'],s['system'].get('cost',''),s['type'],'Preserve source pool ranges']))))
for e in old:
 if e['classification']=='Curiosity':continue
 k='hidden:'+e['id'];a=base+'assets/symbaroum/hidden-identity/'+e['id']
 rows.append(previous.get(k,dict(zip(fields,[k,'',('Artifacts' if 'Artifact' in e['classification'] else 'Mystical Treasures'),e['publicName'],e['appearance'],'1d10+10',a+'-unidentified.webp',a+'-identified.webp',e['trueName'],str(e['value']),'equipment','Direct distribution; not an added random entry']))))
assert len({r['association_id'] for r in rows})==len(rows)
with out.open('w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
(root/'identity-associations.json').write_text(json.dumps({'version':1,'entries':rows},ensure_ascii=False,indent=2)+'\n')
print(len(rows),'associations')
