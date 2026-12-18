"""Builds dist/Survival-Guide.pdf from src/guides.json and src/checklist.js (via Node)."""
import json, subprocess, os
from reportlab.lib.pagesizes import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
                                PageBreak, Flowable, KeepTogether, ListFlowable, ListItem)

D = os.path.dirname(os.path.abspath(__file__))
F = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("S", F + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("SB", F + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("C", F + "DejaVuSans-Bold.ttf"))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily("S", normal="S", bold="SB", italic="S", boldItalic="SB")

G = json.load(open(os.path.join(D, "src/guides.json")))
CK = json.loads(subprocess.check_output(["node", "-e",
    "const c=require('./src/checklist.js');const r=[];c.ITEMS.forEach(i=>r.push({...i,n:[2,3,4].map(p=>c.need(i,p,14)),n3:[2,3,4].map(p=>c.need(i,p,3)),n30:[2,3,4].map(p=>c.need(i,p,30))}));console.log(JSON.stringify({cats:c.CHECK_CATS,items:r}))"], cwd=D))

INK, ACC, RED, MUTE, SAND = colors.HexColor("#15191c"), colors.HexColor("#e0560a"), colors.HexColor("#b3261e"), colors.HexColor("#5a5f63"), colors.HexColor("#efe9da")
W, H = 5.5 * inch, 8.5 * inch
M = 0.45 * inch
st = lambda n, **k: ParagraphStyle(n, fontName=k.pop("f", "S"), **k)
body = st("b", fontSize=10.5, leading=14.5, textColor=INK)
small = st("s", fontSize=8.5, leading=11, textColor=MUTE)
h1 = st("h1", f="C", fontSize=24, leading=27, textColor=INK, spaceAfter=4)
h2 = st("h2", f="C", fontSize=17, leading=20, textColor=INK, spaceBefore=4, spaceAfter=6)
h3 = st("h3", f="SB", fontSize=10.5, leading=13, textColor=ACC)
cat_st = st("c", fontSize=9, leading=11, textColor=MUTE)
toc = st("t", fontSize=10.5, leading=17, textColor=INK)
cell = st("cell", fontSize=8.5, leading=10.5, textColor=INK)
cellb = st("cellb", f="SB", fontSize=8.5, leading=10.5, textColor=INK)


class Field(Flowable):
    """AcroForm text field or checkbox drawn in place (fillable in iPhone Files / Markup)."""
    def __init__(self, name, w, h=14, box=False):
        super().__init__(); self.name, self.width, self.height, self.box = name, w, h, box
    def draw(self):
        f = self.canv.acroForm
        x, y = self.canv.absolutePosition(0, 0)
        if self.box:
            f.checkbox(name=self.name, x=x, y=y, size=self.height, buttonStyle="check", borderColor=INK,
                       fillColor=colors.white, textColor=INK, forceBorder=True, relative=False)
        else:
            f.textfield(name=self.name, x=x, y=y, width=self.width, height=self.height, fontName="Helvetica",
                        fontSize=9, borderColor=MUTE, fillColor=colors.white, textColor=INK, borderWidth=0.6,
                        forceBorder=True, relative=False)


class Doc(BaseDocTemplate):
    def afterFlowable(self, fl):
        key = getattr(fl, "_bm", None)
        if key:
            self.canv.bookmarkPage(key[0])
            self.canv.addOutlineEntry(key[1], key[0], level=key[2])


def page(c, d):
    c.saveState()
    c.setFillColor(MUTE); c.setFont("S", 7.5)
    if d.page > 1:
        c.drawString(M, 0.25 * inch, "Survival guide")
        c.drawRightString(W - M, 0.25 * inch, str(d.page))
    c.restoreState()


def bm(p, key, title, level=0):
    p._bm = (key, title, level); return p


story = []
# Cover
story += [Spacer(1, 0.9 * inch), Paragraph("Survival guide", st("cv", f="C", fontSize=40, leading=42, textColor=INK)),
          Paragraph("Power outages, water, food, fire, shelter, first aid, navigation, signaling and disasters, "
                    "with a supply checklist for 2 to 4 people.", st("cs", fontSize=12, leading=16, textColor=MUTE, spaceBefore=10)),
          Spacer(1, 0.3 * inch)]
story.append(Table([[Paragraph("<b>Life-threatening emergency: call 911</b>", st("e", fontSize=14, leading=18, textColor=colors.white))]],
                   colWidths=[W - 2 * M], style=[("BACKGROUND", (0, 0), (-1, -1), RED), ("PADDING", (0, 0), (-1, -1), 10)]))
story += [Spacer(1, 0.3 * inch), Paragraph("How to use: tap any line in the contents to jump to it. Fill in the boxes on the "
          "checklist and household pages in the Files app (tap the file, then the pencil/Markup button), or print it. "
          "Keep a printed copy: it works when your phone is dead.", body), Spacer(1, 0.2 * inch),
          Paragraph(G["sources"], small), PageBreak()]

# Contents
story.append(bm(Paragraph("Contents", h1), "toc", "Contents"))
story.append(Paragraph('<link href="#quick" color="#15191c">Emergency quick card</link>', toc))
story.append(Paragraph('<link href="#house" color="#15191c">Household information (fill in)</link>', toc))
for c in G["cats"]:
    story.append(Paragraph(f'<link href="#{c["id"]}" color="#15191c"><b>{c["name"]}</b></link>', toc))
    for g in [g for g in G["guides"] if g["cat"] == c["id"]]:
        story.append(Paragraph(f'<link href="#{g["id"]}" color="#5a5f63">&nbsp;&nbsp;&nbsp;{g["title"]}</link>', toc))
story.append(Paragraph('<link href="#check" color="#15191c"><b>Supply checklist (fill in)</b></link>', toc))
story.append(PageBreak())

# Quick card
story.append(bm(Paragraph('<a name="quick"/>Emergency quick card', h1), "quick", "Emergency quick card"))
for k, v in G["quick"]:
    story.append(KeepTogether([Paragraph(k, h3), Paragraph(v, body), Spacer(1, 5)]))
story.append(PageBreak())

# Household info
story.append(bm(Paragraph('<a name="house"/>Household information', h1), "house", "Household information"))
story.append(Paragraph("Fill in now, while things are calm.", small))
story.append(Spacer(1, 8))
for i, lab in enumerate(["Out-of-area contact (name, phone)", "Meeting place near home", "Meeting place outside the neighborhood",
                         "Doctor(s) and phone", "Pharmacy and phone", "Utility company outage number",
                         "Medicines and doses (each person)", "", "Allergies / medical conditions", "Where the water and gas shut-offs are",
                         "Where the kit and go-bags are kept", "Insurance policy numbers"]):
    if lab: story.append(Paragraph(lab, cellb))
    story.append(Field(f"house_{i}", W - 2 * M, 18)); story.append(Spacer(1, 6))
story.append(PageBreak())

# Guides
for c in G["cats"]:
    story.append(bm(Paragraph(f'<a name="{c["id"]}"/>{c["name"]}', h1), c["id"], c["name"]))
    for g in [g for g in G["guides"] if g["cat"] == c["id"]]:
        block = [bm(Paragraph(f'<a name="{g["id"]}"/>{g["title"]}', h2), g["id"], g["title"], 1)]
        if g["warn"]:
            wt = [Paragraph("<b>Warnings</b>", st("wh", fontSize=10, leading=13, textColor=RED))] + [Paragraph("• " + w, body) for w in g["warn"]]
            block.append(Table([[wt]], colWidths=[W - 2 * M], style=[("BOX", (0, 0), (-1, -1), 1.2, RED), ("PADDING", (0, 0), (-1, -1), 7)]))
            block.append(Spacer(1, 6))
        story += block[:1]
        story.append(KeepTogether(block[1:])) if len(block) > 1 else None
        story.append(ListFlowable([ListItem(Paragraph(s, body), value=n + 1) for n, s in enumerate(g["steps"])],
                                  bulletType="1", bulletFontName="SB", bulletColor=ACC, leftIndent=16, spaceBefore=2))
        story.append(Spacer(1, 4))
        story.append(Paragraph("<b>What you need:</b> " + "; ".join(g["need"]) + ".", st("nd", fontSize=9.5, leading=13, textColor=MUTE)))
        story.append(Spacer(1, 12))
    story.append(PageBreak())

# Checklist
story.append(bm(Paragraph('<a name="check"/>Supply checklist', h1), "check", "Supply checklist"))
story.append(Paragraph("Amounts are for <b>2 weeks</b> (Ready.gov suggests a 2-week home supply). Find the column for your household, "
                       "write how many you have, and tick the box when you have enough. Items marked * change with the number of days: "
                       "see the table at the end.", small))
story.append(Spacer(1, 8))
cw = [W - 2 * M - 3 * 0.33 * inch - 0.55 * inch - 0.3 * inch, 0.33 * inch, 0.33 * inch, 0.33 * inch, 0.55 * inch, 0.3 * inch]
for ci, cname in enumerate(CK["cats"]):
    rows = [[Paragraph(f"<b>{cname}</b>", st("ch", f="C", fontSize=12, leading=14, textColor=ACC)), Paragraph("<b>2</b>", cell),
             Paragraph("<b>3</b>", cell), Paragraph("<b>4</b>", cell), Paragraph("Have", cell), Paragraph("OK", cell)]]
    for it in [i for i in CK["items"] if i["cat"] == ci]:
        u = (" " + it["unit"]) if it["unit"] else ""
        name = it["name"] + ("*" if it["scale"] else "") + u.replace(" ", " (", 1) + (")" if u else "")
        if it["note"]: name += f'<br/><font color="#5a5f63" size="7.5">{it["note"]}</font>'
        rows.append([Paragraph(name, cell)] + [Paragraph(str(n), cell) for n in it["n"]] +
                    [Field("have_" + it["id"], cw[4] - 4, 13), Field("ok_" + it["id"], 13, 13, box=True)])
    story.append(Table(rows, colWidths=cw, repeatRows=1, style=[
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LINEBELOW", (0, 0), (-1, -1), 0.4, colors.HexColor("#d6cfbd")),
        ("LEFTPADDING", (0, 0), (-1, -1), 2), ("RIGHTPADDING", (0, 0), (-1, -1), 2), ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3), ("ALIGN", (1, 0), (3, -1), "CENTER")]))
    story.append(Spacer(1, 8))
story.append(Paragraph("Column headers 2, 3, 4 = number of people.", small))
story.append(Spacer(1, 10))
sc = [i for i in CK["items"] if i["scale"]]
t = [[Paragraph("<b>* Item</b>", cell)] + [Paragraph(f"<b>{d}</b>", cell) for d in ["3 days", "2 weeks", "30 days"]]]
for i in sc:
    t.append([Paragraph(f'{i["name"]} ({i["unit"]})', cell)] + [Paragraph(" / ".join(map(str, x)), cell) for x in (i["n3"], i["n"], i["n30"])])
story.append(KeepTogether([Paragraph("Other supply lengths (2 / 3 / 4 people)", h3), Spacer(1, 4),
                           Table(t, colWidths=[1.7 * inch, 0.9 * inch, 0.9 * inch, 1.0 * inch], style=[
                               ("LINEBELOW", (0, 0), (-1, -1), 0.4, colors.HexColor("#d6cfbd")), ("VALIGN", (0, 0), (-1, -1), "MIDDLE")])]))
story.append(Spacer(1, 10))
story.append(Paragraph("Check dates on water, food, batteries and medicines every 6 months. Last checked: ", small))
story.append(Field("last_checked", 1.6 * inch, 16))

out = os.path.join(D, "dist/Survival-Guide.pdf")
doc = Doc(out, pagesize=(W, H), leftMargin=M, rightMargin=M, topMargin=M, bottomMargin=0.5 * inch,
          title="Survival guide", author="Survival guide", subject="Survival and grid-down how-to guide with supply checklist")
doc.addPageTemplates([PageTemplate(frames=[Frame(M, 0.45 * inch, W - 2 * M, H - M - 0.45 * inch, id="f")], onPage=page)])
doc.build(story)
print("wrote", out, os.path.getsize(out))
