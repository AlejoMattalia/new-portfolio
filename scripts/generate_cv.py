"""Regenerate the downloadable Spanish CV from the portfolio's copy.

Requires reportlab: uv run --with reportlab python scripts/generate_cv.py
"""
import json
import re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, PageBreak, KeepTogether

ROOT = Path(__file__).resolve().parents[1]
COPY = json.loads((ROOT / "public/locales/es/translation.json").read_text())
OUTPUT = ROOT / "src/assets/pdf/AlejoMattaliaCV.pdf"
FONTS = Path("/usr/share/fonts/truetype/dejavu")
pdfmetrics.registerFont(TTFont("DejaVu", str(FONTS / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("DejaVu-Bold", str(FONTS / "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFontFamily("DejaVu", normal="DejaVu", bold="DejaVu-Bold")

styles = {
    "title": ParagraphStyle("title", fontName="DejaVu-Bold", fontSize=24, leading=29, spaceAfter=7),
    "subtitle": ParagraphStyle("subtitle", fontName="DejaVu-Bold", fontSize=12, leading=17, spaceAfter=8),
    "section": ParagraphStyle("section", fontName="DejaVu-Bold", fontSize=10, leading=14, spaceBefore=14, spaceAfter=7, textColor=colors.HexColor("#1f3c61")),
    "heading": ParagraphStyle("heading", fontName="DejaVu-Bold", fontSize=9.4, leading=13, spaceAfter=3),
    "body": ParagraphStyle("body", fontName="DejaVu", fontSize=9, leading=13, spaceAfter=7, alignment=TA_LEFT),
    "small": ParagraphStyle("small", fontName="DejaVu", fontSize=8, leading=11, spaceAfter=6, textColor=colors.HexColor("#4b5563")),
}
story = []


def paragraph(text, style="body"):
    return Paragraph(escape(text), styles[style])


def add(text, style="body"):
    story.append(paragraph(text, style))


def link(url, label=None):
    return Paragraph(f'<link href="{escape(url)}" color="#1f3c61">{escape(label or url)}</link>', styles["small"])


def entry(title, body, detail=None):
    parts = [paragraph(title, "heading")]
    if detail:
        parts.append(paragraph(detail, "small"))
    parts.append(paragraph(body))
    story.append(KeepTogether(parts))


def footer(canvas, doc):
    canvas.setStrokeColor(colors.HexColor("#d1d5db"))
    canvas.line(40, 35, A4[0] - 40, 35)
    canvas.setFont("DejaVu", 7)
    canvas.setFillColor(colors.HexColor("#6b7280"))
    canvas.drawString(40, 23, "Alejo Mattalia · Founder de Argoyard")
    canvas.drawRightString(A4[0] - 40, 23, str(doc.page))


add("Alejo Mattalia", "title")
add("Founder de Argoyard | Desarrollador Fullstack", "subtitle")
add("Corral de Bustos, Córdoba, Argentina · Trabajo remoto", "small")
add("alejoomattalia@gmail.com · +54 9 3468530707 · alejomattalia.com", "small")
add("github.com/AlejoMattalia · linkedin.com/in/alejo-mattalia", "small")
add("PERFIL PROFESIONAL", "section")
add(COPY["home"]["subtitle1"])
add("ARGOYARD Y PRODUCTOS PROPIOS", "section")
entry("Argoyard | Founder", COPY["ventures"]["company_description"])
entry("Cuenti | Un producto de Argoyard", COPY["ventures"]["product_description"])
add("EXPERIENCIA PROFESIONAL", "section")
roles = [
    ("ceacus", "Ceacus", "Mar 2026 - Actualidad"),
    ("mdabroad", "MDabroad", "Jun 2025 - Actualidad"),
    ("byron", "Byron", "Nov 2024 - Jun 2025"),
    ("becode", "BeCode", "Abr 2024 - Nov 2024"),
]
for key, company, dates in roles:
    data = COPY["experience"][key]
    entry(f'{company} | {data["role"]}', data["description"], dates)
entry("Freelance | Desarrollo de soluciones a medida", "Sitios corporativos, e-commerce, sistemas de gestión y automatizaciones con IA. Selección de proyectos en la página siguiente.", "Ene 2023 - Actualidad")

add("TECNOLOGÍAS", "section")
add("Frontend: React, React Native, Next.js, Vue.js, Astro, TypeScript y Tailwind CSS. Backend: Node.js, NestJS, PHP, Laravel, Python y Django. Datos e infraestructura: MySQL, PostgreSQL, MongoDB, Firebase, Docker, AWS, Git y GitHub.")

story.append(PageBreak())
add("Productos, proyectos y formación", "title")
add("Alejo Mattalia | Founder de Argoyard", "subtitle")
add("PRODUCTOS PROPIOS", "section")
entry("Cuenti · Argoyard", COPY["ventures"]["product_description"])
story.append(link("https://wa.me/5493468411365", "Cuenti: contacto por WhatsApp"))
story.append(link("https://argoyard.com/", "Argoyard: software factory"))
add("PROYECTOS SELECCIONADOS", "section")
source = (ROOT / "src/api/api.ts").read_text().split("export const projects:", 1)[1]
for block in re.findall(r"\{([^{}]+)\}", source):
    title = re.search(r'title: "([^"]+)"', block)
    description = re.search(r'description: "projects_list\.([^.]+)\.description"', block)
    url = re.search(r'linkWeb: "([^"]+)"', block)
    if title and description:
        parts = [paragraph(title[1], "heading"), paragraph(COPY["projects_list"][description[1]]["description"])]
        if url:
            parts.append(link(url[1]))
        story.append(KeepTogether(parts))
add("FORMACIÓN E IDIOMAS", "section")
for key, institution in [("teclab", "Teclab"), ("coderhouse", "Coderhouse"), ("webexperto", "Webexperto")]:
    add(f'{institution} | {COPY["certifications"][key]["title"]}', "small")
add("Español: nativo. Inglés: intermedio.", "small")

SimpleDocTemplate(str(OUTPUT), pagesize=A4, leftMargin=40, rightMargin=40, topMargin=34, bottomMargin=48,
                  title="Alejo Mattalia | Founder de Argoyard y Desarrollador Fullstack", author="Alejo Mattalia").build(story, onFirstPage=footer, onLaterPages=footer)
print(OUTPUT)
