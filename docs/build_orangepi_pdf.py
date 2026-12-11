#!/usr/bin/env python3
"""Build the Orange Pi manuals as a readable, printable PDF."""

from html import escape
from pathlib import Path
import re

import markdown
from bs4 import BeautifulSoup, NavigableString, Tag
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    ROOT / "infra" / "GUIA_ORANGE_PI_KALI.md",
    ROOT / "infra" / "MANUAL_INFRAESTRUCTURA.md",
]
OUTPUT = Path(__file__).resolve().parent / "GUIA_ORANGE_PI_FAROLAB.pdf"
FONT_DIR = Path("/System/Library/Fonts/Supplemental")
FONT_FILES = {
    "FaroSans": FONT_DIR / "Arial.ttf",
    "FaroSans-Bold": FONT_DIR / "Arial Bold.ttf",
    "FaroSans-Italic": FONT_DIR / "Arial Italic.ttf",
}

FONT_REGULAR = "Helvetica"
FONT_BOLD = "Helvetica-Bold"
FONT_ITALIC = "Helvetica-Oblique"
for font_name, font_path in FONT_FILES.items():
    if font_path.exists():
        pdfmetrics.registerFont(TTFont(font_name, str(font_path)))
if FONT_FILES["FaroSans"].exists():
    FONT_REGULAR = "FaroSans"
if FONT_FILES["FaroSans-Bold"].exists():
    FONT_BOLD = "FaroSans-Bold"
if FONT_FILES["FaroSans-Italic"].exists():
    FONT_ITALIC = "FaroSans-Italic"
pdfmetrics.registerFontFamily(
    "FaroSans",
    normal=FONT_REGULAR,
    bold=FONT_BOLD,
    italic=FONT_ITALIC,
    boldItalic=FONT_BOLD,
)

INK = colors.HexColor("#243247")
BLUE = colors.HexColor("#176b87")
PALE_BLUE = colors.HexColor("#eaf3f7")
PALE_GRAY = colors.HexColor("#f3f5f7")
MID_GRAY = colors.HexColor("#607080")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name="CoverEyebrow", parent=styles["Normal"], fontName=FONT_REGULAR, fontSize=9, leading=13,
    textColor=BLUE, alignment=TA_CENTER, spaceAfter=12,
))
styles.add(ParagraphStyle(
    name="CoverTitle", parent=styles["Title"], fontName=FONT_BOLD, fontSize=28, leading=34,
    textColor=INK, alignment=TA_CENTER, spaceAfter=10,
))
styles.add(ParagraphStyle(
    name="CoverSubtitle", parent=styles["Normal"], fontName=FONT_REGULAR, fontSize=13, leading=19,
    textColor=MID_GRAY, alignment=TA_CENTER, spaceAfter=24,
))
styles.add(ParagraphStyle(
    name="H1Custom", parent=styles["Heading1"], fontName=FONT_BOLD, fontSize=20, leading=25,
    textColor=INK, spaceBefore=16, spaceAfter=10, keepWithNext=True,
))
styles.add(ParagraphStyle(
    name="H2Custom", parent=styles["Heading2"], fontName=FONT_BOLD, fontSize=15, leading=19,
    textColor=BLUE, spaceBefore=14, spaceAfter=7, keepWithNext=True,
))
styles.add(ParagraphStyle(
    name="H3Custom", parent=styles["Heading3"], fontName=FONT_BOLD, fontSize=11, leading=15,
    textColor=INK, spaceBefore=10, spaceAfter=5, keepWithNext=True,
))
styles.add(ParagraphStyle(
    name="BodyCustom", parent=styles["BodyText"], fontName=FONT_REGULAR, fontSize=9.2, leading=13.2,
    textColor=INK, spaceAfter=6, splitLongWords=False,
))
styles.add(ParagraphStyle(
    name="SmallCustom", parent=styles["BodyText"], fontName=FONT_REGULAR, fontSize=8, leading=11,
    textColor=MID_GRAY, spaceAfter=4,
))
styles.add(ParagraphStyle(
    name="CodeCustom", fontName="Courier", fontSize=7.1, leading=9.2,
    textColor=INK, backColor=PALE_GRAY, borderColor=colors.HexColor("#d8dee5"),
    borderWidth=0.4, borderPadding=6, spaceBefore=3, spaceAfter=8,
))
styles.add(ParagraphStyle(
    name="TableCell", parent=styles["BodyText"], fontName=FONT_REGULAR, fontSize=7.7, leading=10.4,
    textColor=INK, spaceAfter=1,
))
styles.add(ParagraphStyle(
    name="QuoteCustom", parent=styles["BodyText"], fontName=FONT_REGULAR, fontSize=9, leading=13,
    textColor=MID_GRAY, leftIndent=9, spaceAfter=7,
))
styles.add(ParagraphStyle(
    name="ContentsCustom", parent=styles["BodyText"], fontName=FONT_REGULAR, fontSize=8.5, leading=12,
    textColor=INK, leftIndent=8, spaceAfter=2,
))


def inline_markup(node):
    if isinstance(node, NavigableString):
        return escape(str(node))
    if not isinstance(node, Tag):
        return ""
    name = node.name.lower()
    content = "".join(inline_markup(child) for child in node.children)
    if name in {"strong", "b"}:
        return f"<b>{content}</b>"
    if name in {"em", "i"}:
        return f"<i>{content}</i>"
    if name == "code":
        return f'<font name="Courier" size="8">{content}</font>'
    if name == "br":
        return "<br/>"
    if name == "a":
        href = node.get("href", "")
        if href.startswith(("https://", "http://")):
            return f'<link href="{escape(href, quote=True)}" color="#176b87">{content}</link>'
        return content
    return content


def paragraph(node, style="BodyCustom"):
    text = inline_markup(node).strip()
    return Paragraph(text or " ", styles[style])


def list_flowable(node, depth=0):
    ordered = node.name == "ol"
    items = []
    for li in node.find_all("li", recursive=False):
        children = []
        inline_nodes = []

        def flush_inline():
            if inline_nodes:
                text = "".join(inline_markup(child) for child in inline_nodes).strip()
                if text:
                    children.append(Paragraph(text, styles["BodyCustom"]))
                inline_nodes.clear()

        for child in li.children:
            if isinstance(child, NavigableString) or (
                isinstance(child, Tag) and child.name not in {"ul", "ol", "p"}
            ):
                inline_nodes.append(child)
            elif isinstance(child, Tag) and child.name in {"ul", "ol"}:
                flush_inline()
                children.append(list_flowable(child, depth + 1))
            elif isinstance(child, Tag) and child.name == "p":
                flush_inline()
                children.append(paragraph(child, "BodyCustom"))
        flush_inline()
        items.append(ListItem(children or [Paragraph(" ", styles["BodyCustom"])]))
    list_options = {
        "bulletType": "1" if ordered else "bullet",
        "leftIndent": 14 + depth * 12,
        "bulletFontName": FONT_REGULAR,
        "bulletFontSize": 8,
        "bulletColor": BLUE,
        "spaceAfter": 6,
    }
    if ordered:
        list_options["start"] = "1"
    return ListFlowable(items, **list_options)


def render_table(node):
    rows = []
    for tr in node.find_all("tr"):
        row = []
        for cell in tr.find_all(["th", "td"], recursive=False):
            row.append(Paragraph(inline_markup(cell), styles["TableCell"]))
        if row:
            rows.append(row)
    if not rows:
        return None
    columns = max(len(row) for row in rows)
    width = (A4[0] - 34 * mm) / columns
    table = Table(
        rows,
        colWidths=[width] * columns,
        repeatRows=1,
        hAlign="LEFT",
        splitByRow=1,
    )
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PALE_BLUE),
        ("TEXTCOLOR", (0, 0), (-1, 0), INK),
        ("FONTNAME", (0, 0), (-1, 0), FONT_BOLD),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#d5dde5")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return table


def render_blocks(parent):
    result = []
    nodes = [node for node in parent.children if isinstance(node, Tag)]
    index = 0
    while index < len(nodes):
        node = nodes[index]
        name = node.name.lower()
        if name in {"h1", "h2", "h3", "h4"}:
            style = {
                "h1": "H1Custom", "h2": "H2Custom",
                "h3": "H3Custom", "h4": "H3Custom",
            }[name]
            heading = Paragraph(inline_markup(node), styles[style])
            if index + 1 < len(nodes) and nodes[index + 1].name in {"ul", "ol"}:
                result.append(KeepTogether([heading, list_flowable(nodes[index + 1])]))
                index += 2
                continue
            result.append(heading)
        elif name == "p":
            result.append(paragraph(node))
        elif name == "pre":
            code = node.get_text().rstrip()
            result.append(Preformatted(code, styles["CodeCustom"], maxLineLength=100))
        elif name in {"ul", "ol"}:
            result.append(list_flowable(node))
        elif name == "table":
            table = render_table(node)
            if table:
                result.extend([Spacer(1, 3), table, Spacer(1, 7)])
        elif name == "blockquote":
            quote_content = render_blocks(node)
            if quote_content:
                result.append(Table(
                    [[quote_content]],
                    colWidths=[A4[0] - 38 * mm],
                    style=TableStyle([
                        ("BACKGROUND", (0, 0), (-1, -1), PALE_BLUE),
                        ("LINEBEFORE", (0, 0), (0, -1), 2, BLUE),
                        ("LEFTPADDING", (0, 0), (-1, -1), 8),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                        ("TOPPADDING", (0, 0), (-1, -1), 6),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
                    ]),
                ))
        elif name == "hr":
            result.extend([Spacer(1, 4), HRFlowable(
                width="100%", thickness=0.5, color=colors.HexColor("#d5dde5")
            ), Spacer(1, 7)])
        index += 1
    return result


def source_flowables(path):
    html = markdown.markdown(
        path.read_text(encoding="utf-8"),
        extensions=["tables", "fenced_code", "sane_lists"],
    )
    return render_blocks(BeautifulSoup(html, "html.parser"))


def contents_entries(path):
    entries = []
    for line in path.read_text(encoding="utf-8").splitlines():
        match = re.match(r"^(#{2,3})\s+(.+)$", line)
        if match:
            depth = len(match.group(1)) - 2
            title = re.sub(r"[`*_]", "", match.group(2)).strip()
            entries.append((depth, title))
    return entries


def draw_page(canvas, doc):
    if doc.page == 1:
        return
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#d5dde5"))
    canvas.setLineWidth(0.5)
    canvas.line(17 * mm, height - 17 * mm, width - 17 * mm, height - 17 * mm)
    canvas.setFont(FONT_REGULAR, 8)
    canvas.setFillColor(MID_GRAY)
    canvas.drawString(17 * mm, height - 13 * mm, "FaroLab | Operación en Orange Pi")
    canvas.drawRightString(width - 17 * mm, 12 * mm, str(doc.page))
    canvas.restoreState()


def build():
    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=17 * mm,
        leftMargin=17 * mm,
        topMargin=23 * mm,
        bottomMargin=19 * mm,
        title="Operación de FaroLab en Orange Pi",
        author="FaroLab",
        subject="Guía operativa y manual de infraestructura",
    )
    story = [
        Spacer(1, 38 * mm),
        Paragraph("FAROLAB · DOCUMENTACIÓN DE INFRAESTRUCTURA", styles["CoverEyebrow"]),
        Spacer(1, 12 * mm),
        Paragraph("Operación de FaroLab<br/>en Orange Pi", styles["CoverTitle"]),
        Paragraph("Kali Linux · guía operativa y manual de infraestructura", styles["CoverSubtitle"]),
        Paragraph(
            "Referencia práctica para entender los servicios, revisar su estado, cambiar "
            "parámetros con cuidado y recuperar la plataforma.",
            ParagraphStyle(
                "CoverLead", parent=styles["BodyCustom"], fontSize=11, leading=17,
                alignment=TA_CENTER, leftIndent=15 * mm, rightIndent=15 * mm,
            ),
        ),
        Spacer(1, 18 * mm),
        Paragraph(
            "Alcance: documentación de consulta. Los cambios en el servidor deben seguir "
            "los pasos y límites descritos en el manual. No incluye credenciales ni datos "
            "privados de acceso.",
            ParagraphStyle(
                "CoverNote", parent=styles["SmallCustom"], alignment=TA_CENTER,
                leftIndent=16 * mm, rightIndent=16 * mm,
            ),
        ),
        PageBreak(),
        Paragraph("Contenido", styles["H1Custom"]),
    ]
    for source, label in zip(SOURCES, ["Guía de operación", "Manual de infraestructura"]):
        story.append(Paragraph(f"<b>{escape(label)}</b>", styles["ContentsCustom"]))
        for depth, title in contents_entries(source):
            story.append(Paragraph(
                escape(title),
                ParagraphStyle(
                    f"Contents{depth}", parent=styles["ContentsCustom"],
                    leftIndent=12 + depth * 12,
                ),
            ))
    story.append(PageBreak())
    for index, source in enumerate(SOURCES):
        if index:
            story.append(PageBreak())
        story.extend(source_flowables(source))
    doc.build(story, onFirstPage=draw_page, onLaterPages=draw_page)
    print(f"Generated {OUTPUT}")


if __name__ == "__main__":
    build()
