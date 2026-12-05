import argparse
import csv
import json
import math
from pathlib import Path
from typing import Any

from PIL import Image, ImageFilter, ImageStat


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATASET_ROOT = ROOT / "datasets" / "gtsrb" / "gtsrb" / "GTSRB" / "Training"
DEFAULT_OUTPUT_DIR = ROOT / "frontend" / "public" / "signs"
SOURCE_URL = "https://doi.org/10.5281/zenodo.13741936"
OFFICIAL_ARCHIVE_URL = (
    "https://sid.erda.dk/public/archives/"
    "daaeac0d7ce1152aea9b61d9f1e19370/published-archive.html"
)
MAX_IMAGE_DIMENSION = 256
MIN_ROI_FRACTION = 0.30


def read_class_rows(class_dir: Path, class_id: int) -> list[dict[str, str]]:
    annotation_path = class_dir / f"GT-{class_id:05d}.csv"
    with annotation_path.open(newline="", encoding="utf-8-sig") as annotation_file:
        rows = list(csv.DictReader(annotation_file, delimiter=";"))
    if not rows:
        raise ValueError(f"No training annotations found in {annotation_path}")
    return rows


def candidate_score(image_path: Path, row: dict[str, str], class_id: int) -> tuple[float, int, int]:
    if int(row["ClassId"]) != class_id:
        raise ValueError(f"Class mismatch in annotation for {image_path}")

    x1, y1, x2, y2 = (int(row[key]) for key in ("Roi.X1", "Roi.Y1", "Roi.X2", "Roi.Y2"))
    roi_area = (x2 - x1) * (y2 - y1)
    if roi_area <= 0:
        raise ValueError(f"Invalid sign region in annotation for {image_path}")

    with Image.open(image_path) as source:
        if source.size != (int(row["Width"]), int(row["Height"])):
            raise ValueError(f"Image dimensions differ from annotation for {image_path}")
        roi = source.convert("L").crop((x1, y1, x2, y2))
        if roi.width == 0 or roi.height == 0:
            raise ValueError(f"Empty sign region in annotation for {image_path}")
        edge_variance = ImageStat.Stat(roi.filter(ImageFilter.FIND_EDGES)).var[0]
        brightness = ImageStat.Stat(roi).mean[0]

    brightness_factor = max(0.25, 1 - abs(brightness - 135) / 180)
    score = math.sqrt(roi_area) * math.sqrt(edge_variance) * brightness_factor
    return score, roi_area, int(row["Width"]) * int(row["Height"])


def select_image(class_dir: Path, class_id: int) -> tuple[Path, dict[str, str]]:
    rows = read_class_rows(class_dir, class_id)
    parsed_rows = []
    for row in rows:
        if int(row["ClassId"]) != class_id:
            raise ValueError(f"Class mismatch in {class_dir / f'GT-{class_id:05d}.csv'}")
        roi_area = (int(row["Roi.X2"]) - int(row["Roi.X1"])) * (
            int(row["Roi.Y2"]) - int(row["Roi.Y1"])
        )
        if roi_area <= 0:
            raise ValueError(f"Invalid sign region in {class_dir / f'GT-{class_id:05d}.csv'}")
        parsed_rows.append((row, roi_area))

    largest_roi = max(roi_area for _, roi_area in parsed_rows)
    candidates = []
    for row, roi_area in parsed_rows:
        if roi_area < largest_roi * MIN_ROI_FRACTION:
            continue
        image_path = class_dir / row["Filename"]
        score, _, image_area = candidate_score(image_path, row, class_id)
        candidates.append((score, image_area, image_path.name, image_path, row))

    if not candidates:
        raise ValueError(f"No usable training images found for class {class_id}")
    candidates.sort(key=lambda candidate: (-candidate[0], -candidate[1], candidate[2]))
    _, _, _, image_path, row = candidates[0]
    return image_path, row


def export_class(
    image_path: Path,
    row: dict[str, str],
    output_path: Path,
    dataset_root: Path,
) -> dict[str, Any]:
    x1, y1, x2, y2 = (int(row[key]) for key in ("Roi.X1", "Roi.Y1", "Roi.X2", "Roi.Y2"))
    padding_x = round((x2 - x1) * 0.05)
    padding_y = round((y2 - y1) * 0.05)
    with Image.open(image_path) as source:
        image = source.convert("RGB").crop((
            max(0, x1 - padding_x),
            max(0, y1 - padding_y),
            min(source.width, x2 + padding_x),
            min(source.height, y2 + padding_y),
        ))
        image.thumbnail(
            (MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION),
            Image.Resampling.LANCZOS,
        )
        dimensions = image.size
        image.save(output_path, format="PNG", optimize=True)

    return {
        "sourceFile": f"{dataset_root.name}/{image_path.relative_to(dataset_root).as_posix()}",
        "sourceDimensions": [int(row["Width"]), int(row["Height"])],
        "signRegion": [
            int(row["Roi.X1"]),
            int(row["Roi.Y1"]),
            int(row["Roi.X2"]),
            int(row["Roi.Y2"]),
        ],
        "exportDimensions": list(dimensions),
        "outputFile": output_path.name,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Export one deterministic representative PNG per GTSRB training class."
    )
    parser.add_argument("--dataset-root", type=Path, default=DEFAULT_DATASET_ROOT)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    dataset_root = args.dataset_root.resolve()
    output_dir = args.output_dir.resolve()
    if dataset_root.name.casefold() != "training" or any(
        part.casefold() in {"test", "final_test"} for part in dataset_root.parts
    ):
        raise ValueError(f"Only the GTSRB Training split is allowed: {dataset_root}")

    class_dirs = [dataset_root / f"{class_id:05d}" for class_id in range(43)]
    missing = [str(path) for path in class_dirs if not path.is_dir()]
    if missing:
        raise FileNotFoundError(f"Missing GTSRB training classes: {', '.join(missing)}")

    output_dir.mkdir(parents=True, exist_ok=True)
    images = []
    for class_id, class_dir in enumerate(class_dirs):
        source_path, row = select_image(class_dir, class_id)
        output_path = output_dir / f"{class_id:02d}.png"
        source = export_class(source_path, row, output_path, dataset_root)
        images.append({"classId": class_id, **source})
        print(f"Class {class_id:02d}: {source['sourceFile']} -> {output_path.name}")

    manifest = {
        "dataset": "German Traffic Sign Recognition Benchmark (GTSRB)",
        "source": SOURCE_URL,
        "officialArchive": OFFICIAL_ARCHIVE_URL,
        "sourceRecordLicense": "CC BY 4.0 (Zenodo record metadata)",
        "imageRedistributionRights": "unverified",
        "redistributionNotice": (
            "The Zenodo record license does not establish rights to the original "
            "GTSRB photographs. Keep exports local unless redistribution rights "
            "are separately confirmed."
        ),
        "originalDatasetCitation": (
            "J. Stallkamp, M. Schlipsing, J. Salmen, and C. Igel. "
            "The German Traffic Sign Recognition Benchmark: A multi-class "
            "classification competition. IJCNN, 2011."
        ),
        "sourceRecordAuthors": [
            "Narges Mehran",
            "Dragi Kimovski",
            "Zahra Najafabadi Samani",
            "Nikolay Nikolov",
            "Radu Prodan",
        ],
        "split": "Training only; Final_Test is never used.",
        "selection": (
            "Highest deterministic sharpness score among samples with at least 30% "
            "of that class's largest annotated sign region."
        ),
        "crop": "Annotated sign region with 5% padding, clipped to source image bounds.",
        "images": images,
    }
    manifest_path = output_dir / "source-manifest.json"
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Exported {len(images)} images to {output_dir}")
    print(f"Source manifest: {manifest_path}")


if __name__ == "__main__":
    main()
