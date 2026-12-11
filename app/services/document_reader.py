
from io import BytesIO, StringIO
from pathlib import Path
import csv

from docx import Document
from openpyxl import load_workbook
import xlrd
from pypdf import PdfReader
from pptx import Presentation
from PIL import Image
import pytesseract


def extract_docx(content: bytes) -> str:
    document = Document(BytesIO(content))
    lines = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            lines.append(paragraph.text.strip())

    for table in document.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells]
            if any(cells):
                lines.append(" | ".join(cells))

    return "\n".join(lines)


def extract_xlsx(content: bytes) -> str:
    workbook = load_workbook(
        BytesIO(content), data_only=True, read_only=True
    )
    lines = []

    for sheet in workbook.worksheets:
        lines.append(f"Sheet: {sheet.title}")

        for row in sheet.iter_rows(values_only=True):
            values = [
                str(value).strip() if value is not None else ""
                for value in row
            ]
            if any(values):
                lines.append(" | ".join(values))

    workbook.close()
    return "\n".join(lines)


def extract_xls(content: bytes) -> str:
    workbook = xlrd.open_workbook(file_contents=content)
    lines = []

    for sheet in workbook.sheets():
        lines.append(f"Sheet: {sheet.name}")

        for row_index in range(sheet.nrows):
            values = [
                str(sheet.cell_value(row_index, col_index)).strip()
                for col_index in range(sheet.ncols)
            ]
            if any(values):
                lines.append(" | ".join(values))

    return "\n".join(lines)


def extract_pdf(content: bytes) -> str:
    reader = PdfReader(BytesIO(content))
    lines = []

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        if text.strip():
            lines.append(f"Page {page_number}:\n{text}")

    return "\n".join(lines)


def extract_txt(content: bytes) -> str:
    return content.decode("utf-8-sig", errors="replace")


def extract_csv(content: bytes) -> str:
    text = content.decode("utf-8-sig", errors="replace")
    rows = csv.reader(StringIO(text))
    return "\n".join(" | ".join(row) for row in rows)


def extract_pptx(content: bytes) -> str:
    presentation = Presentation(BytesIO(content))
    lines = []

    for slide_number, slide in enumerate(presentation.slides, start=1):
        lines.append(f"Slide {slide_number}:")

        for shape in slide.shapes:
            if shape.has_text_frame and shape.text.strip():
                lines.append(shape.text.strip())

            if shape.has_table:
                for row in shape.table.rows:
                    cells = [cell.text.strip() for cell in row.cells]
                    lines.append(" | ".join(cells))

    return "\n".join(lines)


def extract_image(content: bytes) -> str:
    image = Image.open(BytesIO(content))
    return pytesseract.image_to_string(image)


def read_document(filename: str, content: bytes) -> str:
    extension = Path(filename).suffix.lower()

    extractors = {
        ".docx": extract_docx,
        ".xlsx": extract_xlsx,
        ".xls": extract_xls,
        ".pdf": extract_pdf,
        ".txt": extract_txt,
        ".csv": extract_csv,
        ".pptx": extract_pptx,
        ".png": extract_image,
        ".jpg": extract_image,
        ".jpeg": extract_image,
        ".tif": extract_image,
        ".tiff": extract_image,
        ".bmp": extract_image,
    }

    extractor = extractors.get(extension)

    if extractor is None:
        raise ValueError(
            "Unsupported file format. Supported formats: "
            "DOCX, XLSX, XLS, PDF, TXT, CSV, PPTX, PNG, JPG, JPEG, TIFF and BMP."
        )

    return extractor(content)
