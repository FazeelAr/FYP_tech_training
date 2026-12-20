"""Showcase basic PyMuPDF (pymupdf) functionalities on a PDF in the musab folder."""

import sys
from pathlib import Path
import pymupdf


BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "output"


def find_pdf(cli_arg: str | None = None) -> Path | None:
    """Return the PDF path from CLI arg or the first .pdf found in musab/."""
    if cli_arg:
        path = Path(cli_arg)
        return path if path.is_file() else None

    pdfs = sorted(BASE_DIR.glob("*.pdf"))
    return pdfs[0] if pdfs else None


def inspect_document(doc: pymupdf.Document) -> None:
    """Print page count, encryption status, and document metadata."""
    print("=== 1. Document Info & Metadata ===")
    print(f"Page count : {len(doc)}")
    print(f"Encrypted  : {doc.is_encrypted}")
    print("Metadata   :")
    for key, value in (doc.metadata or {}).items():
        if value:
            print(f"  {key}: {value}")


def extract_text(doc: pymupdf.Document, max_chars: int = 400) -> None:
    """Extract and preview text from each page."""
    print("\n=== 2. Text Extraction ===")
    for page_num, page in enumerate(doc, start=1):
        text = page.get_text("text").strip()
        words = page.get_text("words")
        print(f"Page {page_num}: {len(words)} words, {len(text)} chars")
        if page_num == 1 and text:
            preview = text[:max_chars].replace("\n", " ")
            print(f"  Preview: {preview}{'...' if len(text) > max_chars else ''}")


def search_text(doc: pymupdf.Document, query: str) -> None:
    """Search for a keyword across all pages and report match coordinates."""
    print(f"\n=== 3. Text Search ('{query}') ===")
    total_matches = 0
    for page_num, page in enumerate(doc, start=1):
        rects = page.search_for(query)
        if rects:
            total_matches += len(rects)
            print(f"  Page {page_num}: {len(rects)} match(es), first rect={rects[0]}")
    if total_matches == 0:
        print(f"  No matches found for '{query}'.")


def inspect_images_and_links(doc: pymupdf.Document) -> None:
    """Count embedded images and hyperlinks per page."""
    print("\n=== 4. Images & Links ===")
    for page_num, page in enumerate(doc, start=1):
        images = page.get_images(full=True)
        links = page.get_links()
        print(f"  Page {page_num}: {len(images)} image(s), {len(links)} link(s)")


def render_first_page(doc: pymupdf.Document) -> None:
    """Render page 1 to a PNG image in musab/output/."""
    print("\n=== 5. Render Page to Image ===")
    OUTPUT_DIR.mkdir(exist_ok=True)
    page = doc[0]
    pix = page.get_pixmap(dpi=150)
    out_png = OUTPUT_DIR / "page_1.png"
    pix.save(out_png)
    print(f"  Saved {out_png.name} ({pix.width}x{pix.height} px)")


def extract_first_page_pdf(doc: pymupdf.Document) -> None:
    """Save page 1 into a new standalone PDF in musab/output/."""
    print("\n=== 6. Split / Save Single-Page PDF ===")
    OUTPUT_DIR.mkdir(exist_ok=True)
    new_doc = pymupdf.open()
    new_doc.insert_pdf(doc, from_page=0, to_page=0)
    out_pdf = OUTPUT_DIR / "page_1.pdf"
    new_doc.save(out_pdf)
    new_doc.close()
    print(f"  Saved {out_pdf.name}")


def main() -> None:
    cli_path = sys.argv[1] if len(sys.argv) > 1 else None
    pdf_path = find_pdf(cli_path)
    if pdf_path is None:
        print(f"No PDF found. Place a .pdf file in {BASE_DIR} or pass a path as an argument.")
        return

    print(f"Using PDF: {pdf_path}")
    with pymupdf.open(pdf_path) as doc:
        if len(doc) == 0:
            print("The PDF has 0 pages.")
            return
        inspect_document(doc)
        extract_text(doc)
        search_text(doc, query="Quiz")
        inspect_images_and_links(doc)
        render_first_page(doc)
        extract_first_page_pdf(doc)


if __name__ == "__main__":
    main()
